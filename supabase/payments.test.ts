import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHmac } from 'node:crypto'
import { test } from 'node:test'
import { checkHandler, returnHandler, startHandler, webhookHandler } from './functions/_shared/http.ts'
import { priceCart, type Deps, type Payment } from './functions/_shared/payments.ts'

const KEY = 'sk_test_example'
const LINE = { mealId: 'double-burger', seller: 'bun-street', size: 'large', extras: ['cheese'], quantity: 2 }
/** Two burgers at 4200 + 800 + 500, plus 700 delivery. */
const ORDER = { lines: [LINE], vehicle: 'bike', promo: false, tip: 0, expectedTotal: 11700, email: 'buyer@example.com', returnUrl: 'exp://192.168.1.5:8081/--/pay' }

function setup(verify: (reference: string) => unknown = () => null) {
  const rows = new Map<string, Payment>()
  const sent: { url: string; body: Record<string, unknown> | null; auth: string | null }[] = []
  const deps: Deps = {
    key: KEY,
    returnAddress: 'https://x.supabase.co/functions/v1/payment-return',
    store: {
      recentCount: async () => rows.size,
      insert: async (p) => void rows.set(p.reference, p),
      find: async (r) => rows.get(r) ?? null,
      update: async (r, change) => { const p = rows.get(r); if (p && p.status !== 'paid') rows.set(r, { ...p, ...change }) },
    },
    fetch: (async (url: string, init: RequestInit) => {
      const body = init.body ? JSON.parse(init.body as string) : null
      sent.push({ url, body, auth: new Headers(init.headers).get('Authorization') })
      if (url.endsWith('/initialize')) return Response.json({ status: true, data: { authorization_url: 'https://checkout.paystack.com/abc', reference: body.reference } })
      const data = verify(url.split('/').pop()!)
      return data ? Response.json({ status: true, data }) : Response.json({ status: false, message: 'not found' }, { status: 400 })
    }) as typeof fetch,
  }
  const send = (handler: typeof startHandler, body: unknown) => handler(() => deps)(new Request('https://x/', { method: 'POST', body: JSON.stringify(body) }))
  const start = async () => (await (await send(startHandler, ORDER)).json()).reference as string
  const hook = (body: unknown, key = KEY) => {
    const raw = JSON.stringify(body)
    return webhookHandler(() => deps)(new Request('https://x/', { method: 'POST', body: raw, headers: { 'x-paystack-signature': createHmac('sha512', key).update(raw).digest('hex') } }))
  }
  return { rows, sent, deps, send, start, hook }
}
const good = (reference: string) => ({ reference, status: 'success', amount: 1170000, currency: 'NGN', paid_at: '2026-12-31T12:00:00Z' })

test('the server and the app use the same prices', () => {
  execFileSync(process.execPath, ['--no-warnings', 'scripts/sync-prices.mjs', '--check'])
})
test('prices sizes, extras, promo, tip and one delivery per seller', () => {
  assert.equal(priceCart(ORDER).bill.total, 11700)
  const two = { ...ORDER, lines: [LINE, { mealId: 'apple', seller: 'fresh-basket', size: 'regular', extras: [], quantity: 1 }], vehicle: 'keke', promo: true, tip: 200 }
  assert.equal(priceCart(two).bill.total, 8800 + 1000 + 2000 + 1000 + 200)
})
test('refuses carts that have been tampered with', () => {
  const bad = [{ quantity: 0 }, { quantity: -3 }, { quantity: 1.5 }, { quantity: '2' }, { mealId: 'constructor' }, { seller: 'clay-oven' }, { seller: '__proto__' }, { size: 'free' }, { extras: ['cheese', 'cheese'] }, { extras: ['gold'] }]
  for (const change of bad) assert.throws(() => priceCart({ ...ORDER, lines: [{ ...LINE, ...change }] }), JSON.stringify(change))
  for (const change of [{ lines: [] }, { lines: null }, { tip: -500 }, { vehicle: 'jet' }]) assert.throws(() => priceCart({ ...ORDER, ...change }), JSON.stringify(change))
})
test('starts a payment in kobo and keeps the secret key on the server', async () => {
  const s = setup()
  const res = await s.send(startHandler, ORDER)
  const text = await res.text()
  assert.equal(res.status, 200)
  assert.ok(!text.includes(KEY))
  assert.equal(s.sent[0].body!.amount, 1170000)
  assert.equal(s.sent[0].auth, `Bearer ${KEY}`)
  assert.ok(!JSON.stringify([...s.rows.values()]).includes('buyer@example.com'))
})
test('never charges a total the customer did not see', async () => {
  const s = setup()
  assert.equal((await s.send(startHandler, { ...ORDER, expectedTotal: 1 })).status, 409)
  assert.equal(s.sent.length, 0)
})
test('refuses bad emails, unknown return pages and floods', async () => {
  const s = setup()
  for (const change of [{ email: 'nope' }, { returnUrl: 'https://evil.example/' }, { returnUrl: 'javascript:alert(1)' }]) assert.equal((await s.send(startHandler, { ...ORDER, ...change })).status, 400)
  for (let i = 0; i < 30; i++) await s.start()
  assert.equal((await s.send(startHandler, ORDER)).status, 429)
})
test('is paid only when Paystack confirms the exact amount', async () => {
  let answer: unknown = null
  const s = setup(() => answer)
  const reference = await s.start()
  const status = async () => (await (await s.send(checkHandler, { reference })).json()).status
  assert.equal(await status(), 'pending')
  answer = { reference, status: 'abandoned' }
  assert.equal(await status(), 'pending')
  answer = { reference, status: 'failed' }
  assert.equal(await status(), 'failed')
  answer = { ...good(reference), amount: 100 }
  assert.equal(await status(), 'review')
  answer = { ...good(reference), currency: 'USD' }
  assert.equal(await status(), 'review')
  answer = good(reference)
  assert.equal(await status(), 'paid')
  answer = { reference, status: 'failed' }
  assert.equal(await status(), 'paid')
})
test('unknown references are not found', async () => {
  const s = setup(good)
  for (const reference of ['QVX-00000-00000-00000-00000', '../../balance', null]) assert.equal((await s.send(checkHandler, { reference })).status, 404)
  assert.equal(s.sent.length, 0)
})
test('believes only signed Paystack messages, and still confirms them', async () => {
  let real = false
  const s = setup((r) => (real ? good(r) : { reference: r, status: 'abandoned' }))
  const reference = await s.start()
  const event = { event: 'charge.success', data: { reference } }
  assert.equal((await s.hook(event, 'sk_test_wrong')).status, 401)
  assert.equal((await s.hook(event)).status, 200)
  assert.equal(s.rows.get(reference)!.status, 'pending')
  real = true
  await s.hook(event)
  await s.hook(event)
  assert.equal(s.rows.get(reference)!.status, 'paid')
})
test('sends the browser back to the app, and nowhere else', async () => {
  const s = setup()
  const reference = await s.start()
  const back = (r: string) => returnHandler(() => s.deps)(new Request(`https://x/?reference=${r}`))
  assert.equal((await back(reference)).headers.get('Location'), ORDER.returnUrl)
  assert.equal((await back('nope')).status, 404)
})

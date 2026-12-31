import { CATALOGUE } from './catalogue.ts'
import { addBills, billsFor, unitPrice } from './pricing.ts'

/** `review` means Paystack took a payment that does not match the order. */
export type Status = 'pending' | 'failed' | 'paid' | 'review'
export interface Payment {
  reference: string
  amount_kobo: number
  currency: string
  status: Status
  items: unknown
  return_url: string
  paid_at?: string | null
}
export interface Store {
  recentCount(sinceIso: string): Promise<number>
  insert(payment: Payment): Promise<void>
  find(reference: string): Promise<Payment | null>
  /** Never changes a payment that is already paid. */
  update(reference: string, change: Partial<Payment>): Promise<void>
}
export interface Deps {
  store: Store
  /** Paystack secret key. Lives only on the server. */
  key: string
  /** Address of the payment-return function. */
  returnAddress: string
  fetch: typeof fetch
}

/** A problem that is safe to show to the customer. */
export class Problem extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

const PAYSTACK = 'https://api.paystack.co'
const PER_MINUTE = 30
/** 80 random bits: too many to guess, and grouped so it can be read out to support. */
const REFERENCE = /^QVX(-[0-9a-f]{5}){4}$/
const newReference = () => {
  const hex = Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => n.toString(16).padStart(2, '0')).join('')
  return `QVX-${hex.match(/.{5}/g)!.join('-')}`
}
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** The app itself, Expo Go, or the preview on this computer. Anything else could send a customer to a fake page. */
const RETURN = /^(qivenexgo:\/\/|exps?:\/\/|http:\/\/localhost(:\d+)?\/)[^\s]*$/

type Json = Record<string, unknown>
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v)
const own = <T>(table: Record<string, T>, id: unknown): T | undefined => (typeof id === 'string' && Object.hasOwn(table, id) ? table[id] : undefined)

/** Works out the bill from the server's own prices. Nothing about money is taken from the phone. */
export function priceCart(body: Json) {
  const { lines, vehicle, promo, tip } = body
  if (!Array.isArray(lines) || !lines.length || lines.length > 300) throw new Problem('Your cart could not be read.')
  const extra = own(CATALOGUE.vehicles, vehicle)
  if (extra === undefined) throw new Problem('Choose a delivery vehicle.')
  if (typeof tip !== 'number' || !Number.isInteger(tip) || tip < 0 || tip > 100_000) throw new Problem('That tip is not valid.')

  const subtotals = new Map<string, number>()
  const items = lines.map((l: unknown) => {
    const line = isObject(l) ? l : {}
    const item = own(CATALOGUE.items, line.mealId)
    const menu = own(CATALOGUE.sellers, line.seller)
    if (!item || !menu?.includes(line.mealId as string)) throw new Problem('An item in your cart is no longer sold.')
    const extras = Array.isArray(line.extras) ? line.extras : []
    const known = extras.every((e) => item.extras.some((x) => x.id === e)) && new Set(extras).size === extras.length
    if (!known || !item.sizes.some((s) => s.id === line.size)) throw new Problem('A size or extra in your cart is no longer sold.')
    const quantity = line.quantity
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 100_000) throw new Problem('A quantity in your cart is not valid.')
    const each = unitPrice(item.price, item.sizes, item.extras, line.size as string, extras)
    const seller = line.seller as string
    subtotals.set(seller, (subtotals.get(seller) ?? 0) + each * quantity)
    return { seller, item: line.mealId as string, size: line.size as string, extras: extras as string[], quantity, each }
  })
  const bill = addBills(billsFor([...subtotals.values()], promo === true, CATALOGUE.deliveryFee + extra, tip))
  if (!Number.isSafeInteger(bill.total * 100)) throw new Problem('This order is too large to pay for at once.')
  return { items, bill, vehicle: vehicle as string }
}

async function paystack(deps: Deps, path: string, init: RequestInit = {}) {
  const res = await deps.fetch(PAYSTACK + path, {
    ...init,
    headers: { Authorization: `Bearer ${deps.key}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15_000),
  })
  const body = await res.json().catch(() => null)
  return { ok: res.ok && body?.status === true, code: res.status, data: body?.data, message: body?.message as string | undefined }
}

export async function startPayment(deps: Deps, body: unknown) {
  if (!isObject(body)) throw new Problem('Your cart could not be read.')
  const { email, expectedTotal, returnUrl } = body
  if (typeof email !== 'string' || email.length > 200 || !EMAIL.test(email)) throw new Problem('Enter a valid email for your receipt.')
  if (typeof returnUrl !== 'string' || returnUrl.length > 500 || !RETURN.test(returnUrl)) throw new Problem('This app cannot take payments.')
  const { items, bill, vehicle } = priceCart(body)
  // Never charge an amount the customer did not see.
  if (bill.total !== expectedTotal) throw new Problem('Prices have changed since you filled your cart. Nothing was charged.', 409)
  if ((await deps.store.recentCount(new Date(Date.now() - 60_000).toISOString())) >= PER_MINUTE) throw new Problem('Too many payments right now. Try again in a minute.', 429)

  const reference = newReference()
  const amount = bill.total * 100
  // Saved first, so a payment can never exist without a record of it.
  await deps.store.insert({ reference, amount_kobo: amount, currency: 'NGN', status: 'pending', items: { items, bill, vehicle }, return_url: returnUrl })
  const back = `${deps.returnAddress}?reference=${reference}`
  const res = await paystack(deps, '/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({ email, amount, currency: 'NGN', reference, callback_url: back, metadata: { cancel_action: back } }),
  })
  const url = res.data?.authorization_url
  if (!res.ok || typeof url !== 'string') {
    console.error('Paystack did not start the payment', res.code, res.message)
    await deps.store.update(reference, { status: 'failed' })
    throw new Problem('Paystack could not start this payment. Try again.', 502)
  }
  return { reference, url, total: bill.total }
}

/** Asks Paystack what happened and saves the answer. Returns null for a payment we did not start. */
export async function settle(deps: Deps, reference: unknown): Promise<{ reference: string; status: Status; total: number } | null> {
  if (typeof reference !== 'string' || !REFERENCE.test(reference)) return null
  const payment = await deps.store.find(reference)
  if (!payment) return null
  const answer = (status: Status) => ({ reference, status, total: payment.amount_kobo / 100 })
  if (payment.status === 'paid') return answer('paid')

  const res = await paystack(deps, `/transaction/verify/${reference}`)
  if (!res.ok) {
    // Paystack answers this way until the customer opens the page.
    if (res.code === 400 || res.code === 404) return answer(payment.status)
    throw new Problem('Paystack could not be reached. Try again.', 502)
  }
  const { status, amount, currency } = res.data ?? {}
  if (status === 'success') {
    const matches = res.data.reference === reference && amount === payment.amount_kobo && currency === payment.currency
    if (!matches) console.error('Payment does not match its order', reference)
    const result: Status = matches ? 'paid' : 'review'
    await deps.store.update(reference, { status: result, ...(matches ? { paid_at: res.data.paid_at ?? new Date().toISOString() } : {}) })
    return answer(result)
  }
  // A failed card can be followed by a good one on the same page, so this is not final.
  const result: Status = status === 'failed' || status === 'reversed' ? 'failed' : 'pending'
  if (result !== payment.status) await deps.store.update(reference, { status: result })
  return answer(result)
}

/** True only when the message was signed with our secret key, so it really came from Paystack. */
export async function signedByPaystack(key: string, raw: Uint8Array<ArrayBuffer>, signature: string | null) {
  if (!signature || !/^[0-9a-f]{128}$/i.test(signature)) return false
  const secret = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-512' }, false, ['verify'])
  const bytes = Uint8Array.from(signature.match(/../g)!, (h) => parseInt(h, 16))
  return crypto.subtle.verify('HMAC', secret, bytes, raw)
}

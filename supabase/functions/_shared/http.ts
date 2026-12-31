import { Problem, settle, signedByPaystack, startPayment, type Deps } from './payments.ts'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: CORS })
const MAX_BYTES = 200_000

type Handler = (req: Request) => Promise<Response>

/** A POST that takes and returns JSON. Unexpected errors are logged, never shown. */
const post = (deps: () => Deps, work: (deps: Deps, body: unknown) => Promise<unknown>): Handler => async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Not allowed.' }, 405)
  try {
    const text = await req.text()
    if (text.length > MAX_BYTES) throw new Problem('Your cart is too large to send.', 413)
    let body: unknown
    try {
      body = JSON.parse(text)
    } catch {
      throw new Problem('That request could not be read.')
    }
    return json(await work(deps(), body))
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status)
    console.error(e)
    return json({ error: 'Payments are not available right now.' }, 500)
  }
}

export const startHandler = (deps: () => Deps) => post(deps, startPayment)

export const checkHandler = (deps: () => Deps) => post(deps, async (d, body) => {
  const result = await settle(d, (body as { reference?: unknown } | null)?.reference)
  if (!result) throw new Problem('That payment was not found.', 404)
  return result
})

/** Paystack calls this. Any answer other than 200 makes it try again later. */
export const webhookHandler = (deps: () => Deps): Handler => async (req) => {
  if (req.method !== 'POST') return new Response('Not allowed', { status: 405 })
  try {
    const d = deps()
    const raw = new Uint8Array(await req.arrayBuffer())
    if (!(await signedByPaystack(d.key, raw, req.headers.get('x-paystack-signature')))) return new Response('Bad signature', { status: 401 })
    const event = JSON.parse(new TextDecoder().decode(raw))
    if (event?.event === 'charge.success') await settle(d, event.data?.reference)
    return new Response('ok')
  } catch (e) {
    console.error(e)
    return new Response('Try again', { status: 500 })
  }
}

/** Paystack sends the browser here afterwards, and this sends it on to the app. It proves nothing about payment. */
export const returnHandler = (deps: () => Deps): Handler => async (req) => {
  const plain = (text: string, status = 200, headers = {}) => new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...headers } })
  try {
    const reference = new URL(req.url).searchParams.get('reference') ?? ''
    const payment = await deps().store.find(reference)
    return payment ? plain('Close this page to go back to the app.', 302, { Location: payment.return_url }) : plain('Close this page to go back to the app.', 404)
  } catch (e) {
    console.error(e)
    return plain('Close this page to go back to the app.', 500)
  }
}

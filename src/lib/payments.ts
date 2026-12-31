import type { CartLine } from './pricing'

/* Both values are public. The Paystack secret key must never be in the app; it lives in Supabase. */
const address = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, '')
const key = (process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim()

/** Until a server is connected, checkout keeps using sample payments. */
export const PAYSTACK_ON = /^https:\/\/[a-z0-9-]+\.supabase\.co$|^http:\/\/localhost:\d+$/.test(address) && key.startsWith('sb_publishable_')

export type PaymentStatus = 'pending' | 'failed' | 'paid' | 'review'
export interface StartedPayment { reference: string; url: string; total: number }
export interface PaymentRequest {
  lines: Pick<CartLine, 'mealId' | 'seller' | 'size' | 'extras' | 'quantity'>[]
  vehicle: string
  promo: boolean
  tip: number
  expectedTotal: number
}

/** An error whose message can be shown as it is. */
export class PaymentError extends Error {}

async function call<T>(name: string, body: unknown): Promise<T> {
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), 25_000)
  let res: Response
  let data: unknown
  try {
    res = await fetch(`${address}/functions/v1/${name}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: key },
      body: JSON.stringify(body),
      signal: stop.signal,
    })
    data = await res.json()
  } catch {
    throw new PaymentError('The payment service could not be reached. Check your internet and try again.')
  } finally {
    clearTimeout(timer)
  }
  if (!res.ok) throw new PaymentError((data as { error?: string } | null)?.error ?? 'Payments are not available right now.')
  return data as T
}

export const startPayment = (request: PaymentRequest & { email: string; returnUrl: string }) => call<StartedPayment>('start-payment', request)
export const checkPayment = async (reference: string) => (await call<{ status: PaymentStatus }>('check-payment', { reference })).status

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const isEmail = (text: string) => EMAIL.test(text.trim())

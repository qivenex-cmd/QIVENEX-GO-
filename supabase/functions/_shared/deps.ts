import type { Deps, Payment, Store } from './payments.ts'

declare const Deno: { env: { get(name: string): string | undefined } }

const need = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`${name} is not set`)
  return value
}

/** Supabase gives functions this key itself: a list on newer projects, a single key on older ones. */
function databaseKey() {
  const list = Deno.env.get('SUPABASE_SECRET_KEYS')
  const key = list ? (JSON.parse(list) as Record<string, string>).default : undefined
  return key ?? need('SUPABASE_SERVICE_ROLE_KEY')
}

function paymentsTable(url: string, key: string): Store {
  const call = async (query: string, init: RequestInit = {}) => {
    const res = await fetch(`${url}/rest/v1/payments${query}`, {
      ...init,
      // Older keys are tokens and must also be sent as one.
      headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    })
    if (!res.ok) throw new Error(`Database answered ${res.status}: ${await res.text()}`)
    return res
  }
  const by = (reference: string) => `reference=eq.${encodeURIComponent(reference)}`
  return {
    recentCount: async (since) => ((await (await call(`?select=reference&created_at=gte.${encodeURIComponent(since)}&limit=100`)).json()) as unknown[]).length,
    insert: async (payment) => void (await call('', { method: 'POST', body: JSON.stringify(payment) })),
    find: async (reference) => ((await (await call(`?select=*&${by(reference)}`)).json()) as Payment[])[0] ?? null,
    update: async (reference, change) => void (await call(`?${by(reference)}&status=neq.paid`, { method: 'PATCH', body: JSON.stringify(change) })),
  }
}

export function deps(): Deps {
  const key = need('PAYSTACK_SECRET_KEY')
  // The shops and prices are samples, so real money must never be taken. Remove only when real sellers are in place.
  if (!key.startsWith('sk_test_')) throw new Error('Only a Paystack TEST key (sk_test_...) is allowed')
  const url = need('SUPABASE_URL')
  return { key, fetch, store: paymentsTable(url, databaseKey()), returnAddress: `${url}/functions/v1/payment-return` }
}

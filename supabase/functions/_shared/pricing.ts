// Copied from the app by `npm run payments:sync`. Do not edit here.
export interface Option {
  id: string
  name: string
  price: number
}

export interface CartLine {
  key: string
  mealId: string
  size: string
  extras: string[]
  quantity: number
  /** Who sells it. One cart can hold items from many sellers. */
  seller?: string
}

export const DELIVERY_FEE = 700
export const PROMO = { code: 'DEMO20', rate: 0.2 }

export const naira = (amount: number) => `₦${amount.toString().replace(/\B(?=(\d{3})+$)/g, ',')}`

/** The same meal with the same choices is one cart line, whatever order the extras were picked in. */
export const lineKey = (mealId: string, size: string, extras: string[]) =>
  [mealId, size, ...[...extras].sort()].join('|')

export function unitPrice(base: number, sizes: Option[], extras: Option[], size: string, chosen: string[]) {
  const sizePrice = sizes.find((s) => s.id === size)?.price ?? 0
  return extras.filter((e) => chosen.includes(e.id)).reduce((sum, e) => sum + e.price, base + sizePrice)
}

/** The discount applies to food only, never to delivery or the rider's tip. */
export function totals(subtotal: number, promoApplied: boolean, deliveryFee = DELIVERY_FEE, riderTip = 0) {
  const discount = promoApplied ? Math.round(subtotal * PROMO.rate) : 0
  const delivery = subtotal > 0 ? deliveryFee : 0
  const tip = subtotal > 0 ? riderTip : 0
  return { subtotal, discount, delivery, tip, total: subtotal - discount + delivery + tip }
}
export type BillTotals = ReturnType<typeof totals>

/** At least one, with no upper limit. */
export const wholeQuantity = (n: number) => Math.max(1, Math.floor(n))

/** Each seller prepares its own order, so a cart is split by seller, in the order they were first added. */
export function splitBySeller(cart: CartLine[]): { seller: string; lines: CartLine[] }[] {
  const groups = new Map<string, CartLine[]>()
  for (const l of cart) groups.set(l.seller ?? '', [...(groups.get(l.seller ?? '') ?? []), l])
  return [...groups].map(([seller, lines]) => ({ seller, lines }))
}
/** One bill per seller. Each pays its own delivery; the tip is counted once. */
export const billsFor = (subtotals: number[], promoApplied: boolean, deliveryFee: number, riderTip: number): BillTotals[] =>
  subtotals.map((s, i) => totals(s, promoApplied, deliveryFee, i === 0 ? riderTip : 0))
export const addBills = (bills: BillTotals[]): BillTotals =>
  bills.reduce((a, b) => ({ subtotal: a.subtotal + b.subtotal, discount: a.discount + b.discount, delivery: a.delivery + b.delivery, tip: a.tip + b.tip, total: a.total + b.total }), totals(0, false))

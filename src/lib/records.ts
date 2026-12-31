import { RULES, type Rule } from './rules.ts'

/** A line in one of a business's own books: a supplier, a shift, a repair. */
export interface Rec { id: string; status: string; data: Record<string, string> }
export interface RecordField { key: string; label: string; rule?: Rule; options?: string[] }

/** Messages for every field that is not filled in properly. Empty means it can be saved. */
export function recordErrors(fields: RecordField[], data: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const f of fields) {
    const value = data[f.key] ?? ''
    const problem = f.options ? (f.options.includes(value) ? null : 'Choose one to continue.') : RULES[f.rule ?? 'text'](value)
    if (problem) out[f.key] = problem
  }
  return out
}

/** Adds up the money field, if the book has one. */
export function recordTotal(fields: RecordField[], list: Rec[]): number | null {
  const money = fields.find((f) => f.rule === 'amount')
  return money ? list.reduce((n, r) => n + Number(r.data[money.key] ?? 0), 0) : null
}

/** What is left after an order is packed. Never below zero. */
export const afterPacking = (have: number, packed: number) => Math.max(0, have - packed)
export const LOW_STOCK = 5

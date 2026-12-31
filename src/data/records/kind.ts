import type { IconName } from '../../components/ui/controls'
import type { Rec, RecordField } from '../../lib/records'

/** One of a business's own books. Each gives three screens: the list, one entry, and a form to add. */
export interface RecordKind {
  title: string
  /** What one entry is called, in lower case. */
  one: string
  icon: IconName
  about: string
  /** The first field names the entry. */
  fields: RecordField[]
  /** Where an entry can stand. The first is used for new entries. */
  states: string[]
  /** The state that needs someone to act. */
  alert?: string
  seed: Rec[]
}
export type Books = Record<string, RecordKind>
export type BusinessPortal = 'kitchen' | 'shop' | 'barber' | 'rider' | 'admin'

/** DEMO DATA. Turns short rows into sample entries: [state, ...field values]. */
export function book(kind: Omit<RecordKind, 'seed'>, rows: string[][]): RecordKind {
  return { ...kind, seed: rows.map(([status, ...values], i) => ({ id: `s${i + 1}`, status, data: Object.fromEntries(kind.fields.map((f, n) => [f.key, values[n] ?? ''])) })) }
}
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

import { dayFrom } from './bookings.ts'

/* What the app keeps on the phone, so it works with no internet and carries on where you left off. */

/** Raise this when the shape of saved data changes. Older saves are then ignored. */
const VERSION = 1
interface Dated { day: string }
type Snapshot = Record<string, unknown> & { bookings?: Dated[]; draft?: Dated; role?: unknown }

export const pack = (state: Snapshot, now: Date) =>
  // The admin portal always asks for its password and code again.
  JSON.stringify({ version: VERSION, at: now.getTime(), state: state.role === 'admin' ? { ...state, role: null, mail: null } : state })

/** Returns nothing when there is no usable save, so the app starts fresh. "Tomorrow" is turned into the right day. */
export function unpack(text: string | null, now: Date): Snapshot | null {
  if (!text) return null
  try {
    const saved = JSON.parse(text)
    if (saved?.version !== VERSION || !saved.state || typeof saved.state !== 'object') return null
    const move = <D extends Dated>(x: D): D => ({ ...x, day: dayFrom(x.day, new Date(saved.at), now) })
    const { bookings, draft } = saved.state as Snapshot
    return { ...saved.state, ...(bookings && { bookings: bookings.map(move) }), ...(draft && { draft: { ...move(draft), time: '' } }) }
  } catch {
    return null
  }
}

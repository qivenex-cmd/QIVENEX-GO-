export type BookingStatus = 'requested' | 'confirmed' | 'started' | 'done' | 'cancelled'
export interface Slot { barberId: string; day: string; time: string; status: BookingStatus }

export const TIMES = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM']
export const BOOKING_LABEL: Record<BookingStatus, string> = { requested: 'Waiting for shop', confirmed: 'Confirmed', started: 'In the chair', done: 'Finished', cancelled: 'Cancelled' }
const FLOW: BookingStatus[] = ['requested', 'confirmed', 'started', 'done']
const MOVE: Partial<Record<BookingStatus, string>> = { requested: 'Accept booking', confirmed: 'Start service', started: 'Finish service' }

export const shopMove = (s: BookingStatus) => MOVE[s] ?? null
export const nextBooking = (s: BookingStatus): BookingStatus | null => FLOW[FLOW.indexOf(s) + 1] && s !== 'cancelled' ? FLOW[FLOW.indexOf(s) + 1] : null
/** Bookings can change until the customer is in the chair. */
export const canChange = (s: BookingStatus) => s === 'requested' || s === 'confirmed'
export const isUpcoming = (s: BookingStatus) => s !== 'done' && s !== 'cancelled'
/** One barber, one customer at a time. Cancelled and finished bookings free the slot. */
export const slotTaken = (all: Slot[], barberId: string, day: string, time: string) =>
  all.some((b) => b.barberId === barberId && b.day === day && b.time === time && isUpcoming(b.status))
export const freeTimes = (all: Slot[], barberId: string, day: string) => TIMES.filter((t) => !slotTaken(all, barberId, day, t))

/** Tomorrow and the four days after. Same-day visits use the queue instead. */
export function bookingDays(from: Date): string[] {
  return Array.from({ length: 5 }, (_, i) => {
    if (i === 0) return 'Tomorrow'
    const d = new Date(from)
    d.setDate(d.getDate() + i + 1)
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.getDate()
  })
}

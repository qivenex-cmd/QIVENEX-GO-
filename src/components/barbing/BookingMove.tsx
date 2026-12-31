import { shopMove } from '../../lib/bookings'
import { useApp, type Booking } from '../../state/app'
import { PrimaryButton } from '../ui/controls'

export function BookingMove({ booking: b }: { booking: Booking }) {
  const { advanceBooking } = useApp()
  const move = shopMove(b.status)
  return move ? <PrimaryButton label={move} onPress={() => advanceBooking(b.ref)} /> : null
}

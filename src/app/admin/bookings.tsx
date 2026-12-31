import { View } from 'react-native'
import { BookingTag } from '../../components/barbing/booking'
import { GlassButton, Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { serviceById, shopById } from '../../data/barbing'
import { canChange } from '../../lib/bookings'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function AdminBookings() {
  const { bookings, cancelBooking } = useApp()
  return (
    <Screen>
      <Header title="Barbing bookings" />
      <View style={{ gap: 12 }}>
        {bookings.map((b) => (
          <Glass key={b.ref} radius={22} style={{ padding: 16, gap: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T weight="semi">{b.ref}</T><BookingTag status={b.status} /></View>
            <T>{serviceById(b.serviceId)?.name} for {b.customer}</T>
            <T size="small" tint={color.soft}>{shopById(b.shopId)?.name}, {b.day} at {b.time}</T>
            {canChange(b.status) && <GlassButton label={`Cancel ${b.ref}`} onPress={() => cancelBooking(b.ref, 'admin')} />}
          </Glass>
        ))}
      </View>
    </Screen>
  )
}

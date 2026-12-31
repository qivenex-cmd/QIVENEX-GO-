import { View } from 'react-native'
import { BookingPage, BookingTag } from '../../../components/barbing/booking'
import { BookingMove } from '../../../components/barbing/BookingMove'
import { GlassButton, Header } from '../../../components/ui/controls'
import { Missing } from '../../../components/ui/Missing'
import { Facts } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { barberById, serviceById } from '../../../data/barbing'
import { canChange } from '../../../lib/bookings'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { wordsAt } from '../../../components/barbing/useHair'

export default function Page() {
  const { cancelBooking, values, salon } = useApp()
  return (
    <BookingPage>
      {(b) => b.shopId !== salon.id ? <Missing what="Booking" /> : (
        <Screen>
          <Header title={b.ref} />
          <View style={{ gap: 16 }}>
            <View style={{ alignItems: 'center' }}><BookingTag status={b.status} /></View>
            <Facts rows={[['Customer', b.customer], ['Service', serviceById(b.serviceId)?.name ?? ''], [wordsAt(salon.id).person, barberById(b.barberId)?.name ?? ''], ['When', `${b.day} at ${b.time}`], ['Where', b.place === 'home' ? 'Customer’s place' : 'At the shop'], ['Price', naira(b.price)]]} />
            {b.mine && (values.clipper || values.hairType || values.hairNote) ? <Facts rows={[salon.for === 'men' ? ['Guard', String(values.clipper ?? 'Not set')] : ['Hair now', String(values.hairType ?? 'Not set')], ['Note', String(values.hairNote || 'None')]]} /> : null}
            <BookingMove booking={b} />
            {canChange(b.status) && <GlassButton label="Decline booking" onPress={() => cancelBooking(b.ref, 'the shop')} />}
          </View>
        </Screen>
      )}
    </BookingPage>
  )
}

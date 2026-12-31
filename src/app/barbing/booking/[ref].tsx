import { router } from 'expo-router'
import { View } from 'react-native'
import { BookingPage, BookingTag } from '../../../components/barbing/booking'
import { GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Facts, LinkList } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { barberById, serviceById, shopById } from '../../../data/barbing'
import { canChange } from '../../../lib/bookings'
import { naira } from '../../../lib/pricing'

export default function Page() {
  return (
    <BookingPage>
      {(b) => (
        <Screen>
          <Header title={b.ref} />
          <View style={{ gap: 16 }}>
            <View style={{ alignItems: 'center' }}><BookingTag status={b.status} /></View>
            <Facts rows={[['Service', serviceById(b.serviceId)?.name ?? ''], ['When', `${b.day} at ${b.time}`], ['Shop', shopById(b.shopId)?.name ?? ''], ['Barber', barberById(b.barberId)?.name ?? ''], ['Where', b.place === 'home' ? 'At your place' : 'At the shop'], ['Price', naira(b.price)]]} />
            {canChange(b.status) && <PrimaryButton label="Move booking" icon="calendar" onPress={() => router.push(`/barbing/reschedule/${b.ref}`)} />}
            {canChange(b.status) && <GlassButton label="Cancel booking" onPress={() => router.push('/barbing/cancel')} />}
            {b.status === 'done' && <PrimaryButton label="Rate your cut" icon="star" onPress={() => router.push('/barbing/rate')} />}
            <LinkList items={[{ icon: 'storefront', label: 'About the shop', href: `/barbing/shop/${b.shopId}` }, { icon: 'person', label: 'About your barber', href: `/barbing/barber/${b.barberId}` }, { icon: 'water', label: 'Aftercare tips', href: '/barbing/aftercare' }]} />
          </View>
        </Screen>
      )}
    </BookingPage>
  )
}

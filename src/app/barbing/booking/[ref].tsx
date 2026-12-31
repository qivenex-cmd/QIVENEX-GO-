import { router } from 'expo-router'
import { View } from 'react-native'
import { BookingPage, BookingTag } from '../../../components/barbing/booking'
import { GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Facts, LinkList } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { barberById, serviceById, shopById } from '../../../data/barbing'
import { canChange } from '../../../lib/bookings'
import { naira } from '../../../lib/pricing'
import { wordsAt } from '../../../components/barbing/useHair'

export default function Page() {
  return (
    <BookingPage>
      {(b) => (
        <Screen>
          <Header title={b.ref} />
          <View style={{ gap: 16 }}>
            <View style={{ alignItems: 'center' }}><BookingTag status={b.status} /></View>
            <Facts rows={[['Style', serviceById(b.serviceId)?.name ?? ''], ['When', `${b.day} at ${b.time}`], [wordsAt(b.shopId).place, shopById(b.shopId)?.name ?? ''], [wordsAt(b.shopId).person, barberById(b.barberId)?.name ?? ''], ['Where', b.place === 'home' ? 'At your place' : `At the ${wordsAt(b.shopId).place.toLowerCase()}`], ['Price', naira(b.price)]]} />
            {canChange(b.status) && <PrimaryButton label="Move booking" icon="calendar" onPress={() => router.push(`/barbing/reschedule/${b.ref}`)} />}
            {canChange(b.status) && <GlassButton label="Cancel booking" onPress={() => router.push('/barbing/cancel')} />}
            {b.status === 'done' && <PrimaryButton label="Rate your visit" icon="star" onPress={() => router.push('/barbing/rate')} />}
            <LinkList items={[{ icon: 'storefront', label: `About the ${wordsAt(b.shopId).place.toLowerCase()}`, href: `/barbing/shop/${b.shopId}` }, { icon: 'person', label: `About your ${wordsAt(b.shopId).person.toLowerCase()}`, href: `/barbing/barber/${b.barberId}` }, { icon: 'water', label: 'Aftercare tips', href: '/barbing/aftercare' }]} />
          </View>
        </Screen>
      )}
    </BookingPage>
  )
}

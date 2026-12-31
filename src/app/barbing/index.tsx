import { router } from 'expo-router'
import { ScrollView } from 'react-native'
import { BookingCard } from '../../components/barbing/booking'
import { PrimaryButton } from '../../components/ui/controls'
import { PhotoCard } from '../../components/ui/PhotoCard'
import { Heading } from '../../components/ui/pieces'
import { ServiceHome, strip } from '../../components/shopping/ServiceHome'
import { SERVICES, SHOPS } from '../../data/barbing'
import { isUpcoming } from '../../lib/bookings'
import { naira } from '../../lib/pricing'
import { useApp } from '../../state/app'

export default function Barbing() {
  const { myBookings, servicePrice, photoOf } = useApp()
  const next = myBookings.find((b) => isUpcoming(b.status))
  return (
    <ServiceHome path="/barbing" portal="barbing" title="Fresh cut," accent="booked in a minute." search="Search styles and services" searchHref="/barbing/services">
      {next ? <><Heading title="Your next visit" /><BookingCard booking={next} href={`/barbing/booking/${next.ref}`} /></> : <PrimaryButton label="Book a chair" icon="calendar" onPress={() => router.push('/barbing/book/service')} />}
      <Heading title="Services" action="See all" onAction={() => router.push('/barbing/services')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={strip.bleed} contentContainerStyle={strip.inner}>
        {SERVICES.map((s) => <PhotoCard key={s.id} photo={s.photo} title={s.name} note={naira(servicePrice(s.id))} href={`/barbing/service/${s.id}`} width={150} height={180} />)}
      </ScrollView>
      <Heading title="Shops near you" action="See all" onAction={() => router.replace('/barbing/shops')} />
      {SHOPS.slice(0, 2).map((s) => <PhotoCard key={s.id} photo={photoOf(s)} title={s.name} note={`${s.rating} sample rating, ${s.distance}`} href={`/barbing/shop/${s.id}`} />)}
    </ServiceHome>
  )
}

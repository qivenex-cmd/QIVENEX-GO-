import { useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { BookingCard } from '../../../components/barbing/booking'
import { Header } from '../../../components/ui/controls'
import { Missing } from '../../../components/ui/Missing'
import { Avatar } from '../../../components/orders/OrderBits'
import { Facts, Heading, LinkList } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { barberById } from '../../../data/barbing'
import { isUpcoming } from '../../../lib/bookings'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'
import { wordsAt } from '../../../components/barbing/useHair'

export default function StaffPage() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { bookings, salon } = useApp()
  const b = barberById(id)
  if (!b || b.shopId !== salon.id) return <Missing what="Barber" />
  const mine = bookings.filter((x) => x.barberId === id)
  const next = mine.filter((x) => isUpcoming(x.status))
  const done = mine.filter((x) => x.status === 'done')
  return (
    <Screen>
      <Header title={wordsAt(salon.id).person} />
      <View style={{ gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 10 }}><Avatar name={b.name} size={92} /><T size="title" weight="bold">{b.name}</T><T tint={color.soft}>{b.skill}</T></View>
        <Facts rows={[['Coming up', String(next.length)], ['Finished (sample)', String(done.length)], ['Brought in (sample)', naira(done.reduce((n, x) => n + x.price, 0))], ['Experience', `${b.years} years`]]} />
        <Heading title="Coming up" />
        {next.map((x) => <BookingCard key={x.ref} booking={x} showCustomer href={`/barber/booking/${x.ref}`} />)}
        {next.length === 0 && <T tint={color.soft}>No bookings yet.</T>}
        <LinkList items={[{ icon: 'calendar', label: 'Calendar', href: '/barber/calendar' }, { icon: 'sunny', label: 'Days off', href: '/barber/daysoff' }]} />
      </View>
    </Screen>
  )
}

import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { BookingCard } from '../../components/barbing/booking'
import { Empty, Header, PrimaryButton } from '../../components/ui/controls'
import { Chips } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { TabBar } from '../../components/ui/TabBar'
import { isUpcoming } from '../../lib/bookings'
import { useHair } from '../../components/barbing/useHair'
import { useApp } from '../../state/app'

export default function Bookings() {
  const { myBookings } = useApp()
  const { words } = useHair()
  const [view, setView] = useState('Upcoming')
  const list = myBookings.filter((b) => isUpcoming(b.status) === (view === 'Upcoming'))
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="barbing" active="/barbing/bookings" blur={target} />}>
      <Header title="My bookings" />
      <View style={{ gap: 14, flex: 1 }}>
        <Chips options={['Upcoming', 'Past']} value={view} onChange={setView} />
        {list.map((b) => <BookingCard key={b.ref} booking={b} href={`/barbing/booking/${b.ref}`} />)}
        {list.length === 0 ? (
          <Empty icon="calendar-outline" title={view === 'Upcoming' ? 'No visits booked' : 'No past visits'} body="Your hair bookings show here." action={words.book} onAction={() => router.push('/barbing/book/service')} />
        ) : (
          <PrimaryButton label="Book another" onPress={() => router.push('/barbing/book/service')} />
        )}
      </View>
    </Screen>
  )
}

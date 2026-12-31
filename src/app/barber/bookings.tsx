import { useState } from 'react'
import { View } from 'react-native'
import { BookingCard } from '../../components/barbing/booking'
import { BookingMove } from '../../components/barbing/BookingMove'
import { Empty, Header } from '../../components/ui/controls'
import { Chips } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { TabBar } from '../../components/ui/TabBar'
import { isUpcoming } from '../../lib/bookings'
import { MY_BARBERSHOP, useApp } from '../../state/app'

export default function BarberBookings() {
  const { bookings } = useApp()
  const [view, setView] = useState('Open')
  const list = bookings.filter((b) => b.shopId === MY_BARBERSHOP && isUpcoming(b.status) === (view === 'Open'))
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="barber" active="/barber/bookings" blur={target} />}>
      <Header title="Bookings" />
      <View style={{ gap: 14, flex: 1 }}>
        <Chips options={['Open', 'Past']} value={view} onChange={setView} />
        {list.map((b) => <BookingCard key={b.ref} booking={b} showCustomer href={`/barber/booking/${b.ref}`}>{view === 'Open' && <BookingMove booking={b} />}</BookingCard>)}
        {list.length === 0 && <Empty icon="calendar-outline" title="Nothing here" body="Bookings made in the customer app show here." action="Switch view" onAction={() => setView(view === 'Open' ? 'Past' : 'Open')} />}
      </View>
    </Screen>
  )
}

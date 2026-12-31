import { View } from 'react-native'
import { BookingCard } from '../../components/barbing/booking'
import { Header } from '../../components/ui/controls'
import { Heading, Stats } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { barberSales } from '../../data/specs/barber'
import { naira } from '../../lib/pricing'
import { MY_BARBERSHOP, useApp } from '../../state/app'
import { color } from '../../theme'

export default function BarberEarnings() {
  const app = useApp()
  const done = app.bookings.filter((b) => b.shopId === MY_BARBERSHOP && b.status === 'done')
  return (
    <Screen>
      <Header title="Earnings" />
      <View style={{ gap: 14 }}>
        <Stats items={[{ value: naira(barberSales(app)), label: 'Finished cuts (sample)' }, { value: String(done.length), label: 'People served' }]} />
        <Heading title="Finished" />
        {done.map((b) => <BookingCard key={b.ref} booking={b} showCustomer href={`/barber/booking/${b.ref}`} />)}
        {done.length === 0 && <T tint={color.soft}>Finished cuts show here.</T>}
      </View>
    </Screen>
  )
}

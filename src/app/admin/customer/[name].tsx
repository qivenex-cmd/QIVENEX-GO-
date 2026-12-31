import { useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { BookingTag } from '../../../components/barbing/booking'
import { Header } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Missing } from '../../../components/ui/Missing'
import { Facts, Heading, OrderCard } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { serviceById } from '../../../data/barbing'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function AdminCustomer() {
  const { name } = useLocalSearchParams<{ name: string }>()
  const app = useApp()
  const orders = app.orders.filter((o) => o.customer === name)
  const bookings = app.bookings.filter((b) => b.customer === name)
  if (!orders.length && !bookings.length) return <Missing what="Customer" />
  const issues = app.issues.filter((i) => orders.some((o) => o.ref === i.orderRef))
  return (
    <Screen>
      <Header title={name} />
      <View style={{ gap: 14 }}>
        <Facts rows={[['Orders', String(orders.length)], ['Bookings', String(bookings.length)], ['Issues', String(issues.length)], ['Spent on orders (sample)', naira(orders.filter((o) => o.stage === 'received').reduce((n, o) => n + o.bill.total, 0))]]} />
        {orders.length > 0 && <Heading title="Orders" />}
        {orders.map((o) => <OrderCard key={o.ref} order={o} href={`/admin/order/${o.ref}`} />)}
        {bookings.length > 0 && <Heading title="Bookings" />}
        {bookings.map((b) => <Glass key={b.ref} radius={22} style={{ padding: 16, gap: 8 }}><T weight="semi">{serviceById(b.serviceId)?.name}</T><T tint={color.soft}>{b.day} at {b.time}</T><View style={{ alignItems: 'flex-start' }}><BookingTag status={b.status} /></View></Glass>)}
      </View>
    </Screen>
  )
}

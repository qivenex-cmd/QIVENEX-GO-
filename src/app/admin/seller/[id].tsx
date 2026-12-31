import { useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Food, Header, PrimaryButton } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Avatar } from '../../../components/orders/OrderBits'
import { T } from '../../../components/ui/T'
import { color } from '../../../theme'
import { Missing } from '../../../components/ui/Missing'
import { Facts, LinkList } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { shopById } from '../../../data/barbing'
import { restaurantById } from '../../../data/restaurants'
import { sellerSales } from '../../../data/specs/kitchen'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'

export default function SellerDetails() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const app = useApp()
  const store = restaurantById(id)
  const s = store ?? shopById(id)
  if (!s) return <Missing what="Seller" />
  const paused = app.closed.includes(id)
  const jobs = store ? app.orders.filter((o) => o.restaurantId === id).length : app.bookings.filter((b) => b.shopId === id).length
  const sales = store ? sellerSales(app, id) : app.bookings.filter((b) => b.shopId === id && b.status === 'done').reduce((n, b) => n + b.price, 0)
  return (
    <Screen>
      <Header title={s.name} />
      <View style={{ gap: 16 }}>
        <Glass radius={26}><Food source={app.photoOf(s)} size={200} fit="cover" style={{ width: '100%' }} /></Glass>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Avatar name="Demo Owner" size={64} photo={app.photos[`owner:${id}`]} /><T tint={color.soft} style={{ flex: 1 }}>{app.photos[`owner:${id}`] ? 'Photo added by the owner.' : 'The owner has not added a photo.'}</T></View>
        <Facts rows={[['Area', s.area], ['Status', paused ? 'Paused' : 'Open'], [store ? 'Orders' : 'Bookings', String(jobs)], ['Completed sales (sample)', naira(sales)]]} />
        <PrimaryButton label={paused ? 'Open this seller' : 'Pause this seller'} onPress={() => app.toggleClosed(id, 'admin')} />
        <LinkList items={[{ icon: 'clipboard', label: 'Quality visits', href: '/admin/inspections' }, { icon: 'swap-vertical', label: 'Settlements', href: '/admin/settlements' }]} />
      </View>
    </Screen>
  )
}

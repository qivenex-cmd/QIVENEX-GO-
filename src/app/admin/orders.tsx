import { useState } from 'react'
import { View } from 'react-native'
import { Empty, Header } from '../../components/ui/controls'
import { Chips, OrderCard } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { TabBar } from '../../components/ui/TabBar'
import { restaurantById } from '../../data/restaurants'
import { isOpen } from '../../lib/orders'
import { useApp } from '../../state/app'

export default function AdminOrders() {
  const { orders } = useApp()
  const [view, setView] = useState('All')
  const list = orders.filter((o) => view === 'All' || (view === 'Open' ? isOpen(o.stage) : restaurantById(o.restaurantId)?.kind === (view === 'Food' ? 'food' : 'market')))
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="admin" active="/admin/orders" blur={target} />}>
      <Header title="Orders" />
      <View style={{ gap: 14 }}>
        <Chips options={['All', 'Open', 'Food', 'Market']} value={view} onChange={setView} />
        {list.map((o) => <OrderCard key={o.ref} order={o} href={`/admin/order/${o.ref}`} />)}
        {list.length === 0 && <Empty icon="receipt-outline" title="No orders" body="Try another filter." action="Show all" onAction={() => setView('All')} />}
      </View>
    </Screen>
  )
}

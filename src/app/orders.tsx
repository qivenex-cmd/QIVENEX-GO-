import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Empty, Header, PrimaryButton } from '../components/ui/controls'
import { Chips, OrderCard } from '../components/ui/pieces'
import { Screen } from '../components/ui/Screen'
import { isOpen } from '../lib/orders'
import { useApp } from '../state/app'

export default function Orders() {
  const { myOrders } = useApp()
  const [view, setView] = useState('All')
  const list = myOrders.filter((o) => (view === 'Open' ? isOpen(o.stage) : view === 'Past' ? !isOpen(o.stage) : true))
  return (
    <Screen>
      <Header title="My orders" />
      {myOrders.length === 0 ? (
        <Empty icon="receipt-outline" title="No orders yet" body="Orders you place in this demo appear here." action="Browse meals" onAction={() => router.dismissTo('/home')} />
      ) : (
        <View style={{ gap: 14, flex: 1 }}>
          <Chips options={['All', 'Open', 'Past']} value={view} onChange={setView} />
          {list.map((o) => (
            <OrderCard key={o.ref} order={o} href={`/order/${o.ref}`}>
              {isOpen(o.stage) && <PrimaryButton label="Track order" icon="navigate" onPress={() => router.push(`/track/${o.ref}`)} />}
            </OrderCard>
          ))}
          {list.length === 0 && <Empty icon="receipt-outline" title={`No ${view.toLowerCase()} orders`} body="Try another filter." action="Show all" onAction={() => setView('All')} />}
        </View>
      )}
    </Screen>
  )
}

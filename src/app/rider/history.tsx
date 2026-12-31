import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { OrderCard } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { MY_RIDER, useApp } from '../../state/app'

export default function RiderHistory() {
  const { orders } = useApp()
  return (
    <Screen>
      <Header title="Past deliveries" />
      <View style={{ gap: 14 }}>{orders.filter((o) => o.rider === MY_RIDER && o.stage === 'received').map((o) => <OrderCard key={o.ref} order={o} amount={o.bill.delivery + o.bill.tip} href={`/rider/pay/${o.ref}`} />)}</View>
    </Screen>
  )
}

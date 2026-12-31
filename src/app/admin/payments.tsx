import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Facts, Heading, Stats } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { PAYSTACK_ON } from '../../lib/payments'
import { naira } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { color } from '../../theme'

const PAID = { card: 'Card', transfer: 'Transfer', wallet: 'Wallet', paystack: 'Paystack test' }

export default function Payments() {
  const { orders } = useApp()
  const kept = orders.filter((o) => o.stage !== 'cancelled')
  const back = orders.filter((o) => o.stage === 'cancelled')
  const sum = (list: typeof orders) => naira(list.reduce((n, o) => n + o.bill.total, 0))
  return (
    <Screen>
      <Header title="Payments" />
      <View style={{ gap: 16 }}>
        <Stats items={[{ value: sum(kept), label: 'Order value (sample)' }, { value: sum(back), label: 'Cancelled (sample)' }]} />
        <Heading title="By order" />
        <Facts rows={orders.map((o) => [`${o.ref}, ${PAID[o.payment]}`, o.stage === 'cancelled' ? 'Returned' : naira(o.bill.total)])} />
        <T size="small" tint={color.soft} center>{PAYSTACK_ON ? 'Paystack is connected in test mode. No real money moves.' : 'No payment provider is connected.'}</T>
      </View>
    </Screen>
  )
}

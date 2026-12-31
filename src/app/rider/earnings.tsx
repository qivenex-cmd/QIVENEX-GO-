import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Heading, LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { TabBar } from '../../components/ui/TabBar'
import { riderEarnings } from '../../data/specs/rider'
import { naira } from '../../lib/pricing'
import { MY_RIDER, useApp } from '../../state/app'

export default function Earnings() {
  const app = useApp()
  const done = app.orders.filter((o) => o.rider === MY_RIDER && o.stage === 'received')
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="rider" active="/rider/earnings" blur={target} />}>
      <Header title="Earnings" />
      <View style={{ gap: 16 }}>
        <Glass tone="warm" radius={28} style={{ padding: 24, gap: 6 }}><T tint="#F1DCCB">Earned (sample)</T><T size="hero" weight="bold">{naira(riderEarnings(app))}</T><T size="small" tint="#F1DCCB">Delivery fees and tips. The real split must be agreed.</T></Glass>
        <Heading title="Deliveries" />
        {done.length > 0 ? <LinkList items={done.map((o) => ({ icon: 'receipt', label: o.ref, hint: naira(o.bill.delivery + o.bill.tip), href: `/rider/pay/${o.ref}` }))} /> : <T>Finished deliveries show here.</T>}
        <LinkList items={[{ icon: 'cash', label: 'Cash out', href: '/rider/cash-out' }, { icon: 'time', label: 'Past deliveries', href: '/rider/history' }]} />
      </View>
    </Screen>
  )
}

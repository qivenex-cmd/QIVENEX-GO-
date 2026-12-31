import { View } from 'react-native'
import { Header } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Missing } from '../../../components/ui/Missing'
import { OrderPage } from '../../../components/orders/OrderPage'
import { Facts, LinkList } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { restaurantById } from '../../../data/restaurants'
import { vehicleById } from '../../../data/vehicles'
import { naira } from '../../../lib/pricing'
import { MY_RIDER } from '../../../state/app'

export default function Page() {
  return (
    <OrderPage>
      {(o) => o.rider !== MY_RIDER ? <Missing what="Payment" /> : (
        <Screen>
          <Header title="Your pay" />
          <View style={{ gap: 16 }}>
            <Glass tone="warm" radius={28} style={{ padding: 24, gap: 6 }}><T tint="#F1DCCB">{o.stage === 'received' ? 'Earned (sample)' : 'You will earn (sample)'}</T><T size="hero" weight="bold">{naira(o.bill.delivery + o.bill.tip)}</T></Glass>
            <Facts rows={[['Order', o.ref], ['Delivery fee', naira(o.bill.delivery)], ['Tip', naira(o.bill.tip)], ['Collected from', restaurantById(o.restaurantId)?.name ?? ''], ['Vehicle', vehicleById(o.vehicle).name]]} />
            <LinkList items={[{ icon: 'receipt', label: 'Delivery details', href: `/rider/job/${o.ref}` }, { icon: 'help-buoy', label: 'Pay looks wrong', href: '/rider/support' }]} />
          </View>
        </Screen>
      )}
    </OrderPage>
  )
}

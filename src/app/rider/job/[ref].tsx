import { router } from 'expo-router'
import { View } from 'react-native'
import { GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { OrderPage } from '../../../components/orders/OrderPage'
import { Facts, StageTag } from '../../../components/ui/pieces'
import { StillMap } from '../../../components/orders/StillMap'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { restaurantById } from '../../../data/restaurants'
import { vehicleById } from '../../../data/vehicles'
import { isOpen } from '../../../lib/orders'
import { naira } from '../../../lib/pricing'
import { MY_RIDER, useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function Page() {
  const { assignRider } = useApp()
  return (
    <OrderPage>
      {(o) => {
        const seller = restaurantById(o.restaurantId)!
        const mine = o.rider === MY_RIDER
        return (
          <Screen>
            <Header title={o.ref} />
            <View style={{ gap: 16 }}>
              <View style={{ alignItems: 'center' }}><StageTag stage={o.stage} /></View>
              <Glass radius={24}><StillMap ride={o.ride} vehicle={o.vehicle} height={210} /></Glass>
              <Facts rows={[['Collect from', seller.name], ['Area', seller.area], ['Deliver to', o.address], ['Customer', o.customer], ['Vehicle', vehicleById(o.vehicle).name], ['You earn', naira(o.bill.delivery + o.bill.tip)]]} />
              {isOpen(o.stage) && mine && <PrimaryButton label="Open route" icon="navigate" onPress={() => router.push(`/rider/active/${o.ref}`)} />}
              {isOpen(o.stage) && !o.rider && <PrimaryButton label="Accept job" onPress={() => { assignRider(o.ref, MY_RIDER); router.replace(`/rider/active/${o.ref}`) }} />}
              {mine && (o.stage === 'preparing' || o.stage === 'ready') && <GlassButton label="Give up this job" onPress={() => { assignRider(o.ref, null); router.replace('/rider/jobs') }} />}
              {o.rider && !mine && <T tint={color.soft} center>Another rider has this order.</T>}
            </View>
          </Screen>
        )
      }}
    </OrderPage>
  )
}

import { View } from 'react-native'
import { Bill } from '../../../components/orders/Bill'
import { GlassButton, Header } from '../../../components/ui/controls'
import { TrackSteps } from '../../../components/orders/OrderBits'
import { OrderPage } from '../../../components/orders/OrderPage'
import { Chips, Facts, Heading, itemsText, StageTag } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { restaurantById } from '../../../data/restaurants'
import { vehicleById } from '../../../data/vehicles'
import { isOpen } from '../../../lib/orders'
import { useApp } from '../../../state/app'

export default function Page() {
  const { riders, assignRider, cancel } = useApp()
  const active = riders.filter((r) => r.status === 'active')
  return (
    <OrderPage>
      {(o) => (
        <Screen>
          <Header title={o.ref} />
          <View style={{ gap: 16 }}>
            <View style={{ alignItems: 'center' }}><StageTag stage={o.stage} /></View>
            {o.stage !== 'cancelled' && <TrackSteps order={o} />}
            <Facts rows={[['Customer', o.customer], ['Seller', restaurantById(o.restaurantId)?.name ?? ''], ['Items', itemsText(o)], ['Vehicle', vehicleById(o.vehicle).name], ['Rider', riders.find((r) => r.id === o.rider)?.name ?? 'None yet']]} />
            {(o.stage === 'placed' || o.stage === 'preparing' || o.stage === 'ready') && (
              <>
                <Heading title="Assign a rider" />
                <Chips options={active.map((r) => r.name)} value={riders.find((r) => r.id === o.rider)?.name ?? ''} onChange={(name) => assignRider(o.ref, active.find((r) => r.name === name)!.id)} />
              </>
            )}
            <Bill saved={o.bill} />
            {isOpen(o.stage) && <GlassButton label="Cancel order" onPress={() => cancel(o.ref, 'Cancelled by admin.')} />}
          </View>
        </Screen>
      )}
    </OrderPage>
  )
}

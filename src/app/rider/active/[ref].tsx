import { router, useIsFocused } from 'expo-router'
import { useEffect } from 'react'
import { View } from 'react-native'
import { GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Missing } from '../../../components/ui/Missing'
import { TrackSteps } from '../../../components/orders/OrderBits'
import { OrderPage } from '../../../components/orders/OrderPage'
import { Facts, LinkList } from '../../../components/ui/pieces'
import { LiveMap } from '../../../components/orders/LiveMap'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { restaurantById } from '../../../data/restaurants'
import { vehicleById } from '../../../data/vehicles'
import { minutesLeft, moveFor } from '../../../lib/orders'
import { MY_RIDER, useApp, type Order } from '../../../state/app'
import { color } from '../../../theme'

export default function Page() {
  return <OrderPage>{(o) => (o.rider === MY_RIDER ? <Active order={o} /> : <Missing what="Delivery" />)}</OrderPage>
}

function Active({ order: o }: { order: Order }) {
  const { advance, setRide } = useApp()
  const focused = useIsFocused()
  const seller = restaurantById(o.restaurantId)!
  const move = moveFor('rider', o.stage)
  // Pretend movement, so the route can be shown without location access.
  useEffect(() => {
    if (o.stage !== 'onway' || o.ride >= 1) return
    const timer = setTimeout(() => setRide(o.ref, o.ride + 0.06), 500)
    return () => clearTimeout(timer)
  }, [o, setRide])
  const head = o.stage === 'preparing' ? `Go to ${seller.name}` : o.stage === 'ready' ? 'Collect the order' : o.stage === 'onway' ? `${minutesLeft(o.stage, o.ride, vehicleById(o.vehicle).minutes)} min to go` : o.stage === 'arrived' ? 'Hand it over' : 'Delivery finished'
  return (
    <Screen>
      <Header title={o.ref} />
      <View style={{ gap: 16 }}>
        <Glass radius={28}><LiveMap ride={o.ride} vehicle={o.vehicle} height={330} market={seller.kind === 'market'} running={focused} /></Glass>
        <T size="title" weight="bold" center accessibilityRole="header">{head}</T>
        <TrackSteps order={o} />
        <Facts rows={[['Collect from', seller.name], ['Deliver to', o.address], ['Customer', o.customer]]} />
        {o.stage === 'preparing' && <T tint={color.soft} center>The seller is still packing it. Pickup unlocks when it is ready.</T>}
        {move && <PrimaryButton label={move} onPress={() => (o.stage === 'arrived' ? router.push(`/rider/complete/${o.ref}`) : advance(o.ref, 'rider'))} />}
        {o.stage === 'received' && <GlassButton label="Back to today" onPress={() => router.replace('/rider')} />}
        <LinkList items={[{ icon: 'chatbubbles', label: 'Message customer', href: `/rider/chat/${o.ref}` }, { icon: 'warning', label: 'Cannot deliver', href: '/rider/failed-delivery' }]} />
      </View>
    </Screen>
  )
}

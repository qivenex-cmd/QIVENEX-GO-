import { View } from 'react-native'
import { router } from 'expo-router'
import { Empty, GlassButton, Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Screen } from '../../components/ui/Screen'
import { StillMap } from '../../components/orders/StillMap'
import { T } from '../../components/ui/T'
import { restaurantById } from '../../data/restaurants'
import { vehicleById } from '../../data/vehicles'
import { minutesLeft } from '../../lib/orders'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function LiveDeliveries() {
  const { orders, riders } = useApp()
  const moving = orders.filter((o) => o.stage === 'onway' || o.stage === 'arrived')
  return (
    <Screen>
      <Header title="Live deliveries" />
      <View style={{ gap: 16, flex: 1 }}>
        {moving.map((o) => (
          <Glass key={o.ref} radius={26}>
            <StillMap ride={o.ride} vehicle={o.vehicle} height={200} />
            <View style={{ padding: 16, gap: 8 }}>
              <T size="heading" weight="bold">{riders.find((r) => r.id === o.rider)?.name}</T>
              <T tint={color.soft}>{o.ref}, {restaurantById(o.restaurantId)?.name} to {o.customer}. {o.stage === 'arrived' ? 'At the door.' : `${minutesLeft(o.stage, o.ride, vehicleById(o.vehicle).minutes)} min to go.`}</T>
              <GlassButton label="Open order" onPress={() => router.push(`/admin/order/${o.ref}`)} />
            </View>
          </Glass>
        ))}
        {moving.length === 0 && <Empty icon="navigate-outline" title="Nobody is on the road" body="Deliveries show here once a rider collects an order." action="See orders" onAction={() => router.replace('/admin/orders')} />}
        <T size="small" tint={color.soft} center>Sample map. No real location is tracked.</T>
      </View>
    </Screen>
  )
}

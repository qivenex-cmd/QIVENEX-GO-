import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Heading, OrderCard } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { Move, useSeller } from '../../components/portals/Seller'
import { T } from '../../components/ui/T'
import { color } from '../../theme'

const LANES = [['placed', 'To accept'], ['preparing', 'Cooking'], ['ready', 'Waiting for rider'], ['onway', 'On the road']] as const

export default function CookingBoard() {
  const { orders } = useSeller('kitchen')
  return (
    <Screen>
      <Header title="Cooking board" />
      <View style={{ gap: 26 }}>
        {LANES.map(([stage, title]) => {
          const lane = orders.filter((o) => o.stage === stage)
          return (
            <View key={stage} style={{ gap: 12 }}>
              <Heading title={`${title} (${lane.length})`} />
              {lane.map((o) => <OrderCard key={o.ref} order={o} amount={o.bill.subtotal} showCustomer href={`/kitchen/order/${o.ref}`}>{stage !== 'onway' && <Move order={o} role="kitchen" />}</OrderCard>)}
              {lane.length === 0 && <T tint={color.soft}>None right now.</T>}
            </View>
          )
        })}
      </View>
    </Screen>
  )
}

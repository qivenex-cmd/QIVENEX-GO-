import { View } from 'react-native'
import { Food, Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Missing } from '../../components/ui/Missing'
import { Avatar } from '../../components/orders/OrderBits'
import { OrderPage } from '../../components/orders/OrderPage'
import { Facts, LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { VehicleArt } from '../../components/vehicles/VehicleArt'
import { vehicleById } from '../../data/vehicles'
import { useApp, type Order } from '../../state/app'
import { color } from '../../theme'

export default function Page() {
  return <OrderPage>{(o) => <Rider order={o} />}</OrderPage>
}

function Rider({ order: o }: { order: Order }) {
  const { riders, photos } = useApp()
  const rider = riders.find((r) => r.id === o.rider)
  if (!rider) return <Missing what="Rider" />
  return (
    <Screen>
      <Header title="Your rider" />
      <View style={{ gap: 16, alignItems: 'stretch' }}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Avatar name={rider.name} size={92} />
          <T size="title" weight="bold">{rider.name}</T>
          <T size="small" tint={color.soft}>An invented rider for the demo</T>
          {!photos[`vehicle:${rider.id}`] && <VehicleArt id={o.vehicle} width={220} />}
        </View>
        {photos[`vehicle:${rider.id}`] && <Glass radius={26}><Food source={photos[`vehicle:${rider.id}`]} size={200} fit="cover" style={{ width: '100%' }} /></Glass>}
        <Facts rows={[['Vehicle', vehicleById(o.vehicle).name], ['Sample trips', String(rider.trips)], ['Delivering', o.ref]]} />
        <LinkList items={[{ icon: 'call', label: 'Call', href: `/call/${o.ref}` }, { icon: 'chatbubbles', label: 'Message', href: `/chat/${o.ref}` }, { icon: 'cash', label: 'Leave a tip next time', href: '/tip' }]} />
      </View>
    </Screen>
  )
}

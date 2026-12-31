import { View } from 'react-native'
import { Header } from '../components/ui/controls'
import { Glass } from '../components/ui/Glass'
import { LinkList } from '../components/ui/pieces'
import { sellerHref } from '../components/shopping/RestaurantCard'
import { AreaMap } from '../components/orders/StillMap'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { SELLERS } from '../data/restaurants'
import { color } from '../theme'

export default function Nearby() {
  const list = [...SELLERS].sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance))
  return (
    <Screen>
      <Header title="Near you" />
      <View style={{ gap: 14 }}>
        <Glass radius={26}><AreaMap icon="restaurant" height={280} pins={3} /></Glass>
        <T size="small" tint={color.soft} center>Illustrated map with sample distances</T>
        <LinkList items={list.map((r) => ({ icon: r.kind === 'market' ? 'basket' : 'restaurant', label: r.name, hint: `${r.distance}, ${r.area}`, href: sellerHref(r) }))} />
      </View>
    </Screen>
  )
}

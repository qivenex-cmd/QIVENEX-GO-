import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { LinkList } from '../../components/ui/pieces'
import { AreaMap } from '../../components/orders/StillMap'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { SHOPS } from '../../data/barbing'
import { color } from '../../theme'

export default function ShopMap() {
  return (
    <Screen>
      <Header title="Shops near you" />
      <View style={{ gap: 14 }}>
        <Glass radius={26}><AreaMap icon="cut" height={280} pins={3} /></Glass>
        <T size="small" tint={color.soft} center>Illustrated map with sample distances</T>
        <LinkList items={[...SHOPS].sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)).map((s) => ({ icon: 'cut', label: s.name, hint: `${s.distance}, ${s.area}`, href: `/barbing/shop/${s.id}` }))} />
      </View>
    </Screen>
  )
}

import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { LinkList } from '../../components/ui/pieces'
import { AreaMap } from '../../components/orders/StillMap'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { useHair } from '../../components/barbing/useHair'
import { color } from '../../theme'

export default function ShopMap() {
  const { words, shops } = useHair()
  return (
    <Screen>
      <Header title={`${words.places} near you`} />
      <View style={{ gap: 14 }}>
        <Glass radius={26}><AreaMap icon="cut" height={280} pins={Math.min(3, shops.length)} /></Glass>
        <T size="small" tint={color.soft} center>Illustrated map with sample distances</T>
        <LinkList items={[...shops].sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)).map((s) => ({ icon: 'cut', label: s.name, hint: `${s.distance}, ${s.area}`, href: `/barbing/shop/${s.id}` }))} />
      </View>
    </Screen>
  )
}

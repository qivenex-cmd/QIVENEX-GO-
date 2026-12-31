import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { useSeller } from '../../components/portals/Seller'
import { T } from '../../components/ui/T'
import { AISLES } from '../../data/products'
import { menuOf } from '../../data/restaurants'
import { color } from '../../theme'

export default function ShopAisles() {
  const { seller } = useSeller('shop')
  const items = menuOf(seller)
  return (
    <Screen>
      <Header title="Aisles" />
      <View style={{ gap: 14 }}>
        <T tint={color.soft} center>Your goods by section. Empty sections are ideas for what to stock next.</T>
        <LinkList items={AISLES.map((a) => ({ icon: 'layers', label: a.name, hint: `${items.filter((m) => m.category === a.id).length} items`, href: `/shop/aisle/${a.id}` }))} />
      </View>
    </Screen>
  )
}

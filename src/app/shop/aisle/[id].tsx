import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header } from '../../../components/ui/controls'
import { Missing } from '../../../components/ui/Missing'
import { Screen } from '../../../components/ui/Screen'
import { useSeller } from '../../../components/portals/Seller'
import { StockRow } from '../../../components/portals/StockRow'
import { AISLES } from '../../../data/products'
import { menuOf } from '../../../data/restaurants'

export default function ShopAisle() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { seller } = useSeller('shop')
  const aisle = AISLES.find((a) => a.id === id)
  if (!aisle) return <Missing what="Aisle" />
  const items = menuOf(seller).filter((m) => m.category === id)
  return (
    <Screen>
      <Header title={aisle.name} />
      <View style={{ gap: 12, flex: 1 }}>
        {items.map((m) => <StockRow key={m.id} item={m} />)}
        {items.length === 0 && <Empty icon="layers-outline" title="Nothing in this section" body="Ask admin to add an item here." action="Add an item" onAction={() => router.push('/shop/request-item')} />}
      </View>
    </Screen>
  )
}

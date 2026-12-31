import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Food, GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Missing } from '../../../components/ui/Missing'
import { Facts } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { useSeller } from '../../../components/portals/Seller'
import { StockRow, stockWord } from '../../../components/portals/StockRow'
import { mealById } from '../../../data/menu'
import { AISLES } from '../../../data/products'
import { naira } from '../../../lib/pricing'

export default function ShopItem() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { app, seller } = useSeller('shop')
  const m = seller.menu.includes(id) ? mealById(id) : undefined
  if (!m) return <Missing what="Item" />
  const n = app.stock[id] ?? 0
  return (
    <Screen>
      <Header title={m.name} />
      <View style={{ gap: 16 }}>
        <Glass radius={28}><Food source={m.photo} size={200} fit="cover" style={{ width: '100%' }} /></Glass>
        <Facts rows={[['On the shelf', String(n)], ['Status', stockWord(n)], ['Sold as', m.unit ?? 'Each'], ['Section', AISLES.find((a) => a.id === m.category)?.name ?? 'None'], ['Price', naira(app.priceOf(id))], ['Shelf value', naira(app.priceOf(id) * n)]]} />
        <StockRow item={m} />
        <PrimaryButton label="Order more" icon="cube" onPress={() => router.push('/shop/purchases/new')} />
        <GlassButton label="Change price" onPress={() => router.push('/shop/edit-price')} />
      </View>
    </Screen>
  )
}

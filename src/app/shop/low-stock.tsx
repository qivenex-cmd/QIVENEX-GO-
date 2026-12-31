import { router } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header, PrimaryButton } from '../../components/ui/controls'
import { Screen } from '../../components/ui/Screen'
import { useSeller } from '../../components/portals/Seller'
import { StockRow } from '../../components/portals/StockRow'
import { T } from '../../components/ui/T'
import { menuOf } from '../../data/restaurants'
import { LOW_STOCK } from '../../lib/records'
import { color } from '../../theme'

export default function LowStock() {
  const { app, seller } = useSeller('shop')
  const low = menuOf(seller).filter((m) => (app.stock[m.id] ?? 0) <= LOW_STOCK)
  return (
    <Screen>
      <Header title="Low stock" />
      {low.length === 0 ? <Empty icon="checkmark-circle-outline" title="Shelves look good" body={`Items with ${LOW_STOCK} or fewer left show here.`} action="Back to stock" onAction={() => router.replace('/shop/menu')} /> : (
        <View style={{ gap: 12 }}>
          <T tint={color.soft} center>{LOW_STOCK} or fewer left.</T>
          {low.map((m) => <StockRow key={m.id} item={m} />)}
          <PrimaryButton label="Order more" icon="cube" onPress={() => router.push('/shop/purchases/new')} />
        </View>
      )}
    </Screen>
  )
}

import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { useSeller } from '../../components/portals/Seller'
import { StockRow } from '../../components/portals/StockRow'
import { T } from '../../components/ui/T'
import { TabBar } from '../../components/ui/TabBar'
import { menuOf } from '../../data/restaurants'
import { color } from '../../theme'

export default function ShopStock() {
  const { seller } = useSeller('shop')
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="shop" active="/shop/menu" blur={target} />}>
      <Header title="Stock" />
      <View style={{ gap: 12 }}>
        <T tint={color.soft} center>An item at 0 shows as sold out to customers.</T>
        {menuOf(seller).map((m) => <StockRow key={m.id} item={m} />)}
        <LinkList items={[{ icon: 'calculator', label: 'Count stock', href: '/shop/stock-count' }, { icon: 'cube', label: 'Stock coming in', href: '/shop/purchases' }, { icon: 'pricetag', label: 'Change a price', href: '/shop/edit-price' }, { icon: 'add-circle', label: 'Add an item', href: '/shop/request-item' }]} />
      </View>
    </Screen>
  )
}

import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Food, Header, Tap, Toggle } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { useSeller } from '../../components/portals/Seller'
import { T } from '../../components/ui/T'
import { TabBar } from '../../components/ui/TabBar'
import { menuOf } from '../../data/restaurants'
import { naira } from '../../lib/pricing'
import { color } from '../../theme'

export default function KitchenMenu() {
  const { app, seller } = useSeller('kitchen')
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="kitchen" active="/kitchen/menu" blur={target} />}>
      <Header title="Menu" />
      <View style={{ gap: 12 }}>
        <T tint={color.soft} center>Switch a meal off when it is finished.</T>
        {menuOf(seller).map((m) => (
          <Glass key={m.id} radius={22} style={styles.item}>
            <Tap style={styles.open} accessibilityLabel={`Open ${m.name}`} onPress={() => router.push(`/kitchen/item/${m.id}`)}>
              <Food source={m.photo} size={66} fit="cover" style={{ borderRadius: 14 }} />
              <View style={{ flex: 1 }}><T weight="semi" numberOfLines={2}>{m.name}</T><T weight="bold" tint={color.orange}>{naira(app.priceOf(m.id))}</T></View>
            </Tap>
            <Toggle label={`${m.name} available`} on={!app.soldOut.includes(m.id)} onChange={() => app.toggleSoldOut(m.id)} />
          </Glass>
        ))}
        <LinkList items={[{ icon: 'pricetag', label: 'Change a price', href: '/kitchen/edit-price' }, { icon: 'add-circle', label: 'Add something new', href: '/kitchen/request-item' }, { icon: 'fast-food', label: 'Meal combos', href: '/kitchen/combos' }, { icon: 'book', label: 'Recipe cards', href: '/kitchen/recipes' }]} />
      </View>
    </Screen>
  )
}
const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
})

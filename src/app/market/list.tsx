import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Empty, Food, Header, IconButton, PrimaryButton } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { PRODUCTS } from '../../data/products'
import { naira } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function ShoppingList() {
  const { shoppingList, toggleListItem, priceOf, addToCart } = useApp()
  const items = PRODUCTS.filter((p) => shoppingList.includes(p.id))
  return (
    <Screen>
      <Header title="Shopping list" />
      {items.length === 0 ? (
        <Empty icon="list" title="Your list is empty" body="Open any grocery item and add it to your list." action="Find groceries" onAction={() => router.push('/market/search')} />
      ) : (
        <View style={{ gap: 12 }}>
          {items.map((p) => (
            <Glass key={p.id} radius={20} style={styles.row}>
              <Food source={p.photo} size={60} fit="cover" style={{ borderRadius: 14 }} />
              <View style={{ flex: 1 }}><T weight="semi">{p.name}</T><T size="small" tint={color.soft}>{p.unit}, {naira(priceOf(p.id))}</T></View>
              <IconButton icon="bag-add" label={`Buy ${p.name}`} tint={color.orange} onPress={() => { if (addToCart(p.id)) toggleListItem(p.id) }} />
              <IconButton icon="trash-outline" label={`Remove ${p.name}`} onPress={() => toggleListItem(p.id)} />
            </Glass>
          ))}
          <T size="small" tint={color.soft} center>About {naira(items.reduce((n, p) => n + priceOf(p.id), 0))} in total. Items from different stores are ordered separately.</T>
          <PrimaryButton label="Add more items" onPress={() => router.push('/market/search')} />
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 } })

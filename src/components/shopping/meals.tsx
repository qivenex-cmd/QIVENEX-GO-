import Ionicons from '@expo/vector-icons/Ionicons'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { Platform, StyleSheet, View } from 'react-native'
import { isProduct, itemHref, type Meal } from '../../data/menu'
import { naira } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Food, Heart, Tap } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { T } from '../ui/T'

export const tick = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {})
}

export const SpicyTag = () => (
  <View style={styles.spicy}><T size="small" weight="semi" style={{ fontSize: 12, lineHeight: 16 }}>Spicy</T></View>
)

export function Rating({ value }: { value: number }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`Sample rating ${value}`}>
      <Ionicons name="star" size={14} color="#FFC048" />
      <T size="small" weight="semi">{value.toFixed(1)}</T>
    </View>
  )
}

/* The card opens the meal. Heart and add sit beside that button, not inside it, so screen readers reach all three. */

export function MealCard({ meal, width }: { meal: Meal; width: number }) {
  const { favourites, toggleFavourite, addToCart, priceOf, soldOut } = useApp()
  const price = priceOf(meal.id)
  const gone = soldOut.includes(meal.id)
  return (
    <Glass radius={22} style={{ width }}>
      <Tap accessibilityLabel={`${meal.name}, ${naira(price)}`} onPress={() => router.push(itemHref(meal))} style={styles.card}>
        <Food source={meal.image} size={width - 28} fit={isProduct(meal) ? 'cover' : 'contain'} style={{ height: 104, borderRadius: isProduct(meal) ? 14 : 0, alignSelf: 'center', marginTop: 22 }} />
        <T weight="semi" numberOfLines={2} style={{ minHeight: 44 }}>{meal.name}</T>
        <T weight="semi" style={{ lineHeight: 34 }}>{naira(price)}</T>
      </Tap>
      <View style={styles.cardTop} pointerEvents="box-none">
        {meal.spicy ? <SpicyTag /> : <View />}
        <Heart name={meal.name} on={favourites.includes(meal.id)} onPress={() => toggleFavourite(meal.id)} />
      </View>
      <AddButton name={meal.name} soldOut={gone} onPress={() => addToCart(meal.id)} style={styles.cardAdd} />
    </Glass>
  )
}

export function MealRow({ meal }: { meal: Meal }) {
  const { favourites, toggleFavourite, addToCart, priceOf, soldOut } = useApp()
  const price = priceOf(meal.id)
  const gone = soldOut.includes(meal.id)
  return (
    <Glass radius={22}>
      <Tap accessibilityLabel={`${meal.name}, ${naira(price)}`} onPress={() => router.push(itemHref(meal))} style={styles.rowCard}>
        <Food source={meal.image} size={92} fit={isProduct(meal) ? 'cover' : 'contain'} style={isProduct(meal) ? { borderRadius: 16 } : undefined} />
        <View style={{ flex: 1, gap: 3, paddingRight: 34 }}>
          <T weight="semi" numberOfLines={2}>{meal.name}</T>
          <View style={[styles.row, { gap: 10 }]}>
            <Rating value={meal.rating} />
            <T size="small" tint={color.soft}>{meal.unit ?? meal.minutes}</T>
          </View>
          <T weight="semi" tint={color.orange}>{naira(price)}</T>
        </View>
      </Tap>
      <View style={styles.rowHeart}>
        <Heart name={meal.name} on={favourites.includes(meal.id)} onPress={() => toggleFavourite(meal.id)} />
      </View>
      <AddButton name={meal.name} soldOut={gone} onPress={() => addToCart(meal.id)} style={styles.cardAdd} />
    </Glass>
  )
}

export function AddButton({ name, onPress, style, soldOut }: { name: string; onPress: () => void; style?: object; soldOut?: boolean }) {
  if (soldOut) return <View style={[style, { height: 34, justifyContent: 'center' }]}><T size="small" tint={color.soft}>Sold out</T></View>
  return (
    <Tap
      accessibilityLabel={`Add ${name} to cart`}
      hitSlop={6}
      onPress={() => {
        tick()
        onPress()
      }}
      style={[styles.add, style]}
    >
      <Ionicons name="add" size={20} color="#fff" />
    </Tap>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  spicy: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 10, backgroundColor: '#C4352B' },
  card: { padding: 14, gap: 4 },
  cardTop: { position: 'absolute', top: 6, left: 10, right: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardAdd: { position: 'absolute', right: 12, bottom: 12 },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  rowHeart: { position: 'absolute', top: 8, right: 8 },
  add: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: color.orangeDeep, borderWidth: 1, borderColor: 'rgba(255,214,170,0.55)' },
})

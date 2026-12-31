import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { itemHref, type Meal } from '../../data/menu'
import { menuOf, type Restaurant } from '../../data/restaurants'
import { naira } from '../../lib/pricing'
import { cartKey, useApp } from '../../state/app'
import { color } from '../../theme'
import { Food, IconButton, PrimaryButton, Stepper, Tap, type IconName } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { HeroPage } from '../ui/HeroPage'
import { AddButton, Rating, tick } from './meals'
import { Heading } from '../ui/pieces'
import { T } from '../ui/T'

/** Restaurant and supermarket pages share this layout. */
export function SellerPage({ seller: r }: { seller: Restaurant }) {
  const { count, bill, favouriteRestaurants, toggleRestaurant, closed, priceOf, photoOf } = useApp()
  const liked = favouriteRestaurants.includes(r.id)
  const market = r.kind === 'market'
  const base = market ? '/market/store' : '/restaurant'
  const menu = menuOf(r)
  const prices = menu.map((m) => priceOf(m.id))
  const facts: [IconName, string, string, string][] = [
    ['star', String(r.rating), 'Sample rating', `${base}/${r.id}/reviews`],
    ['location', r.distance, 'Distance', `${base}/${r.id}/info`],
    ['pricetag', naira(Math.min(...prices)), 'Prices from', `${base}/${r.id}/info`],
    ['images', 'Photos', 'Gallery', `${base}/${r.id}/gallery`],
  ]
  return (
    <HeroPage
      photo={photoOf(r)}
      label={`Stock photo for ${r.name}`}
      actions={(blur) => (
        <>
          <IconButton icon={liked ? 'heart' : 'heart-outline'} tint={liked ? color.red : color.text} label={liked ? 'Remove from favourites' : 'Add to favourites'} blur={blur} onPress={() => toggleRestaurant(r.id)} />
          <IconButton icon="search" label="Search" blur={blur} onPress={() => router.navigate(market ? '/market/search' : '/home')} />
        </>
      )}
      bar={count > 0 && <PrimaryButton icon="bag-handle" label={`${count} ${count === 1 ? 'item' : 'items'}`} trailing={naira(bill.subtotal)} onPress={() => router.push(market ? '/market/cart' : '/cart')} />}
    >
      <T size="title" weight="bold" accessibilityRole="header">{r.name}</T>
      <View style={styles.row}>
        <View style={styles.best}><Ionicons name="thumbs-up" size={13} color="#fff" /><T size="small" weight="semi">{market ? 'Supermarket' : 'Restaurant'}</T></View>
        <T size="small" tint={color.soft} style={{ flex: 1 }}>{r.tags}</T>
      </View>
      {closed.includes(r.id) && <T tint="#FF9A92">Not taking orders right now.</T>}
      <View style={styles.facts}>
        {facts.map(([icon, value, label, href]) => (
          <Tap key={label} style={styles.fact} accessibilityLabel={`${label}, ${value}`} onPress={() => router.push(href)}>
            <View style={styles.row}><Ionicons name={icon} size={15} color={color.orange} /><T weight="semi" size="small">{value}</T></View>
            <T size="small" tint={color.soft} style={{ fontSize: 11 }}>{label}</T>
          </Tap>
        ))}
      </View>
      <Tap onPress={() => router.push('/promo-codes')}>
        <Glass tone="warm" radius={22} style={styles.promo}>
          <Ionicons name="pricetags" size={18} color="#fff" />
          <T weight="medium" style={{ flex: 1 }}>1 promo code available</T>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </Glass>
      </Tap>
      <Heading title={market ? 'On the shelves' : 'Best sellers'} />
      {menu.map((m) => <SellerItem key={m.id} meal={m} sellerId={r.id} />)}
    </HeroPage>
  )
}

export function SellerItem({ meal: m, sellerId }: { meal: Meal; sellerId: string }) {
  const { cart, addToCart, setQuantity, priceOf, soldOut, closed } = useApp()
  const key = cartKey(m.id, 'regular', [], sellerId)
  const line = cart.find((l) => l.key === key)
  const off = m.was ? Math.round((1 - m.price / m.was) * 100) : 0
  return (
    <Glass radius={20}>
      <Tap style={styles.item} accessibilityLabel={`${m.name}, ${naira(priceOf(m.id))}`} onPress={() => router.push(itemHref(m))}>
        <View style={styles.thumb}>
          <Food source={m.photo} size={92} style={{ borderRadius: 16 }} fit="cover" />
          {off > 0 && priceOf(m.id) === m.price && <View style={styles.ribbon}><T weight="bold" style={{ fontSize: 11, lineHeight: 14 }}>{off}% off</T></View>}
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <T weight="semi" numberOfLines={2}>{m.name}</T>
          <View style={styles.row}><Rating value={m.rating} /><T size="small" tint={color.soft}>{m.unit ?? m.minutes}</T></View>
          <View style={[styles.row, { minHeight: 34 }]}>
            {off > 0 && priceOf(m.id) === m.price && <T size="small" tint={color.faint} style={{ textDecorationLine: 'line-through' }}>{naira(m.was!)}</T>}
            <T weight="bold" tint={color.orange}>{naira(priceOf(m.id))}</T>
          </View>
        </View>
      </Tap>
      <View style={styles.control}>
        {line ? <Stepper value={line.quantity} min={0} name={m.name} onChange={(n) => setQuantity(key, n)} /> : <AddButton name={m.name} soldOut={soldOut.includes(m.id) || closed.includes(sellerId)} onPress={() => { tick(); addToCart(m.id, 'regular', [], 1, sellerId) }} />}
      </View>
    </Glass>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  best: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: color.orangeDeep, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4 },
  facts: { flexDirection: 'row', justifyContent: 'space-between' },
  fact: { alignItems: 'center', gap: 3, minHeight: 44, justifyContent: 'center' },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, minHeight: 48 },
  item: { flexDirection: 'row', gap: 12, padding: 12, alignItems: 'center' },
  thumb: { borderRadius: 16, overflow: 'hidden' },
  ribbon: { position: 'absolute', top: 10, right: -22, width: 86, alignItems: 'center', backgroundColor: '#D0342C', transform: [{ rotate: '40deg' }] },
  control: { position: 'absolute', right: 12, bottom: 12 },
})

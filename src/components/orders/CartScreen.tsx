import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Bill } from './Bill'
import { Empty, Food, GlassButton, Header, noOutline, PrimaryButton, Stepper, Tap } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { Heading, LinkList } from '../ui/pieces'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'
import { TabBar } from '../ui/TabBar'
import { extrasFor, isProduct, mealById, sizesFor } from '../../data/menu'
import { naira, PROMO, type CartLine } from '../../lib/pricing'
import { restaurantById } from '../../data/restaurants'
import { vehicleById } from '../../data/vehicles'
import { useApp } from '../../state/app'
import { color, font } from '../../theme'

export function CartScreen({ market = false }: { market?: boolean }) {
  const { cart, promo, setPromo, parts, vehicle, tip, values } = useApp()
  const kinds = parts.map((p) => restaurantById(p.seller)?.kind)
  const text = (key: string, empty: string) => String(values[key] || empty)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const apply = () => {
    const valid = code.trim().toUpperCase() === PROMO.code
    setPromo(valid)
    setError(valid ? null : `That code is not valid. Try ${PROMO.code}.`)
  }

  return (
    <Screen bottomSpace={110} overlay={(target) => market ? <TabBar portal="market" active="/market/cart" blur={target} /> : <TabBar active="/cart" blur={target} />}>
      <Header title="My Cart" />
      {cart.length === 0 ? (
        <Empty icon="bag-handle-outline" title="Your cart is empty" body={market ? 'Add groceries and they will show up here.' : 'Add a meal and it will show up here.'} action={market ? 'Browse the market' : 'Browse meals'} onAction={() => router.replace(market ? '/market' : '/home')} />
      ) : (
        <View style={{ gap: 14 }}>
          {parts.map((p) => (
            <View key={p.seller} style={{ gap: 12 }}>
              <Heading title={restaurantById(p.seller)?.name ?? 'Your items'} />
              {p.lines.map((line) => <Line key={line.key} line={line} />)}
            </View>
          ))}
          {parts.length > 1 && <T size="small" tint={color.soft} center>{parts.length} sellers. Each one prepares and delivers its own part.</T>}
          <GlassButton label="Add more" onPress={() => router.navigate(market ? '/market' : '/home')} />

          <View style={{ gap: 6 }}>
            <Glass radius={22} style={styles.promo}>
              <Ionicons name="pricetag-outline" size={19} color={color.orange} />
              {promo ? (
                <T weight="medium" style={{ flex: 1 }}>{PROMO.code} applied</T>
              ) : (
                <TextInput
                  value={code}
                  onChangeText={(text) => {
                    setCode(text)
                    setError(null)
                  }}
                  onSubmitEditing={apply}
                  placeholder="Promo code"
                  placeholderTextColor={color.soft}
                  accessibilityLabel="Promo code"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  style={[styles.input, noOutline]}
                />
              )}
              <Tap hitSlop={10} onPress={promo ? () => { setPromo(false); setCode('') } : apply} style={{ paddingVertical: 12 }}>
                <T weight="semi" tint={color.orange}>{promo ? 'Remove' : 'Apply'}</T>
              </Tap>
            </Glass>
            {error && !promo && <T size="small" tint="#FF9A92" accessibilityLiveRegion="polite">{error}</T>}
          </View>

          <LinkList items={[
            { icon: 'bicycle', label: 'Delivery vehicle', hint: vehicleById(vehicle).name, href: '/delivery-vehicle' },
            { icon: 'time', label: 'Delivery time', hint: text('when', 'As soon as possible'), href: '/schedule' },
            { icon: 'cash', label: 'Rider tip', hint: tip ? naira(tip) : 'None', href: '/tip' },
            ...(kinds.includes('market') ? [{ icon: 'swap-horizontal', label: 'If something is out of stock', hint: text('substitute', 'Call me first'), href: '/market/substitutions' } as const] : []),
            ...(kinds.includes('food') ? [{ icon: 'create', label: 'Note to the kitchen', hint: text('kitchenNote', text('spice', 'None')), href: '/kitchen-note' } as const] : []),
          ]} />
          <Bill />
          <PrimaryButton label="Proceed to checkout" onPress={() => router.push('/checkout')} />
        </View>
      )}
    </Screen>
  )
}

function Line({ line }: { line: CartLine }) {
  const { setQuantity, linePrice } = useApp()
  const meal = mealById(line.mealId)
  if (!meal) return null
  const choices = isProduct(meal) ? [meal.unit] : [
    sizesFor(meal).find((s) => s.id === line.size)?.name,
    ...extrasFor(meal).filter((e) => line.extras.includes(e.id)).map((e) => e.name),
  ].filter(Boolean)
  return (
    <Glass radius={24} tone="warm" style={styles.line}>
      <Food source={meal.image} size={88} fit={isProduct(meal) ? 'cover' : 'contain'} style={isProduct(meal) ? { borderRadius: 16 } : undefined} />
      <View style={{ flex: 1, gap: 2 }}>
        <T weight="semi" numberOfLines={2}>{meal.name}</T>
        <T size="small" tint="#F1DCCB" numberOfLines={2}>{choices.join(', ')}</T>
        <View style={styles.lineFoot}>
          <T weight="bold">{naira(linePrice(line) * line.quantity)}</T>
          <Stepper value={line.quantity} min={0} name={meal.name} onChange={(n) => setQuantity(line.key, n)} />
        </View>
      </View>
    </Glass>
  )
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  lineFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  promo: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  input: { flex: 1, minWidth: 0, minHeight: 50, color: color.text, fontFamily: font.regular, fontSize: 16 },
})

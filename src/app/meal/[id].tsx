import { BlurTargetView } from 'expo-blur'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { router, useLocalSearchParams } from 'expo-router'
import { useRef, useState, type ComponentRef } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Backdrop } from '../../components/ui/Backdrop'
import { Empty, goBack, IconButton, PrimaryButton, Stepper, Tap, Toggle } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Rating, SpicyTag, tick } from '../../components/shopping/meals'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { kitchenOf, restaurantById } from '../../data/restaurants'
import { extrasFor, mealById, sizesFor, type Meal } from '../../data/menu'
import { naira, unitPrice } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function MealScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const meal = mealById(id)
  if (meal) return <Details meal={meal} />
  return (
    <Screen>
      <Empty icon="restaurant-outline" title="Meal not found" body="It may have left the menu." action="Back to home" onAction={() => router.replace('/home')} />
    </Screen>
  )
}

function Details({ meal }: { meal: Meal }) {
  const insets = useSafeAreaInsets()
  const { height, width } = useWindowDimensions()
  const { addToCart, favourites, toggleFavourite, priceOf, soldOut } = useApp()
  const seller = restaurantById(kitchenOf(meal.id) ?? '')
  const gone = soldOut.includes(meal.id)
  const photo = useRef<ComponentRef<typeof View>>(null)
  const [size, setSize] = useState('regular')
  const [extras, setExtras] = useState<string[]>([])
  const [quantity, setQuantity] = useState(1)
  const heroHeight = Math.round(Math.min(height * 0.5, 460))
  const each = unitPrice(priceOf(meal.id), sizesFor(meal), extrasFor(meal), size, extras)
  const favourite = favourites.includes(meal.id)

  return (
    <View style={{ flex: 1 }}>
      {/* The photo stays still while the glass sheet slides over it. */}
      <BlurTargetView ref={photo} style={StyleSheet.absoluteFill}>
        <Backdrop />
        <Image source={meal.photo} contentFit="cover" style={{ width: '100%', height: heroHeight }} accessibilityLabel={`Photo of ${meal.name}`} />
        <LinearGradient
          colors={['rgba(20,16,14,0.45)', 'rgba(20,16,14,0)', 'rgba(20,16,14,0)', 'rgba(24,17,13,1)']}
          locations={[0, 0.25, 0.7, 1]}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: heroHeight + 1 }}
        />
      </BlurTargetView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: heroHeight - 64, paddingHorizontal: 14, paddingBottom: insets.bottom + 112 }}>
        <Glass tone="dark" radius={28} blur={photo} style={styles.sheet}>
          <View style={styles.between}>
            <View style={styles.tags}>
              {meal.spicy && <SpicyTag />}
              <T size="small" tint={color.soft}>{meal.minutes}</T>
            </View>
            <Rating value={meal.rating} />
          </View>
          <View style={[styles.between, { alignItems: 'flex-start' }]}>
            <T size="title" weight="bold" accessibilityRole="header" style={{ flex: 1 }}>{meal.name}</T>
            <T size="title" weight="bold" tint={color.orange}>{naira(priceOf(meal.id))}</T>
          </View>
          <T tint={color.soft}>{meal.description}</T>
          {seller && <Tap hitSlop={8} onPress={() => router.push(`/restaurant/${seller.id}`)}><T weight="medium" tint={color.orange}>From {seller.name}</T></Tap>}
          <View style={styles.rule} />

          <T size="heading" weight="semi" accessibilityRole="header">Customize</T>
          <View style={{ gap: 8 }}>
            <T>Size</T>
            <View style={styles.sizes}>
              {sizesFor(meal).map((s) => {
                const on = s.id === size
                return (
                  <Tap
                    key={s.id}
                    style={{ flex: 1 }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    aria-checked={on}
                    accessibilityLabel={s.price ? `${s.name}, plus ${naira(s.price)}` : s.name}
                    onPress={() => setSize(s.id)}
                  >
                    <Glass radius={14} tone={on ? 'warm' : 'clear'} style={styles.size}>
                      <T size="small" weight={on ? 'semi' : 'medium'}>{s.name}</T>
                      <T size="small" tint={on ? '#FFE3C7' : color.soft} style={{ fontSize: 12 }}>{s.price ? `+${naira(s.price)}` : 'Included'}</T>
                    </Glass>
                  </Tap>
                )
              })}
            </View>
          </View>
          {extrasFor(meal).map((e) => (
            <View key={e.id} style={styles.between}>
              <T style={{ flex: 1 }}>{e.name}</T>
              <T size="small" tint={color.soft}>{e.price ? `+${naira(e.price)}` : 'Free'}</T>
              <Toggle
                label={e.name}
                on={extras.includes(e.id)}
                onChange={(on) => setExtras(on ? [...extras, e.id] : extras.filter((x) => x !== e.id))}
              />
            </View>
          ))}
        </Glass>
      </ScrollView>

      <View style={[styles.top, { top: insets.top + 12 }]} pointerEvents="box-none">
        <IconButton icon="chevron-back" label="Go back" blur={photo} onPress={goBack} />
        <IconButton
          icon={favourite ? 'heart' : 'heart-outline'}
          tint={favourite ? color.red : color.text}
          label={favourite ? 'Remove from favourites' : 'Add to favourites'}
          blur={photo}
          onPress={() => toggleFavourite(meal.id)}
        />
      </View>
      <Glass tone="dark" radius={32} style={[styles.bar, { bottom: Math.max(insets.bottom, 14) }]}>
        <Stepper value={quantity} onChange={setQuantity} name={meal.name} />
        <PrimaryButton
          disabled={gone}
          label={gone ? 'Sold out' : width < 360 ? 'Add' : 'Add to cart'}
          trailing={naira(each * quantity)}
          style={{ flex: 1, paddingHorizontal: 8 }}
          onPress={() => {
            tick()
            if (addToCart(meal.id, size, extras, quantity)) router.navigate('/cart')
          }}
        />
      </Glass>
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: { padding: 20, gap: 14 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rule: { height: 1, backgroundColor: color.line },
  sizes: { flexDirection: 'row', gap: 8 },
  size: { minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  bar: { position: 'absolute', left: 14, right: 14, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
})

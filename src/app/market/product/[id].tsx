import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { GlassButton, IconButton, PrimaryButton, Stepper } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { HeroPage } from '../../../components/ui/HeroPage'
import { MealRow, Rating, tick } from '../../../components/shopping/meals'
import { Missing } from '../../../components/ui/Missing'
import { Facts, Heading } from '../../../components/ui/pieces'
import { T } from '../../../components/ui/T'
import type { Meal } from '../../../data/menu'
import { PRODUCTS } from '../../../data/products'
import { kitchenOf, restaurantById } from '../../../data/restaurants'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const product = PRODUCTS.find((p) => p.id === id)
  return product ? <Product key={id} product={product} /> : <Missing what="Item" />
}

function Product({ product: p }: { product: Meal }) {
  const { addToCart, priceOf, soldOut, favourites, toggleFavourite, shoppingList, toggleListItem } = useApp()
  const [quantity, setQuantity] = useState(1)
  const store = restaurantById(kitchenOf(p.id) ?? '')
  const liked = favourites.includes(p.id)
  const gone = soldOut.includes(p.id)
  const listed = shoppingList.includes(p.id)
  return (
    <HeroPage
      photo={p.photo}
      label={`Photo of ${p.name}`}
      actions={(blur) => <IconButton icon={liked ? 'heart' : 'heart-outline'} tint={liked ? color.red : color.text} label={liked ? 'Remove from favourites' : 'Add to favourites'} blur={blur} onPress={() => toggleFavourite(p.id)} />}
      bar={
        <Glass tone="dark" radius={32} style={{ padding: 10, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Stepper value={quantity} onChange={setQuantity} name={p.name} />
          <PrimaryButton label={gone ? 'Out of stock' : 'Add'} trailing={naira(priceOf(p.id) * quantity)} disabled={gone} style={{ flex: 1, paddingHorizontal: 8 }} onPress={() => { tick(); if (addToCart(p.id, 'regular', [], quantity)) router.replace('/market/cart') }} />
        </Glass>
      }
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <T size="title" weight="bold" style={{ flex: 1 }} accessibilityRole="header">{p.name}</T>
        <T size="title" weight="bold" tint={color.orange}>{naira(priceOf(p.id))}</T>
      </View>
      <Rating value={p.rating} />
      <T tint={color.soft}>{p.description}</T>
      <Facts rows={[['Size', p.unit ?? ''], ['Sold by', store?.name ?? ''], ['In stock', gone ? 'No' : 'Yes']]} />
      <GlassButton label={listed ? 'Remove from shopping list' : 'Add to shopping list'} onPress={() => toggleListItem(p.id)} />
      {store && <GlassButton label={`Visit ${store.name}`} onPress={() => router.push(`/market/store/${store.id}`)} />}
      <Heading title="From the same aisle" />
      {PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 2).map((x) => <MealRow key={x.id} meal={x} />)}
    </HeroPage>
  )
}

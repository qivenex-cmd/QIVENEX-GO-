import { View } from 'react-native'
import { goBack, Header, PrimaryButton } from '../../components/ui/controls'
import { MealRow } from '../../components/shopping/meals'
import { Heading } from '../../components/ui/pieces'
import { RestaurantCard } from '../../components/shopping/RestaurantCard'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { PRODUCTS } from '../../data/products'
import { STORES } from '../../data/restaurants'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function MarketFavourites() {
  const { favourites } = useApp()
  const saved = PRODUCTS.filter((p) => favourites.includes(p.id))
  return (
    <Screen>
      <Header title="Market favourites" />
      <View style={{ gap: 12 }}>
        <T tint={color.soft} center>Tap the supermarkets you use most.</T>
        {STORES.map((s) => <RestaurantCard key={s.id} restaurant={s} height={140} selectable />)}
        <Heading title="Saved items" />
        {saved.length ? saved.map((p) => <MealRow key={p.id} meal={p} />) : <T tint={color.soft}>Tap the heart on any item to keep it here.</T>}
        <PrimaryButton label="Done" onPress={goBack} />
      </View>
    </Screen>
  )
}

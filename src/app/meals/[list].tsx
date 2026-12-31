import { useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { MealRow } from '../../components/shopping/meals'
import { Missing } from '../../components/ui/Missing'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { MEALS, type Meal } from '../../data/menu'
import { color } from '../../theme'

const LISTS: Record<string, { title: string; note: string; test: (m: Meal) => boolean }> = {
  popular: { title: 'Popular meals', note: 'Sample favourites across every kitchen.', test: (m) => !!m.popular },
  quick: { title: 'Quick meals', note: 'Ready in about 20 minutes or less.', test: (m) => parseInt(m.minutes.split('-')[1]) <= 20 },
  budget: { title: 'Under ₦3,000', note: 'Good food for less.', test: (m) => m.price < 3000 },
  spicy: { title: 'Spicy meals', note: 'For people who like pepper.', test: (m) => !!m.spicy },
  deals: { title: 'Meal deals', note: 'Sample discounts, already taken off.', test: (m) => !!m.was },
}

export default function MealList() {
  const found = LISTS[useLocalSearchParams<{ list: string }>().list]
  if (!found) return <Missing what="List" />
  return (
    <Screen>
      <Header title={found.title} />
      <T tint={color.soft} center style={{ marginBottom: 16 }}>{found.note}</T>
      <View style={{ gap: 12 }}>{MEALS.filter(found.test).map((m) => <MealRow key={m.id} meal={m} />)}</View>
    </Screen>
  )
}

import { router } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header } from '../components/ui/controls'
import { MealRow } from '../components/shopping/meals'
import { Screen } from '../components/ui/Screen'
import { MEALS } from '../data/menu'
import { useApp } from '../state/app'

export default function Favourites() {
  const { favourites } = useApp()
  const meals = MEALS.filter((m) => favourites.includes(m.id))
  return (
    <Screen>
      <Header title="Favourites" />
      {meals.length === 0 ? (
        <Empty icon="heart-outline" title="No favourites yet" body="Tap the heart on a meal to keep it here." action="Browse meals" onAction={() => router.dismissTo('/home')} />
      ) : (
        <View style={{ gap: 12 }}>{meals.map((m) => <MealRow key={m.id} meal={m} />)}</View>
      )}
    </Screen>
  )
}

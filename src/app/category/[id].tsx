import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header, IconButton } from '../../components/ui/controls'
import { MealRow } from '../../components/shopping/meals'
import { Screen } from '../../components/ui/Screen'
import { CATEGORIES, MEALS } from '../../data/menu'
import { useApp } from '../../state/app'

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { count } = useApp()
  const category = CATEGORIES.find((c) => c.id === id)
  return (
    <Screen>
      <Header
        title={category?.name ?? 'Category'}
        right={<IconButton icon="bag-handle-outline" label={`My cart, ${count} items`} dot={count > 0} onPress={() => router.navigate('/cart')} />}
      />
      {category ? (
        <View style={{ gap: 12 }}>
          {MEALS.filter((m) => m.category === id).map((m) => <MealRow key={m.id} meal={m} />)}
        </View>
      ) : (
        <Empty icon="grid-outline" title="No such category" body="It may have been renamed." action="See categories" onAction={() => router.navigate('/categories')} />
      )}
    </Screen>
  )
}

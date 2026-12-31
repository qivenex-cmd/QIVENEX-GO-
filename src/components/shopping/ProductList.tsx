import { View } from 'react-native'
import type { Meal } from '../../data/menu'
import { color } from '../../theme'
import { Header } from '../ui/controls'
import { MealRow } from './meals'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'

export function ProductList({ title, note, items }: { title: string; note?: string; items: Meal[] }) {
  return (
    <Screen>
      <Header title={title} />
      <View style={{ gap: 12 }}>
        {note && <T tint={color.soft} center>{note}</T>}
        {items.map((p) => <MealRow key={p.id} meal={p} />)}
      </View>
    </Screen>
  )
}

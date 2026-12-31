import { useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Header } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { MealRow } from '../../../components/shopping/meals'
import { Missing } from '../../../components/ui/Missing'
import { Heading } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { mealById } from '../../../data/menu'
import { KITS } from '../../../data/products'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function Kit() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { priceOf } = useApp()
  const kit = KITS.find((k) => k.id === id)
  if (!kit) return <Missing what="Basket" />
  return (
    <Screen>
      <Header title={kit.name} />
      <View style={{ gap: 12 }}>
        <T tint={color.soft} center>Everything together: {naira(kit.items.reduce((n, i) => n + priceOf(i), 0))}</T>
        {kit.items.map((i) => <MealRow key={i} meal={mealById(i)!} />)}
        <Heading title="How to make it" />
        {kit.steps.map((s, i) => <Glass key={s} radius={20} style={{ padding: 16, flexDirection: 'row', gap: 12 }}><T weight="bold" tint={color.orange}>{i + 1}</T><T style={{ flex: 1 }}>{s}</T></Glass>)}
      </View>
    </Screen>
  )
}

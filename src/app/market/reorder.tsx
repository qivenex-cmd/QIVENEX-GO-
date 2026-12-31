import { router } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header } from '../../components/ui/controls'
import { MealRow } from '../../components/shopping/meals'
import { Screen } from '../../components/ui/Screen'
import { PRODUCTS } from '../../data/products'
import { useApp } from '../../state/app'

export default function Reorder() {
  const { myOrders } = useApp()
  const items = PRODUCTS.filter((p) => myOrders.some((o) => o.lines.some((l) => l.mealId === p.id)))
  return (
    <Screen>
      <Header title="Buy again" />
      {items.length ? <View style={{ gap: 12 }}>{items.map((p) => <MealRow key={p.id} meal={p} />)}</View> : <Empty icon="repeat" title="Nothing to buy again" body="Groceries you order show here for next time." action="Go to market" onAction={() => router.dismissTo('/market')} />}
    </Screen>
  )
}

import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Food, GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Missing } from '../../../components/ui/Missing'
import { Facts } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { useSeller } from '../../../components/portals/Seller'
import { mealById } from '../../../data/menu'
import { naira } from '../../../lib/pricing'

export default function KitchenItem() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { app, seller, orders } = useSeller('kitchen')
  const m = seller.menu.includes(id) ? mealById(id) : undefined
  if (!m) return <Missing what="Meal" />
  const sold = orders.filter((o) => o.stage !== 'cancelled').flatMap((o) => o.lines).filter((l) => l.mealId === id).reduce((n, l) => n + l.quantity, 0)
  const gone = app.soldOut.includes(id)
  return (
    <Screen>
      <Header title={m.name} />
      <View style={{ gap: 16 }}>
        <Glass radius={28}><Food source={m.photo} size={220} fit="cover" style={{ width: '100%' }} /></Glass>
        <Facts rows={[['Price', naira(app.priceOf(id))], ['Ordered (sample)', String(sold)], ['Available', gone ? 'No' : 'Yes']]} />
        <PrimaryButton label={gone ? 'Mark available' : 'Mark sold out'} onPress={() => app.toggleSoldOut(id)} />
        <GlassButton label="Change price" onPress={() => router.push('/kitchen/edit-price')} />
      </View>
    </Screen>
  )
}

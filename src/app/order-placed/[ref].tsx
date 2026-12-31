import Ionicons from '@expo/vector-icons/Ionicons'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useEffect } from 'react'
import { Platform, View } from 'react-native'
import { GlassButton, PrimaryButton } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { OrderPage } from '../../components/orders/OrderPage'
import { Facts, LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { restaurantById } from '../../data/restaurants'
import { vehicleById } from '../../data/vehicles'
import { minutesLeft } from '../../lib/orders'
import { naira } from '../../lib/pricing'
import { useApp, type Order } from '../../state/app'
import { color } from '../../theme'

export default function Page() {
  return <OrderPage>{(order) => <Placed order={order} />}</OrderPage>
}

function Placed({ order: o }: { order: Order }) {
  const seller = restaurantById(o.restaurantId)
  const { orders } = useApp()
  const together = orders.filter((x) => x.mine && x.batch && x.batch === o.batch)
  const total = together.reduce((n, x) => n + x.bill.total, 0)
  const home = seller?.kind === 'market' ? '/market' : '/home'
  useEffect(() => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
  }, [])
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <Glass tone="warm" radius={52} style={{ width: 104, height: 104, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="checkmark" size={56} color="#fff" /></Glass>
        <T size="hero" weight="bold" center accessibilityRole="header">{together.length > 1 ? `${together.length} orders confirmed` : 'Order confirmed'}</T>
        <T tint={color.soft} center>{o.payment === 'paystack' ? 'Paystack confirmed your test payment. No real money moved and no seller was contacted.' : 'This is a demo, so no seller was contacted and no money was taken.'}</T>
        {together.length > 1 ? <><LinkList items={together.map((x) => ({ icon: 'navigate', label: restaurantById(x.restaurantId)?.name ?? x.ref, hint: `Track ${x.ref}, ${naira(x.bill.total)}`, href: `/track/${x.ref}` }))} /><Facts rows={[['Paid together (sample)', naira(total)]]} /></> : <Facts rows={[['Order', o.ref], ['From', seller?.name ?? ''], ['Coming by', vehicleById(o.vehicle).name], ['Expected in', `About ${minutesLeft(o.stage, o.ride, vehicleById(o.vehicle).minutes)} min`], ['Total', naira(o.bill.total)]]} />}
        <PrimaryButton label={together.length > 1 ? 'Track the first order' : 'Track order'} icon="navigate" onPress={() => { router.dismissTo(home); router.push(`/track/${o.ref}`) }} />
        <GlassButton label="Back to home" onPress={() => router.dismissTo(home)} />
      </View>
    </Screen>
  )
}

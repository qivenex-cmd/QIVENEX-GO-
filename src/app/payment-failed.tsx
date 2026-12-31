import { router } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header } from '../components/ui/controls'
import { LinkList } from '../components/ui/pieces'
import { Screen } from '../components/ui/Screen'

export default function PaymentFailed() {
  return (
    <Screen>
      <Header title="Payment" />
      <Empty icon="card-outline" title="Order not placed" body="Your cart is safe. Check your address and payment method, then try again." action="Back to cart" onAction={() => router.replace('/cart')} />
      <View style={{ paddingBottom: 12 }}><LinkList items={[{ icon: 'help-circle', label: 'Help with payments', href: '/help-payments' }]} /></View>
    </Screen>
  )
}

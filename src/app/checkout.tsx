import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { AddressList } from '../components/account/Addresses'
import { Bill } from '../components/orders/Bill'
import { Empty, Field, Header, PrimaryButton, Tap, type IconName } from '../components/ui/controls'
import { Dialog } from '../components/ui/Dialog'
import { Glass } from '../components/ui/Glass'
import { Facts, LinkList } from '../components/ui/pieces'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { restaurantById } from '../data/restaurants'
import { vehicleById } from '../data/vehicles'
import { isEmail, PAYSTACK_ON } from '../lib/payments'
import { naira } from '../lib/pricing'
import { useApp, type PaymentMethod } from '../state/app'
import { color } from '../theme'

const METHODS: { id: PaymentMethod; name: string; icon: IconName }[] = PAYSTACK_ON ? [
  { id: 'paystack', name: 'Card, transfer or USSD', icon: 'card-outline' },
  { id: 'wallet', name: 'Wallet', icon: 'wallet-outline' },
] : [
  { id: 'card', name: 'Debit card', icon: 'card-outline' },
  { id: 'transfer', name: 'Bank transfer', icon: 'swap-horizontal-outline' },
  { id: 'wallet', name: 'Wallet', icon: 'wallet-outline' },
]

export default function Checkout() {
  const { cart, parts, address, bill, wallet, vehicle, values, setValue, closed } = useApp()
  const [method, setMethod] = useState<PaymentMethod>(METHODS[0].id)
  const [asking, setAsking] = useState(false)
  const [tried, setTried] = useState(false)
  const email = String(values.receiptEmail ?? '')
  const market = parts.every((p) => restaurantById(p.seller)?.kind === 'market')
  const shut = parts.find((p) => closed.includes(p.seller))
  const problem = !address
    ? 'Add a delivery address to continue.'
    : shut
      ? `${restaurantById(shut.seller)?.name} has paused orders. Remove its items or try again later.`
      : method === 'wallet' && wallet < bill.total
        ? `Your wallet is ${naira(bill.total - wallet)} short. Choose another payment method.`
        : null
  const pay = () => router.replace(method === 'paystack' ? '/pay' : `/processing?method=${method}`)
  const confirm = () => {
    setTried(true)
    if (method === 'paystack' && !isEmail(email)) return
    if (method === 'wallet' && values.pinCheckout) setAsking(true)
    else pay()
  }

  return (
    <Screen
      overlay={(target) => asking && (
        <Dialog title="Pay from wallet?" blur={target} onClose={() => setAsking(false)}>
          <T tint={color.soft} center>{naira(bill.total)} leaves your demo wallet.</T>
          <PrimaryButton label="Pay now" onPress={pay} />
        </Dialog>
      )}
    >
      <Header title="Checkout" />
      {cart.length === 0 ? (
        <Empty icon="bag-handle-outline" title="Nothing to check out" body="Add something to your cart first." action="Start shopping" onAction={() => router.dismissTo('/home')} />
      ) : (
        <View style={{ gap: 22 }}>
          <AddressList />
          <LinkList items={[
            { icon: 'bicycle', label: `Delivery by ${vehicleById(vehicle).name.toLowerCase()}`, hint: `About ${vehicleById(vehicle).minutes} min ride`, href: '/delivery-vehicle' },
            { icon: 'flag', label: 'Delivery note', hint: String(values.landmark || values.handover || 'None'), href: '/delivery-note' },
            { icon: 'gift', label: 'Send as a gift', hint: values.giftName ? `For ${values.giftName}` : 'Off', href: '/gift-order' },
          ]} />
          <View style={{ gap: 10 }}>
            <T size="heading" weight="semi" accessibilityRole="header">Payment method</T>
            {METHODS.map((m) => {
              const on = m.id === method
              return (
                <Tap key={m.id} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={m.id === 'wallet' ? `${m.name}, balance ${naira(wallet)}` : m.name} onPress={() => setMethod(m.id)}>
                  <Glass radius={20} tone={on ? 'warm' : 'clear'} style={styles.method}>
                    <Ionicons name={m.icon} size={21} color="#fff" />
                    <T weight="medium" style={{ flex: 1 }}>{m.name}</T>
                    {m.id === 'wallet' && <T size="small" tint={on ? '#F1DCCB' : color.soft}>{naira(wallet)}</T>}
                    <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color="#fff" />
                  </Glass>
                </Tap>
              )
            })}
            {method === 'paystack' && (
              <>
                <Field label="Email for your receipt" icon="mail-outline" value={email} onChangeText={(t) => setValue('receiptEmail', t)} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" maxLength={200} error={tried && !isEmail(email) ? 'Enter a valid email.' : null} />
                <T size="small" tint={color.soft}>You pay on Paystack’s secure page. This is test mode, so no real money moves.</T>
              </>
            )}
          </View>
          <View style={{ gap: 10 }}>
            <T size="heading" weight="semi" accessibilityRole="header">{market ? 'Basket summary' : 'Order summary'}</T>
            {parts.length > 1 && <Facts rows={parts.map((p) => {
              const n = p.lines.reduce((sum, l) => sum + l.quantity, 0)
              return [restaurantById(p.seller)?.name ?? '', `${n} ${n === 1 ? 'item' : 'items'}`]
            })} />}
            <Bill />
          </View>
          {problem && <T tint="#FF9A92" accessibilityLiveRegion="polite">{problem}</T>}
          <PrimaryButton label={method === 'paystack' ? 'Pay with Paystack' : 'Confirm order'} trailing={naira(bill.total)} disabled={!!problem} onPress={confirm} />
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({ method: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, minHeight: 56 } })

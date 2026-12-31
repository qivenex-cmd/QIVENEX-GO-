import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Field, Header, PrimaryButton } from '../../../components/ui/controls'
import { Missing } from '../../../components/ui/Missing'
import { OrderPage } from '../../../components/orders/OrderPage'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { MY_RIDER, useApp, type Order } from '../../../state/app'
import { color } from '../../../theme'

export default function Page() {
  return <OrderPage>{(o) => (o.rider === MY_RIDER ? <Complete order={o} /> : <Missing what="Delivery" />)}</OrderPage>
}

function Complete({ order: o }: { order: Order }) {
  const { advance } = useApp()
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  if (o.stage === 'received') {
    return (
      <Screen>
        <Header title="Delivered" />
        <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
          <T size="hero" weight="bold" center>Well done</T>
          <T tint={color.soft} center>{o.ref} is complete and added to your earnings.</T>
          <PrimaryButton label="Back to today" onPress={() => router.replace('/rider')} />
        </View>
      </Screen>
    )
  }
  const finish = () => {
    if (o.stage !== 'arrived') return setError('Mark that you have arrived first.')
    if (pin !== o.pin) return setError('That PIN does not match. Ask the customer to check it.')
    advance(o.ref, 'rider')
  }
  return (
    <Screen>
      <Header title="Complete delivery" />
      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <T size="title" weight="bold" center>Ask for the 4-digit PIN</T>
        <T tint={color.soft} center>{o.mine ? 'The customer sees it on their tracking screen.' : `Sample order. The PIN is ${o.pin}.`}</T>
        <Field label="Customer PIN" icon="keypad-outline" value={pin} onChangeText={(v) => { setPin(v.replace(/\D/g, '')); setError(null) }} keyboardType="number-pad" maxLength={4} error={error} onSubmitEditing={finish} />
        <PrimaryButton label="Complete delivery" disabled={pin.length < 4} onPress={finish} />
      </View>
    </Screen>
  )
}

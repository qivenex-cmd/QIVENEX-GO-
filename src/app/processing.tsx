import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useRef } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Glass } from '../components/ui/Glass'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { useApp, type PaymentMethod } from '../state/app'
import { color } from '../theme'

export default function Processing() {
  const method = (useLocalSearchParams<{ method: PaymentMethod }>().method ?? 'card') as PaymentMethod
  const { placeOrder } = useApp()
  const place = useRef(placeOrder)
  useEffect(() => {
    const timer = setTimeout(() => {
      const ref = place.current(method)
      router.replace(ref ? `/order-placed/${ref}` : '/payment-failed')
    }, 1400)
    return () => clearTimeout(timer)
  }, [method])
  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 }} accessibilityLiveRegion="polite">
        <Glass tone="warm" radius={52} style={{ width: 104, height: 104, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator size="large" color="#fff" /></Glass>
        <T size="title" weight="bold" center>Placing your order</T>
        <T tint={color.soft} center>Demo only. No money is taken.</T>
      </View>
    </Screen>
  )
}

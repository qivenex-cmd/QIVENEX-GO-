import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Field, Food, Header, PrimaryButton } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Missing } from '../../../components/ui/Missing'
import { Facts } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { serviceById } from '../../../data/barbing'
import { naira } from '../../../lib/pricing'
import { RULES } from '../../../lib/rules'
import { MY_BARBERSHOP, useApp } from '../../../state/app'
import { color } from '../../../theme'

/** The shop's own view of a service: what it earns, and its price. */
export default function BarberService() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { bookings, servicePrice, setPrice } = useApp()
  const [price, setPriceText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const s = serviceById(id)
  if (!s) return <Missing what="Service" />
  const mine = bookings.filter((b) => b.shopId === MY_BARBERSHOP && b.serviceId === id)
  const done = mine.filter((b) => b.status === 'done')
  const save = () => {
    const problem = RULES.amount(price)
    setError(problem)
    if (problem) return
    setPrice(id, Number(price))
    setPriceText('')
    setSaved(true)
  }
  return (
    <Screen>
      <Header title={s.name} />
      <View style={{ gap: 16 }}>
        <Glass radius={28}><Food source={s.photo} size={190} fit="cover" style={{ width: '100%' }} /></Glass>
        <Facts rows={[['Price now', naira(servicePrice(id))], ['Time in the chair', `${s.minutes} min`], ['Booked (sample)', String(mine.filter((b) => b.status !== 'cancelled').length)], ['Earned (sample)', naira(done.reduce((n, b) => n + b.price, 0))]]} />
        <Field label="New price in naira" icon="pricetag-outline" value={price} onChangeText={(v) => { setPriceText(v); setError(null); setSaved(false) }} keyboardType="number-pad" maxLength={6} error={error} />
        {saved && <T tint={color.soft} center accessibilityLiveRegion="polite">Price saved. New bookings use it.</T>}
        <PrimaryButton label="Save price" onPress={save} />
      </View>
    </Screen>
  )
}

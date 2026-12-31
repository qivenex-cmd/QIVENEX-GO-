import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Food, GlassButton, Header, PrimaryButton } from '../components/ui/controls'
import { Glass } from '../components/ui/Glass'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { MEALS } from '../data/menu'
import { naira } from '../lib/pricing'
import { useApp } from '../state/app'
import { color } from '../theme'

export default function Surprise() {
  const { priceOf } = useApp()
  const [i, setI] = useState(() => Math.floor(Math.random() * MEALS.length))
  const meal = MEALS[i]
  return (
    <Screen>
      <Header title="Surprise me" />
      <Glass tone="warm" radius={30} style={{ padding: 24, alignItems: 'center', gap: 14 }}>
        <Food source={meal.image} size={240} />
        <T size="title" weight="bold" center>{meal.name}</T>
        <T center tint="#F1DCCB">{meal.description}</T>
        <T size="heading" weight="bold">{naira(priceOf(meal.id))}</T>
      </Glass>
      <View style={{ gap: 12, marginTop: 18 }}>
        <PrimaryButton label="I will have this" onPress={() => router.push(`/meal/${meal.id}`)} />
        <GlassButton label="Try another" onPress={() => setI((i + 1 + Math.floor(Math.random() * (MEALS.length - 1))) % MEALS.length)} />
      </View>
      <T size="small" tint={color.soft} center style={{ marginTop: 14 }}>Picked at random</T>
    </Screen>
  )
}

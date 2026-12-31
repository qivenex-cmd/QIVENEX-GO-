import { router } from 'expo-router'
import { View } from 'react-native'
import { BarberRow } from '../../components/barbing/booking'
import { Header } from '../../components/ui/controls'
import { Heading } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { useHair } from '../../components/barbing/useHair'

export default function Barbers() {
  const { words, shops, stylists } = useHair()
  return (
    <Screen>
      <Header title={words.people} />
      <View style={{ gap: 12 }}>
        {shops.map((s) => (
          <View key={s.id} style={{ gap: 10 }}>
            <Heading title={s.name} />
            {stylists.filter((b) => b.shopId === s.id).map((b) => <BarberRow key={b.id} barber={b} onPress={() => router.push(`/barbing/barber/${b.id}`)} />)}
          </View>
        ))}
      </View>
    </Screen>
  )
}

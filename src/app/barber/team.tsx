import { router } from 'expo-router'
import { View } from 'react-native'
import { BarberRow } from '../../components/barbing/booking'
import { Header, PrimaryButton } from '../../components/ui/controls'
import { Screen } from '../../components/ui/Screen'
import { BARBERS } from '../../data/barbing'
import { wordsAt } from '../../components/barbing/useHair'
import { useApp } from '../../state/app'

export default function BarberTeam() {
  const { salon } = useApp()
  const words = wordsAt(salon.id)
  return (
    <Screen>
      <Header title={words.people} />
      <View style={{ gap: 12 }}>
        {BARBERS.filter((b) => b.shopId === salon.id).map((b) => <BarberRow key={b.id} barber={b} onPress={() => router.push(`/barber/staff/${b.id}`)} />)}
        <PrimaryButton label={`Add a ${words.person.toLowerCase()}`} icon="add" onPress={() => router.push('/barber/add-barber')} />
      </View>
    </Screen>
  )
}

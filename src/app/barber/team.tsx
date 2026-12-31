import { router } from 'expo-router'
import { View } from 'react-native'
import { BarberRow } from '../../components/barbing/booking'
import { Header, PrimaryButton } from '../../components/ui/controls'
import { Screen } from '../../components/ui/Screen'
import { BARBERS } from '../../data/barbing'
import { MY_BARBERSHOP } from '../../state/app'

export default function BarberTeam() {
  return (
    <Screen>
      <Header title="Barbers" />
      <View style={{ gap: 12 }}>
        {BARBERS.filter((b) => b.shopId === MY_BARBERSHOP).map((b) => <BarberRow key={b.id} barber={b} onPress={() => router.push(`/barber/staff/${b.id}`)} />)}
        <PrimaryButton label="Add a barber" icon="add" onPress={() => router.push('/barber/add-barber')} />
      </View>
    </Screen>
  )
}

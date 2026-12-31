import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { View } from 'react-native'
import { BookingPage } from '../../../components/barbing/booking'
import { GlassButton, PrimaryButton } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Facts } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { barberById, serviceById } from '../../../data/barbing'
import { color } from '../../../theme'
import { wordsAt } from '../../../components/barbing/useHair'

export default function Page() {
  return (
    <BookingPage>
      {(b) => (
        <Screen>
          <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
            <Glass tone="warm" radius={52} style={{ width: 104, height: 104, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}><Ionicons name="cut" size={48} color="#fff" /></Glass>
            <T size="hero" weight="bold" center accessibilityRole="header">Booking sent</T>
            <T tint={color.soft} center>The shop still has to accept it. This is a demo, so no real shop was contacted.</T>
            <Facts rows={[['Booking', b.ref], ['Style', serviceById(b.serviceId)?.name ?? ''], [wordsAt(b.shopId).person, barberById(b.barberId)?.name ?? ''], ['When', `${b.day} at ${b.time}`]]} />
            <PrimaryButton label="View booking" onPress={() => router.replace(`/barbing/booking/${b.ref}`)} />
            <GlassButton label="Back to hair" onPress={() => router.dismissTo('/barbing')} />
          </View>
        </Screen>
      )}
    </BookingPage>
  )
}

import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Missing } from '../../../components/ui/Missing'
import { Avatar } from '../../../components/orders/OrderBits'
import { Facts } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { barberById, shopById } from '../../../data/barbing'
import { freeTimes } from '../../../lib/bookings'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function BarberProfile() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { bookings, updateDraft, closed } = useApp()
  const b = barberById(id)
  if (!b) return <Missing what="Barber" />
  const shop = shopById(b.shopId)!
  return (
    <Screen>
      <Header title="Barber" />
      <View style={{ gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 10 }}><Avatar name={b.name} size={110} /><T size="title" weight="bold">{b.name}</T><T tint={color.soft}>{b.skill}</T></View>
        <Facts rows={[['Shop', shop.name], ['Sample experience', `${b.years} years`], ['Free tomorrow', `${freeTimes(bookings, b.id, 'Tomorrow').length} times`]]} />
        <PrimaryButton label={`Book ${b.name}`} disabled={closed.includes(shop.id)} onPress={() => { updateDraft({ shopId: shop.id, barberId: b.id, time: '' }); router.push('/barbing/book/service') }} />
        <GlassButton label={`Visit ${shop.name}`} onPress={() => router.push(`/barbing/shop/${shop.id}`)} />
        <T size="small" center tint={color.soft}>An invented person for the demo</T>
      </View>
    </Screen>
  )
}

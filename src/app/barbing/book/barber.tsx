import { router } from 'expo-router'
import { BarberRow, BookStep } from '../../../components/barbing/booking'
import { Chips } from '../../../components/ui/pieces'
import { T } from '../../../components/ui/T'
import { BARBERS, shopById, SHOPS } from '../../../data/barbing'
import { useApp } from '../../../state/app'

export default function BookBarber() {
  const { draft, updateDraft, closed } = useApp()
  const shut = closed.includes(draft.shopId)
  return (
    <BookStep step={2} title="Choose a barber" action="Next: time" disabled={shut} onNext={() => router.push('/barbing/book/time')}>
      <T weight="medium">Shop</T>
      <Chips options={SHOPS.map((s) => s.name)} value={shopById(draft.shopId)?.name ?? ''} onChange={(name) => { const shop = SHOPS.find((s) => s.name === name)!; updateDraft({ shopId: shop.id, barberId: BARBERS.find((b) => b.shopId === shop.id)!.id, time: '' }) }} />
      {shut && <T tint="#FF9A92">This shop is not taking bookings. Choose another one.</T>}
      <T weight="medium">Barber</T>
      {BARBERS.filter((b) => b.shopId === draft.shopId).map((b) => <BarberRow key={b.id} barber={b} on={b.id === draft.barberId} onPress={() => updateDraft({ barberId: b.id, time: '' })} />)}
    </BookStep>
  )
}

import { router } from 'expo-router'
import { BarberRow, BookStep } from '../../../components/barbing/booking'
import { Chips } from '../../../components/ui/pieces'
import { T } from '../../../components/ui/T'
import { wordsAt } from '../../../components/barbing/useHair'
import { serviceById, shopById, SHOPS, whoDoes } from '../../../data/barbing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function BookBarber() {
  const { draft, updateDraft, closed } = useApp()
  const words = wordsAt(draft.shopId)
  const people = whoDoes(draft.serviceId)
  const shops = SHOPS.filter((s) => people.some((b) => b.shopId === s.id))
  const shut = closed.includes(draft.shopId)
  return (
    <BookStep step={2} title={`Choose a ${words.person.toLowerCase()}`} action="Next: time" disabled={shut} onNext={() => router.push('/barbing/book/time')}>
      <T tint={color.soft}>For {serviceById(draft.serviceId)?.name}</T>
      <T weight="medium">{words.place}</T>
      <Chips options={shops.map((s) => s.name)} value={shopById(draft.shopId)?.name ?? ''} onChange={(name) => updateDraft({ shopId: shops.find((s) => s.name === name)!.id })} />
      {shut && <T tint="#FF9A92">This place is not taking bookings. Choose another one.</T>}
      <T weight="medium">{words.person}</T>
      {people.filter((b) => b.shopId === draft.shopId).map((b) => <BarberRow key={b.id} barber={b} on={b.id === draft.barberId} onPress={() => updateDraft({ barberId: b.id, time: '' })} />)}
    </BookStep>
  )
}

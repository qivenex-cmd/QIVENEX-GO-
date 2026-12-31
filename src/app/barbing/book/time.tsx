import { router } from 'expo-router'
import { BookStep, TimePicker } from '../../../components/barbing/booking'
import { T } from '../../../components/ui/T'
import { barberById } from '../../../data/barbing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function BookTime() {
  const { draft, updateDraft, bookings } = useApp()
  return (
    <BookStep step={3} title="Choose a time" action="Next: place" disabled={!draft.time} onNext={() => router.push('/barbing/book/place')}>
      <T tint={color.soft}>With {barberById(draft.barberId)?.name}. Crossed-out times are taken.</T>
      <TimePicker barberId={draft.barberId} day={draft.day} time={draft.time} bookings={bookings} onPick={(day, time) => updateDraft({ day, time })} />
    </BookStep>
  )
}

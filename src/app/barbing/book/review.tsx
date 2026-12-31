import { router } from 'expo-router'
import { useState } from 'react'
import { BookStep } from '../../../components/barbing/booking'
import { Facts } from '../../../components/ui/pieces'
import { T } from '../../../components/ui/T'
import { barberById, serviceById, shopById } from '../../../data/barbing'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'
import { wordsAt } from '../../../components/barbing/useHair'

export default function BookReview() {
  const { draft, draftPrice, address, book } = useApp()
  const [problem, setProblem] = useState(false)
  const words = wordsAt(draft.shopId)
  const confirm = () => {
    const ref = book()
    if (!ref) return setProblem(true)
    router.dismissTo('/barbing')
    router.push(`/barbing/booked/${ref}`)
  }
  return (
    <BookStep step={5} title="Check and book" action="Confirm booking" disabled={!draft.time} onNext={confirm}>
      <Facts rows={[['Style', serviceById(draft.serviceId)?.name ?? ''], [words.place, shopById(draft.shopId)?.name ?? ''], [words.person, barberById(draft.barberId)?.name ?? ''], ['When', draft.time ? `${draft.day} at ${draft.time}` : 'No time chosen'], ['Where', draft.place === 'home' ? `At ${address?.label ?? 'my place'}` : `At the ${words.place.toLowerCase()}`], ['Price', naira(draftPrice)]]} />
      <T tint={color.soft}>Pay the shop after your visit. You can move or cancel until the service starts.</T>
      {(problem || !draft.time) && <T tint="#FF9A92" accessibilityLiveRegion="polite">{problem ? 'That time is no longer free. Go back and pick another.' : 'Go back and choose a time first.'}</T>}
    </BookStep>
  )
}

import { router, useLocalSearchParams } from 'expo-router'
import { BookStep, ServiceRow } from '../../../components/barbing/booking'
import { useHair } from '../../../components/barbing/useHair'
import { barberById, SERVICES, stylesAt } from '../../../data/barbing'
import { useApp } from '../../../state/app'

const styleList = (ids: string[]) => SERVICES.filter((s) => ids.includes(s.id))

export default function BookService() {
  const { with: person, at } = useLocalSearchParams<{ with?: string; at?: string }>()
  const { draft, updateDraft } = useApp()
  const { styles } = useHair()
  // From a person's page show what they do, and from a shop's page what the shop does.
  const list = person ? styleList(barberById(person)?.styles ?? []) : at ? stylesAt(at) : styles
  return (
    <BookStep step={1} title="Choose a style" action="Next: who does it" onNext={() => router.push('/barbing/book/barber')}>
      {list.map((s) => <ServiceRow key={s.id} service={s} on={s.id === draft.serviceId} onPress={() => updateDraft({ serviceId: s.id })} />)}
    </BookStep>
  )
}

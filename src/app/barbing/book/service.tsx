import { router } from 'expo-router'
import { BookStep, ServiceRow } from '../../../components/barbing/booking'
import { SERVICES } from '../../../data/barbing'
import { useApp } from '../../../state/app'

export default function BookService() {
  const { draft, updateDraft } = useApp()
  return (
    <BookStep step={1} title="Choose a service" action="Next: barber" onNext={() => router.push('/barbing/book/barber')}>
      {SERVICES.map((s) => <ServiceRow key={s.id} service={s} on={s.id === draft.serviceId} onPress={() => updateDraft({ serviceId: s.id })} />)}
    </BookStep>
  )
}

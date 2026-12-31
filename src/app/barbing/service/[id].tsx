import { router, useLocalSearchParams } from 'expo-router'
import { PrimaryButton } from '../../../components/ui/controls'
import { HeroPage } from '../../../components/ui/HeroPage'
import { Missing } from '../../../components/ui/Missing'
import { Facts, LinkList, Heading } from '../../../components/ui/pieces'
import { T } from '../../../components/ui/T'
import { HOME_VISIT_FEE, serviceById, whoDoes } from '../../../data/barbing'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'
import { BarberRow } from '../../../components/barbing/booking'
import { wordsAt } from '../../../components/barbing/useHair'

export default function ServiceDetails() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { servicePrice, updateDraft } = useApp()
  const s = serviceById(id)
  if (!s) return <Missing what="Service" />
  const people = whoDoes(s.id)
  const words = wordsAt(people[0].shopId)
  return (
    <HeroPage photo={s.photo} label={`Photo of ${s.name}`} bar={<PrimaryButton label="Book this" trailing={naira(servicePrice(s.id))} onPress={() => { updateDraft({ serviceId: s.id, time: '' }); router.push('/barbing/book/barber') }} />}>
      <T size="title" weight="bold" accessibilityRole="header">{s.name}</T>
      <T tint={color.soft}>{s.about}</T>
      <Facts rows={[['Time', `About ${s.minutes} min`], [`At the ${words.place.toLowerCase()}`, naira(servicePrice(s.id))], ['At your place', naira(servicePrice(s.id) + HOME_VISIT_FEE)]]} />
      <Heading title={s.for === 'women' ? 'Hairdressers who make this' : 'Barbers who do this'} />
      {people.map((b) => <BarberRow key={b.id} barber={b} onPress={() => router.push(`/barbing/barber/${b.id}`)} />)}
      <LinkList items={[{ icon: 'water', label: 'Aftercare tips', href: '/barbing/aftercare' }, { icon: 'home', label: 'How home visits work', href: '/barbing/home-visits' }]} />
    </HeroPage>
  )
}

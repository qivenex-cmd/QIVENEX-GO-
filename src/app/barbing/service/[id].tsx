import { router, useLocalSearchParams } from 'expo-router'
import { PrimaryButton } from '../../../components/ui/controls'
import { HeroPage } from '../../../components/ui/HeroPage'
import { Missing } from '../../../components/ui/Missing'
import { Facts, LinkList } from '../../../components/ui/pieces'
import { T } from '../../../components/ui/T'
import { HOME_VISIT_FEE, serviceById } from '../../../data/barbing'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function ServiceDetails() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { servicePrice, updateDraft } = useApp()
  const s = serviceById(id)
  if (!s) return <Missing what="Service" />
  return (
    <HeroPage photo={s.photo} label={`Photo of ${s.name}`} bar={<PrimaryButton label="Book this" trailing={naira(servicePrice(s.id))} onPress={() => { updateDraft({ serviceId: s.id, time: '' }); router.push('/barbing/book/barber') }} />}>
      <T size="title" weight="bold" accessibilityRole="header">{s.name}</T>
      <T tint={color.soft}>{s.about}</T>
      <Facts rows={[['Time', `About ${s.minutes} min`], ['At the shop', naira(servicePrice(s.id))], ['At your place', naira(servicePrice(s.id) + HOME_VISIT_FEE)]]} />
      <LinkList items={[{ icon: 'water', label: 'Aftercare tips', href: '/barbing/aftercare' }, { icon: 'home', label: 'How home visits work', href: '/barbing/home-visits' }]} />
    </HeroPage>
  )
}

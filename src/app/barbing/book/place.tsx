import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { View } from 'react-native'
import { BookStep } from '../../../components/barbing/booking'
import { Tap, type IconName } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { LinkList } from '../../../components/ui/pieces'
import { T } from '../../../components/ui/T'
import { HOME_VISIT_FEE, shopById } from '../../../data/barbing'
import { naira } from '../../../lib/pricing'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'
import { wordsAt } from '../../../components/barbing/useHair'

export default function BookPlace() {
  const { draft, updateDraft, address } = useApp()
  const places: { id: 'shop' | 'home'; icon: IconName; title: string; note: string }[] = [
    { id: 'shop', icon: 'storefront', title: `At the ${wordsAt(draft.shopId).place.toLowerCase()}`, note: shopById(draft.shopId)?.name ?? '' },
    { id: 'home', icon: 'home', title: 'At my place', note: `Adds ${naira(HOME_VISIT_FEE)} (sample fee)` },
  ]
  const missing = draft.place === 'home' && !address
  return (
    <BookStep step={4} title="Choose a place" action="Next: check details" disabled={missing} onNext={() => router.push('/barbing/book/review')}>
      {places.map((p) => {
        const on = p.id === draft.place
        return (
          <Tap key={p.id} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={p.title} onPress={() => updateDraft({ place: p.id })}>
            <Glass radius={24} tone={on ? 'warm' : 'clear'} style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Ionicons name={p.icon} size={30} color="#fff" />
              <View style={{ flex: 1 }}><T size="heading" weight="semi">{p.title}</T><T size="small" tint={on ? '#F1DCCB' : color.soft}>{p.note}</T></View>
              <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color="#fff" />
            </Glass>
          </Tap>
        )
      })}
      {draft.place === 'home' && <LinkList items={[{ icon: 'location', label: address ? `Come to ${address.label}` : 'Add an address first', hint: address?.detail, href: '/addresses' }]} />}
    </BookStep>
  )
}

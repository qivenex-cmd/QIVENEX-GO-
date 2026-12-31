import { router } from 'expo-router'
import { ChoiceCard } from '../components/ui/ChoiceCard'
import type { IconName } from '../components/ui/controls'
import { JoinStep } from '../components/account/JoinStep'
import { useHair } from '../components/barbing/useHair'
import { MEALS, type Meal } from '../data/menu'
import { useApp } from '../state/app'

const STARTS: { path: string; icon: IconName; title: string; note: string; photo: Meal['photo'] }[] = [
  { path: '/home', icon: 'restaurant', title: 'Food', note: 'Order from restaurants', photo: MEALS[0].photo },
  { path: '/market', icon: 'basket', title: 'Market', note: 'Shop supermarkets', photo: require('../../assets/market/produce.webp') },
]

/** The choice is remembered, so that service opens first. */
export default function Start() {
  const { values, setValue } = useApp()
  const { words, shops } = useHair()
  const starts = [...STARTS, { path: '/barbing', icon: 'cut' as const, title: words.tab, note: words.book, photo: shops[0].photo }]
  return (
    <JoinStep step={3} of={4} title="Where do you want to start?" note="You can switch between all three at any time." action="Continue" onNext={() => router.push('/create-account')}>
      {starts.map((s) => <ChoiceCard key={s.path} {...s} height={124} on={s.path === (values.start ?? '/home')} onPress={() => setValue('start', s.path)} />)}
    </JoinStep>
  )
}

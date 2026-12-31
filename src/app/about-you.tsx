import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { JoinStep } from '../components/account/JoinStep'
import { ChoiceCard } from '../components/ui/ChoiceCard'
import { goBack, type IconName } from '../components/ui/controls'
import { SHOPS } from '../data/barbing'
import type { HairView } from '../lib/hair'
import { useApp } from '../state/app'

const CHOICES: { view: HairView; title: string; note: string; icon: IconName; photo: (typeof SHOPS)[number]['photo'] }[] = [
  { view: 'women', title: 'Female', note: 'Shows hairdressers and women’s hairstyles', icon: 'woman', photo: require('../../assets/hair/bantu-knots.webp') },
  { view: 'men', title: 'Male', note: 'Shows haircuts, shaves and barbers', icon: 'man', photo: SHOPS[0].photo },
  { view: 'both', title: 'Show me both', note: 'Haircuts and hairdressers together', icon: 'people', photo: require('../../assets/hair/salon.webp') },
]

/** Decides whether the hair tab shows haircuts or hairdressers. Opened from Profile, it saves and goes back. */
export default function AboutYou() {
  const { then } = useLocalSearchParams<{ then?: string }>()
  const { hair, setHair } = useApp()
  const [view, setView] = useState<HairView | null>(hair)
  const next = () => {
    if (!view) return
    setHair(view)
    if (then === 'back') goBack()
    else if (then) router.replace(then)
    else router.push('/start')
  }
  return (
    <JoinStep step={2} of={4} bars={!then} title="Are you female or male?" note="We only use this to show the right hair services. You can change it in Profile." action={then === 'back' ? 'Save' : 'Continue'} disabled={!view} onNext={next}>
      {CHOICES.map((c) => <ChoiceCard key={c.view} icon={c.icon} photo={c.photo} title={c.title} note={c.note} height={124} on={c.view === view} onPress={() => setView(c.view)} />)}
    </JoinStep>
  )
}

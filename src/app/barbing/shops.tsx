import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { PhotoCard } from '../../components/ui/PhotoCard'
import { LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { TabBar } from '../../components/ui/TabBar'
import { useHair } from '../../components/barbing/useHair'
import { useApp } from '../../state/app'

export default function Shops() {
  const { closed, photoOf } = useApp()
  const { words, shops } = useHair()
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="barbing" active="/barbing/shops" blur={target} />}>
      <Header title={words.places} />
      <View style={{ gap: 14 }}>
        <LinkList items={[{ icon: 'people', label: `Choose by ${words.person.toLowerCase()}`, href: '/barbing/barbers' }, { icon: 'map', label: 'See them on a map', href: '/barbing/map' }]} />
        {shops.map((s) => <PhotoCard key={s.id} photo={photoOf(s)} title={s.name} note={closed.includes(s.id) ? 'Not taking bookings' : `${s.area}, ${s.distance}`} href={`/barbing/shop/${s.id}`} height={190} />)}
      </View>
    </Screen>
  )
}

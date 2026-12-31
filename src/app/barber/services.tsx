import { router } from 'expo-router'
import { View } from 'react-native'
import { ServiceRow } from '../../components/barbing/booking'
import { Header } from '../../components/ui/controls'
import { LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { TabBar } from '../../components/ui/TabBar'
import { stylesAt } from '../../data/barbing'
import { useApp } from '../../state/app'
import { wordsAt } from '../../components/barbing/useHair'

export default function BarberServices() {
  const { salon } = useApp()
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="barber" active="/barber/services" blur={target} />}>
      <Header title={wordsAt(salon.id).styles} />
      <View style={{ gap: 12 }}>
        {stylesAt(salon.id).map((s) => <ServiceRow key={s.id} service={s} onPress={() => router.push(`/barber/service/${s.id}`)} />)}
        <LinkList items={[{ icon: 'pricetag', label: 'Change a price', href: '/barber/edit-price' }]} />
      </View>
    </Screen>
  )
}

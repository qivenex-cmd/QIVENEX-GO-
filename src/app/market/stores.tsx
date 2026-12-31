import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { LinkList } from '../../components/ui/pieces'
import { RestaurantCard } from '../../components/shopping/RestaurantCard'
import { Screen } from '../../components/ui/Screen'
import { STORES } from '../../data/restaurants'

export default function Stores() {
  return (
    <Screen>
      <Header title="Supermarkets" />
      <View style={{ gap: 14 }}>
        <LinkList items={[{ icon: 'heart', label: 'Choose your favourites', href: '/market/favourites' }, { icon: 'map', label: 'See them on a map', href: '/nearby' }]} />
        {STORES.map((s) => <RestaurantCard key={s.id} restaurant={s} height={190} />)}
      </View>
    </Screen>
  )
}

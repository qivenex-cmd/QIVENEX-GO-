import { useState } from 'react'
import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Chips, LinkList } from '../../components/ui/pieces'
import { RestaurantCard } from '../../components/shopping/RestaurantCard'
import { Screen } from '../../components/ui/Screen'
import { RESTAURANTS } from '../../data/restaurants'
import { useApp } from '../../state/app'

export default function Restaurants() {
  const { closed } = useApp()
  const [view, setView] = useState('All')
  const list = RESTAURANTS.filter((r) => (view === 'Open now' ? !closed.includes(r.id) : true)).sort((a, b) =>
    view === 'Top rated' ? b.rating - a.rating : view === 'Nearest' ? parseFloat(a.distance) - parseFloat(b.distance) : 0,
  )
  return (
    <Screen>
      <Header title="Restaurants" />
      <View style={{ gap: 14 }}>
        <Chips options={['All', 'Nearest', 'Top rated', 'Open now']} value={view} onChange={setView} />
        <LinkList items={[{ icon: 'heart', label: 'Choose your favourites', href: '/restaurants/favourites' }, { icon: 'map', label: 'See them on a map', href: '/nearby' }]} />
        {list.map((r) => <RestaurantCard key={r.id} restaurant={r} height={190} />)}
      </View>
    </Screen>
  )
}

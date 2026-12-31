import { router } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header } from '../../components/ui/controls'
import { PhotoCard } from '../../components/ui/PhotoCard'
import { Screen } from '../../components/ui/Screen'
import { SHOPS } from '../../data/barbing'
import { useApp } from '../../state/app'

export default function FavouriteShops() {
  const { favouriteShops, photoOf } = useApp()
  const list = SHOPS.filter((s) => favouriteShops.includes(s.id))
  return (
    <Screen>
      <Header title="Favourite shops" />
      {list.length ? <View style={{ gap: 14 }}>{list.map((s) => <PhotoCard key={s.id} photo={photoOf(s)} title={s.name} note={s.area} href={`/barbing/shop/${s.id}`} />)}</View> : <Empty icon="heart-outline" title="No favourites yet" body="Tap the heart on a shop to keep it here." action="See shops" onAction={() => router.replace('/barbing/shops')} />}
    </Screen>
  )
}

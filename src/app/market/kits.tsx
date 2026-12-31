import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { PhotoCard } from '../../components/ui/PhotoCard'
import { Screen } from '../../components/ui/Screen'
import { mealById } from '../../data/menu'
import { KITS } from '../../data/products'

export default function Kits() {
  return (
    <Screen>
      <Header title="Ready-made baskets" />
      <View style={{ gap: 14 }}>
        {KITS.map((k) => <PhotoCard key={k.id} photo={mealById(k.items[0])!.photo} title={k.name} note={`${k.items.length} items`} href={`/market/kit/${k.id}`} height={180} />)}
      </View>
    </Screen>
  )
}

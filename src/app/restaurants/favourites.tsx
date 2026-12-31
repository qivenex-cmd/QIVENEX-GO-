import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Header, PrimaryButton } from '../../components/ui/controls'
import { RestaurantCard } from '../../components/shopping/RestaurantCard'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { RESTAURANTS } from '../../data/restaurants'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function FavouriteRestaurants() {
  const n = useApp().favouriteRestaurants.filter((id) => RESTAURANTS.some((r) => r.id === id)).length
  return (
    <Screen>
      <Header title="Favourite restaurants" />
      <T tint={color.soft} center style={{ marginBottom: 16 }}>Tap the places you love. They show first on Home.</T>
      <View style={styles.grid}>
        {RESTAURANTS.map((r) => <View key={r.id} style={{ width: '48.3%' }}><RestaurantCard restaurant={r} height={190} selectable /></View>)}
      </View>
      <PrimaryButton label={n ? `Save ${n} ${n === 1 ? 'favourite' : 'favourites'}` : 'Continue without favourites'} onPress={() => router.navigate('/home')} style={{ marginTop: 20 }} />
    </Screen>
  )
}

const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 } })

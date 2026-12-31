import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import type { Restaurant } from '../../data/restaurants'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Heart, Tap } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { T } from '../ui/T'

export const sellerHref = (r: Restaurant) => (r.kind === 'market' ? `/market/store/${r.id}` : `/restaurant/${r.id}`)

/** The photo is the card. Details sit on a dark fade so they stay readable. */
export function RestaurantCard({ restaurant: r, width, height = 170, selectable }: { restaurant: Restaurant; width?: number; height?: number; selectable?: boolean }) {
  const { favouriteRestaurants, toggleRestaurant, closed, photoOf } = useApp()
  const liked = favouriteRestaurants.includes(r.id)
  return (
    <Glass radius={24} style={[{ width: width ?? '100%', height }, selectable && liked && { borderColor: color.orange, borderWidth: 2 }]}>
      <Tap
        style={StyleSheet.absoluteFill}
        accessibilityLabel={selectable ? `${liked ? 'Remove' : 'Choose'} ${r.name}` : `${r.name}, ${r.tags}`}
        accessibilityState={selectable ? { selected: liked } : undefined}
        onPress={() => (selectable ? toggleRestaurant(r.id) : router.push(sellerHref(r)))}
      >
        <Image source={photoOf(r)} contentFit="cover" style={StyleSheet.absoluteFill} accessible={false} />
        <LinearGradient colors={['rgba(20,14,10,0.05)', 'rgba(20,14,10,0.25)', 'rgba(20,14,10,0.92)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
        <View style={styles.text}>
          <T weight="bold" numberOfLines={1} size={width && width < 200 ? 'body' : 'heading'}>{r.name}</T>
          <View style={styles.row}>
            <Ionicons name="star" size={13} color="#FFC048" />
            <T size="small" weight="semi">{r.rating}</T>
            <T size="small" tint={color.soft} numberOfLines={1} style={{ flexShrink: 1 }}>{closed.includes(r.id) ? 'Paused' : r.distance}</T>
          </View>
        </View>
      </Tap>
      {selectable ? (
        liked && <View style={styles.check} pointerEvents="none"><Ionicons name="checkmark" size={18} color="#fff" /></View>
      ) : (
        <View style={styles.heart}><Heart on={liked} name={r.name} onPress={() => toggleRestaurant(r.id)} /></View>
      )}
    </Glass>
  )
}

const styles = StyleSheet.create({
  text: { position: 'absolute', left: 14, right: 14, bottom: 12, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  heart: { position: 'absolute', top: 6, right: 6, borderRadius: 18, backgroundColor: 'rgba(20,14,10,0.45)' },
  check: { position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: color.orangeDeep },
})

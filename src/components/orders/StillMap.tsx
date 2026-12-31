import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { VehicleId } from '../../data/vehicles'
import { color } from '../../theme'
import type { IconName } from '../ui/controls'

/** Pictures of the 3D city, from the start of the ride to the door. */
const RIDES: Record<VehicleId, number[]> = {
  bike: [require('../../../assets/map/bike-0.webp'), require('../../../assets/map/bike-1.webp'), require('../../../assets/map/bike-2.webp'), require('../../../assets/map/bike-3.webp'), require('../../../assets/map/bike-4.webp')],
  keke: [require('../../../assets/map/keke-0.webp'), require('../../../assets/map/keke-1.webp'), require('../../../assets/map/keke-2.webp'), require('../../../assets/map/keke-3.webp'), require('../../../assets/map/keke-4.webp')],
  car: [require('../../../assets/map/car-0.webp'), require('../../../assets/map/car-1.webp'), require('../../../assets/map/car-2.webp'), require('../../../assets/map/car-3.webp'), require('../../../assets/map/car-4.webp')],
}
const CITY = require('../../../assets/map/city.webp')

/** The 3D map as a picture. It shows at once, so lists and slower phones never wait for 3D. */
export function StillMap({ ride, vehicle, height }: { ride: number; vehicle: VehicleId; height: number }) {
  const step = Math.round(Math.min(1, Math.max(0, ride)) * 4)
  return <Image source={RIDES[vehicle][step]} contentFit="cover" style={{ height, width: '100%' }} accessible accessibilityLabel="Illustrated map of the delivery route" />
}

/** Places in the picture, as shares of its width and height. Invented, like the city. */
const PLACES: [number, number][] = [[0.49, 0.45], [0.27, 0.47], [0.72, 0.18]]
const SHAPE = 720 / 500

/** The neighbourhood from above, with pins. */
export function AreaMap({ icon, height, pins = 1 }: { icon: IconName; height: number; pins?: number }) {
  const [width, setWidth] = useState(0)
  const wide = Math.max(width, height * SHAPE)
  const tall = wide / SHAPE
  return (
    <View style={{ height, overflow: 'hidden' }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessible accessibilityLabel="Illustrated map of the area">
      <Image source={CITY} contentFit="cover" style={StyleSheet.absoluteFill} />
      {width > 0 && PLACES.slice(0, pins).map(([x, y]) => (
        <View key={x} style={[styles.pin, { left: x * wide - (wide - width) / 2 - 20, top: y * tall - (tall - height) / 2 - 20 }]}>
          <Ionicons name={icon} size={18} color={color.orangeDeep} />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  pin: { position: 'absolute', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderWidth: 3, borderColor: color.orange },
})

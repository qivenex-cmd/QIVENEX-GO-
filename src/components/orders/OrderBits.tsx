import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { restaurantById } from '../../data/restaurants'
import { vehicleById } from '../../data/vehicles'
import { trackStep } from '../../lib/orders'
import { personPhoto, useApp, type Order } from '../../state/app'
import { color } from '../../theme'
import { IconButton, Tap, type IconName } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { T } from '../ui/T'

/** Kitchen, packed, on the way, delivered. */
export function TrackSteps({ order: o }: { order: Order }) {
  const market = restaurantById(o.restaurantId)?.kind === 'market'
  const steps: [IconName, string][] = [[market ? 'basket' : 'restaurant', market ? 'Picking' : 'Kitchen'], ['cube', 'Packed'], ['bicycle', 'On the way'], ['home', 'Delivered']]
  const at = trackStep(o.stage)
  return (
    <View style={styles.steps} accessible accessibilityLabel={o.stage === 'cancelled' ? 'Cancelled' : `Step ${Math.min(at + 1, 4)} of 4, ${steps[Math.min(at, 3)][1]}`}>
      {steps.map(([icon, label], i) => {
        const on = o.stage !== 'cancelled' && i <= at
        return (
          <View key={label} style={styles.step}>
            {i > 0 && <View style={[styles.link, on && { backgroundColor: color.orange }]} />}
            <View style={[styles.dot, on && styles.dotOn]}><Ionicons name={icon} size={18} color={on ? '#fff' : color.faint} /></View>
            <T size="small" center tint={on ? color.text : color.faint} style={{ fontSize: 12 }}>{label}</T>
          </View>
        )
      })}
    </View>
  )
}

/** The person's own photo, or their initials until they add one. No stock photo is ever shown as a real person. */
export function Avatar({ name, size = 50, photo }: { name: string; size?: number; photo?: string }) {
  const mine = useApp().photos[personPhoto(name)]
  const uri = photo ?? mine
  if (uri) return <Image source={uri} contentFit="cover" style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: 'rgba(255,214,170,0.6)' }} accessible={false} />
  const letters = name.split(' ').map((w) => w[0]).slice(-2).join('')
  return <Glass tone="warm" radius={size / 2} style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}><T weight="bold" size={size > 70 ? 'title' : 'body'}>{letters}</T></Glass>
}

export function RiderRow({ order: o }: { order: Order }) {
  const rider = useApp().riders.find((r) => r.id === o.rider)
  if (!rider) {
    return (
      <Glass radius={22} style={styles.rider}>
        <View style={styles.wait}><Ionicons name="bicycle" size={22} color={color.orange} /></View>
        <View style={{ flex: 1 }}><T weight="semi">Finding a rider</T><T size="small" tint={color.soft}>They appear here once assigned.</T></View>
      </Glass>
    )
  }
  return (
    <Glass radius={22} style={styles.rider}>
      <Tap style={styles.who} accessibilityLabel={`About ${rider.name}`} onPress={() => router.push(`/rider-profile/${o.ref}`)}>
        <Avatar name={rider.name} />
        <View style={{ flex: 1 }}><T weight="semi" numberOfLines={1}>{rider.name}</T><T size="small" tint={color.soft}>{vehicleById(o.vehicle).name} delivery</T></View>
      </Tap>
      <IconButton icon="call" label="Call rider" tint={color.orange} onPress={() => router.push(`/call/${o.ref}`)} />
      <IconButton icon="chatbubble-ellipses" label="Message rider" tint={color.orange} onPress={() => router.push(`/chat/${o.ref}`)} />
    </Glass>
  )
}

const styles = StyleSheet.create({
  steps: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: 6 },
  link: { position: 'absolute', top: 20, right: '50%', width: '100%', height: 3, backgroundColor: 'rgba(255,255,255,0.18)' },
  dot: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: '#3A2F28', borderWidth: 1, borderColor: color.line },
  dotOn: { backgroundColor: color.orangeDeep, borderColor: 'rgba(255,214,170,0.6)' },
  rider: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  who: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  wait: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,154,46,0.16)' },
})

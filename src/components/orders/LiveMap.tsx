import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { VehicleId } from '../../data/vehicles'
import Map3D from './Map3D'
import { StillMap } from './StillMap'

/** The 3D city map. A picture of the same city shows until it is ready, and stays on phones without 3D. */
export function LiveMap({ ride, vehicle, height, market, running = true }: { ride: number; vehicle: VehicleId; height: number; market?: boolean; running?: boolean }) {
  const [ready, setReady] = useState(false)
  return (
    <View style={{ height, overflow: 'hidden' }} accessible accessibilityLabel="Illustrated map of the delivery route">
      {!ready && <StillMap ride={ride} vehicle={vehicle} height={height} />}
      <View style={[StyleSheet.absoluteFill, !ready && { opacity: 0 }]} pointerEvents="none">
        <Map3D vehicle={vehicle} shop={market ? 'Market' : 'Kitchen'} ride={ride} running={running} onReady={async () => setReady(true)} dom={{ scrollEnabled: false, style: styles.web, containerStyle: styles.web }} />
      </View>
    </View>
  )
}

/** Plays a whole delivery over and over: collected, ridden across town and handed over at the door. */
export function DeliveryStory({ height, running }: { height: number; running: boolean }) {
  const [ready, setReady] = useState(false)
  return (
    <View style={{ height }} accessible accessibilityLabel="An order travels across a city, from the kitchen to your door">
      {!ready && <StillMap ride={0.5} vehicle="bike" height={height} />}
      <View style={[StyleSheet.absoluteFill, !ready && { opacity: 0 }]} pointerEvents="none">
        <Map3D vehicle="bike" shop="Kitchen" running={running} onReady={async () => setReady(true)} dom={{ scrollEnabled: false, style: styles.web, containerStyle: styles.web }} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({ web: { flex: 1, backgroundColor: 'transparent' } })

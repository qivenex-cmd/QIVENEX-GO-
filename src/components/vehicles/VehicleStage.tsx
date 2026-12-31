import * as Haptics from 'expo-haptics'
import { useMemo, useRef, useState } from 'react'
import { PanResponder, Platform, StyleSheet, View, type ViewStyle } from 'react-native'
import { VEHICLES, type VehicleId } from '../../data/vehicles'
import { IconButton } from '../ui/controls'
import { color } from '../../theme'
import Vehicle3D from './Vehicle3D'
import { VehicleArt } from './VehicleArt'

/** Lets the browser keep vertical scrolling while the stage reads sideways swipes. */
const sideways = (Platform.OS === 'web' ? { touchAction: 'pan-y', cursor: 'grab', userSelect: 'none' } : {}) as ViewStyle

/** A soft rumble felt through the phone as a vehicle pulls in. */
const rumble = () => {
  if (Platform.OS === 'web') return
  const { Heavy, Medium, Light } = Haptics.ImpactFeedbackStyle
  ;[Heavy, Heavy, Medium, Medium, Light].forEach((style, i) => setTimeout(() => void Haptics.impactAsync(style).catch(() => {}), i * 110))
}

/** The vehicle driving along the road. With `onChange`, swiping sideways picks another; up and down still scrolls the page. */
export function VehicleStage({ id, height, onChange }: { id: VehicleId; height: number; onChange?: (id: VehicleId) => void }) {
  const [ready, setReady] = useState(false)
  const [music, setMusic] = useState(false)
  const at = VEHICLES.findIndex((v) => v.id === id)
  const latest = useRef({ at, onChange })
  latest.current = { at, onChange }
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Boolean(latest.current.onChange) && Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy) * 1.3,
    onPanResponderTerminationRequest: () => false,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) < 36) return
      const next = VEHICLES[latest.current.at + (g.dx < 0 ? 1 : -1)]
      if (next) latest.current.onChange?.(next.id)
    },
  }), [])

  return (
    <View style={{ height }}>
      {!ready && <View style={[StyleSheet.absoluteFill, styles.middle]}><VehicleArt id={id} width={height * 0.9} /></View>}
      <View style={[StyleSheet.absoluteFill, !ready && { opacity: 0 }]} pointerEvents="none">
        <Vehicle3D id={id} all={Boolean(onChange)} music={music} onReady={async () => { if (ready) rumble(); setReady(true) }} dom={{ scrollEnabled: false, mediaPlaybackRequiresUserAction: false, style: styles.web, containerStyle: styles.web }} />
      </View>
      <View {...pan.panHandlers} style={[StyleSheet.absoluteFill, onChange && sideways]} accessible accessibilityLabel={onChange ? `${VEHICLES[at].name}. Swipe sideways to change vehicle` : `${VEHICLES[at].name} on the road`} />
      <View style={styles.effects} pointerEvents="box-none">
        <IconButton icon={music ? 'musical-notes' : 'musical-notes-outline'} tint={music ? color.orange : color.text} label={music ? 'Stop city music' : 'Play city music'} onPress={() => setMusic(!music)} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  effects: { position: 'absolute', right: 16, top: 14, gap: 10 },
  middle: { alignItems: 'center', justifyContent: 'center' },
  web: { flex: 1, backgroundColor: 'transparent' },
})

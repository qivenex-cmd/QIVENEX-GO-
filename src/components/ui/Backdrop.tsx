import { LinearGradient } from 'expo-linear-gradient'
import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg'

/** Out-of-focus kitchen light behind every screen. The glass needs something warm to pick up. */
const LIGHTS = [
  { cx: 95, cy: 12, rx: 70, ry: 22, tint: '#C4631F', strength: 0.5 },
  { cx: 0, cy: 40, rx: 60, ry: 20, tint: '#A64E17', strength: 0.42 },
  { cx: 85, cy: 68, rx: 65, ry: 20, tint: '#8A4A22', strength: 0.4 },
  { cx: 20, cy: 98, rx: 75, ry: 18, tint: '#B3581B', strength: 0.36 },
]

export function Backdrop() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={['#211914', '#14100E', '#1A130F']} style={StyleSheet.absoluteFill} />
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        <Defs>
          {LIGHTS.map((l, i) => (
            <RadialGradient key={i} id={`${id}${i}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={l.tint} stopOpacity={l.strength} />
              <Stop offset="0.5" stopColor={l.tint} stopOpacity={l.strength * 0.4} />
              <Stop offset="1" stopColor={l.tint} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>
        {LIGHTS.map((l, i) => (
          <Ellipse key={i} cx={l.cx} cy={l.cy} rx={l.rx} ry={l.ry} fill={`url(#${id}${i})`} />
        ))}
      </Svg>
    </View>
  )
}

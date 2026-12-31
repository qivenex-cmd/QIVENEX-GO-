import { BlurView } from 'expo-blur'
import { LinearGradient } from 'expo-linear-gradient'
import type { ComponentRef, ReactNode, RefObject } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export type BlurTarget = RefObject<ComponentRef<typeof View> | null>

const FILL = {
  /** Panels sitting on the soft backdrop. */
  clear: ['rgba(255,255,255,0.13)', 'rgba(255,255,255,0.045)'],
  /** Selected or promoted items, lit orange from above. */
  warm: ['rgba(255,170,84,0.50)', 'rgba(255,122,26,0.13)'],
  /** Panels sitting over photos or scrolling content, where text must stay readable. */
  dark: ['rgba(40,31,26,0.62)', 'rgba(22,17,14,0.74)'],
  /** The same panel when live blur is off. */
  solid: ['#2E241E', '#1A1411'],
} as const

interface Props {
  children?: ReactNode
  tone?: 'clear' | 'warm' | 'dark'
  radius?: number
  /** What to blur. Leave out on the backdrop: it is already soft, so blurring it only costs battery. */
  blur?: BlurTarget
  style?: StyleProp<ViewStyle>
}

export function Glass({ children, tone = 'clear', radius = 20, blur, style }: Props) {
  const { liveBlur } = useApp()
  const blurring = blur && liveBlur
  const fill = tone === 'dark' && !blurring ? FILL.solid : FILL[tone]
  return (
    <View style={[styles.box, tone === 'warm' && styles.warm, { borderRadius: radius }, style]}>
      {/* Decoration must never catch taps meant for the content, such as text boxes. */}
      {blurring && (
        <BlurView
          pointerEvents="none"
          blurTarget={blur}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={55}
          tint="dark"
          style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
        />
      )}
      <LinearGradient pointerEvents="none" colors={fill} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 1 }} style={StyleSheet.absoluteFill} />
      {/* Light catching the top edge */}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.55)', 'rgba(255,255,255,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.edge, { left: radius * 0.6, right: radius * 0.6 }]}
      />
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', borderWidth: 1, borderColor: color.line },
  warm: { borderColor: 'rgba(255,186,120,0.6)' },
  edge: { position: 'absolute', top: 0, height: 1 },
})

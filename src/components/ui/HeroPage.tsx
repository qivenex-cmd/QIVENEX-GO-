import { BlurTargetView } from 'expo-blur'
import { Image, type ImageSource } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { useRef, type ComponentRef, type ReactNode } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Backdrop } from './Backdrop'
import { goBack, IconButton } from './controls'
import { Glass, type BlurTarget } from './Glass'

/** A fixed photo with a glass sheet that slides over it. */
export function HeroPage({ photo, label, children, actions, bar }: {
  photo: ImageSource
  label: string
  children: ReactNode
  actions?: (blur: BlurTarget) => ReactNode
  bar?: ReactNode
}) {
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const target = useRef<ComponentRef<typeof View>>(null)
  const hero = Math.round(Math.min(height * 0.36, 340))
  return (
    <View style={{ flex: 1 }}>
      <BlurTargetView ref={target} style={StyleSheet.absoluteFill}>
        <Backdrop />
        <Image source={photo} contentFit="cover" style={{ width: '100%', height: hero }} accessibilityLabel={label} />
        <LinearGradient colors={['rgba(20,16,14,0.45)', 'rgba(20,16,14,0)', 'rgba(24,17,13,1)']} locations={[0, 0.35, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: hero + 1 }} />
      </BlurTargetView>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: hero - 44, paddingHorizontal: 14, paddingBottom: insets.bottom + (bar ? 116 : 30) }}>
        <Glass tone="dark" radius={28} blur={target} style={{ padding: 18, gap: 16 }}>{children}</Glass>
      </ScrollView>
      <View style={[styles.top, { top: insets.top + 12 }]} pointerEvents="box-none">
        <IconButton icon="chevron-back" label="Go back" blur={target} onPress={goBack} />
        <View style={{ flexDirection: 'row', gap: 10 }}>{actions?.(target)}</View>
      </View>
      {bar && <View style={[styles.bar, { bottom: Math.max(insets.bottom, 14) }]}>{bar}</View>}
    </View>
  )
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  bar: { position: 'absolute', left: 16, right: 16 },
})

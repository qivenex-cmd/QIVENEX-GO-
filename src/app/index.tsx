import { router } from 'expo-router'
import { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, Platform, StyleSheet, View } from 'react-native'
import { Backdrop } from '../components/ui/Backdrop'
import { Logo } from '../components/ui/Logo'
import { T } from '../components/ui/T'
import { DEMO_NOTE } from '../config'
import { useApp } from '../state/app'
import { color } from '../theme'

export default function Splash() {
  const { role, values } = useApp()
  const appear = useRef(new Animated.Value(0)).current
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (reduce) appear.setValue(1)
        else Animated.spring(appear, { toValue: 1, friction: 7, useNativeDriver: Platform.OS !== 'web' }).start()
      })
    const next = setTimeout(() => router.replace(!role ? '/onboarding' : role === 'customer' ? String(values.start ?? '/home') : `/${role}`), 1000)
    return () => clearTimeout(next)
  }, [appear, role, values.start])

  return (
    <View style={styles.screen}>
      <Backdrop />
      <Animated.View
        style={[styles.logo, { opacity: appear, transform: [{ scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }]}
      >
        <Logo size={136} />
      </Animated.View>
      <T size="small" tint={color.soft} style={styles.note}>{DEMO_NOTE}</T>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { alignItems: 'center' },
  note: { position: 'absolute', bottom: 44 },
})

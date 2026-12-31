import { useEffect, type ReactNode } from 'react'
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, StyleSheet } from 'react-native'
import { Glass, type BlurTarget } from './Glass'
import { T } from './T'

/** Drawn inside the screen, not in a native modal: Android cannot blur across separate windows. */
export function Dialog({ title, blur, onClose, children }: { title: string; blur?: BlurTarget; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => sub.remove()
  }, [onClose])

  return (
    <KeyboardAvoidingView style={styles.cover} behavior={Platform.OS === 'web' ? undefined : 'padding'} accessibilityViewIsModal>
      <Pressable style={[StyleSheet.absoluteFill, styles.dim]} onPress={onClose} accessibilityLabel="Close" accessibilityRole="button" />
      <Glass tone="dark" radius={28} blur={blur} style={styles.card}>
        <T size="title" weight="bold" center accessibilityRole="header">{title}</T>
        {children}
      </Glass>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, zIndex: 10, justifyContent: 'center', padding: 28 },
  dim: { backgroundColor: 'rgba(8,5,3,0.6)' },
  card: { padding: 24, gap: 14 },
})

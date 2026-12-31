import { BlurTargetView } from 'expo-blur'
import { useRef, type ComponentRef, type ReactNode } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { PAD } from '../../theme'
import { Backdrop } from './Backdrop'
import type { BlurTarget } from './Glass'

interface Props {
  children: ReactNode
  /** Glass that floats above the content and blurs it: tab bar, action bar, dialogs. */
  overlay?: (target: BlurTarget) => ReactNode
  /** Room left under the content so the overlay never covers the last item. */
  bottomSpace?: number
}

export function Screen({ children, overlay, bottomSpace = 24 }: Props) {
  const target = useRef<ComponentRef<typeof View>>(null)
  const insets = useSafeAreaInsets()
  return (
    <View style={styles.fill}>
      <BlurTargetView ref={target} style={styles.fill}>
        <Backdrop />
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: PAD,
              paddingTop: insets.top + 12,
              paddingBottom: insets.bottom + bottomSpace,
            }}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      </BlurTargetView>
      {overlay?.(target)}
    </View>
  )
}

const styles = StyleSheet.create({ fill: { flex: 1 } })

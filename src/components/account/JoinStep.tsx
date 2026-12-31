import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { color } from '../../theme'
import { IconButton, goBack, PrimaryButton } from '../ui/controls'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'

/** One question per page, with a progress bar and the main button at the bottom. */
export function JoinStep({ step, of, title, note, action, onNext, children, footer, first, bars = true, disabled }: { step: number; of: number; title: string; note?: string; action: string; onNext: () => void; children: ReactNode; footer?: ReactNode; first?: boolean; bars?: boolean; disabled?: boolean }) {
  return (
    <Screen>
      <View style={styles.top}>
        {first ? <View style={{ width: 44, height: 44 }} /> : <IconButton icon="chevron-back" label="Go back" onPress={goBack} />}
        <View style={[styles.bars, !bars && { opacity: 0 }]} aria-hidden={!bars} accessible accessibilityLabel={`Step ${step} of ${of}`}>
          {Array.from({ length: of }, (_, i) => <View key={i} style={[styles.bar, i < step && { backgroundColor: color.orange }]} />)}
        </View>
        <View style={{ width: 44 }} />
      </View>
      <T size="hero" weight="bold" accessibilityRole="header" style={{ fontSize: 28, lineHeight: 34 }}>{title}</T>
      {note && <T tint={color.soft} style={{ marginTop: 6 }}>{note}</T>}
      <View style={{ flex: 1, gap: 12, marginVertical: 22 }}>{children}</View>
      <PrimaryButton label={action} disabled={disabled} onPress={onNext} />
      {footer}
    </Screen>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 22 },
  bars: { flex: 1, flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.18)' },
})

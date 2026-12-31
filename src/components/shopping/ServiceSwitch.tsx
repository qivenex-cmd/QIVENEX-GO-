import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { color } from '../../theme'
import { Tap, type IconName } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { tick } from './meals'
import { T } from '../ui/T'

const SERVICES: { path: string; label: string; icon: IconName }[] = [
  { path: '/home', label: 'Food', icon: 'restaurant' },
  { path: '/market', label: 'Market', icon: 'basket' },
  { path: '/barbing', label: 'Barbing', icon: 'cut' },
]

/** Moves between the three services. Each one has its own home, tabs and screens. */
export function ServiceSwitch({ active }: { active: '/home' | '/market' | '/barbing' }) {
  return (
    <Glass radius={26} style={styles.bar}>
      {SERVICES.map((s) => {
        const on = s.path === active
        const body = <><Ionicons name={s.icon} size={17} color={on ? '#fff' : color.soft} /><T weight={on ? 'bold' : 'medium'} tint={on ? '#fff' : color.soft} numberOfLines={1}>{s.label}</T></>
        return (
          <Tap key={s.path} style={{ flex: 1 }} accessibilityRole="tab" accessibilityState={{ selected: on }} aria-selected={on} accessibilityLabel={`${s.label} service`} onPress={() => { if (!on) { tick(); router.replace(s.path) } }}>
            {on ? <Glass tone="warm" radius={22} style={styles.item}>{body}</Glass> : <View style={styles.item}>{body}</View>}
          </Tap>
        )
      })}
    </Glass>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', padding: 4, marginBottom: 18 },
  item: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
})

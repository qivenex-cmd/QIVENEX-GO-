import { LinearGradient } from 'expo-linear-gradient'
import type { ComponentProps, ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Food, GlassButton, Toggle } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'
import { TabBar } from '../ui/TabBar'

type PortalName = ComponentProps<typeof TabBar>['portal']

export const DemoTag = () => <Glass radius={14} style={styles.demo}><T size="small" weight="medium" tint={color.soft}>DEMO DATA</T></Glass>

/** Every business portal opens with its name, a demo label and what needs doing. */
export function PortalHome({ portal, active, kicker, title, cover, children }: { cover?: ComponentProps<typeof Food>['source'];  portal: PortalName; active: string; kicker: string; title: string; children: ReactNode }) {
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal={portal} active={active} blur={target} />}>
      <View style={styles.top}>
        <T tint={color.soft} style={{ flex: 1 }}>{kicker}</T>
        <DemoTag />
      </View>
      {cover ? (
        <Glass radius={28} style={styles.cover}>
          <Food source={cover} size={170} fit="cover" style={{ width: '100%' }} />
          <LinearGradient pointerEvents="none" colors={['rgba(18,12,8,0)', 'rgba(18,12,8,0.9)']} style={StyleSheet.absoluteFill} />
          <T size="hero" weight="bold" accessibilityRole="header" style={styles.name}>{title}</T>
        </Glass>
      ) : <T size="hero" weight="bold" accessibilityRole="header">{title}</T>}
      <View style={{ gap: 14, marginTop: 18 }}>{children}</View>
    </Screen>
  )
}

export function OpenToggle({ id, by, open, shut }: { id: string; by: string; open: string; shut: string }) {
  const { closed, toggleClosed } = useApp()
  const on = !closed.includes(id)
  return (
    <Glass radius={22} tone={on ? 'warm' : 'clear'} style={styles.toggle}>
      <View style={{ flex: 1 }}><T weight="semi">{on ? open : shut}</T><T size="small" tint={on ? '#F1DCCB' : color.soft}>{on ? 'Customers can see you' : 'Customers cannot order or book'}</T></View>
      <Toggle label={open} on={on} onChange={() => toggleClosed(id, by)} />
    </Glass>
  )
}

/** Signing out trips the portal gate, which shows the login again. */
export function SignOut() {
  const { setRole } = useApp()
  return <GlassButton label="Sign out" onPress={() => setRole(null)} />
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  cover: { marginTop: 8 },
  name: { position: 'absolute', left: 18, right: 18, bottom: 14 },
  demo: { paddingHorizontal: 12, paddingVertical: 5 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
})

import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Header, Tap } from '../components/ui/controls'
import { Glass } from '../components/ui/Glass'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { LISTED, type ScreenGroup } from '../data/screens'
import { useApp } from '../state/app'
import { color } from '../theme'

/** A map of the whole app. Opening a portal screen from here also signs in to that portal. */
export default function AllScreens() {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Screen>
      <Header title="All screens" />
      <View style={{ gap: 12 }}>
        <T tint={color.soft} center>{LISTED.reduce((n, g) => n + g.screens.length, 0)} screens in {LISTED.length} groups. Tap a group, then any screen.</T>
        {LISTED.map((g) => <Group key={g.title} group={g} open={open === g.title} onToggle={() => setOpen(open === g.title ? null : g.title)} />)}
      </View>
    </Screen>
  )
}

function Group({ group: g, open, onToggle }: { group: ScreenGroup; open: boolean; onToggle: () => void }) {
  const { setRole } = useApp()
  return (
    <Glass radius={22}>
      <Tap style={styles.head} accessibilityState={{ expanded: open }} aria-expanded={open} accessibilityLabel={`${g.title}, ${g.screens.length} screens`} onPress={onToggle}>
        <T weight="semi" style={{ flex: 1 }}>{g.title}</T>
        <T weight="bold" tint={color.orange}>{g.screens.length}</T>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={color.soft} />
      </Tap>
      {open && g.screens.map(([name, href]) => (
        <Tap key={href} style={styles.row} accessibilityLabel={`Open ${name}`} onPress={() => { setRole(g.role); router.push(href) }}>
          <T style={{ flex: 1 }}>{name}</T><Ionicons name="chevron-forward" size={16} color={color.soft} />
        </Tap>
      ))}
    </Glass>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, minHeight: 56 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, minHeight: 48, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' },
})

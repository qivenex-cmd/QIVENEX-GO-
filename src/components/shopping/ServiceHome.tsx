import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useApp } from '../../state/app'
import { color, PAD } from '../../theme'
import { IconButton, Tap } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { Screen } from '../ui/Screen'
import { ServiceSwitch } from './ServiceSwitch'
import { T } from '../ui/T'
import { TabBar } from '../ui/TabBar'

/** Shared top of the Market and Barbing homes. */
export function ServiceHome({ path, portal, title, accent, search, searchHref, children }: {
  path: '/market' | '/barbing'
  portal: 'market' | 'barbing'
  title: string
  accent: string
  search: string
  searchHref: string
  children: ReactNode
}) {
  const { notices } = useApp()
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal={portal} active={path} blur={target} />}>
      <View style={styles.top}>
        <IconButton icon="person-outline" label="Profile" onPress={() => router.push('/profile')} />
        <Glass radius={14} style={styles.demo}><T size="small" weight="medium" tint={color.soft}>Demo shops and prices</T></Glass>
        <IconButton icon="notifications-outline" label="Notifications" dot={notices.length > 0} onPress={() => router.push('/notifications')} />
      </View>
      <ServiceSwitch active={path} />
      <T size="hero" weight="bold" accessibilityRole="header">{title}{'\n'}<T size="hero" weight="bold" tint={color.orange}>{accent}</T></T>
      <Tap style={{ marginVertical: 18 }} accessibilityLabel={search} onPress={() => router.push(searchHref)}>
        <Glass radius={26} style={styles.search}><Ionicons name="search" size={20} color={color.text} /><T tint={color.soft}>{search}</T></Glass>
      </Tap>
      <View style={{ gap: 14 }}>{children}</View>
    </Screen>
  )
}

/** Lets a sideways strip run to the screen edges. */
export const strip = StyleSheet.create({
  bleed: { marginHorizontal: -PAD, flexGrow: 0 },
  inner: { paddingHorizontal: PAD, gap: 12 },
})
const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  demo: { paddingHorizontal: 12, paddingVertical: 5 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, minHeight: 52 },
})

import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Empty, Header, IconButton, Tap } from '../components/ui/controls'
import { Glass } from '../components/ui/Glass'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { useApp } from '../state/app'
import { color } from '../theme'

export default function Notifications() {
  const { notices } = useApp()
  return (
    <Screen>
      <Header title="Notifications" right={<IconButton icon="options-outline" label="Notification settings" onPress={() => router.push('/notification-settings')} />} />
      {notices.length === 0 ? (
        <Empty icon="notifications-outline" title="Nothing new" body="Order and booking updates appear here." action="Back to home" onAction={() => router.dismissTo('/home')} />
      ) : (
        <View style={{ gap: 12 }}>
          {notices.map((n) => (
            <Tap key={n.id} disabled={!n.href} style={{ opacity: 1 }} onPress={() => n.href && router.push(n.href)}>
              <Glass radius={20} style={styles.item}>
                <Ionicons name="notifications" size={22} color={color.orange} />
                <View style={{ flex: 1 }}><T weight="semi">{n.title}</T><T size="small" tint={color.soft}>{n.body}</T></View>
                {n.href && <Ionicons name="chevron-forward" size={18} color={color.soft} />}
              </Glass>
            </Tap>
          ))}
        </View>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({ item: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 } })

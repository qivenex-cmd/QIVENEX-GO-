import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import type { BusinessPortal } from '../../data/records/kind'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Header, Tap } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'
import { useBooks } from './useBooks'

/** The business's own books as tiles, with a count of what needs attention. */
export function ToolGrid({ portal, only }: { portal: BusinessPortal; only?: string[] }) {
  const { records } = useApp()
  const { books: all, file } = useBooks(portal)
  const books = Object.entries(all).filter(([id]) => !only || only.includes(id))
  return (
    <View style={styles.grid}>
      {books.map(([id, kind]) => {
        const list = records[`${file}/${id}`] ?? []
        const urgent = kind.alert ? list.filter((r) => r.status === kind.alert).length : 0
        return (
          <Tap key={id} style={styles.cell} accessibilityLabel={urgent ? `${kind.title}, ${urgent} ${kind.alert}` : kind.title} onPress={() => router.push(`/${portal}/${id}`)}>
            <Glass radius={24} style={styles.tile}>
              <Ionicons name={kind.icon} size={26} color={color.orange} />
              <View>
                <T weight="semi">{kind.title}</T>
                <T size="small" tint={urgent ? '#FFB27A' : color.soft} numberOfLines={1}>{urgent ? `${urgent} ${kind.alert!.toLowerCase()}` : `${list.length} ${list.length === 1 ? 'entry' : 'entries'}`}</T>
              </View>
            </Glass>
          </Tap>
        )
      })}
    </View>
  )
}

export function ToolsScreen({ portal, title, about }: { portal: BusinessPortal; title: string; about: string }) {
  return (
    <Screen>
      <Header title={title} />
      <T tint={color.soft} center style={{ marginBottom: 16 }}>{about}</T>
      <ToolGrid portal={portal} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  cell: { width: '48.3%' },
  tile: { minHeight: 124, padding: 16, justifyContent: 'space-between', gap: 12 },
})

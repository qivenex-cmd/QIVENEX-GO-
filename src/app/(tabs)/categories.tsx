import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Food, Header, IconButton, Tap } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { TabBar } from '../../components/ui/TabBar'
import { CATEGORIES, MEALS } from '../../data/menu'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function Categories() {
  const { notices } = useApp()
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar active="/categories" blur={target} />}>
      <Header
        title="Categories"
        right={<IconButton icon="notifications-outline" label="Notifications" dot={notices.length > 0} onPress={() => router.push('/notifications')} />}
      />
      <View style={styles.grid}>
        {CATEGORIES.map((c) => {
          const n = MEALS.filter((m) => m.category === c.id).length
          const items = `${n} ${n === 1 ? 'meal' : 'meals'}`
          return (
            <Tap key={c.id} style={styles.cell} accessibilityLabel={`${c.name}, ${items}`} onPress={() => router.push(`/category/${c.id}`)}>
              <Glass radius={24} style={styles.card}>
                <Food source={c.image} size={112} style={{ alignSelf: 'center' }} />
                <View style={styles.foot}>
                  <View>
                    <T weight="semi">{c.name}</T>
                    <T size="small" tint={color.soft}>{items}</T>
                  </View>
                  <View style={styles.go}><Ionicons name="chevron-forward" size={17} color="#fff" /></View>
                </View>
              </Glass>
            </Tap>
          )
        })}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 },
  cell: { width: '48%' },
  card: { padding: 14, gap: 10 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  go: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: color.orangeDeep },
})

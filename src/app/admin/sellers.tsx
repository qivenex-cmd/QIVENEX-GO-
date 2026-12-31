import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Food, Header, Tap, Toggle } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Heading } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { SHOPS } from '../../data/barbing'
import { RESTAURANTS, STORES } from '../../data/restaurants'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function Sellers() {
  const { closed, toggleClosed, photoOf } = useApp()
  const groups = [['Restaurants', RESTAURANTS], ['Supermarkets', STORES], ['Barbershops', SHOPS.filter((s) => s.for === 'men')], ['Hair salons', SHOPS.filter((s) => s.for === 'women')]] as const
  return (
    <Screen>
      <Header title="Sellers" />
      <View style={{ gap: 12 }}>
        {groups.map(([title, list]) => (
          <View key={title} style={{ gap: 10 }}>
            <Heading title={title} />
            {list.map((s) => (
              <Glass key={s.id} radius={20} style={styles.row}>
                <Tap style={styles.open} accessibilityLabel={`Open ${s.name}`} onPress={() => router.push(`/admin/seller/${s.id}`)}>
                  <Food source={photoOf(s)} size={52} fit="cover" style={{ borderRadius: 14 }} />
                  <View style={{ flex: 1 }}><T weight="semi">{s.name}</T><T size="small" tint={color.soft}>{closed.includes(s.id) ? 'Paused' : s.area}</T></View>
                </Tap>
                <Toggle label={`${s.name} open`} on={!closed.includes(s.id)} onChange={() => toggleClosed(s.id, 'admin')} />
              </Glass>
            ))}
          </View>
        ))}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }, open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 } })

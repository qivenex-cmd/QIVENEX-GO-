import { StyleSheet, View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Heading, Stats } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { restaurantById } from '../../data/restaurants'
import { STAGE_LABEL, type Stage } from '../../lib/orders'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function Reports() {
  const { orders, bookings } = useApp()
  const stages = (Object.keys(STAGE_LABEL) as Stage[]).map((s) => [STAGE_LABEL[s], orders.filter((o) => o.stage === s).length] as const)
  const most = Math.max(1, ...stages.map(([, n]) => n))
  const kind = (k: string) => String(orders.filter((o) => restaurantById(o.restaurantId)?.kind === k).length)
  return (
    <Screen>
      <Header title="Reports" />
      <View style={{ gap: 16 }}>
        <Stats items={[{ value: kind('food'), label: 'Food orders' }, { value: kind('market'), label: 'Market orders' }, { value: String(bookings.length), label: 'Barbing bookings' }, { value: String(orders.length + bookings.length), label: 'Everything' }]} />
        <Heading title="Orders by stage" />
        {stages.map(([label, n]) => (
          <View key={label} style={{ gap: 6 }} accessible accessibilityLabel={`${label}, ${n}`}>
            <View style={styles.between}><T>{label}</T><T weight="semi">{n}</T></View>
            <View style={styles.track}><View style={[styles.fill, { width: `${(n / most) * 100}%` }]} /></View>
          </View>
        ))}
        <T size="small" tint={color.soft} center>DEMO DATA. These are not real business figures.</T>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.12)' },
  fill: { height: 8, borderRadius: 4, backgroundColor: color.orange },
})

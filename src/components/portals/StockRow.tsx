import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import type { Meal } from '../../data/menu'
import { LOW_STOCK } from '../../lib/records'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Food, Stepper, Tap } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { T } from '../ui/T'

export const stockWord = (n: number) => (n === 0 ? 'Finished' : n <= LOW_STOCK ? 'Low' : 'In stock')

/** One supermarket item with its count, which can be corrected in place. */
export function StockRow({ item: m }: { item: Meal }) {
  const { stock, setStock } = useApp()
  const n = stock[m.id] ?? 0
  return (
    <Glass radius={22} tone={n <= LOW_STOCK ? 'warm' : 'clear'} style={styles.row}>
      <Tap style={styles.open} accessibilityLabel={`Open ${m.name}, ${n} left`} onPress={() => router.push(`/shop/item/${m.id}`)}>
        <Food source={m.photo} size={60} fit="cover" style={{ borderRadius: 14 }} />
        <View style={{ flex: 1 }}><T weight="semi" numberOfLines={2}>{m.name}</T><T size="small" tint={n <= LOW_STOCK ? '#F1DCCB' : color.soft}>{stockWord(n)}, {m.unit}</T></View>
      </Tap>
      <Stepper value={n} min={0} max={9999} counting onChange={(v) => setStock(m.id, v)} name={m.name} />
    </Glass>
  )
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
})

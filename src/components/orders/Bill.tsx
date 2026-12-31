import { StyleSheet, View } from 'react-native'
import { naira, type BillTotals } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Glass } from '../ui/Glass'
import { T } from '../ui/T'

export function Bill({ saved }: { saved?: BillTotals }) {
  const { bill: current, parts } = useApp()
  const bill = saved ?? current
  const rows: [string, string][] = [
    ['Subtotal', naira(bill.subtotal)],
    ...(bill.discount ? [['Promo discount', `-${naira(bill.discount)}`] as [string, string]] : []),
    [!saved && parts.length > 1 ? `Delivery from ${parts.length} sellers` : 'Delivery', naira(bill.delivery)],
    ...(bill.tip ? [['Rider tip', naira(bill.tip)] as [string, string]] : []),
  ]
  return (
    <Glass radius={22} style={{ padding: 18, gap: 10 }}>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.row}><T tint={color.soft}>{label}</T><T weight="medium">{value}</T></View>
      ))}
      <View style={styles.rule} />
      <View style={styles.row}>
        <T size="heading" weight="semi">Total</T>
        <T size="title" weight="bold">{naira(bill.total)}</T>
      </View>
    </Glass>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rule: { height: 1, backgroundColor: color.line },
})

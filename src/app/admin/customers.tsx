import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function Customers() {
  const { orders, bookings } = useApp()
  const count: Record<string, number> = {}
  for (const c of [...orders, ...bookings]) count[c.customer] = (count[c.customer] ?? 0) + 1
  return (
    <Screen>
      <Header title="Customers" />
      <View style={{ gap: 14 }}>
        <T tint={color.soft} center>Orders and bookings per person. All names are samples.</T>
        <LinkList items={Object.entries(count).map(([name, n]) => ({ icon: 'person', label: name, hint: `${n} in total`, href: `/admin/customer/${encodeURIComponent(name)}` }))} />
      </View>
    </Screen>
  )
}

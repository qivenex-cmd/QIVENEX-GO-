import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { Header, PrimaryButton, Tap } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Avatar } from '../../components/orders/OrderBits'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { vehicleById } from '../../data/vehicles'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function Riders() {
  const { riders, setRiderStatus } = useApp()
  return (
    <Screen>
      <Header title="Riders" />
      <View style={{ gap: 12 }}>
        {riders.map((r) => (
          <Glass key={r.id} radius={22} style={{ padding: 14, gap: 12 }}>
            <Tap style={styles.row} accessibilityLabel={`Open ${r.name}`} onPress={() => router.push(`/admin/rider/${r.id}`)}>
              <Avatar name={r.name} />
              <View style={{ flex: 1 }}><T weight="semi">{r.name}</T><T size="small" tint={color.soft}>{vehicleById(r.vehicle).name}, {r.trips} sample trips</T></View>
              <T size="small" weight="semi" tint={r.status === 'active' ? color.green : color.orange}>{r.status === 'active' ? 'Active' : r.status === 'pending' ? 'To approve' : 'Suspended'}</T>
            </Tap>
            {r.status === 'pending' && <PrimaryButton label="Approve rider" onPress={() => setRiderStatus(r.id, 'active')} />}
          </Glass>
        ))}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 12 } })

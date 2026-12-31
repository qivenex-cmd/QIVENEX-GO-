import { useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Missing } from '../../../components/ui/Missing'
import { Avatar } from '../../../components/orders/OrderBits'
import { Facts, Heading, OrderCard } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { vehicleById } from '../../../data/vehicles'
import { useApp } from '../../../state/app'

export default function AdminRider() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { riders, orders, setRiderStatus } = useApp()
  const r = riders.find((x) => x.id === id)
  if (!r) return <Missing what="Rider" />
  const theirs = orders.filter((o) => o.rider === id)
  return (
    <Screen>
      <Header title="Rider" />
      <View style={{ gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 10 }}><Avatar name={r.name} size={92} /><T size="title" weight="bold">{r.name}</T></View>
        <Facts rows={[['Status', r.status], ['Vehicle', vehicleById(r.vehicle).name], ['Sample trips', String(r.trips)]]} />
        {r.status === 'active' ? <GlassButton label="Suspend rider" onPress={() => setRiderStatus(id, 'suspended')} /> : <PrimaryButton label={r.status === 'pending' ? 'Approve rider' : 'Make active again'} onPress={() => setRiderStatus(id, 'active')} />}
        <Heading title="Orders" />
        {theirs.map((o) => <OrderCard key={o.ref} order={o} href={`/admin/order/${o.ref}`} />)}
      </View>
    </Screen>
  )
}

import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { PrimaryButton, Toggle } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Heading, LinkList, OrderCard, Stats } from '../../components/ui/pieces'
import { PortalHome } from '../../components/portals/PortalHome'
import { T } from '../../components/ui/T'
import { VehicleArt } from '../../components/vehicles/VehicleArt'
import { ToolGrid } from '../../components/portals/ToolsScreen'
import { riderEarnings } from '../../data/specs/rider'
import { isOpen } from '../../lib/orders'
import { naira } from '../../lib/pricing'
import { MY_RIDER, useApp } from '../../state/app'
import { color } from '../../theme'

export default function RiderToday() {
  const app = useApp()
  const me = app.riders.find((r) => r.id === MY_RIDER)!
  const mine = app.orders.filter((o) => o.rider === MY_RIDER && isOpen(o.stage))
  const online = app.values.online === true
  return (
    <PortalHome portal="rider" active="/rider" kicker="Rider portal" title={me.name}>
      <Glass radius={26} tone={online ? 'warm' : 'clear'} style={styles.status}>
        <View style={{ flex: 1, gap: 2 }}><T size="heading" weight="bold">{online ? 'You are online' : 'You are offline'}</T><T size="small" tint={online ? '#F1DCCB' : color.soft}>{online ? 'Jobs can reach you' : 'Go online to take jobs'}</T></View>
        <VehicleArt id={me.vehicle} width={96} />
        <Toggle label="Online" on={online} onChange={(on) => app.setValue('online', on)} />
      </Glass>
      <Stats items={[{ value: String(me.trips), label: 'Sample trips', href: '/rider/history' }, { value: naira(riderEarnings(app)), label: 'Earned (sample)', href: '/rider/earnings' }]} />
      <Heading title="Your deliveries" />
      {mine.map((o) => <OrderCard key={o.ref} order={o} amount={o.bill.delivery + o.bill.tip} href={`/rider/job/${o.ref}`}><PrimaryButton label="Open route" icon="navigate" onPress={() => router.push(`/rider/active/${o.ref}`)} /></OrderCard>)}
      {mine.length === 0 && <><T tint={color.soft}>You have no delivery right now.</T><PrimaryButton label="Find a job" onPress={() => router.replace('/rider/jobs')} /></>}
      <LinkList items={[{ icon: 'checkbox', label: 'Before you ride', href: '/rider/checklist' }, { icon: 'git-branch', label: 'Route plan', href: '/rider/plan' }, { icon: 'shield-checkmark', label: 'Safety', href: '/rider/safety' }]} />
      <Heading title="Bike and money" action="See all" onAction={() => router.push('/rider/tools')} />
      <ToolGrid portal="rider" only={['fuel', 'repairs', 'goals', 'gear']} />
    </PortalHome>
  )
}

const styles = StyleSheet.create({ status: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 18 } })

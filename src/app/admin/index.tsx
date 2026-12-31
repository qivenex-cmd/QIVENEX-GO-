import { router } from 'expo-router'
import { Heading, LinkList, OrderCard, openCount, Stats } from '../../components/ui/pieces'
import { PortalHome } from '../../components/portals/PortalHome'
import { T } from '../../components/ui/T'
import { ToolGrid } from '../../components/portals/ToolsScreen'
import { isUpcoming } from '../../lib/bookings'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function AdminHome() {
  const { orders, issues, riders, bookings } = useApp()
  const stuck = orders.filter((o) => o.stage === 'placed' || (o.stage === 'ready' && !o.rider))
  return (
    <PortalHome portal="admin" active="/admin" kicker="Admin portal" title="Overview">
      <Stats items={[{ value: String(openCount(orders)), label: 'Open orders', href: '/admin/orders' }, { value: String(bookings.filter((b) => isUpcoming(b.status)).length), label: 'Open bookings', href: '/admin/bookings' }, { value: String(issues.filter((i) => i.status === 'open').length), label: 'Open issues', href: '/admin/issues' }, { value: String(riders.filter((r) => r.status === 'pending').length), label: 'Riders to approve', href: '/admin/riders' }]} />
      <Heading title="Waiting on someone" />
      {stuck.map((o) => <OrderCard key={o.ref} order={o} href={`/admin/order/${o.ref}`}><T size="small" tint={color.soft}>{o.stage === 'placed' ? 'Seller has not accepted yet.' : 'Ready, but no rider has it.'}</T></OrderCard>)}
      {stuck.length === 0 && <T tint={color.soft}>Nothing is stuck.</T>}
      <Heading title="Operations desk" action="See all" onAction={() => router.push('/admin/tools')} />
      <ToolGrid portal="admin" only={['applications', 'disputes', 'settlements', 'tasks']} />
      <LinkList items={[{ icon: 'navigate', label: 'Live deliveries', href: '/admin/live' }, { icon: 'stats-chart', label: 'Reports', href: '/admin/reports' }, { icon: 'list', label: 'Activity', href: '/admin/activity' }]} />
    </PortalHome>
  )
}

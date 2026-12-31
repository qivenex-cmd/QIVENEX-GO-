import { router } from 'expo-router'
import { Move, useSeller } from '../../components/portals/Seller'
import { Heading, LinkList, OrderCard, Stats } from '../../components/ui/pieces'
import { OpenToggle, PortalHome } from '../../components/portals/PortalHome'
import { T } from '../../components/ui/T'
import { ToolGrid } from '../../components/portals/ToolsScreen'
import { sellerSales } from '../../data/specs/kitchen'
import { moveFor } from '../../lib/orders'
import { naira } from '../../lib/pricing'
import { color } from '../../theme'

export default function KitchenToday() {
  const { app, id, seller, orders } = useSeller('kitchen')
  const next = orders.filter((o) => moveFor('kitchen', o.stage))
  const at = (stage: string) => String(orders.filter((o) => o.stage === stage).length)
  return (
    <PortalHome portal="kitchen" active="/kitchen" kicker="Restaurant portal" title={seller.name} cover={app.photoOf(seller)}>
      <OpenToggle id={id} by="kitchen" open="Taking orders" shut="Orders paused" />
      <Stats items={[
        { value: at('placed'), label: 'New orders', href: '/kitchen/board' },
        { value: at('preparing'), label: 'Cooking', href: '/kitchen/board' },
        { value: at('ready'), label: 'Waiting for rider', href: '/kitchen/board' },
        { value: naira(sellerSales(app, id)), label: 'Sales (sample)', href: '/kitchen/sales' },
      ]} />
      <Heading title="Next on the fire" />
      {next.map((o) => <OrderCard key={o.ref} order={o} amount={o.bill.subtotal} showCustomer href={`/kitchen/order/${o.ref}`}><Move order={o} role="kitchen" /></OrderCard>)}
      {next.length === 0 && <T tint={color.soft}>The kitchen is up to date. New orders appear here.</T>}
      <LinkList items={[{ icon: 'flame', label: 'Cooking board', hint: 'Every order by stage', href: '/kitchen/board' }]} />
      <Heading title="In the kitchen" action="See all" onAction={() => router.push('/kitchen/tools')} />
      <ToolGrid portal="kitchen" only={['ingredients', 'shifts', 'equipment', 'waste']} />
    </PortalHome>
  )
}

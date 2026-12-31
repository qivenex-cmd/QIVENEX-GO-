import { router } from 'expo-router'
import { Move, useSeller } from '../../components/portals/Seller'
import { Heading, LinkList, OrderCard, Stats } from '../../components/ui/pieces'
import { OpenToggle, PortalHome } from '../../components/portals/PortalHome'
import { StockRow } from '../../components/portals/StockRow'
import { T } from '../../components/ui/T'
import { ToolGrid } from '../../components/portals/ToolsScreen'
import { menuOf } from '../../data/restaurants'
import { sellerSales } from '../../data/specs/kitchen'
import { moveFor } from '../../lib/orders'
import { naira } from '../../lib/pricing'
import { LOW_STOCK } from '../../lib/records'
import { color } from '../../theme'

export default function ShopToday() {
  const { app, id, seller, orders } = useSeller('shop')
  const next = orders.filter((o) => moveFor('shop', o.stage))
  const low = menuOf(seller).filter((m) => (app.stock[m.id] ?? 0) <= LOW_STOCK)
  return (
    <PortalHome portal="shop" active="/shop" kicker="Supermarket portal" title={seller.name} cover={app.photoOf(seller)}>
      <OpenToggle id={id} by="supermarket" open="Store is open" shut="Store is closed" />
      <Stats items={[
        { value: String(next.length), label: 'Orders to pack', href: '/shop/orders' },
        { value: String(low.length), label: 'Items running low', href: '/shop/low-stock' },
        { value: String(Object.values(app.stock).reduce((a, b) => a + b, 0)), label: 'Items on shelves (sample)', href: '/shop/stock-count' },
        { value: naira(sellerSales(app, id)), label: 'Sales (sample)', href: '/shop/sales' },
      ]} />
      <Heading title="Orders to pack" />
      {next.map((o) => <OrderCard key={o.ref} order={o} amount={o.bill.subtotal} showCustomer href={`/shop/order/${o.ref}`}><Move order={o} role="shop" /></OrderCard>)}
      {next.length === 0 && <T tint={color.soft}>Nothing to pack. New orders appear here.</T>}
      <Heading title="Running low" />
      {low.map((m) => <StockRow key={m.id} item={m} />)}
      {low.length === 0 && <T tint={color.soft}>Every shelf has enough.</T>}
      <LinkList items={[{ icon: 'calculator', label: 'Count stock', href: '/shop/stock-count' }, { icon: 'grid', label: 'Aisles', href: '/shop/aisles' }]} />
      <Heading title="In the store" action="See all" onAction={() => router.push('/shop/tools')} />
      <ToolGrid portal="shop" only={['purchases', 'expiry', 'shelves', 'returns']} />
    </PortalHome>
  )
}

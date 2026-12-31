import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { mealById } from '../../data/menu'
import { restaurantById } from '../../data/restaurants'
import { sellerSales } from '../../data/specs/kitchen'
import { vehicleById } from '../../data/vehicles'
import { isOpen, moveFor } from '../../lib/orders'
import { naira } from '../../lib/pricing'
import { MY_KITCHEN, MY_SHOP, useApp, type Order } from '../../state/app'
import { color } from '../../theme'
import { Empty, GlassButton, Header, PrimaryButton } from '../ui/controls'
import { Missing } from '../ui/Missing'
import { MoreScreen } from './MoreScreen'
import { TrackSteps } from '../orders/OrderBits'
import { OrderPage } from '../orders/OrderPage'
import { Chips, Facts, Heading, LinkList, OrderCard, StageTag, Stats } from '../ui/pieces'
import { SignOut } from './PortalHome'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'
import { TabBar } from '../ui/TabBar'

/** Orders, sales and More work the same way for restaurants and supermarkets. Today, cooking, packing and stock are their own screens. */
export type SellerRole = 'kitchen' | 'shop'
interface Props { role: SellerRole }
const idOf = (role: SellerRole) => (role === 'kitchen' ? MY_KITCHEN : MY_SHOP)
export const useSeller = (role: SellerRole) => {
  const app = useApp()
  const id = idOf(role)
  return { app, id, base: `/${role}`, seller: restaurantById(id)!, orders: app.orders.filter((o) => o.restaurantId === id) }
}

export function Move({ order: o, role }: { order: Order; role: SellerRole }) {
  const { advance, riders } = useApp()
  const move = moveFor(role, o.stage)
  if (o.stage === 'preparing') return <PrimaryButton label={role === 'shop' ? 'Pack this order' : 'Cook this order'} onPress={() => router.push(role === 'shop' ? `/shop/pack/${o.ref}` : `/kitchen/cook/${o.ref}`)} />
  if (move) return <PrimaryButton label={move} onPress={() => advance(o.ref, role === 'kitchen' ? 'restaurant' : 'supermarket')} />
  if (!isOpen(o.stage)) return null
  return <T size="small" tint={color.soft}>{o.rider ? `${riders.find((r) => r.id === o.rider)?.name} has this order.` : 'Waiting for a rider to take it.'}</T>
}

export function SellerOrders({ role }: Props) {
  const { base, orders } = useSeller(role)
  const [view, setView] = useState('Open')
  const list = orders.filter((o) => isOpen(o.stage) === (view === 'Open'))
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal={role} active={`${base}/orders`} blur={target} />}>
      <Header title="Orders" />
      <View style={{ gap: 14, flex: 1 }}>
        <Chips options={['Open', 'Past']} value={view} onChange={setView} />
        {list.map((o) => <OrderCard key={o.ref} order={o} amount={o.bill.subtotal} showCustomer href={`${base}/order/${o.ref}`}><Move order={o} role={role} /></OrderCard>)}
        {list.length === 0 && <Empty icon="receipt-outline" title={`No ${view.toLowerCase()} orders`} body="Orders placed in the customer app show here." action={view === 'Open' ? 'See past orders' : 'See open orders'} onAction={() => setView(view === 'Open' ? 'Past' : 'Open')} />}
      </View>
    </Screen>
  )
}

export function SellerOrder({ role }: Props) {
  const { cancel } = useApp()
  const { id, base } = useSeller(role)
  return (
    <OrderPage>
      {(o) => o.restaurantId !== id ? <Missing what="Order" /> : (
        <Screen>
          <Header title={o.ref} />
          <View style={{ gap: 16 }}>
            <View style={{ alignItems: 'center' }}><StageTag stage={o.stage} /></View>
            {o.stage !== 'cancelled' && <TrackSteps order={o} />}
            <Heading title={role === 'kitchen' ? 'To cook' : 'To pack'} />
            <Facts rows={o.lines.map((l) => [mealById(l.mealId)?.name ?? '', `x ${l.quantity}`])} />
            <Facts rows={[['Customer', o.customer], ['Leaving by', vehicleById(o.vehicle).name], ['Your sales', naira(o.bill.subtotal)]]} />
            <Move order={o} role={role} />
            {moveFor(role, o.stage) && <GlassButton label="Tell the customer about a delay" onPress={() => router.push(`${base}/delay`)} />}
            {o.stage === 'placed' && <GlassButton label="Decline order" onPress={() => cancel(o.ref, `${restaurantById(id)?.name} could not take the order.`)} />}
          </View>
        </Screen>
      )}
    </OrderPage>
  )
}

export function SellerSales({ role }: Props) {
  const { app, id, orders, base } = useSeller(role)
  const done = orders.filter((o) => o.stage === 'received')
  const count: Record<string, number> = {}
  for (const l of done.flatMap((o) => o.lines)) count[l.mealId] = (count[l.mealId] ?? 0) + l.quantity
  const top = Object.entries(count).sort((a, b) => b[1] - a[1])
  return (
    <Screen>
      <Header title="Sales" />
      <View style={{ gap: 16 }}>
        <Stats items={[{ value: naira(sellerSales(app, id)), label: 'Completed (sample)' }, { value: String(done.length), label: 'Orders finished' }]} />
        <Heading title="Sold most" />
        {top.length ? top.map(([item, n]) => (
          <View key={item} style={{ gap: 6 }}>
            <View style={styles.between}><T>{mealById(item)?.name}</T><T weight="semi">{n}</T></View>
            <View style={styles.track}><View style={[styles.fill, { width: `${(n / top[0][1]) * 100}%` }]} /></View>
          </View>
        )) : <T tint={color.soft}>No finished orders yet.</T>}
        <LinkList items={[{ icon: 'cash', label: 'Payouts', href: `${base}/payouts` }]} />
      </View>
    </Screen>
  )
}

export function SellerMore({ role }: Props) {
  const { base } = useSeller(role)
  const shop = role === 'shop'
  return (
    <MoreScreen portal={role} active={`${base}/more`} groups={[
      shop
        ? [{ icon: 'briefcase', label: 'Run the store', hint: 'Goods, shelves and staff', href: '/shop/tools' }, { icon: 'calculator', label: 'Stock count', href: '/shop/stock-count' }, { icon: 'trending-down', label: 'Low stock', href: '/shop/low-stock' }, { icon: 'grid', label: 'Aisles', href: '/shop/aisles' }]
        : [{ icon: 'briefcase', label: 'Run the kitchen', hint: 'Ingredients, staff and equipment', href: '/kitchen/tools' }, { icon: 'flame', label: 'Cooking board', href: '/kitchen/board' }],
      [{ icon: 'stats-chart', label: 'Sales', href: `${base}/sales` }, { icon: 'cash', label: 'Payouts', href: `${base}/payouts` }, { icon: 'pricetags', label: 'Run an offer', href: `${base}/offer` }],
      [{ icon: 'time', label: 'Opening hours', href: `${base}/hours` }, { icon: 'timer', label: role === 'kitchen' ? 'Preparation time' : 'Packing time', href: `${base}/prep-time` }, { icon: 'hourglass', label: 'Report a delay', href: `${base}/delay` }],
      [{ icon: 'people', label: 'Staff access', href: `${base}/staff` }, { icon: 'chatbubbles', label: 'Reply to reviews', href: `${base}/reply-review` }, { icon: 'notifications', label: 'Order alerts', href: `${base}/alerts` }],
      [{ icon: 'storefront', label: 'Business profile', href: `${base}/profile` }, { icon: 'help-buoy', label: 'Support', href: `${base}/support` }],
    ]}><SignOut /></MoreScreen>
  )
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.12)' },
  fill: { height: 8, borderRadius: 4, backgroundColor: color.orange },
})

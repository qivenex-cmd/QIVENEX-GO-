import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '../../state/app'
import { useHair } from '../barbing/useHair'
import { color } from '../../theme'
import { Tap, type IconName } from './controls'
import { Glass, type BlurTarget } from './Glass'
import { T } from './T'

interface Tab { path: string; label: string; icon: IconName }
const TABS: Record<'customer' | 'market' | 'barbing' | 'kitchen' | 'shop' | 'barber' | 'rider' | 'admin', Tab[]> = {
  customer: [
    { path: '/home', label: 'Home', icon: 'home' },
    { path: '/categories', label: 'Categories', icon: 'grid' },
    { path: '/cart', label: 'My Cart', icon: 'bag-handle' },
    { path: '/profile', label: 'Profile', icon: 'person' },
  ],
  market: [
    { path: '/market', label: 'Market', icon: 'basket' },
    { path: '/market/aisles', label: 'Aisles', icon: 'grid' },
    { path: '/market/cart', label: 'My Cart', icon: 'bag-handle' },
    { path: '/market/more', label: 'More', icon: 'menu' },
  ],
  barbing: [
    { path: '/barbing', label: 'Hair', icon: 'cut' },
    { path: '/barbing/shops', label: 'Shops', icon: 'storefront' },
    { path: '/barbing/bookings', label: 'Bookings', icon: 'calendar' },
    { path: '/barbing/more', label: 'More', icon: 'menu' },
  ],
  shop: [
    { path: '/shop', label: 'Today', icon: 'home' },
    { path: '/shop/orders', label: 'Orders', icon: 'receipt' },
    { path: '/shop/menu', label: 'Stock', icon: 'cube' },
    { path: '/shop/more', label: 'More', icon: 'menu' },
  ],
  barber: [
    { path: '/barber', label: 'Today', icon: 'home' },
    { path: '/barber/bookings', label: 'Bookings', icon: 'calendar' },
    { path: '/barber/services', label: 'Services', icon: 'cut' },
    { path: '/barber/more', label: 'More', icon: 'menu' },
  ],
  kitchen: [
    { path: '/kitchen', label: 'Today', icon: 'home' },
    { path: '/kitchen/orders', label: 'Orders', icon: 'receipt' },
    { path: '/kitchen/menu', label: 'Menu', icon: 'restaurant' },
    { path: '/kitchen/more', label: 'More', icon: 'menu' },
  ],
  rider: [
    { path: '/rider', label: 'Today', icon: 'home' },
    { path: '/rider/jobs', label: 'Jobs', icon: 'bicycle' },
    { path: '/rider/earnings', label: 'Earnings', icon: 'wallet' },
    { path: '/rider/more', label: 'More', icon: 'menu' },
  ],
  admin: [
    { path: '/admin', label: 'Overview', icon: 'home' },
    { path: '/admin/orders', label: 'Orders', icon: 'receipt' },
    { path: '/admin/issues', label: 'Issues', icon: 'alert-circle' },
    { path: '/admin/more', label: 'More', icon: 'menu' },
  ],
}

/** Each tab screen draws this itself so the glass blurs that screen's own content. */
export function TabBar({ active, blur, portal = 'customer' }: { active: string; blur: BlurTarget; portal?: keyof typeof TABS }) {
  const insets = useSafeAreaInsets()
  const { count } = useApp()
  const { words } = useHair()
  // The hair tabs use the customer's own words.
  const named: Record<string, string> = { '/barbing': words.tab, '/barbing/shops': words.places }
  return (
    <View style={[styles.place, { bottom: Math.max(insets.bottom, 14) }]} pointerEvents="box-none">
      <Glass tone="dark" radius={30} blur={blur} style={styles.bar}>
        {TABS[portal].map((tab) => {
          const t = { ...tab, label: named[tab.path] ?? tab.label }
          const on = t.path === active
          const badge = t.path.endsWith('/cart') ? count : 0
          return (
            <Tap
              key={t.path}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              aria-selected={on}
              accessibilityLabel={badge ? `${t.label}, ${badge} items` : t.label}
              onPress={() => (portal === 'customer' ? router.navigate(t.path) : on || router.replace(t.path))}
            >
              <Ionicons name={(on ? t.icon : `${t.icon}-outline`) as IconName} size={22} color={on ? color.orange : color.soft} />
              <T size="small" weight={on ? 'semi' : 'regular'} tint={on ? color.orange : color.soft} numberOfLines={1} style={{ fontSize: 12 }}>{t.label}</T>
              {badge > 0 && <View style={styles.badge}><T weight="bold" style={{ fontSize: 11, lineHeight: 14 }}>{badge > 99 ? '99+' : badge}</T></View>}
            </Tap>
          )
        })}
      </Glass>
    </View>
  )
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 16, right: 16 },
  bar: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 6 },
  tab: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 2 },
  badge: { position: 'absolute', top: 1, left: '56%', minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D8480A' },
})

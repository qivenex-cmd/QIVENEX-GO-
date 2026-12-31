import { MoreScreen } from '../../components/portals/MoreScreen'
import { SignOut } from '../../components/portals/PortalHome'

export default function AdminMore() {
  return (
    <MoreScreen portal="admin" active="/admin/more" groups={[
      [{ icon: 'briefcase', label: 'Operations desk', hint: 'Applications, disputes and tasks', href: '/admin/tools' }, { icon: 'navigate', label: 'Live deliveries', href: '/admin/live' }],
      [{ icon: 'storefront', label: 'Sellers', href: '/admin/sellers' }, { icon: 'bicycle', label: 'Riders', href: '/admin/riders' }, { icon: 'people', label: 'Customers', href: '/admin/customers' }, { icon: 'calendar', label: 'Barbing bookings', href: '/admin/bookings' }],
      [{ icon: 'card', label: 'Payments', href: '/admin/payments' }, { icon: 'cash', label: 'Delivery fees', href: '/admin/fees' }, { icon: 'pricetags', label: 'Promo codes', href: '/admin/promos' }],
      [{ icon: 'stats-chart', label: 'Reports', href: '/admin/reports' }, { icon: 'list', label: 'Activity', href: '/admin/activity' }, { icon: 'megaphone', label: 'Message customers', href: '/admin/broadcast' }],
      [{ icon: 'map', label: 'Service areas', href: '/admin/zones' }, { icon: 'reader', label: 'Order rules', href: '/admin/order-rules' }, { icon: 'person-add', label: 'Admin team', href: '/admin/team' }, { icon: 'notifications', label: 'Alerts', href: '/admin/alerts' }, { icon: 'lock-closed', label: 'Data and privacy', href: '/admin/privacy' }, { icon: 'refresh', label: 'Reset demo', href: '/admin/reset' }],
    ]}><SignOut /></MoreScreen>
  )
}

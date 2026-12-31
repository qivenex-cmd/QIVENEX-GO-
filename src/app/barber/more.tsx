import { MoreScreen } from '../../components/portals/MoreScreen'
import { SignOut } from '../../components/portals/PortalHome'
import { useApp } from '../../state/app'
import { wordsAt } from '../../components/barbing/useHair'

export default function BarberMore() {
  const words = wordsAt(useApp().salon.id)
  return (
    <MoreScreen portal="barber" active="/barber/more" groups={[
      [{ icon: 'briefcase', label: 'Run the shop', hint: 'Clients, chairs and tools', href: '/barber/tools' }, { icon: 'walk', label: 'Walk-in queue', href: '/barber/walkins' }],
      [{ icon: 'calendar', label: 'Calendar', href: '/barber/calendar' }, { icon: 'people', label: words.people, href: '/barber/team' }, { icon: 'time', label: 'Opening hours', href: '/barber/hours' }, { icon: 'home', label: 'Home visits', href: '/barber/home-service' }],
      [{ icon: 'stats-chart', label: 'Earnings', href: '/barber/earnings' }, { icon: 'cash', label: 'Payments', href: '/barber/payouts' }, { icon: 'pricetags', label: 'Run an offer', href: '/barber/offer' }],
      [{ icon: 'star', label: 'Reviews', href: '/barber/reviews' }, { icon: 'sparkles', label: 'Cleaning checklist', href: '/barber/hygiene' }, { icon: 'notifications', label: 'Booking alerts', href: '/barber/alerts' }],
      [{ icon: 'storefront', label: 'Business profile', href: '/barber/profile' }, { icon: 'help-buoy', label: 'Support', href: '/barber/support' }],
    ]}><SignOut /></MoreScreen>
  )
}

import { MoreScreen } from '../../components/portals/MoreScreen'
import { SignOut } from '../../components/portals/PortalHome'

export default function RiderMore() {
  return (
    <MoreScreen portal="rider" active="/rider/more" groups={[
      [{ icon: 'briefcase', label: 'Bike and money', hint: 'Fuel, repairs and savings', href: '/rider/tools' }, { icon: 'git-branch', label: 'Route plan', href: '/rider/plan' }, { icon: 'checkbox', label: 'Before you ride', href: '/rider/checklist' }],
      [{ icon: 'person', label: 'My profile and photos', href: '/rider/profile' }, { icon: 'bicycle', label: 'My vehicle', href: '/rider/vehicle' }, { icon: 'document-text', label: 'Documents', href: '/rider/documents' }],
      [{ icon: 'time', label: 'Working times', href: '/rider/availability' }, { icon: 'map', label: 'Delivery areas', href: '/rider/zones' }, { icon: 'receipt', label: 'Past deliveries', href: '/rider/history' }],
      [{ icon: 'shield-checkmark', label: 'Safety', href: '/rider/safety' }, { icon: 'warning', label: 'Report an incident', href: '/rider/incident' }, { icon: 'book', label: 'Rider guide', href: '/rider/guide' }, { icon: 'help-buoy', label: 'Support', href: '/rider/support' }],
    ]}><SignOut /></MoreScreen>
  )
}

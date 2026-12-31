import { MoreScreen } from '../../components/portals/MoreScreen'

export default function BarbingMore() {
  return (
    <MoreScreen portal="barbing" active="/barbing/more" groups={[
      [
        { icon: 'images', label: 'Find a look', href: '/barbing/lookbook' },
        { icon: 'people', label: 'Barbers', href: '/barbing/barbers' },
        { icon: 'heart', label: 'Favourite shops', href: '/barbing/favourites' },
        { icon: 'map', label: 'Shops on a map', href: '/barbing/map' },
      ],
      [
        { icon: 'person', label: 'My hair notes', href: '/barbing/hair-notes' },
        { icon: 'notifications', label: 'Visit reminders', href: '/barbing/reminders' },
        { icon: 'star', label: 'Rate a cut', href: '/barbing/rate' },
      ],
      [
        { icon: 'people-circle', label: 'Group booking', href: '/barbing/group' },
        { icon: 'happy', label: 'Children’s cuts', href: '/barbing/children' },
        { icon: 'home', label: 'Home visits', href: '/barbing/home-visits' },
      ],
      [
        { icon: 'water', label: 'Aftercare tips', href: '/barbing/aftercare' },
        { icon: 'shield-checkmark', label: 'Hygiene promise', href: '/barbing/hygiene' },
        { icon: 'help-circle', label: 'Barbing help', href: '/barbing/help' },
      ],
    ]} />
  )
}

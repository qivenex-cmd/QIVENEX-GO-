import { useHair } from '../../components/barbing/useHair'
import { MoreScreen } from '../../components/portals/MoreScreen'

export default function BarbingMore() {
  const { view, words } = useHair()
  const places = words.places.toLowerCase()
  return (
    <MoreScreen portal="barbing" active="/barbing/more" groups={[
      [
        { icon: 'images', label: 'See every style', href: '/barbing/lookbook' },
        { icon: 'people', label: words.people, href: '/barbing/barbers' },
        { icon: 'heart', label: `Favourite ${places}`, href: '/barbing/favourites' },
        { icon: 'map', label: `${words.places} on a map`, href: '/barbing/map' },
      ],
      [
        { icon: 'swap-horizontal', label: 'Change what you see', hint: view === 'both' ? 'Haircuts and hairdressers' : view === 'men' ? 'Haircuts for men' : 'Hairdressers for women', href: '/about-you?then=back' },
        { icon: 'person', label: 'My hair notes', href: '/barbing/hair-notes' },
        { icon: 'notifications', label: 'Visit reminders', href: '/barbing/reminders' },
        { icon: 'star', label: 'Rate a visit', href: '/barbing/rate' },
      ],
      [
        { icon: 'people-circle', label: 'Group booking', href: '/barbing/group' },
        { icon: 'happy', label: 'Children’s hair', href: '/barbing/children' },
        { icon: 'home', label: 'Home visits', href: '/barbing/home-visits' },
      ],
      [
        { icon: 'water', label: 'Aftercare tips', href: '/barbing/aftercare' },
        { icon: 'shield-checkmark', label: 'Hygiene promise', href: '/barbing/hygiene' },
        { icon: 'help-circle', label: 'Hair booking help', href: '/barbing/help' },
      ],
    ]} />
  )
}

import { BusinessProfile } from '../../components/portals/BusinessProfile'
import { stylesAt, teamAt } from '../../data/barbing'
import { wordsAt } from '../../components/barbing/useHair'
import { useApp } from '../../state/app'


export default function Page() {
  const { salon: shop } = useApp()
  return <BusinessProfile business={shop} about={shop.about} rows={[['Services', String(stylesAt(shop.id).length)], [wordsAt(shop.id).people, String(teamAt(shop.id).length)]]} />
}

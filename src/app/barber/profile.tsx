import { BusinessProfile } from '../../components/portals/BusinessProfile'
import { BARBERS, SERVICES, shopById } from '../../data/barbing'
import { MY_BARBERSHOP } from '../../state/app'

export default function Page() {
  const shop = shopById(MY_BARBERSHOP)!
  return <BusinessProfile business={shop} about={shop.about} rows={[['Services', String(SERVICES.length)], ['Barbers', String(BARBERS.filter((b) => b.shopId === shop.id).length)]]} />
}

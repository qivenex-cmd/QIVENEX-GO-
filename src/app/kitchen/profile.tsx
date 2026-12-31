import { BusinessProfile } from '../../components/portals/BusinessProfile'
import { useSeller } from '../../components/portals/Seller'

export default function Page() {
  const { seller } = useSeller('kitchen')
  return <BusinessProfile business={seller} about={`${seller.tags}, made fresh to order.`} rows={[['Known for', seller.tags], ['Meals on the menu', String(seller.menu.length)]]} />
}

import { BusinessProfile } from '../../components/portals/BusinessProfile'
import { useSeller } from '../../components/portals/Seller'

export default function Page() {
  const { seller } = useSeller('shop')
  return <BusinessProfile business={seller} about={`${seller.tags} for the whole house.`} rows={[['Sells', seller.tags], ['Items listed', String(seller.menu.length)]]} />
}

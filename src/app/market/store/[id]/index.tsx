import { useLocalSearchParams } from 'expo-router'
import { Missing } from '../../../../components/ui/Missing'
import { SellerPage } from '../../../../components/shopping/SellerPage'
import { restaurantById } from '../../../../data/restaurants'

export default function Page() {
  const seller = restaurantById(useLocalSearchParams<{ id: string }>().id)
  return seller ? <SellerPage seller={seller} /> : <Missing what="Store" />
}

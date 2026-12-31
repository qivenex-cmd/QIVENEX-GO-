import { useLocalSearchParams } from 'expo-router'
import { Missing } from '../../../../components/ui/Missing'
import { SellerReviews } from '../../../../components/shopping/SellerExtras'
import { restaurantById } from '../../../../data/restaurants'

export default function Page() {
  const seller = restaurantById(useLocalSearchParams<{ id: string }>().id)
  return seller ? <SellerReviews seller={seller} /> : <Missing what="Store" />
}

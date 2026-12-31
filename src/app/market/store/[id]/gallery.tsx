import { useLocalSearchParams } from 'expo-router'
import { Missing } from '../../../../components/ui/Missing'
import { SellerGallery } from '../../../../components/shopping/SellerExtras'
import { restaurantById } from '../../../../data/restaurants'

export default function Page() {
  const seller = restaurantById(useLocalSearchParams<{ id: string }>().id)
  return seller ? <SellerGallery seller={seller} /> : <Missing what="Store" />
}

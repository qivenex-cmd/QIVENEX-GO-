import { useLocalSearchParams } from 'expo-router'
import { Missing } from '../../../components/ui/Missing'
import { ProductList } from '../../../components/shopping/ProductList'
import { AISLES, PRODUCTS } from '../../../data/products'

export default function Aisle() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const aisle = AISLES.find((a) => a.id === id)
  return aisle ? <ProductList title={aisle.name} items={PRODUCTS.filter((p) => p.category === aisle.id)} /> : <Missing what="Aisle" />
}

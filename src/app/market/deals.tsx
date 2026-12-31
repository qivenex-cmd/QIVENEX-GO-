import { ProductList } from '../../components/shopping/ProductList'
import { PRODUCTS } from '../../data/products'

export default function Deals() {
  return <ProductList title="On offer" note="Sample discounts, already taken off." items={PRODUCTS.filter((p) => p.was)} />
}

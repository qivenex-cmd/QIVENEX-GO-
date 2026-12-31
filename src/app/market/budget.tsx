import { ProductList } from '../../components/shopping/ProductList'
import { PRODUCTS } from '../../data/products'

export default function Budget() {
  return <ProductList title="Under ₦1,500" note="Small prices for everyday things." items={PRODUCTS.filter((p) => p.price < 1500).sort((a, b) => a.price - b.price)} />
}

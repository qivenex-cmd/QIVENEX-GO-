import { Checklist } from '../../../components/ui/Checklist'
import { Missing } from '../../../components/ui/Missing'
import { OrderPage } from '../../../components/orders/OrderPage'
import { AISLES } from '../../../data/products'
import { mealById } from '../../../data/menu'
import { MY_SHOP, useApp } from '../../../state/app'

export default function Page() {
  const { stock } = useApp()
  const where = (id: string) => `${AISLES.find((a) => a.id === mealById(id)?.category)?.name}, ${stock[id] ?? 0} on the shelf`
  return <OrderPage>{(o) => (o.restaurantId === MY_SHOP ? <Checklist order={o} title="Pack order" verb="pack" done="Mark packed" by="supermarket" hint={where} /> : <Missing what="Order" />)}</OrderPage>
}

import { Checklist } from '../../../components/ui/Checklist'
import { Missing } from '../../../components/ui/Missing'
import { OrderPage } from '../../../components/orders/OrderPage'
import { MY_KITCHEN } from '../../../state/app'

export default function Page() {
  return <OrderPage>{(o) => (o.restaurantId === MY_KITCHEN ? <Checklist order={o} title="Cook order" verb="cook" done="Mark ready" by="restaurant" /> : <Missing what="Order" />)}</OrderPage>
}

import { Missing } from '../../../components/ui/Missing'
import { OrderPage } from '../../../components/orders/OrderPage'
import { Thread } from '../../../components/ui/Thread'
import { MY_RIDER } from '../../../state/app'

export default function Page() {
  return <OrderPage>{(o) => (o.rider === MY_RIDER ? <Thread order={o} side="rider" title={o.customer} quick={['I am outside', 'I am 5 minutes away', 'Please share a landmark', 'I am waiting for your order']} /> : <Missing what="Chat" />)}</OrderPage>
}

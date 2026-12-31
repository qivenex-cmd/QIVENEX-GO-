import { OrderPage } from '../../components/orders/OrderPage'
import { Thread } from '../../components/ui/Thread'
import { useApp } from '../../state/app'

export default function Page() {
  const { riders } = useApp()
  return <OrderPage>{(o) => <Thread order={o} side="customer" title={riders.find((r) => r.id === o.rider)?.name ?? 'Rider chat'} quick={['I am at the gate', 'Please call me', 'Leave it with security']} />}</OrderPage>
}

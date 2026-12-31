import { router } from 'expo-router'
import { View } from 'react-native'
import { Bill } from '../../../components/orders/Bill'
import { Header, PrimaryButton } from '../../../components/ui/controls'
import { TrackSteps } from '../../../components/orders/OrderBits'
import { OrderPage } from '../../../components/orders/OrderPage'
import { Facts, Heading, LinkList, StageTag, type LinkItem } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { mealById } from '../../../data/menu'
import { restaurantById } from '../../../data/restaurants'
import { canCancel, isOpen } from '../../../lib/orders'

const PAID = { card: 'Debit card', transfer: 'Bank transfer', wallet: 'Wallet', paystack: 'Paystack (test)' }

export default function Page() {
  return (
    <OrderPage>
      {(o) => {
        const links: LinkItem[] = [
          { icon: 'document-text', label: 'Receipt', href: `/order/${o.ref}/receipt` },
          ...(o.mine && canCancel(o.stage) ? [{ icon: 'close-circle', label: 'Cancel order', href: '/cancel-order' } as LinkItem] : []),
          ...(o.stage === 'received' ? [{ icon: 'star', label: 'Rate this order', href: '/rate-order' } as LinkItem] : []),
          { icon: 'alert-circle', label: 'Report a problem', href: '/order-problem' },
        ]
        return (
          <Screen>
            <Header title={o.ref} />
            <View style={{ gap: 16 }}>
              <View style={{ alignItems: 'center' }}><StageTag stage={o.stage} /></View>
              {o.stage !== 'cancelled' && <TrackSteps order={o} />}
              {isOpen(o.stage) && <PrimaryButton label="Track order" icon="navigate" onPress={() => router.push(`/track/${o.ref}`)} />}
              <Heading title="Items" />
              <Facts rows={o.lines.map((l) => [`${l.quantity} x ${mealById(l.mealId)?.name}`, l.size === 'regular' ? 'Regular' : 'Large'])} />
              <Facts rows={[['From', restaurantById(o.restaurantId)?.name ?? ''], ['For', o.customer], ['Deliver to', o.address], ['Paid by', PAID[o.payment]], ...(o.paymentRef ? [['Payment reference', o.paymentRef] as [string, string]] : [])]} />
              <Bill saved={o.bill} />
              <LinkList items={links} />
            </View>
          </Screen>
        )
      }}
    </OrderPage>
  )
}

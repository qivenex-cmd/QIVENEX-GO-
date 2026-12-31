import { Share, View } from 'react-native'
import { Bill } from '../../../components/orders/Bill'
import { Header, PrimaryButton } from '../../../components/ui/controls'
import { OrderPage } from '../../../components/orders/OrderPage'
import { Facts, itemsText } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { restaurantById } from '../../../data/restaurants'
import { naira } from '../../../lib/pricing'
import { color } from '../../../theme'

export default function Page() {
  return (
    <OrderPage>
      {(o) => (
        <Screen>
          <Header title="Receipt" />
          <View style={{ gap: 16 }}>
            <T center tint={color.orange} weight="semi">DEMO RECEIPT, not proof of payment</T>
            <Facts rows={[['Order', o.ref], ['Seller', restaurantById(o.restaurantId)?.name ?? ''], ['Items', itemsText(o)]]} />
            <Bill saved={o.bill} />
            <PrimaryButton label="Share receipt" icon="share-outline" onPress={() => { Share.share({ message: `DEMO receipt ${o.ref}: ${itemsText(o)}. Total ${naira(o.bill.total)}. Not a real payment.` }).catch(() => {}) }} />
          </View>
        </Screen>
      )}
    </OrderPage>
  )
}

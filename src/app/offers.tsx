import { View } from 'react-native'
import { Header } from '../components/ui/controls'
import { LinkList } from '../components/ui/pieces'
import { Screen } from '../components/ui/Screen'

export default function Offers() {
  return (
    <Screen>
      <Header title="Offers and ideas" />
      <View style={{ gap: 14 }}>
        <LinkList items={[
          { icon: 'pricetag', label: 'Meal deals', hint: 'Sample discounts', href: '/meals/deals' },
          { icon: 'pricetags', label: 'Promo codes', hint: '20% off food', href: '/promo-codes' },
          { icon: 'flame', label: 'Popular meals', href: '/meals/popular' },
          { icon: 'time', label: 'Quick meals', href: '/meals/quick' },
          { icon: 'cash', label: 'Under ₦3,000', href: '/meals/budget' },
          { icon: 'bonfire', label: 'Spicy meals', href: '/meals/spicy' },
          { icon: 'shuffle', label: 'Surprise me', href: '/surprise' },
        ]} />
      </View>
    </Screen>
  )
}

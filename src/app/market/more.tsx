import { MoreScreen } from '../../components/portals/MoreScreen'

export default function MarketMore() {
  return (
    <MoreScreen portal="market" active="/market/more" groups={[
      [
        { icon: 'list', label: 'Shopping list', href: '/market/list' },
        { icon: 'repeat', label: 'Buy again', href: '/market/reorder' },
        { icon: 'heart', label: 'Favourites', href: '/market/favourites' },
        { icon: 'receipt', label: 'My orders', href: '/orders' },
      ],
      [
        { icon: 'pricetag', label: 'On offer', href: '/market/deals' },
        { icon: 'cash', label: 'Under ₦1,500', href: '/market/budget' },
        { icon: 'basket', label: 'Ready-made baskets', href: '/market/kits' },
      ],
      [
        { icon: 'swap-horizontal', label: 'Out of stock choices', href: '/market/substitutions' },
        { icon: 'bag', label: 'Bag choice', href: '/market/bags' },
        { icon: 'calendar', label: 'Weekly shop', href: '/market/weekly' },
        { icon: 'calculator', label: 'Spending limit', href: '/market/spending' },
      ],
      [
        { icon: 'return-down-back', label: 'Returns', href: '/market/returns' },
        { icon: 'add-circle', label: 'Ask for an item', href: '/market/request-item' },
        { icon: 'help-circle', label: 'Market help', href: '/market/help' },
      ],
    ]} />
  )
}

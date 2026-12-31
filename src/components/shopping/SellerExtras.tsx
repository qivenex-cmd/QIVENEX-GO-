import { Image } from 'expo-image'
import { View } from 'react-native'
import { menuOf, type Restaurant } from '../../data/restaurants'
import { MY_KITCHEN, MY_SHOP, useApp } from '../../state/app'
import { color } from '../../theme'
import { Header } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { Rating } from './meals'
import { Facts, LinkList } from '../ui/pieces'
import { AreaMap } from '../orders/StillMap'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'

export function SellerInfo({ seller: r }: { seller: Restaurant }) {
  const { values, closed } = useApp()
  const p = r.id === MY_SHOP ? 'shop-' : ''
  const own = (r.id === MY_KITCHEN || r.id === MY_SHOP) && values[`${p}openFrom`] && values[`${p}openTo`]
  return (
    <Screen>
      <Header title={r.name} />
      <View style={{ gap: 14 }}>
        <Glass radius={24}><AreaMap icon={r.kind === 'market' ? 'basket' : 'restaurant'} height={220} /></Glass>
        <Facts rows={[['Area', r.area], ['Distance', r.distance], ['Hours', own ? `${values[`${p}openFrom`]} to ${values[`${p}openTo`]}` : r.hours], ['Now', closed.includes(r.id) ? 'Paused' : 'Taking orders'], ['Sells', r.tags]]} />
        <LinkList items={[{ icon: 'chatbubbles', label: 'Contact support', href: '/contact' }, { icon: 'alert-circle', label: 'Report a problem', href: '/order-problem' }]} />
        <T size="small" tint={color.soft}>This business is invented for the demo.</T>
      </View>
    </Screen>
  )
}

export function SellerReviews({ seller: r }: { seller: Restaurant }) {
  const { values } = useApp()
  const mine = String(values.review ?? '').trim()
  const reviews: [string, number, string][] = [
    ...(mine ? [['Your review', Number(values.foodStars ?? 5), mine] as [string, number, string]] : []),
    ['Sample review 1', 5, 'Hot, well packed and exactly what I ordered.'],
    ['Sample review 2', 4, 'Good quality. Delivery took a little longer than I hoped.'],
  ]
  return (
    <Screen>
      <Header title="Reviews" />
      <View style={{ gap: 12 }}>
        <T tint={color.soft} center>{r.name}. Sample reviews, not from real customers.</T>
        {reviews.map(([who, stars, text]) => (
          <Glass key={who} radius={22} style={{ padding: 16, gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T weight="semi">{who}</T><Rating value={stars} /></View>
            <T tint={color.soft}>{text}</T>
            {who === 'Your review' && values.reviewReply ? <T size="small" tint={color.orange}>Reply from the business: {String(values.reviewReply)}</T> : null}
          </Glass>
        ))}
        <LinkList items={[{ icon: 'star', label: 'Write a review', href: '/rate-order' }]} />
      </View>
    </Screen>
  )
}

export function SellerGallery({ seller: r }: { seller: Restaurant }) {
  return (
    <Screen>
      <Header title="Photos" />
      <View style={{ gap: 12 }}>
        {[{ key: r.id, name: r.name, source: r.photo }, ...menuOf(r).map((m) => ({ key: m.id, name: m.name, source: m.photo }))].map((p) => (
          <Glass key={p.key} radius={24}>
            <Image source={p.source} contentFit="cover" style={{ width: '100%', height: 210 }} accessibilityLabel={p.name} />
            <T weight="medium" style={{ padding: 14 }}>{p.name}</T>
          </Glass>
        ))}
        <T size="small" tint={color.soft} center>Stock photos</T>
      </View>
    </Screen>
  )
}

import { router } from 'expo-router'
import { View } from 'react-native'
import { BarberRow } from '../../../../components/barbing/booking'
import { IconButton, PrimaryButton } from '../../../../components/ui/controls'
import { HeroPage } from '../../../../components/ui/HeroPage'
import { Rating } from '../../../../components/shopping/meals'
import { Heading, LinkList } from '../../../../components/ui/pieces'
import { ShopPage } from '../../../../components/barbing/ShopPage'
import { T } from '../../../../components/ui/T'
import { stylesAt, teamAt, type BarberShop } from '../../../../data/barbing'
import { useApp } from '../../../../state/app'
import { color } from '../../../../theme'
import { StyleCard } from '../../../../components/barbing/StyleCard'
import { wordsAt } from '../../../../components/barbing/useHair'

export default function Page() {
  return <ShopPage>{(s) => <Shop shop={s} />}</ShopPage>
}

function Shop({ shop: s }: { shop: BarberShop }) {
  const { favouriteShops, toggleShop, updateDraft, closed, photoOf } = useApp()
  const liked = favouriteShops.includes(s.id)
  const shut = closed.includes(s.id)
  const team = teamAt(s.id)
  const words = wordsAt(s.id)
  const start = () => {
    updateDraft({ shopId: s.id, time: '' })
    router.push(`/barbing/book/service?at=${s.id}`)
  }
  return (
    <HeroPage
      photo={photoOf(s)}
      label={`Photo of ${s.name}`}
      actions={(blur) => <IconButton icon={liked ? 'heart' : 'heart-outline'} tint={liked ? color.red : color.text} label={liked ? 'Remove from favourites' : 'Add to favourites'} blur={blur} onPress={() => toggleShop(s.id)} />}
      bar={<PrimaryButton label={shut ? 'Not taking bookings' : 'Book a visit'} icon="calendar" disabled={shut} onPress={start} />}
    >
      <T size="title" weight="bold" accessibilityRole="header">{s.name}</T>
      <Rating value={s.rating} />
      <T tint={color.soft}>{s.about}</T>
      <LinkList items={[{ icon: 'information-circle', label: 'Address and hours', hint: `${s.area}, ${s.distance}`, href: `/barbing/shop/${s.id}/info` }, { icon: 'star', label: 'Reviews', href: `/barbing/shop/${s.id}/reviews` }, { icon: 'images', label: 'Photos', href: `/barbing/shop/${s.id}/gallery` }]} />
      <Heading title={words.people} />
      {team.map((b) => <BarberRow key={b.id} barber={b} onPress={() => router.push(`/barbing/barber/${b.id}`)} />)}
      <Heading title={words.styles} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 }}>{stylesAt(s.id).map((x) => <View key={x.id} style={{ width: '48%' }}><StyleCard service={x} height={190} /></View>)}</View>
    </HeroPage>
  )
}

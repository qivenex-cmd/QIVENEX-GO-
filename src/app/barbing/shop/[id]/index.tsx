import { router } from 'expo-router'
import { BarberRow, ServiceRow } from '../../../../components/barbing/booking'
import { IconButton, PrimaryButton } from '../../../../components/ui/controls'
import { HeroPage } from '../../../../components/ui/HeroPage'
import { Rating } from '../../../../components/shopping/meals'
import { Heading, LinkList } from '../../../../components/ui/pieces'
import { ShopPage } from '../../../../components/barbing/ShopPage'
import { T } from '../../../../components/ui/T'
import { BARBERS, SERVICES, type BarberShop } from '../../../../data/barbing'
import { useApp } from '../../../../state/app'
import { color } from '../../../../theme'

export default function Page() {
  return <ShopPage>{(s) => <Shop shop={s} />}</ShopPage>
}

function Shop({ shop: s }: { shop: BarberShop }) {
  const { favouriteShops, toggleShop, updateDraft, closed, photoOf } = useApp()
  const liked = favouriteShops.includes(s.id)
  const shut = closed.includes(s.id)
  const team = BARBERS.filter((b) => b.shopId === s.id)
  const start = () => {
    updateDraft({ shopId: s.id, barberId: team[0].id, time: '' })
    router.push('/barbing/book/service')
  }
  return (
    <HeroPage
      photo={photoOf(s)}
      label={`Photo of ${s.name}`}
      actions={(blur) => <IconButton icon={liked ? 'heart' : 'heart-outline'} tint={liked ? color.red : color.text} label={liked ? 'Remove from favourites' : 'Add to favourites'} blur={blur} onPress={() => toggleShop(s.id)} />}
      bar={<PrimaryButton label={shut ? 'Not taking bookings' : 'Book a chair'} icon="calendar" disabled={shut} onPress={start} />}
    >
      <T size="title" weight="bold" accessibilityRole="header">{s.name}</T>
      <Rating value={s.rating} />
      <T tint={color.soft}>{s.about}</T>
      <LinkList items={[{ icon: 'information-circle', label: 'Address and hours', hint: `${s.area}, ${s.distance}`, href: `/barbing/shop/${s.id}/info` }, { icon: 'star', label: 'Reviews', href: `/barbing/shop/${s.id}/reviews` }, { icon: 'images', label: 'Photos', href: `/barbing/shop/${s.id}/gallery` }]} />
      <Heading title="Barbers" />
      {team.map((b) => <BarberRow key={b.id} barber={b} onPress={() => router.push(`/barbing/barber/${b.id}`)} />)}
      <Heading title="Popular services" action="See all" onAction={() => router.push('/barbing/services')} />
      {SERVICES.slice(0, 3).map((x) => <ServiceRow key={x.id} service={x} onPress={() => router.push(`/barbing/service/${x.id}`)} />)}
    </HeroPage>
  )
}

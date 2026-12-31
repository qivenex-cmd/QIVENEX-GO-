import { router } from 'expo-router'
import { BookingCard } from '../../components/barbing/booking'
import { BookingMove } from '../../components/barbing/BookingMove'
import { Heading, Stats } from '../../components/ui/pieces'
import { OpenToggle, PortalHome } from '../../components/portals/PortalHome'
import { T } from '../../components/ui/T'
import { ToolGrid } from '../../components/portals/ToolsScreen'
import { barberSales } from '../../data/specs/barber'
import { shopMove } from '../../lib/bookings'
import { naira } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { wordsAt } from '../../components/barbing/useHair'

export default function BarberToday() {
  const app = useApp()
  const { salon } = app
  const all = app.bookings.filter((b) => b.shopId === salon.id)
  const next = all.filter((b) => shopMove(b.status))
  const count = (s: string) => String(all.filter((b) => b.status === s).length)
  return (
    <PortalHome portal="barber" active="/barber" kicker={`${wordsAt(salon.id).place} portal`} title={salon.name} cover={app.photoOf(salon)}>
      <OpenToggle id={salon.id} by="shop" open="Taking bookings" shut="Bookings paused" />
      <Stats items={[{ value: count('requested'), label: 'To accept', href: '/barber/bookings' }, { value: count('confirmed'), label: 'Confirmed', href: '/barber/bookings' }, { value: count('started'), label: 'In the chair', href: '/barber/bookings' }, { value: naira(barberSales(app)), label: 'Earned (sample)', href: '/barber/earnings' }]} />
      <Heading title="Needs you now" />
      {next.map((b) => <BookingCard key={b.ref} booking={b} showCustomer href={`/barber/booking/${b.ref}`}><BookingMove booking={b} /></BookingCard>)}
      {next.length === 0 && <T tint={color.soft}>No bookings waiting. New ones appear here.</T>}
      <Heading title="In the shop" action="See all" onAction={() => router.push('/barber/tools')} />
      <ToolGrid portal="barber" only={['walkins', 'clients', 'chairs', 'supplies']} />
    </PortalHome>
  )
}

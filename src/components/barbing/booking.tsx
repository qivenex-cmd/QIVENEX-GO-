import Ionicons from '@expo/vector-icons/Ionicons'
import { router, useLocalSearchParams } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { barberById, serviceById, shopById, type Barber, type Service } from '../../data/barbing'
import { BOOKING_LABEL, bookingDays, freeTimes, slotTaken, TIMES, type BookingStatus } from '../../lib/bookings'
import { naira } from '../../lib/pricing'
import { useApp, type Booking } from '../../state/app'
import { color } from '../../theme'
import { Food, Header, PrimaryButton, Tap } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { Missing } from '../ui/Missing'
import { Avatar } from '../orders/OrderBits'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'

export function BookingTag({ status }: { status: BookingStatus }) {
  const tone = status === 'cancelled' ? '#6A3430' : status === 'done' ? '#24573A' : '#8A4A12'
  return <View style={[styles.tag, { backgroundColor: tone }]}><T size="small" weight="semi" style={{ fontSize: 12, lineHeight: 16 }}>{BOOKING_LABEL[status]}</T></View>
}

export function BookingCard({ booking: b, href, children, showCustomer }: { booking: Booking; href: string; children?: ReactNode; showCustomer?: boolean }) {
  return (
    <Glass radius={24}>
      <Tap style={{ padding: 16, gap: 6 }} accessibilityLabel={`Booking ${b.ref}, ${BOOKING_LABEL[b.status]}`} onPress={() => router.push(href)}>
        <View style={styles.between}><T weight="semi">{serviceById(b.serviceId)?.name}</T><BookingTag status={b.status} /></View>
        <T tint={color.soft}>{b.day} at {b.time}</T>
        <View style={styles.between}>
          <T size="small" tint={color.soft} numberOfLines={1} style={{ flex: 1 }}>{showCustomer ? b.customer : shopById(b.shopId)?.name}, {barberById(b.barberId)?.name}</T>
          <T weight="bold" tint={color.orange}>{naira(b.price)}</T>
        </View>
      </Tap>
      {children && <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}>{children}</View>}
    </Glass>
  )
}

export function BookingPage({ children }: { children: (b: Booking) => ReactNode }) {
  const { ref } = useLocalSearchParams<{ ref: string }>()
  const booking = useApp().bookings.find((b) => b.ref === ref)
  return booking ? children(booking) : <Missing what="Booking" />
}

export function ServiceRow({ service: s, on, onPress }: { service: Service; on?: boolean; onPress: () => void }) {
  const { servicePrice } = useApp()
  return (
    <Tap accessibilityLabel={`${s.name}, ${naira(servicePrice(s.id))}`} accessibilityState={on === undefined ? undefined : { selected: on }} onPress={onPress}>
      <Glass radius={22} tone={on ? 'warm' : 'clear'} style={styles.row}>
        <Food source={s.photo} size={74} fit="cover" style={{ borderRadius: 16 }} />
        <View style={{ flex: 1, gap: 2 }}><T weight="semi">{s.name}</T><T size="small" tint={on ? '#F1DCCB' : color.soft}>About {s.minutes} min</T><T weight="bold" tint={on ? '#fff' : color.orange}>{naira(servicePrice(s.id))}</T></View>
        <Ionicons name={on ? 'checkmark-circle' : 'chevron-forward'} size={22} color={on ? '#fff' : color.soft} />
      </Glass>
    </Tap>
  )
}

export function BarberRow({ barber: b, on, onPress }: { barber: Barber; on?: boolean; onPress: () => void }) {
  return (
    <Tap accessibilityLabel={`${b.name}, ${b.skill}`} accessibilityState={on === undefined ? undefined : { selected: on }} onPress={onPress}>
      <Glass radius={22} tone={on ? 'warm' : 'clear'} style={styles.row}>
        <Avatar name={b.name} size={56} />
        <View style={{ flex: 1 }}><T weight="semi">{b.name}</T><T size="small" tint={on ? '#F1DCCB' : color.soft}>{b.skill}</T></View>
        <Ionicons name={on ? 'checkmark-circle' : 'chevron-forward'} size={22} color={on ? '#fff' : color.soft} />
      </Glass>
    </Tap>
  )
}

/** One step of booking per screen, with a bar showing how far along you are. */
export function BookStep({ step, title, action, disabled, onNext, children }: { step: number; title: string; action: string; disabled?: boolean; onNext: () => void; children: ReactNode }) {
  return (
    <Screen>
      <Header title={title} />
      <View style={styles.progress} accessible accessibilityLabel={`Step ${step} of 5`}>
        {[1, 2, 3, 4, 5].map((s) => <View key={s} style={[styles.bar, s <= step && { backgroundColor: color.orange }]} />)}
      </View>
      <View style={{ gap: 14, flex: 1 }}>{children}</View>
      <PrimaryButton label={action} disabled={disabled} onPress={onNext} style={{ marginTop: 20 }} />
    </Screen>
  )
}

export function TimePicker({ barberId, day, time, onPick, bookings }: { barberId: string; day: string; time: string; onPick: (day: string, time: string) => void; bookings: Booking[] }) {
  return (
    <View style={{ gap: 16 }}>
      <T weight="medium">Day</T>
      <View style={styles.grid}>
        {bookingDays(new Date()).map((d) => (
          <Tap key={d} accessibilityRole="radio" accessibilityState={{ checked: d === day }} aria-checked={d === day} onPress={() => onPick(d, slotTaken(bookings, barberId, d, time) ? '' : time)}>
            <Glass radius={16} tone={d === day ? 'warm' : 'clear'} style={styles.day}><T weight={d === day ? 'semi' : 'medium'}>{d}</T></Glass>
          </Tap>
        ))}
      </View>
      <T weight="medium">Time</T>
      <View style={styles.grid}>
        {TIMES.map((t) => {
          const free = freeTimes(bookings, barberId, day).includes(t)
          const on = t === time
          return (
            <Tap key={t} disabled={!free} style={{ width: '31%' }} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: !free }} aria-checked={on} accessibilityLabel={free ? t : `${t}, taken`} onPress={() => onPick(day, t)}>
              <Glass radius={16} tone={on ? 'warm' : 'clear'} style={styles.time}><T size="small" weight={on ? 'semi' : 'medium'} style={free ? undefined : { textDecorationLine: 'line-through' }}>{t}</T></Glass>
            </Tap>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  progress: { flexDirection: 'row', gap: 6, marginBottom: 20 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.18)' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  day: { minHeight: 48, paddingHorizontal: 18, justifyContent: 'center' },
  time: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
})

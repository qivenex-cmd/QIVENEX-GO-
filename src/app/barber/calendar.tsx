import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Header, Tap } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Chips } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { BARBERS, serviceById } from '../../data/barbing'
import { bookingDays, isUpcoming, TIMES } from '../../lib/bookings'
import { MY_BARBERSHOP, useApp } from '../../state/app'
import { color } from '../../theme'

export default function BarberCalendar() {
  const { bookings } = useApp()
  const team = BARBERS.filter((b) => b.shopId === MY_BARBERSHOP)
  const [who, setWho] = useState(team[0].name)
  const [day, setDay] = useState('Tomorrow')
  const barber = team.find((b) => b.name === who)!
  return (
    <Screen>
      <Header title="Calendar" />
      <View style={{ gap: 10 }}>
        <Chips options={team.map((b) => b.name)} value={who} onChange={setWho} />
        <Chips options={bookingDays(new Date())} value={day} onChange={setDay} />
        {TIMES.map((t) => {
          const b = bookings.find((x) => x.barberId === barber.id && x.day === day && x.time === t && isUpcoming(x.status))
          return (
            <Tap key={t} disabled={!b} style={{ opacity: 1 }} accessibilityLabel={b ? `${t}, ${b.customer}` : `${t}, free`} onPress={() => b && router.push(`/barber/booking/${b.ref}`)}>
              <Glass radius={18} tone={b ? 'warm' : 'clear'} style={{ flexDirection: 'row', gap: 16, padding: 14 }}>
                <T weight="semi" style={{ width: 78 }}>{t}</T>
                <T tint={b ? '#fff' : color.soft} style={{ flex: 1 }}>{b ? `${b.customer}, ${serviceById(b.serviceId)?.name}` : 'Free'}</T>
              </Glass>
            </Tap>
          )
        })}
      </View>
    </Screen>
  )
}

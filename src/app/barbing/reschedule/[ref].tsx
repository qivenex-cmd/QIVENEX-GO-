import { useState } from 'react'
import { View } from 'react-native'
import { BookingPage, TimePicker } from '../../../components/barbing/booking'
import { goBack, Header, PrimaryButton } from '../../../components/ui/controls'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { canChange } from '../../../lib/bookings'
import { useApp, type Booking } from '../../../state/app'
import { color } from '../../../theme'

export default function Page() {
  return <BookingPage>{(b) => <Move booking={b} />}</BookingPage>
}

function Move({ booking: b }: { booking: Booking }) {
  const { bookings, moveBooking } = useApp()
  const [slot, setSlot] = useState({ day: 'Tomorrow', time: '' })
  const open = canChange(b.status)
  return (
    <Screen>
      <Header title="Move booking" />
      <View style={{ gap: 18 }}>
        <T tint={color.soft}>{open ? `Now: ${b.day} at ${b.time}. The shop has to accept the new time.` : 'This booking can no longer be moved.'}</T>
        <TimePicker barberId={b.barberId} day={slot.day} time={slot.time} bookings={bookings} onPick={(day, time) => setSlot({ day, time })} />
        <PrimaryButton label="Save new time" disabled={!open || !slot.time} onPress={() => { if (moveBooking(b.ref, slot.day, slot.time)) goBack() }} />
      </View>
    </Screen>
  )
}

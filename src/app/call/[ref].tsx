import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { goBack, IconButton, PrimaryButton } from '../../components/ui/controls'
import { Avatar } from '../../components/orders/OrderBits'
import { OrderPage } from '../../components/orders/OrderPage'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { useApp, type Order } from '../../state/app'
import { color } from '../../theme'

export default function Page() {
  return <OrderPage>{(o) => <Call order={o} />}</OrderPage>
}

function Call({ order: o }: { order: Order }) {
  const name = useApp().riders.find((r) => r.id === o.rider)?.name ?? 'Demo Rider'
  const [seconds, setSeconds] = useState(0)
  const [muted, setMuted] = useState(false)
  const [loud, setLoud] = useState(false)
  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <Screen>
      <View style={styles.body}>
        <Avatar name={name} size={128} />
        <T size="hero" weight="bold" center>{name}</T>
        <T tint={color.soft}>{`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}</T>
        <T size="small" tint={color.soft} center>Demo screen. No call is being made.</T>
      </View>
      <View style={styles.row}>
        <IconButton icon={muted ? 'mic-off' : 'mic'} tint={muted ? color.orange : color.text} label={muted ? 'Unmute' : 'Mute'} onPress={() => setMuted(!muted)} />
        <IconButton icon={loud ? 'volume-high' : 'volume-medium'} tint={loud ? color.orange : color.text} label={loud ? 'Speaker off' : 'Speaker on'} onPress={() => setLoud(!loud)} />
      </View>
      <PrimaryButton label="End call" icon="call" onPress={goBack} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 28, marginBottom: 28 },
})

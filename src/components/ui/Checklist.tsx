import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { mealById } from '../../data/menu'
import { useApp, type Order } from '../../state/app'
import { color } from '../../theme'
import { Food, goBack, Header, PrimaryButton, Tap } from './controls'
import { Glass } from './Glass'
import { Screen } from './Screen'
import { T } from './T'

/** Work through an order line by line. It can only be marked ready when every line is ticked. */
export function Checklist({ order: o, title, verb, done, by, hint }: { order: Order; title: string; verb: string; done: string; by: string; hint?: (mealId: string) => string }) {
  const { advance } = useApp()
  const [ticked, setTicked] = useState<string[]>([])
  const left = o.lines.length - ticked.length
  if (o.stage !== 'preparing') {
    return (
      <Screen>
        <Header title={title} />
        <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
          <T size="title" weight="bold" center>{o.stage === 'placed' ? 'Accept the order first' : 'Nothing left to do'}</T>
          <T tint={color.soft} center>{o.stage === 'placed' ? 'Then come back to work through it.' : `${o.ref} has moved on.`}</T>
          {o.stage === 'placed' ? <PrimaryButton label="Accept order" onPress={() => advance(o.ref, by)} /> : <PrimaryButton label="Go back" onPress={goBack} />}
        </View>
      </Screen>
    )
  }
  return (
    <Screen>
      <Header title={title} />
      <View style={{ gap: 14 }}>
        <T size="hero" weight="bold">{o.ref}</T>
        <T tint={color.soft}>{left ? `${left} of ${o.lines.length} left to ${verb}. Tap each one when it is done.` : 'Everything is ticked.'}</T>
        {o.lines.map((l) => {
          const m = mealById(l.mealId)
          const on = ticked.includes(l.key)
          return (
            <Tap key={l.key} accessibilityRole="checkbox" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={`${l.quantity} ${m?.name}`} onPress={() => setTicked((t) => (on ? t.filter((k) => k !== l.key) : [...t, l.key]))}>
              <Glass radius={24} tone={on ? 'warm' : 'clear'} style={styles.line}>
                <Food source={m?.photo} size={64} fit="cover" style={{ borderRadius: 16 }} />
                <View style={{ flex: 1 }}>
                  <T size="heading" weight="bold">{l.quantity} x {m?.name}</T>
                  {l.extras.length > 0 && <T size="small" tint={color.soft}>With {l.extras.join(', ')}</T>}
                  {hint && <T size="small" tint={on ? '#F1DCCB' : color.soft}>{hint(l.mealId)}</T>}
                </View>
                <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={30} color={on ? '#fff' : color.soft} />
              </Glass>
            </Tap>
          )
        })}
        <PrimaryButton label={done} disabled={left > 0} onPress={() => { advance(o.ref, by); goBack() }} />
      </View>
    </Screen>
  )
}
const styles = StyleSheet.create({ line: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 } })

import { useState } from 'react'
import { View } from 'react-native'
import { Field, Header, PrimaryButton } from '../../components/ui/controls'
import { Screen } from '../../components/ui/Screen'
import { useSeller } from '../../components/portals/Seller'
import { T } from '../../components/ui/T'
import { menuOf } from '../../data/restaurants'
import { RULES } from '../../lib/rules'
import { color } from '../../theme'

/** Type what is really on the shelf, then save every count at once. */
export default function StockCount() {
  const { app, seller } = useSeller('shop')
  const items = menuOf(seller)
  const [typed, setTyped] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string | null>>({})
  const [note, setNote] = useState<string | null>(null)
  const save = () => {
    const filled = Object.entries(typed).filter(([, v]) => v !== '')
    const problems = Object.fromEntries(filled.map(([id, v]) => [id, RULES.number(v)]))
    setErrors(problems)
    if (Object.values(problems).some(Boolean)) return setNote(null)
    if (!filled.length) return setNote('Type at least one count.')
    for (const [id, v] of filled) app.setStock(id, Number(v))
    setTyped({})
    setNote(`${filled.length} ${filled.length === 1 ? 'count' : 'counts'} saved.`)
  }
  return (
    <Screen>
      <Header title="Stock count" />
      <View style={{ gap: 16 }}>
        <T tint={color.soft} center>Count the shelf and type the number. Leave an item empty to keep its count.</T>
        {items.map((m) => <Field key={m.id} label={`${m.name}, now ${app.stock[m.id] ?? 0}`} icon="cube-outline" value={typed[m.id] ?? ''} onChangeText={(v) => { setTyped((t) => ({ ...t, [m.id]: v })); setNote(null) }} keyboardType="number-pad" maxLength={4} error={errors[m.id]} />)}
        {note && <T center accessibilityLiveRegion="polite">{note}</T>}
        <PrimaryButton label="Save counts" onPress={save} />
      </View>
    </Screen>
  )
}

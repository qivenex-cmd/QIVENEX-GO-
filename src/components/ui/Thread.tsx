import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Header, IconButton, noOutline } from './controls'
import { Glass } from './Glass'
import { Chips } from './pieces'
import { Screen } from './Screen'
import { T } from './T'
import { useApp, type Order } from '../../state/app'
import { color, font } from '../../theme'

/** One thread per order. Customer and rider each see it from their own side. */
export function Thread({ order: o, side, title, quick }: { order: Order; side: 'customer' | 'rider'; title: string; quick: string[] }) {
  const { values, setValue } = useApp()
  const [text, setText] = useState('')
  const key = `chat-${o.ref}`
  const sent = Array.isArray(values[key]) ? values[key] : []
  const send = (message: string) => {
    if (!message.trim()) return
    setValue(key, [...sent, `${side}:${message.trim()}`])
    setText('')
  }
  return (
    <Screen>
      <Header title={title} />
      <View style={{ flex: 1, gap: 10 }}>
        <T size="small" tint={color.soft} center>Demo chat about {o.ref}. Messages stay on this phone. Sign in as the other side to reply.</T>
        <Glass radius={20} tone={side === 'rider' ? 'warm' : 'clear'} style={[styles.bubble, { alignSelf: side === 'rider' ? 'flex-end' : 'flex-start' }]}><T>Hello, I have your order. I will message when I am close.</T></Glass>
        {sent.map((m, i) => {
          const mine = m.startsWith(`${side}:`)
          return <Glass key={i} tone={mine ? 'warm' : 'clear'} radius={20} style={[styles.bubble, { alignSelf: mine ? 'flex-end' : 'flex-start' }]}><T>{m.slice(m.indexOf(':') + 1)}</T></Glass>
        })}
      </View>
      <View style={{ gap: 12, marginTop: 20 }}>
        <Chips options={quick} value="" onChange={send} />
        <View style={styles.row}>
          <Glass radius={24} style={{ flex: 1, paddingHorizontal: 16 }}>
            <TextInput value={text} onChangeText={setText} onSubmitEditing={() => send(text)} placeholder="Write a message" placeholderTextColor={color.soft} accessibilityLabel="Message" maxLength={200} style={[styles.input, noOutline]} />
          </Glass>
          <IconButton icon="send" label="Send message" tint={color.orange} onPress={() => send(text)} />
        </View>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  bubble: { padding: 14, maxWidth: '82%' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { minHeight: 48, minWidth: 0, color: color.text, fontFamily: font.regular, fontSize: 16 },
})

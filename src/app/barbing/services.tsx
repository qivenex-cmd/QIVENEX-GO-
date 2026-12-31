import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { ServiceRow } from '../../components/barbing/booking'
import { Empty, Header, noOutline } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Screen } from '../../components/ui/Screen'
import { useHair } from '../../components/barbing/useHair'
import { color, font } from '../../theme'

export default function Services() {
  const { words, styles: all } = useHair()
  const [query, setQuery] = useState('')
  const found = all.filter((s) => `${s.name} ${s.about}`.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <Screen>
      <Header title={words.styles} />
      <View style={{ gap: 12, flex: 1 }}>
        <Glass radius={26} style={{ paddingHorizontal: 18 }}><TextInput value={query} onChangeText={setQuery} placeholder={words.hint} placeholderTextColor={color.soft} accessibilityLabel="Search services" style={[styles.input, noOutline]} /></Glass>
        {found.map((s) => <ServiceRow key={s.id} service={s} onPress={() => router.push(`/barbing/service/${s.id}`)} />)}
        {found.length === 0 && <Empty icon="cut" title="Nothing found" body="Try a shorter word." action="Clear search" onAction={() => setQuery('')} />}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({ input: { minHeight: 52, minWidth: 0, color: color.text, fontFamily: font.regular, fontSize: 16 } })

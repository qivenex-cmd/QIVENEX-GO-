import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { StyleCard } from '../../components/barbing/StyleCard'
import { useHair } from '../../components/barbing/useHair'
import { Header } from '../../components/ui/controls'
import { Chips } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { color } from '../../theme'

/** Every style as a photo, or only the ones a chosen person makes. */
export default function Lookbook() {
  const { words, styles, stylists } = useHair()
  const [who, setWho] = useState('Everyone')
  const person = stylists.find((b) => b.name === who)
  const list = person ? styles.filter((s) => person.styles.includes(s.id)) : styles
  return (
    <Screen>
      <Header title={words.styles} />
      <View style={{ gap: 16 }}>
        <Chips options={['Everyone', ...stylists.map((b) => b.name)]} value={who} onChange={setWho} />
        <T tint={color.soft}>{person ? `${person.skill}. ${person.years} years (sample).` : `Choose a ${words.person.toLowerCase()} to see their styles.`}</T>
        <View style={look.grid}>{list.map((s) => <View key={s.id} style={{ width: '48%' }}><StyleCard service={s} height={230} /></View>)}</View>
        <T size="small" tint={color.soft} center>Sample photos. The people named here are invented.</T>
      </View>
    </Screen>
  )
}

const look = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 } })

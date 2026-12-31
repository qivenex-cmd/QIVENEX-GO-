import { StyleSheet, View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { PhotoCard } from '../../components/ui/PhotoCard'
import { Screen } from '../../components/ui/Screen'
import { SERVICES } from '../../data/barbing'

export default function Lookbook() {
  return (
    <Screen>
      <Header title="Find a look" />
      <View style={styles.grid}>{SERVICES.map((s) => <View key={s.id} style={{ width: '48%' }}><PhotoCard photo={s.photo} title={s.name} href={`/barbing/service/${s.id}`} height={220} /></View>)}</View>
    </Screen>
  )
}

const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 } })

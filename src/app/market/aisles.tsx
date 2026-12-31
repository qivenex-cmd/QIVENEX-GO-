import { StyleSheet, View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { PhotoCard } from '../../components/ui/PhotoCard'
import { Screen } from '../../components/ui/Screen'
import { TabBar } from '../../components/ui/TabBar'
import { AISLES, PRODUCTS } from '../../data/products'

export default function Aisles() {
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="market" active="/market/aisles" blur={target} />}>
      <Header title="Aisles" />
      <View style={styles.grid}>
        {AISLES.map((a) => {
          const n = PRODUCTS.filter((p) => p.category === a.id).length
          return <View key={a.id} style={{ width: '48%' }}><PhotoCard photo={a.image} title={a.name} note={`${n} ${n === 1 ? 'item' : 'items'}`} href={`/market/aisle/${a.id}`} /></View>
        })}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({ grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 } })

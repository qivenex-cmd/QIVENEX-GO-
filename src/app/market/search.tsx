import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Empty, Header, noOutline } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { MealRow } from '../../components/shopping/meals'
import { Chips } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { AISLES, PRODUCTS } from '../../data/products'
import { color, font } from '../../theme'

export default function MarketSearch() {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('All')
  const words = query.trim().toLowerCase()
  const found = PRODUCTS.filter((p) => `${p.name} ${AISLES.find((a) => a.id === p.category)?.name}`.toLowerCase().includes(words)).sort((a, b) => (sort === 'Lowest price' ? a.price - b.price : sort === 'Highest price' ? b.price - a.price : 0))
  return (
    <Screen>
      <Header title="Search groceries" />
      <View style={{ gap: 12, flex: 1 }}>
        <Glass radius={26} style={{ paddingHorizontal: 18 }}>
          <TextInput value={query} onChangeText={setQuery} placeholder="Rice, eggs, soap" placeholderTextColor={color.soft} accessibilityLabel="Search groceries" returnKeyType="search" style={[styles.input, noOutline]} />
        </Glass>
        <Chips options={['All', 'Lowest price', 'Highest price']} value={sort} onChange={setSort} />
        {found.map((p) => <MealRow key={p.id} meal={p} />)}
        {found.length === 0 && <Empty icon="search" title="Nothing found" body="Try another word, or browse the aisles." action="Clear search" onAction={() => setQuery('')} />}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({ input: { minHeight: 52, minWidth: 0, color: color.text, fontFamily: font.regular, fontSize: 16 } })

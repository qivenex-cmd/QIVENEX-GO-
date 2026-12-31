import { View } from 'react-native'
import { Header } from '../../../../components/ui/controls'
import { Glass } from '../../../../components/ui/Glass'
import { Rating } from '../../../../components/shopping/meals'
import { LinkList } from '../../../../components/ui/pieces'
import { Screen } from '../../../../components/ui/Screen'
import { ShopPage } from '../../../../components/barbing/ShopPage'
import { T } from '../../../../components/ui/T'
import { useApp } from '../../../../state/app'
import { color } from '../../../../theme'
import { useLocalSearchParams } from 'expo-router'
import { shopById } from '../../../../data/barbing'

export default function Page() {
  const { values } = useApp()
  const women = shopById(useLocalSearchParams<{ id: string }>().id)?.for === 'women'
  const mine = String(values.cutReview ?? '').trim()
  const all: [string, number, string][] = [
    ...(mine ? [['Your review', Number(values.cutStars ?? 5), mine] as [string, number, string]] : []),
    ['Sample review 1', 5, women ? 'Neat parting and gentle hands. My edges are fine.' : 'Clean fade and they kept to the time.'],
    ['Sample review 2', 4, women ? 'Lovely braids. Bring a snack, it takes a while.' : 'Good line-up. The shop was busy when I arrived.'],
  ]
  return (
    <ShopPage>
      {(s) => (
        <Screen>
          <Header title="Reviews" />
          <View style={{ gap: 12 }}>
            <T center tint={color.soft}>{s.name}. Sample reviews, not from real customers.</T>
            {all.map(([who, stars, text]) => (
              <Glass key={who} radius={22} style={{ padding: 16, gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T weight="semi">{who}</T><Rating value={stars} /></View>
                <T tint={color.soft}>{text}</T>
              </Glass>
            ))}
            <LinkList items={[{ icon: 'star', label: 'Write a review', href: '/barbing/rate' }]} />
          </View>
        </Screen>
      )}
    </ShopPage>
  )
}

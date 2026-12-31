import { useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Empty, goBack, Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { INFO } from '../../data/info'
import { color } from '../../theme'

export default function InfoScreen() {
  const { page } = useLocalSearchParams<{ page: string }>()
  const info = INFO[page]
  return (
    <Screen>
      <Header title={info?.title ?? 'Not found'} />
      {info ? (
        <View style={{ gap: 12 }}>
          {info.items.map(([title, body]) => (
            <Glass key={title} radius={22} style={{ padding: 18, gap: 6 }}>
              <T size="heading" weight="semi">{title}</T>
              <T tint={color.soft}>{body}</T>
            </Glass>
          ))}
        </View>
      ) : (
        <Empty icon="document-outline" title="Page not found" body="This page does not exist." action="Go back" onAction={goBack} />
      )}
    </Screen>
  )
}

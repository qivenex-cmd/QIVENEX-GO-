import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function Activity() {
  const { log } = useApp()
  return (
    <Screen>
      <Header title="Activity" />
      <View style={{ gap: 10 }}>
        {log.length === 0 && <T tint={color.soft} center>Nothing yet. Actions in any portal are listed here, newest first.</T>}
        {log.map((entry, i) => <Glass key={log.length - i} radius={18} style={{ padding: 14 }}><T>{entry}</T></Glass>)}
      </View>
    </Screen>
  )
}

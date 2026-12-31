import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Empty, Header, Tap } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Chips } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { TabBar } from '../../components/ui/TabBar'
import { useApp } from '../../state/app'
import { color } from '../../theme'

export default function Issues() {
  const { issues } = useApp()
  const [view, setView] = useState('Open')
  const list = issues.filter((i) => i.status === view.toLowerCase())
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="admin" active="/admin/issues" blur={target} />}>
      <Header title="Issues" />
      <View style={{ gap: 12, flex: 1 }}>
        <Chips options={['Open', 'Resolved']} value={view} onChange={setView} />
        {list.map((i) => (
          <Tap key={i.id} accessibilityLabel={i.topic} onPress={() => router.push(`/admin/issue/${i.id}`)}>
            <Glass radius={22} style={{ padding: 16, gap: 4 }}><T weight="semi">{i.topic}</T><T tint={color.soft} numberOfLines={2}>{i.detail}</T>{i.orderRef ? <T size="small" tint={color.orange}>{i.orderRef}</T> : null}</Glass>
          </Tap>
        ))}
        {list.length === 0 && <Empty icon="checkmark-done" title={`No ${view.toLowerCase()} issues`} body="Reports from customers, sellers and riders arrive here." action="Switch view" onAction={() => setView(view === 'Open' ? 'Resolved' : 'Open')} />}
      </View>
    </Screen>
  )
}

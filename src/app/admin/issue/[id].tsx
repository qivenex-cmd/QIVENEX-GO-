import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { GlassButton, Header, PrimaryButton } from '../../../components/ui/controls'
import { Missing } from '../../../components/ui/Missing'
import { Facts } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function IssueDetails() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { issues, orders, resolveIssue } = useApp()
  const issue = issues.find((i) => i.id === id)
  if (!issue) return <Missing what="Issue" />
  const order = orders.find((o) => o.ref === issue.orderRef)
  return (
    <Screen>
      <Header title={issue.topic} />
      <View style={{ gap: 16 }}>
        <Facts rows={[['Status', issue.status === 'open' ? 'Open' : 'Resolved'], ['Order', issue.orderRef || 'None']]} />
        <T>{issue.detail}</T>
        {order && <GlassButton label="Open the order" onPress={() => router.push(`/admin/order/${order.ref}`)} />}
        {issue.status === 'open' ? (
          <>
            <PrimaryButton label="Mark resolved" onPress={() => resolveIssue(id, false)} />
            {order?.mine && <GlassButton label="Refund and resolve" onPress={() => resolveIssue(id, true)} />}
          </>
        ) : <T tint={color.soft} center>This issue is closed.</T>}
      </View>
    </Screen>
  )
}

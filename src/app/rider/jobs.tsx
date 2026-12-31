import { router } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header, PrimaryButton } from '../../components/ui/controls'
import { OrderCard } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { TabBar } from '../../components/ui/TabBar'
import { MY_RIDER, useApp } from '../../state/app'
import { color } from '../../theme'

export default function Jobs() {
  const { orders, assignRider, values, setValue, riders } = useApp()
  const jobs = orders.filter((o) => !o.rider && (o.stage === 'preparing' || o.stage === 'ready'))
  const online = values.online === true
  const active = riders.find((r) => r.id === MY_RIDER)?.status === 'active'
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal="rider" active="/rider/jobs" blur={target} />}>
      <Header title="Jobs" />
      {!active ? (
        <Empty icon="lock-closed-outline" title="Account paused" body="Admin has paused this rider account." action="Contact support" onAction={() => router.push('/rider/support')} />
      ) : !online ? (
        <Empty icon="moon-outline" title="You are offline" body="Go online to see jobs near you." action="Go online" onAction={() => setValue('online', true)} />
      ) : jobs.length === 0 ? (
        <Empty icon="bicycle-outline" title="No jobs right now" body="Jobs appear when a seller accepts an order." action="Back to today" onAction={() => router.replace('/rider')} />
      ) : (
        <View style={{ gap: 14 }}>
          <T tint={color.soft} center>The amount shown is what you earn.</T>
          {jobs.map((o) => <OrderCard key={o.ref} order={o} amount={o.bill.delivery + o.bill.tip} href={`/rider/job/${o.ref}`}><PrimaryButton label="Accept job" onPress={() => { assignRider(o.ref, MY_RIDER); router.push(`/rider/active/${o.ref}`) }} /></OrderCard>)}
        </View>
      )}
    </Screen>
  )
}

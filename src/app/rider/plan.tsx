import { router } from 'expo-router'
import { View } from 'react-native'
import { Empty, Header, PrimaryButton } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { Badge } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { restaurantById } from '../../data/restaurants'
import { MY_RIDER, useApp } from '../../state/app'
import { color } from '../../theme'

/** Every stop still to make: drop-offs already on the bike first, then pickups. */
export default function RoutePlan() {
  const mine = useApp().orders.filter((o) => o.rider === MY_RIDER)
  const carrying = mine.filter((o) => o.stage === 'onway' || o.stage === 'arrived')
  const waiting = mine.filter((o) => o.stage === 'preparing' || o.stage === 'ready')
  const drop = (o: (typeof mine)[number]) => ({ key: `${o.ref}-d`, ref: o.ref, icon: 'home' as const, title: `Deliver to ${o.customer}`, where: o.address })
  const stops = [
    ...carrying.map(drop),
    ...waiting.map((o) => ({ key: `${o.ref}-p`, ref: o.ref, icon: 'bag-handle' as const, title: `Collect from ${restaurantById(o.restaurantId)?.name}`, where: o.stage === 'ready' ? 'Ready now' : 'Still being prepared' })),
    ...waiting.map(drop),
  ]
  return (
    <Screen>
      <Header title="Route plan" />
      {stops.length === 0 ? <Empty icon="git-branch-outline" title="No stops yet" body="Accept a job and its stops appear here in order." action="Find a job" onAction={() => router.replace('/rider/jobs')} /> : (
        <View style={{ gap: 12 }}>
          {stops.map((s, i) => (
            <Glass key={s.key} radius={22} tone={i === 0 ? 'warm' : 'clear'} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
              <T size="title" weight="bold" style={{ width: 28 }}>{i + 1}</T>
              <View style={{ flex: 1 }}><T weight="semi">{s.title}</T><T size="small" tint={i === 0 ? '#F1DCCB' : color.soft}>{s.where}, {s.ref}</T></View>
              <Badge icon={s.icon} />
            </Glass>
          ))}
          <PrimaryButton label="Start with stop 1" icon="navigate" onPress={() => router.push(`/rider/active/${stops[0].ref}`)} />
        </View>
      )}
    </Screen>
  )
}

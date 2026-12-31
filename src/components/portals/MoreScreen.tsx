import { View } from 'react-native'
import type { ComponentProps } from 'react'
import { Header } from '../ui/controls'
import { LinkList, type LinkItem } from '../ui/pieces'
import { Screen } from '../ui/Screen'
import { TabBar } from '../ui/TabBar'

/** The last tab of a service or portal: grouped links. */
export function MoreScreen({ portal, active, groups, children }: { portal: ComponentProps<typeof TabBar>['portal']; active: string; groups: LinkItem[][]; children?: ComponentProps<typeof View>['children'] }) {
  return (
    <Screen bottomSpace={110} overlay={(target) => <TabBar portal={portal} active={active} blur={target} />}>
      <Header title="More" />
      <View style={{ gap: 14 }}>
        {groups.map((g) => <LinkList key={g[0].label} items={g} />)}
        {children}
      </View>
    </Screen>
  )
}

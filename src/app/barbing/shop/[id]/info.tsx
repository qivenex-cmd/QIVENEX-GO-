import { View } from 'react-native'
import { Header } from '../../../../components/ui/controls'
import { Glass } from '../../../../components/ui/Glass'
import { Facts } from '../../../../components/ui/pieces'
import { AreaMap } from '../../../../components/orders/StillMap'
import { Screen } from '../../../../components/ui/Screen'
import { ShopPage } from '../../../../components/barbing/ShopPage'
import { T } from '../../../../components/ui/T'
import { useApp } from '../../../../state/app'
import { color } from '../../../../theme'

export default function Page() {
  const { closed } = useApp()
  return (
    <ShopPage>
      {(s) => (
        <Screen>
          <Header title={s.name} />
          <View style={{ gap: 14 }}>
            <Glass radius={24}><AreaMap icon="cut" height={220} /></Glass>
            <Facts rows={[['Area', s.area], ['Distance', s.distance], ['Hours', '9:00 AM to 7:00 PM (sample)'], ['Now', closed.includes(s.id) ? 'Paused' : 'Taking bookings']]} />
            <T size="small" tint={color.soft}>This business is invented for the demo.</T>
          </View>
        </Screen>
      )}
    </ShopPage>
  )
}

import { StyleSheet, View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { OrderPage } from '../../components/orders/OrderPage'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { color } from '../../theme'

export default function Page() {
  return (
    <OrderPage>
      {(o) => (
        <Screen>
          <Header title="Delivery PIN" />
          <View style={{ flex: 1, justifyContent: 'center', gap: 22 }}>
            <T size="title" weight="bold" center>Give this to your rider</T>
            <View style={styles.row} accessible accessibilityLabel={`PIN ${o.pin.split('').join(' ')}`}>
              {o.pin.split('').map((d, i) => <Glass key={i} tone="warm" radius={22} style={styles.digit}><T size="hero" weight="bold">{d}</T></Glass>)}
            </View>
            <T tint={color.soft} center>Only share it when the order is in your hands. The rider needs it to finish {o.ref}.</T>
          </View>
        </Screen>
      )}
    </OrderPage>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  digit: { width: 64, height: 78, alignItems: 'center', justifyContent: 'center' },
})

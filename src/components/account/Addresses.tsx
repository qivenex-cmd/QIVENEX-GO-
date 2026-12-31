import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Tap } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { T } from '../ui/T'

export function AddressList({ removable }: { removable?: boolean }) {
  const { addresses, addressId, setAddressId, removeAddress } = useApp()
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.head}>
        <T size="heading" weight="semi" accessibilityRole="header">Delivery address</T>
        <Tap onPress={() => router.push('/add-address')} hitSlop={12}><T weight="medium" tint={color.orange}>Add address</T></Tap>
      </View>
      {addresses.length === 0 && <T tint={color.soft}>No addresses saved. Add one to continue.</T>}
      {addresses.map((a) => {
        const on = a.id === addressId
        return (
          <Glass key={a.id} radius={20} tone={on ? 'warm' : 'clear'} style={styles.card}>
            <Tap
              style={styles.pick}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              aria-checked={on}
              accessibilityLabel={`${a.label}, ${a.detail}`}
              onPress={() => setAddressId(a.id)}
            >
              <Ionicons name={a.label.toLowerCase() === 'work' ? 'briefcase' : 'home'} size={22} color="#fff" />
              <View style={{ flex: 1 }}>
                <T weight="semi">{a.label}</T>
                <T size="small" tint={on ? '#F1DCCB' : color.soft}>{a.detail}</T>
              </View>
              {!removable && <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color="#fff" />}
            </Tap>
            {removable && (
              <Tap hitSlop={10} accessibilityLabel={`Remove ${a.label}`} onPress={() => removeAddress(a.id)}>
                <Ionicons name="trash-outline" size={20} color="#fff" />
              </Tap>
            )}
          </Glass>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  pick: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
})

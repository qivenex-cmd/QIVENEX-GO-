import Ionicons from '@expo/vector-icons/Ionicons'
import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { PrimaryButton } from '../../../components/ui/controls'
import { Glass } from '../../../components/ui/Glass'
import { Missing } from '../../../components/ui/Missing'
import { Facts } from '../../../components/ui/pieces'
import { Screen } from '../../../components/ui/Screen'
import { T } from '../../../components/ui/T'
import { joiningBy } from '../../../data/joining'
import { useApp } from '../../../state/app'
import { color } from '../../../theme'

export default function JoinReady() {
  const { role } = useLocalSearchParams<{ role: string }>()
  const { values } = useApp()
  const j = joiningBy(role)
  if (!j || role === 'customer') return <Missing what="Sign-up" />
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <Glass tone="warm" radius={52} style={{ width: 104, height: 104, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}><Ionicons name={j.icon} size={48} color="#fff" /></Glass>
        <T size="hero" weight="bold" center accessibilityRole="header">Your portal is ready</T>
        <T tint={color.soft} center>It opens with sample data from {j.sample}, so you can see how it works. A real service would check your details first.</T>
        <Facts rows={[['Name', String(values.joinName ?? j.sample)], ['Account', j.title], ['Area', String(values.joinArea ?? 'Not set')]]} />
        <PrimaryButton label="Open my portal" onPress={() => router.replace(`/${j.role}`)} />
      </View>
    </Screen>
  )
}

import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ChoiceCard } from '../../components/ui/ChoiceCard'
import { Tap } from '../../components/ui/controls'
import { JoinStep } from '../../components/account/JoinStep'
import { T } from '../../components/ui/T'
import { JOINING } from '../../data/joining'
import { color } from '../../theme'

export default function Join() {
  const [role, setRole] = useState('customer')
  return (
    <JoinStep
      first
      step={1}
      of={role === 'customer' ? 4 : 3}
      title="How will you use the app?"
      note="Pick one. We will set things up for you."
      action="Continue"
      onNext={() => router.push(role === 'customer' ? '/about-you' : `/join/${role}`)}
      footer={
        <View style={styles.foot}>
          <T tint={color.soft}>Already have an account?</T>
          <Tap hitSlop={12} onPress={() => router.push('/sign-in')}><T weight="semi" tint={color.orange}>Sign in</T></Tap>
        </View>
      }
    >
      {JOINING.map((j) => <ChoiceCard key={j.id} icon={j.icon} photo={j.photo} title={j.title} note={j.note} on={j.id === role} onPress={() => setRole(j.id)} />)}
    </JoinStep>
  )
}

const styles = StyleSheet.create({ foot: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, minHeight: 52 } })

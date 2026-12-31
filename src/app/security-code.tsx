import { Redirect, router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Field, GlassButton, PrimaryButton } from '../components/ui/controls'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { useApp } from '../state/app'
import { color } from '../theme'

/** Second step for protected accounts. It says nothing about which account it is for. */
export default function SecurityCode() {
  const { pending, role, verifyCode, cancelCode, locked } = useApp()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  if (role === 'admin') return <Redirect href="/admin" />
  if (!pending) return <Redirect href="/sign-in" />
  const submit = () => {
    const wait = locked()
    if (wait) return setError(`Too many wrong tries. Try again in ${wait} seconds.`)
    if (!verifyCode(code)) setError('That code is not right.')
    setCode('')
  }
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <T size="hero" weight="bold" accessibilityRole="header">Security code</T>
        <T tint={color.soft}>Enter your 6-digit code to finish signing in.</T>
        <Field label="Code" icon="keypad-outline" secret value={code} onChangeText={(v) => { setCode(v.replace(/\D/g, '')); setError(null) }} keyboardType="number-pad" maxLength={6} error={error} autoComplete="off" onSubmitEditing={submit} />
        <PrimaryButton label="Continue" disabled={code.length < 6} onPress={submit} />
        <GlassButton label="Cancel" onPress={() => { cancelCode(); router.replace('/sign-in') }} />
      </View>
    </Screen>
  )
}

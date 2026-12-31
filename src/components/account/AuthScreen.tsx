import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { strongPassword } from '../../lib/auth'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Field, GlassButton, PrimaryButton, Tap, type IconName } from '../ui/controls'
import { Dialog } from '../ui/Dialog'
import { Glass } from '../ui/Glass'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'

const PROVIDERS: { name: string; icon: IconName }[] = [
  { name: 'Google', icon: 'logo-google' },
  { name: 'Apple', icon: 'logo-apple' },
  { name: 'Facebook', icon: 'logo-facebook' },
]

/** Sign in for every kind of account, and sign up for customers. */
export function AuthScreen({ creating = false }: { creating?: boolean }) {
  const { signIn, register, locked, setRole, setName, values, hair } = useApp()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Partial<typeof form>>({})
  const [provider, setProvider] = useState<string | null>(null)
  const start = String(values.start ?? '/home')
  const set = (key: keyof typeof form) => (value: string) => {
    setForm({ ...form, [key]: value })
    setErrors({ ...errors, [key]: undefined })
  }
  const guest = () => {
    setName('Guest')
    setRole('customer')
    router.replace(hair ? start : { pathname: '/about-you', params: { then: start } })
  }

  const submit = () => {
    const next: typeof errors = {}
    if (creating && form.name.trim().length < 2) next.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter an email like name@example.com.'
    if (creating ? !strongPassword(form.password) : !form.password) next.password = creating ? 'Use at least 8 characters, with a letter and a number.' : 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length) return
    if (creating) {
      if (!register('customer', form.name.trim(), form.email, form.password, { hair: hair ?? undefined })) return setErrors({ email: 'That email already has an account. Sign in instead.' })
      if (!hair) return router.replace({ pathname: '/about-you', params: { then: start } })
      return router.replace(start === '/home' ? '/food-preferences' : start)
    }
    const wait = locked()
    if (wait) return setErrors({ password: `Too many wrong tries. Try again in ${wait} seconds.` })
    const result = signIn(form.email, form.password)
    setForm((f) => ({ ...f, password: '' }))
    // The same words for a wrong email or a wrong password, so neither can be guessed.
    if (!result) return setErrors({ password: 'That email or password is not right.' })
    router.replace(result === 'code' ? '/security-code' : result === 'customer' ? start : `/${result}`)
  }

  return (
    <Screen
      overlay={(target) =>
        provider && (
          <Dialog title={`${provider} is not connected`} blur={target} onClose={() => setProvider(null)}>
            <T tint={color.soft} center>This button shows where it would go. Use Skip to look around.</T>
            <PrimaryButton label="OK" onPress={() => setProvider(null)} />
          </Dialog>
        )
      }
    >
      <View style={{ alignItems: 'flex-end' }}><GlassButton label="Skip" onPress={guest} /></View>
      <View style={styles.body}>
        <View style={{ gap: 6 }}>
          <T size="hero" weight="bold" accessibilityRole="header">{creating ? 'Create account' : 'Sign in'}</T>
          <T tint={color.soft}>{creating ? 'Demo only. Nothing is sent, and please do not use a real password.' : 'Demo only. New accounts are kept on this phone only.'}</T>
        </View>
        <Glass radius={26} style={styles.form}>
          {creating && <Field label="Name" icon="person-outline" value={form.name} onChangeText={set('name')} error={errors.name} autoComplete="off" maxLength={30} />}
          <Field label="Email address" icon="mail-outline" value={form.email} onChangeText={set('email')} error={errors.email} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="off" />
          <Field label="Password" icon="lock-closed-outline" secret value={form.password} onChangeText={set('password')} error={errors.password} autoCapitalize="none" autoComplete="off" onSubmitEditing={submit} />
          {!creating && <Tap hitSlop={8} style={{ alignSelf: 'flex-end' }} onPress={() => router.push('/forgot-password')}><T size="small" weight="medium" tint={color.orange}>Forgot password?</T></Tap>}
          <PrimaryButton label={creating ? 'Create account' : 'Sign in'} onPress={submit} />
        </Glass>
        <View style={styles.or}><View style={styles.rule} /><T size="small" tint={color.soft}>or continue with</T><View style={styles.rule} /></View>
        <View style={styles.providers}>
          {PROVIDERS.map((p) => (
            <Tap key={p.name} accessibilityLabel={`Continue with ${p.name}`} onPress={() => setProvider(p.name)}>
              <Glass radius={18} style={styles.provider}><Ionicons name={p.icon} size={24} color="#fff" /></Glass>
            </Tap>
          ))}
        </View>
        <Tap style={styles.swap} onPress={() => router.replace(creating ? '/sign-in' : '/join')}>
          <T tint={color.soft}>{creating ? 'Already have an account?' : 'New here?'}</T>
          <T weight="semi" tint={color.orange}>{creating ? 'Sign in' : 'Create account'}</T>
        </Tap>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'center', gap: 22, paddingVertical: 20 },
  form: { padding: 18, gap: 16 },
  or: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rule: { flex: 1, height: 1, backgroundColor: color.line },
  providers: { flexDirection: 'row', justifyContent: 'center', gap: 14 },
  provider: { width: 60, height: 56, alignItems: 'center', justifyContent: 'center' },
  swap: { flexDirection: 'row', justifyContent: 'center', gap: 6, minHeight: 44, alignItems: 'center' },
})

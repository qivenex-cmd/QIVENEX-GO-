import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Field } from '../../../components/ui/controls'
import { JoinStep } from '../../../components/account/JoinStep'
import { Missing } from '../../../components/ui/Missing'
import { joiningBy } from '../../../data/joining'
import { strongPassword } from '../../../lib/auth'
import { useApp } from '../../../state/app'

export default function JoinAccount() {
  const { role } = useLocalSearchParams<{ role: string }>()
  const { register, reportIssue, values } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const j = joiningBy(role)
  if (!j || role === 'customer') return <Missing what="Sign-up" />
  const next = () => {
    const found: typeof errors = {}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = 'Enter an email like name@example.com.'
    if (!strongPassword(password)) found.password = 'Use at least 8 characters, with a letter and a number.'
    setErrors(found)
    if (Object.keys(found).length) return
    if (!register(j.role, String(values.joinName ?? j.title), email, password, { shop: j.shop })) return setErrors({ email: 'That email already has an account. Sign in instead.' })
    reportIssue('New sign-up to check', '', `${values.joinName ?? j.title}, ${j.title.toLowerCase()}, ${values.joinArea ?? 'no area given'}`)
    router.replace(`/join/${role}/ready`)
  }
  return (
    <JoinStep step={3} of={3} title="Create your login" note="Demo only. Please do not use a real password." action="Create account" onNext={next}>
      <Field label="Email address" icon="mail-outline" value={email} onChangeText={(v) => { setEmail(v); setErrors({}) }} error={errors.email} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="off" />
      <Field label="Password" icon="lock-closed-outline" secret value={password} onChangeText={(v) => { setPassword(v); setErrors({}) }} error={errors.password} autoCapitalize="none" autoComplete="off" onSubmitEditing={next} />
    </JoinStep>
  )
}

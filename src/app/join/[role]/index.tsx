import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Field } from '../../../components/ui/controls'
import { JoinStep } from '../../../components/account/JoinStep'
import { Missing } from '../../../components/ui/Missing'
import { Chips } from '../../../components/ui/pieces'
import { T } from '../../../components/ui/T'
import { joiningBy } from '../../../data/joining'
import { VEHICLES } from '../../../data/vehicles'
import { MY_RIDER, useApp } from '../../../state/app'

const AREAS = ['Gidan Kwano', 'Bosso', 'Tunga', 'Chanchaga', 'Maitumbi']

export default function JoinDetails() {
  const { role } = useLocalSearchParams<{ role: string }>()
  const { values, setValue, setRiderVehicle } = useApp()
  const [name, setName] = useState(String(values.joinName ?? ''))
  const [area, setArea] = useState(String(values.joinArea ?? ''))
  const [vehicle, setVehicle] = useState('Bike')
  const [tried, setTried] = useState(false)
  const j = joiningBy(role)
  if (!j || role === 'customer') return <Missing what="Sign-up" />
  const next = () => {
    setTried(true)
    if (name.trim().length < 2 || !area) return
    setValue('joinName', name.trim())
    setValue('joinArea', area)
    if (role === 'rider') setRiderVehicle(MY_RIDER, VEHICLES.find((v) => v.name === vehicle)!.id)
    router.push(`/join/${role}/account`)
  }
  return (
    <JoinStep step={2} of={3} title={role === 'rider' ? 'Tell us about you' : 'Tell us about your business'} note="Demo only. A made-up name is fine." action="Continue" onNext={next}>
      <Field label={j.nameLabel} icon={j.icon} value={name} onChangeText={setName} maxLength={40} error={tried && name.trim().length < 2 ? 'Use at least 2 characters.' : null} />
      <T weight="medium" style={{ marginTop: 8 }}>{role === 'rider' ? 'Where will you deliver?' : 'Where are you?'}</T>
      <Chips options={AREAS} value={area} onChange={setArea} />
      {tried && !area && <T size="small" tint="#FF9A92">Choose an area.</T>}
      {role === 'rider' && <><T weight="medium" style={{ marginTop: 8 }}>What do you ride or drive?</T><Chips options={VEHICLES.map((v) => v.name)} value={vehicle} onChange={setVehicle} /></>}
    </JoinStep>
  )
}

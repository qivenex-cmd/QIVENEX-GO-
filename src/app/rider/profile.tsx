import { useState } from 'react'
import { View } from 'react-native'
import { Header } from '../../components/ui/controls'
import { CoverPhoto, FacePhoto, PhotoDialog, type PhotoJob } from '../../components/ui/PhotoPicker'
import { Facts, Heading, LinkList } from '../../components/ui/pieces'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { ART } from '../../components/vehicles/VehicleArt'
import { vehicleById } from '../../data/vehicles'
import { MY_RIDER, personPhoto, useApp } from '../../state/app'
import { color } from '../../theme'

export default function RiderProfile() {
  const { riders } = useApp()
  const me = riders.find((r) => r.id === MY_RIDER)!
  const [job, setJob] = useState<PhotoJob | null>(null)
  return (
    <Screen overlay={(target) => job && <PhotoDialog job={job} blur={target} onClose={() => setJob(null)} />}>
      <Header title="My profile" />
      <View style={{ gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <FacePhoto id={personPhoto(me.name)} name={me.name} size={120} label="Change your photo" onPress={() => setJob({ id: personPhoto(me.name), title: 'Your photo' })} />
          <T size="title" weight="bold">{me.name}</T>
          <T tint={color.soft} center>Customers see your photo when you deliver to them.</T>
        </View>
        <Heading title="My vehicle" />
        <CoverPhoto id={`vehicle:${me.id}`} fallback={ART[me.vehicle]} fit="contain" label="Change vehicle photo" onPress={() => setJob({ id: `vehicle:${me.id}`, title: 'Vehicle photo', wide: true })} />
        <Facts rows={[['Vehicle', vehicleById(me.vehicle).name], ['Status', me.status === 'active' ? 'Active' : me.status], ['Sample trips', String(me.trips)]]} />
        <LinkList items={[{ icon: 'bicycle', label: 'Change vehicle', href: '/rider/vehicle' }, { icon: 'document-text', label: 'Documents', href: '/rider/documents' }]} />
      </View>
    </Screen>
  )
}

import type { ImageProps } from 'expo-image'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Field, Header, PrimaryButton } from '../ui/controls'
import { Glass } from '../ui/Glass'
import { CoverPhoto, FacePhoto, PhotoDialog, type PhotoJob } from '../ui/PhotoPicker'
import { Facts } from '../ui/pieces'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'

/** What the business says about itself, kept inside its own portal. */
export function BusinessProfile({ business, about, rows }: { business: { id: string; name: string; area: string; photo: ImageProps['source'] }; about: string; rows: [string, string][] }) {
  const { values, setValue, closed, photos } = useApp()
  const key = `about-${business.id}`
  const face = `owner:${business.id}`
  const [text, setText] = useState(String(values[key] ?? about))
  const [note, setNote] = useState<string | null>(null)
  const [job, setJob] = useState<PhotoJob | null>(null)
  const front: PhotoJob = { id: business.id, title: 'Business photo', wide: true }
  const owner: PhotoJob = { id: face, title: 'Your photo' }
  const save = () => {
    if (text.trim().length < 10) return setNote('Write at least 10 characters.')
    setValue(key, text.trim())
    setNote('Saved.')
  }
  return (
    <Screen overlay={(target) => job && <PhotoDialog job={job} blur={target} onClose={() => setJob(null)} />}>
      <Header title="Business profile" />
      <View style={{ gap: 16 }}>
        <CoverPhoto id={business.id} fallback={business.photo} label="Change business photo" onPress={() => setJob(front)} />
        <T size="hero" weight="bold">{business.name}</T>
        <T tint={color.soft}>Customers see your business photo on your page and in search.</T>
        <Glass radius={24} style={styles.owner}>
          <FacePhoto id={face} name="Demo Owner" size={76} label="Change your photo" onPress={() => setJob(owner)} />
          <View style={{ flex: 1 }}><T weight="semi">Owner’s photo</T><T size="small" tint={color.soft}>{photos[face] ? 'Seen by admin when checking your account.' : 'Add a clear photo of your face for account checks.'}</T></View>
        </Glass>
        <Facts rows={[['Status', closed.includes(business.id) ? 'Paused' : 'Open'], ['Area', business.area], ...rows]} />
        <Field label="About the business" icon="storefront-outline" value={text} onChangeText={(v) => { setText(v); setNote(null) }} maxLength={160} autoComplete="off" />
        {note && <T size="small" tint={note === 'Saved.' ? color.soft : '#FF9A92'} accessibilityLiveRegion="polite">{note}</T>}
        <PrimaryButton label="Save profile" onPress={save} />
      </View>
    </Screen>
  )
}
const styles = StyleSheet.create({ owner: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16 } })

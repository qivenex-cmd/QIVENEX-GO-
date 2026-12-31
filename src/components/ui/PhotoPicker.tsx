import Ionicons from '@expo/vector-icons/Ionicons'
import * as ImagePicker from 'expo-image-picker'
import { Image, type ImageProps } from 'expo-image'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { keepPhoto } from '../../lib/photos'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { GlassButton, PrimaryButton, Tap } from './controls'
import { Dialog } from './Dialog'
import type { BlurTarget } from './Glass'
import { Glass } from './Glass'
import { Avatar } from '../orders/OrderBits'
import { T } from './T'

/** Which photo is being changed. `wide` photos are shop fronts and vehicles; the others are faces. */
export interface PhotoJob { id: string; title: string; wide?: boolean }

/** Opens the phone's own gallery or camera. The photo stays on the phone. */
export function PhotoDialog({ job, blur, onClose }: { job: PhotoJob; blur?: BlurTarget; onClose: () => void }) {
  const { photos, setPhoto } = useApp()
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const pick = async (from: 'gallery' | 'camera') => {
    if (busy) return
    setBusy(true)
    setProblem(null)
    try {
      if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        setProblem('Camera access is off. Turn it on in your phone settings, or choose a photo instead.')
        return
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: job.wide ? [16, 10] : [1, 1], quality: 0.7 }
      const result = await (from === 'camera' ? ImagePicker.launchCameraAsync(options) : ImagePicker.launchImageLibraryAsync(options))
      const uri = result.assets?.[0]?.uri
      if (result.canceled || !uri) return
      setPhoto(job.id, await keepPhoto(uri))
      onClose()
    } catch {
      setProblem('That photo could not be opened. Try another one.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog title={job.title} blur={blur} onClose={onClose}>
      <T tint={color.soft} center>It stays on this phone and is never uploaded.</T>
      {problem && <T tint="#FF9A92" center accessibilityLiveRegion="polite">{problem}</T>}
      <PrimaryButton label="Choose from phone" icon="images" disabled={busy} onPress={() => void pick('gallery')} />
      <GlassButton label="Take a photo" onPress={() => void pick('camera')} />
      {photos[job.id] && <GlassButton label="Remove photo" onPress={() => { setPhoto(job.id, null); onClose() }} />}
    </Dialog>
  )
}

/** A round photo of a person, with initials until they add one. */
export function FacePhoto({ id, name, size = 92, label, onPress }: { id: string; name: string; size?: number; label: string; onPress: () => void }) {
  const { photos } = useApp()
  return (
    <Tap accessibilityLabel={label} onPress={onPress} style={{ width: size, height: size }}>
      <Avatar name={name} size={size} photo={photos[id]} />
      <Camera />
    </Tap>
  )
}

/** The wide business or vehicle photo. */
export function CoverPhoto({ id, fallback, fit = 'cover', label, onPress }: { id: string; fallback: ImageProps['source']; fit?: 'cover' | 'contain'; label: string; onPress: () => void }) {
  const { photos } = useApp()
  return (
    <Tap accessibilityLabel={label} onPress={onPress}>
      <Glass radius={28}><Image source={photos[id] ?? fallback} contentFit={photos[id] ? 'cover' : fit} style={{ width: '100%', height: 200 }} accessible={false} /></Glass>
      <Camera inset={14} />
    </Tap>
  )
}

const Camera = ({ inset = -2 }: { inset?: number }) => <View style={[styles.camera, { right: inset, bottom: inset }]} pointerEvents="none"><Ionicons name="camera" size={17} color="#fff" /></View>

const styles = StyleSheet.create({
  camera: { position: 'absolute', width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: color.orangeDeep, borderWidth: 2, borderColor: '#1E1612' },
})

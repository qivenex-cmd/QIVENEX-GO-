import Ionicons from '@expo/vector-icons/Ionicons'
import { Image, type ImageSource } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import { color } from '../../theme'
import { Tap, type IconName } from './controls'
import { Glass } from './Glass'
import { tick } from '../shopping/meals'
import { T } from './T'

export function ChoiceCard({ photo, icon, title, note, on, onPress, height = 88 }: { photo: ImageSource; icon: IconName; title: string; note: string; on: boolean; onPress: () => void; height?: number }) {
  return (
    <Tap accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={`${title}. ${note}`} onPress={() => { tick(); onPress() }}>
      <Glass radius={24} style={[{ height }, on && { borderColor: color.orange, borderWidth: 2 }]}>
        <Image source={photo} contentFit="cover" style={StyleSheet.absoluteFill} accessible={false} />
        <LinearGradient colors={['rgba(20,14,10,0.94)', 'rgba(20,14,10,0.72)', 'rgba(20,14,10,0.2)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        <View style={styles.row}>
          <View style={[styles.icon, on && { backgroundColor: color.orangeDeep }]}><Ionicons name={icon} size={22} color="#fff" /></View>
          <View style={{ flex: 1 }}><T weight="bold">{title}</T><T size="small" tint={color.soft}>{note}</T></View>
          <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={on ? color.orange : '#fff'} />
        </View>
      </Glass>
    </Tap>
  )
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16 },
  icon: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.16)' },
})

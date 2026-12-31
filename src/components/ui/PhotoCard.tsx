import { Image, type ImageSource } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { StyleSheet, View } from 'react-native'
import { color } from '../../theme'
import { Tap } from './controls'
import { Glass } from './Glass'
import { T } from './T'

/** A photo with a title on a dark fade. */
export function PhotoCard({ photo, title, note, href, width, height = 170 }: { photo: ImageSource; title: string; note?: string; href: string; width?: number; height?: number }) {
  return (
    <Glass radius={24} style={{ width: width ?? '100%', height }}>
      <Tap style={StyleSheet.absoluteFill} accessibilityLabel={note ? `${title}, ${note}` : title} onPress={() => router.push(href)}>
        <Image source={photo} contentFit="cover" style={StyleSheet.absoluteFill} accessible={false} />
        <LinearGradient colors={['rgba(20,14,10,0.05)', 'rgba(20,14,10,0.3)', 'rgba(20,14,10,0.92)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
        <View style={{ position: 'absolute', left: 14, right: 14, bottom: 12 }}>
          <T weight="bold" size={width && width < 200 ? 'body' : 'heading'} numberOfLines={2}>{title}</T>
          {note && <T size="small" tint={color.soft} numberOfLines={1}>{note}</T>}
        </View>
      </Tap>
    </Glass>
  )
}

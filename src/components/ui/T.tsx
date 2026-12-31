import { Text, type TextProps } from 'react-native'
import { useApp } from '../../state/app'
import { color, font } from '../../theme'

const SIZE = {
  hero: { fontSize: 34, lineHeight: 41, letterSpacing: -0.8 },
  title: { fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  heading: { fontSize: 18, lineHeight: 24 },
  body: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18 },
}

interface Props extends TextProps {
  size?: keyof typeof SIZE
  weight?: keyof typeof font
  tint?: string
  center?: boolean
}

export function T({ size = 'body', weight = 'regular', tint = color.text, center, style, ...rest }: Props) {
  const grow = useApp().values.largeText === true ? 1.15 : 1
  const base = SIZE[size]
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      style={[base, grow > 1 && { fontSize: base.fontSize * grow, lineHeight: base.lineHeight * grow }, { fontFamily: font[weight], color: tint, textAlign: center ? 'center' : undefined }, style]}
      {...rest}
    />
  )
}

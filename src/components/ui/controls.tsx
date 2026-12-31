import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { Platform, Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native'
import { color, font } from '../../theme'
import { Glass, type BlurTarget } from './Glass'
import { T } from './T'

export type IconName = ComponentProps<typeof Ionicons>['name']

/** Every tappable thing dims slightly when pressed. */
export function Tap({ style, ...rest }: Omit<ComponentProps<typeof Pressable>, 'style'> & { style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={({ pressed }) => [style, pressed && { opacity: 0.7 }, rest.disabled && { opacity: 0.45 }]}
    />
  )
}

export function PrimaryButton({ label, trailing, icon, onPress, disabled, style }: {
  label: string
  trailing?: string
  icon?: IconName
  onPress: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}) {
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityLabel={trailing ? `${label}, ${trailing}` : label} style={[styles.primary, style]}>
      <LinearGradient colors={[color.orange, color.orangeDeep]} style={StyleSheet.absoluteFill} />
      <View style={styles.shine} />
      {icon && <Ionicons name={icon} size={19} color="#fff" />}
      <T weight="bold" numberOfLines={1}>{label}</T>
      {trailing && (
        <>
          <View style={styles.divider} />
          <T weight="bold" numberOfLines={1}>{trailing}</T>
        </>
      )}
    </Tap>
  )
}

export function GlassButton({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Tap onPress={onPress} style={style}>
      <Glass radius={26} style={styles.secondary}><T weight="semi">{label}</T></Glass>
    </Tap>
  )
}

export function IconButton({ icon, label, onPress, tint = color.text, dot, blur }: {
  icon: IconName
  label: string
  onPress: () => void
  tint?: string
  dot?: boolean
  blur?: BlurTarget
}) {
  return (
    <Tap onPress={onPress} accessibilityLabel={label} hitSlop={4}>
      <Glass radius={22} tone={blur ? 'dark' : 'clear'} blur={blur} style={styles.round}>
        <Ionicons name={icon} size={20} color={tint} />
      </Glass>
      {dot && <View style={styles.dot} />}
    </Tap>
  )
}

export function Header({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.header}>
      <IconButton icon="chevron-back" label="Go back" onPress={goBack} />
      <T size="heading" weight="semi" center accessibilityRole="header" style={{ flex: 1 }}>{title}</T>
      {right ?? <View style={{ width: 44 }} />}
    </View>
  )
}

/** A shared link can open a screen with nothing behind it. */
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'))

export function Heart({ on, onPress, name }: { on: boolean; onPress: () => void; name: string }) {
  return (
    <Tap
      onPress={onPress}
      hitSlop={6}
      accessibilityLabel={on ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
      style={styles.heart}
    >
      <Ionicons name={on ? 'heart' : 'heart-outline'} size={21} color={on ? color.red : color.text} />
    </Tap>
  )
}

/** `counting` is for stock, where going below one means none left, not removed. */
export function Stepper({ value, onChange, min = 1, max = Infinity, counting, name }: { value: number; onChange: (n: number) => void; min?: number; max?: number; counting?: boolean; name: string }) {
  /** What is being typed; null when nobody is typing. */
  const [draft, setDraft] = useState<string | null>(null)
  const commit = () => {
    if (draft) onChange(Math.min(max, Math.max(min, Number(draft))))
    setDraft(null)
  }
  return (
    <View style={styles.stepper}>
      <Tap
        onPress={() => onChange(value - 1)}
        disabled={value <= min}
        hitSlop={6}
        accessibilityLabel={value === 1 && min === 0 && !counting ? `Remove ${name}` : `One less ${name}`}
        style={styles.step}
      >
        <Ionicons name={value === 1 && min === 0 && !counting ? 'trash-outline' : 'remove'} size={17} color="#fff" />
      </Tap>
      <TextInput
        value={draft ?? String(value)}
        onChangeText={(t) => setDraft(t.replace(/\D/g, ''))}
        onBlur={commit}
        onSubmitEditing={commit}
        keyboardType="number-pad"
        returnKeyType="done"
        selectTextOnFocus
        maxLength={6}
        accessibilityLabel={`Quantity of ${name}`}
        style={[{ width: Math.max(24, (draft ?? String(value)).length * 11 + 6), minHeight: 34, padding: 0, textAlign: 'center', color: '#fff', fontFamily: font.semi, fontSize: 16 }, noOutline]}
      />
      <Tap
        onPress={() => onChange(value + 1)}
        disabled={value >= max}
        hitSlop={6}
        accessibilityLabel={`One more ${name}`}
        style={styles.step}
      >
        <Ionicons name="add" size={17} color="#fff" />
      </Tap>
    </View>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      aria-checked={on}
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => onChange(!on)}
      style={[styles.toggle, on && { borderColor: 'rgba(255,200,140,0.7)' }]}
    >
      {on && <LinearGradient colors={[color.orange, color.orangeDeep]} style={StyleSheet.absoluteFill} />}
      <View style={[styles.knob, on && { marginLeft: 20 }]} />
    </Pressable>
  )
}

export function Field({ label, icon, error, secret, ...input }: TextInputProps & { label: string; icon: IconName; error?: string | null; secret?: boolean }) {
  const [hidden, setHidden] = useState(true)
  const [focused, setFocused] = useState(false)
  return (
    <View style={{ gap: 6 }}>
      <T size="small" weight="medium" tint={color.soft}>{label}</T>
      <Glass radius={16} style={[styles.field, focused && { borderColor: color.orange }, !!error && { borderColor: color.red }]}>
        <Ionicons name={icon} size={18} color={color.soft} />
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={color.faint}
          secureTextEntry={secret && hidden}
          {...input}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, noOutline]}
        />
        {secret && (
          <Tap onPress={() => setHidden(!hidden)} hitSlop={10} accessibilityLabel={hidden ? 'Show password' : 'Hide password'}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={19} color={color.soft} />
          </Tap>
        )}
      </Glass>
      {error && <T size="small" tint="#FF9A92" accessibilityLiveRegion="polite">{error}</T>}
    </View>
  )
}

export function Empty({ icon, title, body, action, onAction }: { icon: IconName; title: string; body: string; action: string; onAction: () => void }) {
  return (
    <View style={styles.empty}>
      <Glass radius={40} tone="warm" style={styles.emptyIcon}><Ionicons name={icon} size={34} color="#fff" /></Glass>
      <T size="title" weight="bold" center>{title}</T>
      <T tint={color.soft} center style={{ maxWidth: 280 }}>{body}</T>
      <PrimaryButton label={action} onPress={onAction} style={{ marginTop: 10, paddingHorizontal: 28 }} />
    </View>
  )
}

export function Food({ source, size, style, fit = 'contain' }: { fit?: 'contain' | 'cover'; source: ComponentProps<typeof Image>['source']; size: number; style?: ComponentProps<typeof Image>['style'] }) {
  return <Image source={source} contentFit={fit} style={[{ width: size, height: size }, style]} accessible={false} />
}

/** Browsers draw their own focus box; the glass border shows focus instead.
    They also paint text boxes under positioned layers, so the box is lifted above the glass. */
export const noOutline = (Platform.OS === 'web' ? { outlineStyle: 'none', position: 'relative', zIndex: 1 } : {}) as TextStyle

const styles = StyleSheet.create({
  primary: { minHeight: 52, borderRadius: 26, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 18, borderWidth: 1, borderColor: 'rgba(255,214,170,0.55)' },
  shine: { position: 'absolute', top: 0, left: 22, right: 22, height: 1, backgroundColor: 'rgba(255,255,255,0.55)' },
  divider: { width: 1, height: 18, backgroundColor: 'rgba(255,255,255,0.45)' },
  secondary: { minHeight: 52, paddingHorizontal: 26, alignItems: 'center', justifyContent: 'center' },
  round: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 2, right: 2, width: 10, height: 10, borderRadius: 5, backgroundColor: color.red },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  heart: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  step: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: color.line },
  toggle: { width: 48, height: 28, borderRadius: 14, justifyContent: 'center', paddingHorizontal: 3, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: color.line },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  input: { flex: 1, minWidth: 0, minHeight: 50, color: color.text, fontFamily: font.regular, fontSize: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 60 },
  emptyIcon: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
})

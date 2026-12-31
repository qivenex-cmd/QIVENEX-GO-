import Ionicons from '@expo/vector-icons/Ionicons'
import { router, type Href } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Field, Header, IconButton, PrimaryButton, Tap, Toggle, type IconName } from '../../components/ui/controls'
import { Dialog } from '../../components/ui/Dialog'
import { Glass } from '../../components/ui/Glass'
import { FacePhoto, PhotoDialog, type PhotoJob } from '../../components/ui/PhotoPicker'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { TabBar } from '../../components/ui/TabBar'
import { APP_NAME, DEMO_NOTE } from '../../config'
import { naira } from '../../lib/pricing'
import { CUSTOMER_PHOTO, useApp } from '../../state/app'
import { color } from '../../theme'

const GROUPS: { icon: IconName; label: string; href: Href }[][] = [
  [
    { icon: 'receipt', label: 'My orders', href: '/orders' },
    { icon: 'calendar', label: 'My hair bookings', href: '/barbing/bookings' },
    { icon: 'wallet', label: 'Wallet', href: '/wallet' },
    { icon: 'heart', label: 'Favourites', href: '/favourites' },
    { icon: 'restaurant', label: 'Favourite restaurants', href: '/restaurants/favourites' },
    { icon: 'location', label: 'Addresses', href: '/addresses' },
    { icon: 'notifications', label: 'Notifications', href: '/notifications' },
  ],
  [
    { icon: 'cut', label: 'Haircut or hairdresser', href: '/about-you?then=back' },
    { icon: 'options', label: 'Notification settings', href: '/notification-settings' },
    { icon: 'accessibility', label: 'Accessibility', href: '/accessibility' },
    { icon: 'leaf', label: 'Dietary needs', href: '/dietary-needs' },
    { icon: 'lock-closed', label: 'Security', href: '/security' },
    { icon: 'gift', label: 'Refer a friend', href: '/refer' },
    { icon: 'help-buoy', label: 'Help', href: '/help' },
  ],
  [
    { icon: 'storefront', label: 'Sell or deliver with us', href: '/join' },
    { icon: 'albums', label: 'All screens (demo)', href: '/screens' },
  ],
  [
    { icon: 'restaurant', label: `About ${APP_NAME}`, href: '/info/about' },
    { icon: 'help-circle', label: 'FAQ', href: '/info/faq' },
    { icon: 'document-text', label: 'Terms of use', href: '/info/terms' },
    { icon: 'shield-checkmark', label: 'Privacy policy', href: '/info/privacy' },
    { icon: 'images', label: 'Picture credits', href: '/info/credits' },
  ],
]

export default function Profile() {
  const { name, setName, wallet, liveBlur, setLiveBlur, signOut } = useApp()
  const [draft, setDraft] = useState<string | null>(null)
  const [job, setJob] = useState<PhotoJob | null>(null)
  const valid = (draft ?? '').trim().length >= 2
  return (
    <Screen
      bottomSpace={110}
      overlay={(target) => (
        <>
          <TabBar active="/profile" blur={target} />
          {job && <PhotoDialog job={job} blur={target} onClose={() => setJob(null)} />}
          {draft !== null && (
            <Dialog title="Edit name" blur={target} onClose={() => setDraft(null)}>
              <Field label="Name" icon="person-outline" value={draft} onChangeText={setDraft} maxLength={30} error={valid ? null : 'Use at least 2 characters.'} />
              <PrimaryButton label="Save name" disabled={!valid} onPress={() => { setName(draft.trim()); setDraft(null) }} />
            </Dialog>
          )}
        </>
      )}
    >
      <Header
        title="Profile"
        right={<IconButton icon="log-out-outline" label="Sign out" tint={color.orange} onPress={() => { signOut(); router.replace('/sign-in') }} />}
      />
      <View style={{ gap: 14 }}>
        <Glass radius={24} style={styles.person}>
          <FacePhoto id={CUSTOMER_PHOTO} name={name} size={72} label="Change your photo" onPress={() => setJob({ id: CUSTOMER_PHOTO, title: 'Your photo' })} />
          <View style={{ flex: 1 }}>
            <T size="heading" weight="semi" numberOfLines={1}>{name}</T>
            <T size="small" tint={color.soft}>{DEMO_NOTE}</T>
          </View>
          <IconButton icon="create-outline" label="Edit name" onPress={() => setDraft(name)} />
        </Glass>

        <Glass radius={24} style={styles.group}>
          <View style={styles.item}>
            <Badge icon="wallet" />
            <T weight="medium" style={{ flex: 1 }}>Wallet balance (sample)</T>
            <T weight="bold">{naira(wallet)}</T>
          </View>
          <View style={[styles.item, styles.ruled]}>
            <Badge icon="sparkles" />
            <View style={{ flex: 1 }}>
              <T weight="medium">Live glass blur</T>
              <T size="small" tint={color.soft}>Turn off on slower phones</T>
            </View>
            <Toggle label="Live glass blur" on={liveBlur} onChange={setLiveBlur} />
          </View>
        </Glass>

        {GROUPS.map((group, g) => (
          <Glass key={g} radius={24} style={styles.group}>
            {group.map((r, i) => (
              <Tap key={r.label} accessibilityLabel={r.label} style={[styles.item, i > 0 && styles.ruled]} onPress={() => router.push(r.href)}>
                <Badge icon={r.icon} />
                <T weight="medium" style={{ flex: 1 }}>{r.label}</T>
                <Ionicons name="chevron-forward" size={18} color={color.soft} />
              </Tap>
            ))}
          </Glass>
        ))}
      </View>
    </Screen>
  )
}

const Badge = ({ icon }: { icon: IconName }) => (
  <View style={styles.badge}><Ionicons name={icon} size={17} color={color.orange} /></View>
)

const styles = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  group: { paddingHorizontal: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60 },
  ruled: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.09)' },
  badge: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,154,46,0.16)' },
})

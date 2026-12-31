import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { goBack, Header, PrimaryButton, Tap } from '../components/ui/controls'
import { Glass } from '../components/ui/Glass'
import { tick } from '../components/shopping/meals'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { VehicleStage } from '../components/vehicles/VehicleStage'
import { vehicleById, VEHICLES } from '../data/vehicles'
import { naira } from '../lib/pricing'
import { useApp } from '../state/app'
import { color, PAD } from '../theme'

export default function DeliveryVehicle() {
  const { vehicle, setVehicle, deliveryFee } = useApp()
  const insets = useSafeAreaInsets()
  const [id, setId] = useState(vehicle)
  const shown = vehicleById(id)

  return (
    <Screen
      bottomSpace={116}
      overlay={(target) => (
        <Glass tone="dark" radius={32} blur={target} style={[styles.bar, { bottom: Math.max(insets.bottom, 14) }]}>
          <PrimaryButton label={`Choose ${shown.name.toLowerCase()}`} trailing={naira(deliveryFee + shown.extra)} onPress={() => { tick(); setVehicle(id); goBack() }} />
        </Glass>
      )}
    >
      <Header title="Choose a vehicle" />
      <T size="hero" weight="bold">Delivered{'\n'}<T size="hero" weight="bold" tint={color.orange}>by {shown.name.toLowerCase()}.</T></T>
      <T tint={color.soft} style={{ marginTop: 6 }}>Swipe to compare bike, keke and car.</T>
      <View style={{ marginHorizontal: -PAD, marginVertical: 8 }}><VehicleStage id={id} height={340} onChange={setId} /></View>
      <View style={{ gap: 14 }}>
        <View style={styles.tabs}>
          {VEHICLES.map((v) => (
            <Tap key={v.id} style={{ flex: 1 }} accessibilityRole="radio" accessibilityState={{ checked: v.id === id }} aria-checked={v.id === id} accessibilityLabel={v.name} onPress={() => setId(v.id)}>
              <Glass radius={18} tone={v.id === id ? 'warm' : 'clear'} style={styles.tab}><T weight={v.id === id ? 'semi' : 'medium'}>{v.name}</T></Glass>
            </Tap>
          ))}
        </View>
        <Glass radius={26} style={{ padding: 18, gap: 12 }}>
          <View style={styles.fact}><Ionicons name="time-outline" size={18} color={color.orange} /><T>About {shown.minutes} min ride</T></View>
          <View style={styles.fact}><Ionicons name="bag-handle-outline" size={18} color={color.orange} /><T>{shown.fits}</T></View>
          <View style={styles.fact}><Ionicons name="checkmark-circle-outline" size={18} color={color.orange} /><T>{shown.note}</T></View>
        </Glass>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 16, right: 16, padding: 8 },
  tabs: { flexDirection: 'row', gap: 10 },
  tab: { minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 10 },
})

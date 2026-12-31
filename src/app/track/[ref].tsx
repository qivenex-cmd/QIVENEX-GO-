import { BlurTargetView } from 'expo-blur'
import { router, useIsFocused } from 'expo-router'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle } from 'react-native-svg'
import { Backdrop } from '../../components/ui/Backdrop'
import { goBack, GlassButton, IconButton, PrimaryButton } from '../../components/ui/controls'
import { Glass } from '../../components/ui/Glass'
import { RiderRow, TrackSteps } from '../../components/orders/OrderBits'
import { OrderPage } from '../../components/orders/OrderPage'
import { Facts, Heading } from '../../components/ui/pieces'
import { LiveMap } from '../../components/orders/LiveMap'
import { T } from '../../components/ui/T'
import { VehicleStage } from '../../components/vehicles/VehicleStage'
import { restaurantById } from '../../data/restaurants'
import { vehicleById } from '../../data/vehicles'
import { canCancel, isOpen, minutesLeft, STAGE_LABEL } from '../../lib/orders'
import { useApp, type Order } from '../../state/app'
import { color } from '../../theme'

export default function Page() {
  return <OrderPage>{(order) => <Track order={order} />}</OrderPage>
}

function Track({ order: o }: { order: Order }) {
  const insets = useSafeAreaInsets()
  const { height } = useWindowDimensions()
  const { advance, assignRider, setRide, riders } = useApp()
  const map = useRef<ComponentRef<typeof View>>(null)
  const [playing, setPlaying] = useState(false)
  const focused = useIsFocused()
  /** The page slides over the map, so the map rests once it is covered. */
  const [mapSeen, setMapSeen] = useState(true)
  const mapHeight = Math.round(Math.min(height * 0.44, 400))
  const ride = vehicleById(o.vehicle).minutes
  const left = minutesLeft(o.stage, o.ride, ride)
  const seller = restaurantById(o.restaurantId)
  const running = playing && isOpen(o.stage) && o.stage !== 'arrived'

  // Stands in for the seller and rider portals, so one person can watch a whole delivery.
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      if (o.stage === 'ready' && !o.rider) assignRider(o.ref, riders.find((r) => r.status === 'active')?.id ?? null)
      else if (o.stage === 'onway' && o.ride < 1) setRide(o.ref, o.ride + 0.08)
      else advance(o.ref, 'demo playback')
    }, o.stage === 'onway' ? 450 : 1600)
    return () => clearTimeout(timer)
  }, [running, o, advance, assignRider, setRide, riders])

  const total = 15 + ride
  const progress = o.stage === 'cancelled' ? 0 : isOpen(o.stage) ? 1 - left / total : 1
  const round = 2 * Math.PI * 40

  return (
    <View style={{ flex: 1 }}>
      <BlurTargetView ref={map} style={StyleSheet.absoluteFill}>
        <Backdrop />
        <LiveMap ride={o.ride} vehicle={o.vehicle} height={mapHeight} market={seller?.kind === 'market'} running={focused && mapSeen} />
      </BlurTargetView>
      <ScrollView showsVerticalScrollIndicator={false} scrollEventThrottle={100} onScroll={(e) => setMapSeen(e.nativeEvent.contentOffset.y < mapHeight - 60)} contentContainerStyle={{ paddingTop: mapHeight - 34, paddingHorizontal: 14, paddingBottom: insets.bottom + 24 }}>
        <Glass tone="dark" radius={30} blur={map} style={{ padding: 18, gap: 18 }}>
          <View style={styles.arrive}>
            <View style={{ flex: 1, gap: 4 }}>
              <T tint={color.soft}>{o.ref}</T>
              <T size="title" weight="bold" accessibilityRole="header" accessibilityLiveRegion="polite">{STAGE_LABEL[o.stage]}</T>
              <T size="small" tint={color.soft}>From {seller?.name}</T>
            </View>
            <View style={styles.circle} accessible accessibilityLabel={isOpen(o.stage) ? `Arrives in about ${left} minutes` : STAGE_LABEL[o.stage]}>
              <Svg width={96} height={96} style={StyleSheet.absoluteFill}>
                <Circle cx={48} cy={48} r={40} stroke="rgba(255,255,255,0.14)" strokeWidth={7} fill="none" />
                <Circle cx={48} cy={48} r={40} stroke={color.orange} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={`${round * progress} ${round}`} transform="rotate(-90 48 48)" />
              </Svg>
              <T size="title" weight="bold">{o.stage === 'received' ? 'Done' : o.stage === 'cancelled' ? '--' : o.stage === 'arrived' ? 'Here' : left}</T>
              {isOpen(o.stage) && o.stage !== 'arrived' && <T size="small" tint={color.soft} style={{ marginTop: -4 }}>min</T>}
            </View>
          </View>
          {isOpen(o.stage) && <RiderRow order={o} />}
          {o.stage === 'onway' && <View style={{ marginHorizontal: -18 }}><VehicleStage id={o.vehicle} height={230} /></View>}
          <Heading title="Delivery details" />
          <TrackSteps order={o} />
          <Facts rows={[['Deliver to', o.address], ['Vehicle', vehicleById(o.vehicle).name]]} />
          {isOpen(o.stage) && o.stage !== 'arrived' && <PrimaryButton icon={running ? 'pause' : 'play'} label={running ? 'Pause demo' : 'Play demo delivery'} onPress={() => setPlaying(!playing)} />}
          {o.stage === 'arrived' && <PrimaryButton label="Order received" icon="checkmark" onPress={() => advance(o.ref, 'customer')} />}
          {o.stage === 'arrived' && <GlassButton label="Show my PIN" onPress={() => router.push(`/pin/${o.ref}`)} />}
          {o.stage === 'received' && <PrimaryButton label="Rate this order" icon="star" onPress={() => router.push('/rate-order')} />}
          <GlassButton label="Order details" onPress={() => router.push(`/order/${o.ref}`)} />
          {o.mine && canCancel(o.stage) && <GlassButton label="Cancel order" onPress={() => router.push('/cancel-order')} />}
          <T size="small" tint={color.soft} center>Illustrated map. The seller and rider logins also move this order.</T>
        </Glass>
      </ScrollView>
      <View style={[styles.top, { top: insets.top + 12 }]} pointerEvents="box-none">
        <IconButton icon="chevron-back" label="Go back" blur={map} onPress={goBack} />
        <Glass tone="dark" radius={22} blur={map} style={styles.title}><T weight="semi">Track order</T></Glass>
        <IconButton icon="help" label="Help" blur={map} onPress={() => router.push('/help-delivery')} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  title: { minHeight: 44, paddingHorizontal: 20, justifyContent: 'center' },
  arrive: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  circle: { width: 96, height: 96, alignItems: 'center', justifyContent: 'center' },
})

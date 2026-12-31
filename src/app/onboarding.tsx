import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { router, useIsFocused } from 'expo-router'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DeliveryStory } from '../components/orders/LiveMap'
import { Backdrop } from '../components/ui/Backdrop'
import { Food, GlassButton, IconButton, PrimaryButton } from '../components/ui/controls'
import { Glass } from '../components/ui/Glass'
import { PhotoWall } from '../components/ui/PhotoWall'
import { T } from '../components/ui/T'
import { SERVICES, SHOPS } from '../data/barbing'
import { CUTOUT } from '../data/menu'
import { PRODUCTS } from '../data/products'
import { naira } from '../lib/pricing'
import { color, PAD } from '../theme'

const PAGES = [
  { art: Collage, title: 'Choose your meal', body: 'Rice, swallow, burgers, grills and more from kitchens near you.' },
  { art: MarketArt, title: 'Shop the supermarket', body: 'Fruit, rice, bread and home items, brought to you by the same riders.' },
  { art: HairArt, title: 'Get your hair done', body: 'Book a haircut with a barber, or a new style with a hairdresser.' },
  { art: Offer, title: 'Get a special offer', body: 'Use a promo code in your cart and pay less for your first meal.' },
  { art: MapArt, title: 'Follow your order', body: 'See each step, from the kitchen to your door.' },
]
const leave = () => router.replace('/join')

export default function Onboarding() {
  const insets = useSafeAreaInsets()
  const focused = useIsFocused()
  const pager = useRef<ComponentRef<typeof ScrollView>>(null)
  const [width, setWidth] = useState(0)
  const [height, setHeight] = useState(0)
  const [page, setPage] = useState(0)
  // The 3D map gets ready in the background once the first page is up.
  const [early, setEarly] = useState(false)
  useEffect(() => {
    const later = setTimeout(() => setEarly(true), 1200)
    return () => clearTimeout(later)
  }, [])
  const go = (n: number) => {
    setPage(n)
    pager.current?.scrollTo({ x: n * width, animated: true })
  }

  return (
    <View style={{ flex: 1 }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Backdrop />
      <ScrollView
        ref={pager}
        horizontal
        style={{ flex: 1 }}
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={(e) => width && setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {PAGES.map(({ art: Art, title, body }, i) => (
          <View key={title} style={{ width, height }} aria-hidden={i !== page} importantForAccessibility={i === page ? 'auto' : 'no-hide-descendants'}>
            <View style={{ flex: 1 }}><Art top={insets.top} active={focused && i === page} near={early} /></View>
            <View style={styles.copy}>
              <T size="hero" weight="bold" center style={{ fontSize: 28, lineHeight: 34 }}>{title}</T>
              <T tint={color.soft} center style={{ maxWidth: 300 }}>{body}</T>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots} accessible accessibilityLabel={`Page ${page + 1} of ${PAGES.length}`}>
        {PAGES.map((p, i) => <View key={p.title} style={[styles.dot, i === page && styles.dotOn]} />)}
      </View>
      <View style={[styles.actions, { paddingBottom: insets.bottom + 24 }]}>
        <GlassButton label="Skip" onPress={leave} />
        <PrimaryButton
          label={page === PAGES.length - 1 ? 'Get started' : 'Next'}
          onPress={() => (page === PAGES.length - 1 ? leave() : go(page + 1))}
          style={{ minWidth: 130 }}
        />
      </View>
      {page > 0 && (
        <View style={{ position: 'absolute', top: insets.top + 12, left: PAD }}>
          <IconButton icon="chevron-back" label="Previous page" onPress={() => go(page - 1)} />
        </View>
      )}
    </View>
  )
}

type ArtProps = { top: number; active: boolean; near: boolean }
/** Small copies made for the moving wall, so it fills at once. */
const PHOTOS = [
  require('../../assets/wall/rice3.webp'), require('../../assets/wall/burger1.webp'), require('../../assets/wall/chicken1.webp'),
  require('../../assets/wall/burger5.webp'), require('../../assets/wall/rice1.webp'), require('../../assets/wall/rice2.webp'),
  require('../../assets/wall/pizza3.webp'), require('../../assets/wall/shawarma2.webp'), require('../../assets/wall/grill1.webp'),
  require('../../assets/wall/salad2.webp'), require('../../assets/wall/chicken3.webp'), require('../../assets/wall/pizza1.webp'),
  require('../../assets/wall/drink3.webp'), require('../../assets/wall/salad1.webp'), require('../../assets/wall/fries2.webp'),
]

function MarketArt({ top }: ArtProps) {
  const tags: [string, object][] = [['tomato', { left: '5%', top: '7%' }], ['bread', { right: '5%', top: '27%' }], ['eggs', { left: '8%', bottom: '8%' }]]
  return (
    <View style={[styles.art, { paddingTop: top + 68 }]}>
      <Glass radius={32} style={styles.panel}>
        <Image source={require('../../assets/market/bags.webp')} contentFit="cover" style={StyleSheet.absoluteFill} accessible={false} />
        <LinearGradient colors={['rgba(20,14,10,0.15)', 'rgba(20,14,10,0.55)']} style={StyleSheet.absoluteFill} />
        {tags.map(([id, place]) => {
          const p = PRODUCTS.find((x) => x.id === id)!
          return (
            <Glass key={id} tone="dark" radius={22} style={[styles.tag, place]}>
              <Image source={p.photo} contentFit="cover" style={styles.thumb} accessible={false} />
              <View><T size="small" weight="semi">{p.name}</T><T size="small" weight="bold" tint={color.orange}>{naira(p.price)}</T></View>
            </Glass>
          )
        })}
      </Glass>
    </View>
  )
}

function HairArt({ top }: ArtProps) {
  const look = SERVICES.find((s) => s.id === 'pattern-cornrows')!
  return (
    <View style={[styles.art, { paddingTop: top + 68 }]}>
      <Glass radius={32} style={styles.panel}>
        <View style={[StyleSheet.absoluteFill, { flexDirection: 'row', gap: 3 }]}>
          {[SHOPS[0].photo, require('../../assets/hair/bantu-knots.webp')].map((photo, i) => <Image key={i} source={photo} contentFit="cover" style={{ flex: 1 }} accessible={false} />)}
        </View>
        <LinearGradient colors={['rgba(20,14,10,0.1)', 'rgba(20,14,10,0.8)']} style={StyleSheet.absoluteFill} />
        <Glass tone="dark" radius={26} style={styles.slip}>
          <Image source={look.photo} contentFit="cover" style={{ width: 74, height: 74, borderRadius: 18 }} accessible={false} />
          <View style={{ flex: 1, gap: 2 }}>
            <T weight="bold">{look.name}</T>
            <T size="small" tint={color.soft}>Tomorrow at 10:00 AM</T>
            <T size="small" weight="semi" tint={color.orange}>Crown Braids Studio</T>
          </View>
          <Ionicons name="checkmark-circle" size={28} color={color.orange} />
        </Glass>
      </Glass>
    </View>
  )
}

function Collage({ active }: ArtProps) {
  return (
    <View style={{ flex: 1 }}>
      <PhotoWall photos={PHOTOS} moving={active} />
      <LinearGradient colors={['rgba(20,16,14,0.75)', 'rgba(20,16,14,0)', 'rgba(20,16,14,0.1)', '#17110E']} locations={[0, 0.16, 0.6, 1]} style={StyleSheet.absoluteFill} pointerEvents="none" />
      {/* Carries the fade past the photos so no edge shows */}
      <LinearGradient colors={['#17110E', 'rgba(23,17,14,0)']} style={styles.fade} pointerEvents="none" />
    </View>
  )
}

function Offer({ top }: ArtProps) {
  return (
    <View style={[styles.art, { paddingTop: top + 68 }]}>
      <Glass tone="warm" radius={32} style={styles.panel}>
        <Food source={CUTOUT.pizza3} size={180} style={{ position: 'absolute', left: '-4%', top: '6%' }} />
        <Food source={CUTOUT.chicken1} size={180} style={{ position: 'absolute', right: '-6%', top: '3%' }} />
        <Food source={CUTOUT.burger1} size={250} style={{ position: 'absolute', bottom: '3%', alignSelf: 'center' }} />
        <Glass tone="dark" radius={42} style={styles.discount}>
          <T weight="bold" size="heading">20%</T>
          <T weight="semi" size="small">off</T>
        </Glass>
      </Glass>
    </View>
  )
}

/** Loads soon after the app opens, and draws only while it is on screen. */
function MapArt({ top, active, near }: ArtProps) {
  const [height, setHeight] = useState(0)
  return (
    <View style={[styles.art, { paddingTop: top + 68 }]}>
      <View style={[styles.panel, styles.map]} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
        {near && height > 0 && <DeliveryStory height={height} running={active} />}
        <View style={styles.rim} pointerEvents="none" />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  copy: { alignItems: 'center', gap: 10, paddingHorizontal: PAD, paddingTop: 26, minHeight: 130 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 7, paddingVertical: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotOn: { width: 26, backgroundColor: color.orange },
  actions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: PAD },
  map: { borderRadius: 32, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.05)' },
  rim: { ...StyleSheet.absoluteFill, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  fade: { position: 'absolute', left: 0, right: 0, top: '100%', height: 120 },
  art: { flex: 1, paddingHorizontal: PAD },
  panel: { flex: 1, maxHeight: 460, minHeight: 260 },
  discount: { position: 'absolute', right: 18, bottom: 22, width: 78, height: 78, alignItems: 'center', justifyContent: 'center' },
  tag: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, paddingRight: 16 },
  thumb: { width: 48, height: 48, borderRadius: 14 },
  slip: { position: 'absolute', left: 14, right: 14, bottom: 14, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
})

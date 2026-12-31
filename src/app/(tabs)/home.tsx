import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, TextInput, View } from 'react-native'
import { Empty, Food, IconButton, noOutline, PrimaryButton, Tap } from '../../components/ui/controls'
import { Dialog } from '../../components/ui/Dialog'
import { Glass } from '../../components/ui/Glass'
import { RestaurantCard } from '../../components/shopping/RestaurantCard'
import { ServiceSwitch } from '../../components/shopping/ServiceSwitch'
import { MealCard, MealRow } from '../../components/shopping/meals'
import { Screen } from '../../components/ui/Screen'
import { T } from '../../components/ui/T'
import { TabBar } from '../../components/ui/TabBar'
import { CATEGORIES, CUTOUT, MEALS, type Meal } from '../../data/menu'
import { RESTAURANTS } from '../../data/restaurants'
import { useApp } from '../../state/app'
import { color, font, PAD } from '../../theme'

const SORTS: { name: string; compare: (a: Meal, b: Meal) => number }[] = [
  { name: 'Recommended', compare: () => 0 },
  { name: 'Lowest price', compare: (a, b) => a.price - b.price },
  { name: 'Highest price', compare: (a, b) => b.price - a.price },
  { name: 'Highest rated', compare: (a, b) => b.rating - a.rating },
]
const OFFERS = [
  { title: 'Burger Night', accent: '20% off with DEMO20', action: 'Order now', image: CUTOUT.burger1, href: '/meal/double-burger' },
  { title: 'Party Jollof', accent: 'Smoky and spicy', action: 'Order now', image: CUTOUT.jollof, href: '/meal/jollof' },
  { title: 'Grill Weekend', accent: 'Ribs to share', action: 'See grills', image: CUTOUT.grill1, href: '/category/grill' },
] as const

export default function Home() {
  const { name, notices, favouriteRestaurants, values } = useApp()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState(0)
  const [sorting, setSorting] = useState(false)
  const [width, setWidth] = useState(0)
  const [offer, setOffer] = useState(0)

  const words = query.trim().toLowerCase()
  const results = MEALS.filter((m) => `${m.name} ${m.category}`.toLowerCase().includes(words)).sort(SORTS[sort].compare)
  const chosen = RESTAURANTS.filter((r) => favouriteRestaurants.includes(r.id))
  const likes = Array.isArray(values.likes) ? values.likes : []
  const liked = (m: Meal) => (likes.includes(CATEGORIES.find((c) => c.id === m.category)?.name ?? '') ? 0 : 1)
  const popular = MEALS.filter((m) => m.popular).sort((a, b) => liked(a) - liked(b))
  const listing = words !== '' || sort !== 0
  const reset = () => {
    setQuery('')
    setSort(0)
  }

  return (
    <Screen
      bottomSpace={110}
      overlay={(target) => (
        <>
          <TabBar active="/home" blur={target} />
          {sorting && (
            <Dialog title="Sort meals" blur={target} onClose={() => setSorting(false)}>
              {SORTS.map((s, i) => (
                <Tap
                  key={s.name}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: i === sort }}
                  onPress={() => {
                    setSort(i)
                    setSorting(false)
                  }}
                >
                  <Glass radius={16} tone={i === sort ? 'warm' : 'clear'} style={styles.sort}><T weight="medium">{s.name}</T></Glass>
                </Tap>
              ))}
            </Dialog>
          )}
        </>
      )}
    >
      <View style={styles.top}>
        <IconButton icon="person-outline" label="Profile" onPress={() => router.navigate('/profile')} />
        <Glass radius={14} style={styles.demo}><T size="small" weight="medium" tint={color.soft}>Demo menu and prices</T></Glass>
        <IconButton icon="notifications-outline" label="Notifications" dot={notices.length > 0} onPress={() => router.push('/notifications')} />
      </View>
      <ServiceSwitch active="/home" />
      <T tint={color.soft} numberOfLines={1}>Hi, {name}</T>
      <T size="hero" weight="bold" accessibilityRole="header">
        Hungry?{'\n'}
        <T size="hero" weight="bold" tint={color.orange}>Let’s fix that.</T>
      </T>

      <Glass radius={26} style={styles.search}>
        <Ionicons name="search" size={20} color={color.text} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search for a meal"
          placeholderTextColor={color.soft}
          accessibilityLabel="Search for a meal"
          returnKeyType="search"
          style={[styles.input, noOutline]}
        />
        <Tap onPress={() => setSorting(true)} hitSlop={12} accessibilityLabel={`Sort meals, ${SORTS[sort].name}`}>
          <Ionicons name="options-outline" size={21} color={sort ? color.orange : color.text} />
        </Tap>
      </Glass>

      {listing ? (
        <View style={{ gap: 12 }}>
          <Section title={`${results.length} ${results.length === 1 ? 'meal' : 'meals'}`} action="Clear" onAction={reset} />
          {results.map((m) => <MealRow key={m.id} meal={m} />)}
          {results.length === 0 && (
            <Empty icon="search" title="No meals found" body="Try another name, or browse everything." action="Clear search" onAction={reset} />
          )}
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.strip}>
            {CATEGORIES.map((c) => (
              <Tap key={c.id} accessibilityLabel={`${c.name} category`} onPress={() => router.push(`/category/${c.id}`)}>
                <Glass radius={18} style={styles.category}>
                  <Food source={c.image} size={42} />
                  <T size="small" weight="medium" numberOfLines={1}>{c.name}</T>
                </Glass>
              </Tap>
            ))}
          </ScrollView>

          <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ marginTop: 18 }}>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={32}
              onScroll={(e) => width && setOffer(Math.round(e.nativeEvent.contentOffset.x / width))}
            >
              {OFFERS.map((o) => (
                <View key={o.title} style={{ width }}>
                  <Glass radius={26} style={styles.offer}>
                    <Food source={o.image} size={186} style={styles.offerImage} />
                    <View style={{ width: '54%', gap: 4 }}>
                      <T size="title" weight="bold">{o.title}</T>
                      <T weight="semi" tint={color.orange}>{o.accent}</T>
                    </View>
                    <PrimaryButton label={o.action} onPress={() => router.push(o.href)} style={{ alignSelf: 'flex-start', minHeight: 46 }} />
                  </Glass>
                </View>
              ))}
            </ScrollView>
            <View style={styles.dots} accessible accessibilityLabel={`Offer ${offer + 1} of ${OFFERS.length}`}>
              {OFFERS.map((o, i) => <View key={o.title} style={[styles.dot, i === offer && styles.dotOn]} />)}
            </View>
          </View>

          <Section title="Your restaurants" action="Choose" onAction={() => router.push('/restaurants/favourites')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.strip}>
            {(chosen.length ? chosen : RESTAURANTS).map((r) => <RestaurantCard key={r.id} restaurant={r} width={240} height={160} />)}
          </ScrollView>
          <Tap style={{ marginTop: 12 }} onPress={() => router.push('/restaurants')}>
            <Glass radius={20} style={styles.all}><T weight="semi">See all restaurants</T><Ionicons name="arrow-forward" size={18} color={color.orange} /></Glass>
          </Tap>

          <Section title="Popular now" action="See all" onAction={() => router.push('/meals/popular')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.strip}>
            {popular.map((m) => <MealCard key={m.id} meal={m} width={158} />)}
          </ScrollView>
        </>
      )}
    </Screen>
  )
}

function Section({ title, action, onAction }: { title: string; action: string; onAction: () => void }) {
  return (
    <View style={styles.section}>
      <T size="heading" weight="semi" accessibilityRole="header">{title}</T>
      <Tap onPress={onAction} hitSlop={12}><T weight="medium" tint={color.soft}>{action}</T></Tap>
    </View>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  demo: { paddingHorizontal: 12, paddingVertical: 5 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, marginVertical: 18 },
  input: { flex: 1, minWidth: 0, minHeight: 52, color: color.text, fontFamily: font.regular, fontSize: 16 },
  bleed: { marginHorizontal: -PAD, flexGrow: 0 },
  strip: { paddingHorizontal: PAD, gap: 12 },
  category: { width: 78, height: 88, alignItems: 'center', justifyContent: 'center', gap: 6 },
  offer: { minHeight: 176, padding: 20, justifyContent: 'space-between', gap: 14 },
  offerImage: { position: 'absolute', right: -14, bottom: -8 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotOn: { width: 20, backgroundColor: color.orange },
  section: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 12 },
  all: { minHeight: 50, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sort: { padding: 14, alignItems: 'center' },
})

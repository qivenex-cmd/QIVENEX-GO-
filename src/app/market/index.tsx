import { router } from 'expo-router'
import { ScrollView } from 'react-native'
import { MealCard } from '../../components/shopping/meals'
import { PhotoCard } from '../../components/ui/PhotoCard'
import { Heading } from '../../components/ui/pieces'
import { RestaurantCard } from '../../components/shopping/RestaurantCard'
import { ServiceHome, strip } from '../../components/shopping/ServiceHome'
import { AISLES, PRODUCTS } from '../../data/products'
import { STORES } from '../../data/restaurants'

export default function Market() {
  return (
    <ServiceHome path="/market" portal="market" title="Your market run," accent="without the walk." search="Search groceries" searchHref="/market/search">
      <Heading title="Aisles" action="See all" onAction={() => router.replace('/market/aisles')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={strip.bleed} contentContainerStyle={strip.inner}>
        {AISLES.map((a) => <PhotoCard key={a.id} photo={a.image} title={a.name} href={`/market/aisle/${a.id}`} width={130} height={120} />)}
      </ScrollView>
      <Heading title="Supermarkets" action="See all" onAction={() => router.push('/market/stores')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={strip.bleed} contentContainerStyle={strip.inner}>
        {STORES.map((s) => <RestaurantCard key={s.id} restaurant={s} width={250} height={160} />)}
      </ScrollView>
      <Heading title="On offer" action="See all" onAction={() => router.push('/market/deals')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={strip.bleed} contentContainerStyle={strip.inner}>
        {PRODUCTS.filter((p) => p.was).map((p) => <MealCard key={p.id} meal={p} width={158} />)}
      </ScrollView>
    </ServiceHome>
  )
}

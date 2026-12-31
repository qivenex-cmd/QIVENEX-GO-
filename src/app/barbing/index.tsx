import { router } from 'expo-router'
import { ScrollView, StyleSheet, View } from 'react-native'
import { BookingCard } from '../../components/barbing/booking'
import { StyleCard } from '../../components/barbing/StyleCard'
import { useHair } from '../../components/barbing/useHair'
import { ServiceHome, strip } from '../../components/shopping/ServiceHome'
import { PrimaryButton } from '../../components/ui/controls'
import { PhotoCard } from '../../components/ui/PhotoCard'
import { Heading } from '../../components/ui/pieces'
import { isUpcoming } from '../../lib/bookings'
import { useApp } from '../../state/app'

/** Haircuts for men, hairdressers for women. */
export default function Hair() {
  const { myBookings, photoOf } = useApp()
  const { view, words, styles, shops } = useHair()
  const next = myBookings.find((b) => isUpcoming(b.status))
  return (
    <ServiceHome path="/barbing" portal="barbing" title={words.title} accent={words.accent} search={words.search} searchHref="/barbing/services">
      {next ? <><Heading title="Your next visit" /><BookingCard booking={next} href={`/barbing/booking/${next.ref}`} /></> : <PrimaryButton label={words.book} icon="calendar" onPress={() => router.push('/barbing/book/service')} />}
      <Heading title={view === 'women' ? 'Made by our hairdressers' : words.styles} action="See all" onAction={() => router.push('/barbing/lookbook')} />
      {view === 'men' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={strip.bleed} contentContainerStyle={strip.inner}>
          {styles.map((s) => <StyleCard key={s.id} service={s} width={150} height={180} />)}
        </ScrollView>
      ) : <View style={grid.wrap}>{(view === 'both' ? [...styles.slice(0, 2), ...styles.slice(-2)] : styles.slice(0, 6)).map((s) => <View key={s.id} style={grid.cell}><StyleCard service={s} height={210} /></View>)}</View>}
      <Heading title={`${words.places} near you`} action="See all" onAction={() => router.replace('/barbing/shops')} />
      {(view === 'both' ? [shops[0], shops[2]] : shops.slice(0, 2)).map((s) => <PhotoCard key={s.id} photo={photoOf(s)} title={s.name} note={`${s.rating} sample rating, ${s.distance}`} href={`/barbing/shop/${s.id}`} />)}
    </ServiceHome>
  )
}

const grid = StyleSheet.create({ wrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14 }, cell: { width: '48%' } })

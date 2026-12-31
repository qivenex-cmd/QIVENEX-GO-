/* Who the hair pages are for, what they are called, and how a booking stays consistent. */

/** Shops, styles and stylists are for men or for women. */
export type HairFor = 'men' | 'women'
/** What a customer asked to see. */
export type HairView = HairFor | 'both'

export interface HairWords {
  tab: string; title: string; accent: string; search: string; hint: string
  person: string; people: string; place: string; places: string; styles: string; book: string
}
export const HAIR_WORDS: Record<HairView, HairWords> = {
  men: { tab: 'Haircut', title: 'Fresh cut,', accent: 'booked in a minute.', search: 'Search haircuts and shaves', hint: 'Fade, beard, shave', person: 'Barber', people: 'Barbers', place: 'Barbershop', places: 'Barbershops', styles: 'Haircuts', book: 'Book a barber' },
  women: { tab: 'Hairdresser', title: 'New hair,', accent: 'booked in a minute.', search: 'Search braids, twists and more', hint: 'Braids, twists, cornrows', person: 'Hairdresser', people: 'Hairdressers', place: 'Salon', places: 'Salons', styles: 'Hairstyles', book: 'Book a hairdresser' },
  both: { tab: 'Hair', title: 'Your hair,', accent: 'booked in a minute.', search: 'Search cuts and styles', hint: 'Fade, braids, twists', person: 'Stylist', people: 'Stylists', place: 'Hair shop', places: 'Hair shops', styles: 'Cuts and styles', book: 'Book a stylist' },
}
export const shows = (view: HairView, kind: HairFor) => view === 'both' || view === kind

interface Stylist { id: string; shopId: string; styles: string[] }
interface Choice { shopId: string; barberId: string; serviceId: string; time: string }
/** Changes one part of a booking and moves the other parts to match, so nobody is booked for a style they do not do. */
export function settleChoice<D extends Choice>(old: D, change: Partial<D>, stylists: Stylist[]): D {
  const next = { ...old, ...change }
  const fits = (s: Stylist) => s.styles.includes(next.serviceId)
  let person = stylists.find((s) => s.id === next.barberId)
  if (change.barberId && !change.serviceId && person) next.serviceId = fits(person) ? next.serviceId : person.styles[0]
  else if (change.shopId && !change.serviceId) {
    const team = stylists.filter((s) => s.shopId === next.shopId)
    if (person?.shopId !== next.shopId || !fits(person)) person = team.find(fits) ?? team[0] ?? person
    if (person && !fits(person)) next.serviceId = person.styles[0]
  } else if (!person || !fits(person)) person = stylists.find((s) => s.shopId === next.shopId && fits(s)) ?? stylists.find(fits) ?? person
  if (person) { next.shopId = person.shopId; next.barberId = person.id }
  if (next.barberId !== old.barberId && !change.time) next.time = ''
  return next
}

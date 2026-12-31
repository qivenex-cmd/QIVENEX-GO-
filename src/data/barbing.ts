import type { ImageSource } from 'expo-image'
import type { HairFor } from '../lib/hair'

/* DEMO DATA. Invented shops, services and prices with stock photos. */
export interface Service { id: string; for: HairFor; name: string; price: number; minutes: number; photo: ImageSource; about: string }
export interface BarberShop { id: string; for: HairFor; name: string; area: string; distance: string; rating: number; photo: ImageSource; about: string }
export interface Barber { id: string; name: string; shopId: string; skill: string; years: number; /** The services this person does. */ styles: string[] }

export const SERVICES: Service[] = [
  { id: 'fade', for: 'men', name: 'Skin fade', price: 2500, minutes: 45, photo: require('../../assets/barbing/b3.webp'), about: 'Tight at the sides, blended to the top, with a clean line-up.' },
  { id: 'low-cut', for: 'men', name: 'Low cut', price: 1500, minutes: 30, photo: require('../../assets/barbing/b5.webp'), about: 'Even, neat and easy to keep.' },
  { id: 'classic', for: 'men', name: 'Classic trim', price: 2000, minutes: 35, photo: require('../../assets/barbing/b6.webp'), about: 'Clippers at the sides and scissors on top.' },
  { id: 'beard', for: 'men', name: 'Beard shape-up', price: 1200, minutes: 20, photo: require('../../assets/barbing/b9.webp'), about: 'Trimmed, lined and finished with beard oil.' },
  { id: 'shave', for: 'men', name: 'Hot towel shave', price: 1800, minutes: 30, photo: require('../../assets/barbing/b1.webp'), about: 'Warm towel, close shave and a cool finish.' },
  { id: 'wash-style', for: 'men', name: 'Wash and style', price: 3000, minutes: 50, photo: require('../../assets/barbing/b8.webp'), about: 'Shampoo, condition, dry and style.' },
  { id: 'box-braids', for: 'women', name: 'Blonde braids', price: 12000, minutes: 240, photo: require('../../assets/hair/box-braids.webp'), about: 'Small, neat parts with light extensions braided to the ends.' },
  { id: 'long-braids', for: 'women', name: 'Long two-tone braids', price: 15000, minutes: 300, photo: require('../../assets/hair/long-braids.webp'), about: 'Waist-length braids with a second colour running through.' },
  { id: 'twists', for: 'women', name: 'Passion twists', price: 10000, minutes: 210, photo: require('../../assets/hair/twists.webp'), about: 'Soft, springy twists with curled ends.' },
  { id: 'pattern-cornrows', for: 'women', name: 'Pattern cornrows', price: 5000, minutes: 120, photo: require('../../assets/hair/pattern-cornrows.webp'), about: 'Cornrows woven across each other and gathered in a bun.' },
  { id: 'zigzag-cornrows', for: 'women', name: 'Zigzag cornrows', price: 4500, minutes: 100, photo: require('../../assets/hair/zigzag-cornrows.webp'), about: 'Curved, close cornrows that keep their shape for weeks.' },
  { id: 'jumbo-braids', for: 'women', name: 'Two jumbo braids', price: 4000, minutes: 75, photo: require('../../assets/hair/jumbo-braids.webp'), about: 'Two thick braids to the waist, with extensions.' },
  { id: 'bantu-knots', for: 'women', name: 'Bantu knots', price: 3500, minutes: 80, photo: require('../../assets/hair/bantu-knots.webp'), about: 'Neat knots all over. Take them down later for curls.' },
  { id: 'braids-curls', for: 'women', name: 'Hot water set for braids', price: 2000, minutes: 40, photo: require('../../assets/hair/braids-curls.webp'), about: 'Seals the ends and sets a curl in fresh braids.' },
  { id: 'natural-care', for: 'women', name: 'Natural hair care', price: 3000, minutes: 60, photo: require('../../assets/hair/natural-care.webp'), about: 'Detangle, part and plait your own hair, with no extensions.' },
]
export const SHOPS: BarberShop[] = [
  { id: 'sharp-line', for: 'men', name: 'Sharp Line Barbers', area: 'Gidan Kwano', distance: '0.6 km', rating: 4.8, photo: require('../../assets/barbing/b2.webp'), about: 'Fades, beards and hot towel shaves.' },
  { id: 'north-chair', for: 'men', name: 'North Chair Studio', area: 'Tunga', distance: '2.4 km', rating: 4.7, photo: require('../../assets/barbing/b7.webp'), about: 'Quiet studio with bookable chairs.' },
  { id: 'bloom-hair', for: 'women', name: 'Bloom Hair Salon', area: 'Bosso', distance: '1.8 km', rating: 4.6, photo: require('../../assets/barbing/b8.webp'), about: 'Braids, twists and care in a calm, bright salon.' },
  { id: 'crown-braids', for: 'women', name: 'Crown Braids Studio', area: 'Tunga', distance: '2.1 km', rating: 4.8, photo: require('../../assets/hair/salon.webp'), about: 'Long braids, patterns and knots.' },
  { id: 'root-twist', for: 'women', name: 'Root and Twist', area: 'Gidan Kwano', distance: '0.9 km', rating: 4.7, photo: require('../../assets/hair/braiding.webp'), about: 'Natural hair, twists and cornrows.' },
]
export const BARBERS: Barber[] = [
  { id: 'k1', name: 'Demo Barber 1', shopId: 'sharp-line', skill: 'Fades and line-ups', years: 6, styles: ['fade', 'low-cut', 'classic', 'wash-style'] },
  { id: 'k2', name: 'Demo Barber 2', shopId: 'sharp-line', skill: 'Beards and shaves', years: 4, styles: ['beard', 'shave', 'low-cut', 'fade'] },
  { id: 'k3', name: 'Demo Barber 3', shopId: 'north-chair', skill: 'Classic scissor cuts', years: 9, styles: ['classic', 'low-cut', 'beard', 'wash-style'] },
  { id: 'k4', name: 'Demo Barber 4', shopId: 'north-chair', skill: 'Children’s cuts', years: 5, styles: ['low-cut', 'classic', 'fade'] },
  { id: 'h1', name: 'Demo Hairdresser 1', shopId: 'bloom-hair', skill: 'Long and coloured braids', years: 7, styles: ['box-braids', 'long-braids', 'braids-curls', 'natural-care'] },
  { id: 'h2', name: 'Demo Hairdresser 2', shopId: 'bloom-hair', skill: 'Twists and natural hair', years: 5, styles: ['twists', 'bantu-knots', 'natural-care', 'jumbo-braids'] },
  { id: 'h3', name: 'Demo Hairdresser 3', shopId: 'crown-braids', skill: 'Patterns and cornrows', years: 10, styles: ['pattern-cornrows', 'zigzag-cornrows', 'box-braids', 'jumbo-braids'] },
  { id: 'h4', name: 'Demo Hairdresser 4', shopId: 'crown-braids', skill: 'Very long braids', years: 6, styles: ['long-braids', 'box-braids', 'braids-curls', 'bantu-knots'] },
  { id: 'h5', name: 'Demo Hairdresser 5', shopId: 'root-twist', skill: 'Natural hair, no extensions', years: 8, styles: ['natural-care', 'twists', 'zigzag-cornrows', 'bantu-knots'] },
]
export const TOOLS_PHOTO: ImageSource = require('../../assets/barbing/b4.webp')
export const HOME_VISIT_FEE = 1500
export const serviceById = (id: string) => SERVICES.find((s) => s.id === id)
export const shopById = (id: string) => SHOPS.find((s) => s.id === id)
export const barberById = (id: string) => BARBERS.find((b) => b.id === id)
/** The people who do a style, and the styles a shop's team can do. */
export const whoDoes = (serviceId: string) => BARBERS.filter((b) => b.styles.includes(serviceId))
export const teamAt = (shopId: string) => BARBERS.filter((b) => b.shopId === shopId)
export const stylesAt = (shopId: string) => SERVICES.filter((s) => teamAt(shopId).some((b) => b.styles.includes(s.id)))

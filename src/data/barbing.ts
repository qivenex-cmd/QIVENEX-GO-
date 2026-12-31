import type { ImageSource } from 'expo-image'

/* DEMO DATA. Invented shops, services and prices with stock photos. */
export interface Service { id: string; name: string; price: number; minutes: number; photo: ImageSource; about: string }
export interface BarberShop { id: string; name: string; area: string; distance: string; rating: number; photo: ImageSource; about: string }
export interface Barber { id: string; name: string; shopId: string; skill: string; years: number }

export const SERVICES: Service[] = [
  { id: 'fade', name: 'Skin fade', price: 2500, minutes: 45, photo: require('../../assets/barbing/b3.webp'), about: 'Tight at the sides, blended to the top, with a clean line-up.' },
  { id: 'low-cut', name: 'Low cut', price: 1500, minutes: 30, photo: require('../../assets/barbing/b5.webp'), about: 'Even, neat and easy to keep.' },
  { id: 'classic', name: 'Classic trim', price: 2000, minutes: 35, photo: require('../../assets/barbing/b6.webp'), about: 'Clippers at the sides and scissors on top.' },
  { id: 'beard', name: 'Beard shape-up', price: 1200, minutes: 20, photo: require('../../assets/barbing/b9.webp'), about: 'Trimmed, lined and finished with beard oil.' },
  { id: 'shave', name: 'Hot towel shave', price: 1800, minutes: 30, photo: require('../../assets/barbing/b1.webp'), about: 'Warm towel, close shave and a cool finish.' },
  { id: 'wash-style', name: 'Wash and style', price: 3000, minutes: 50, photo: require('../../assets/barbing/b8.webp'), about: 'Shampoo, condition, dry and style.' },
]
export const SHOPS: BarberShop[] = [
  { id: 'sharp-line', name: 'Sharp Line Barbers', area: 'Gidan Kwano', distance: '0.6 km', rating: 4.8, photo: require('../../assets/barbing/b2.webp'), about: 'Fades, beards and hot towel shaves.' },
  { id: 'north-chair', name: 'North Chair Studio', area: 'Tunga', distance: '2.4 km', rating: 4.7, photo: require('../../assets/barbing/b7.webp'), about: 'Quiet studio with bookable chairs.' },
  { id: 'bloom-hair', name: 'Bloom Hair Salon', area: 'Bosso', distance: '1.8 km', rating: 4.6, photo: require('../../assets/barbing/b8.webp'), about: 'Hair washing, styling and care for everyone.' },
]
export const BARBERS: Barber[] = [
  { id: 'k1', name: 'Demo Barber 1', shopId: 'sharp-line', skill: 'Fades and line-ups', years: 6 },
  { id: 'k2', name: 'Demo Barber 2', shopId: 'sharp-line', skill: 'Beards and shaves', years: 4 },
  { id: 'k3', name: 'Demo Barber 3', shopId: 'north-chair', skill: 'Classic scissor cuts', years: 9 },
  { id: 'k4', name: 'Demo Barber 4', shopId: 'north-chair', skill: 'Children’s cuts', years: 5 },
  { id: 'k5', name: 'Demo Stylist 5', shopId: 'bloom-hair', skill: 'Wash and styling', years: 7 },
]
export const TOOLS_PHOTO: ImageSource = require('../../assets/barbing/b4.webp')
export const HOME_VISIT_FEE = 1500
export const serviceById = (id: string) => SERVICES.find((s) => s.id === id)
export const shopById = (id: string) => SHOPS.find((s) => s.id === id)
export const barberById = (id: string) => BARBERS.find((b) => b.id === id)

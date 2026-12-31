import type { ImageSource } from 'expo-image'
import type { IconName } from '../components/ui/controls'
import type { Account } from '../lib/auth'
import { SHOPS } from './barbing'
import { MEALS } from './menu'
import { RESTAURANTS, STORES } from './restaurants'

/** Admin is left out on purpose: admins are added by QIVENEX, never through sign-up. */
export interface Joining { /** Used in the address of the sign-up pages. */ id: string; shop?: string; role: Account['role']; title: string; note: string; icon: IconName; photo: ImageSource; nameLabel: string; sample: string }
export const JOINING: Joining[] = [
  { id: 'customer', role: 'customer', title: 'Customer', note: 'Order food, shop and book your hair', icon: 'person', photo: MEALS[0].photo, nameLabel: 'Name', sample: '' },
  { id: 'kitchen', role: 'kitchen', title: 'Restaurant owner', note: 'Sell meals and manage orders', icon: 'restaurant', photo: RESTAURANTS[1].photo, nameLabel: 'Restaurant name', sample: 'Bun Street' },
  { id: 'shop', role: 'shop', title: 'Supermarket seller', note: 'Sell groceries and home items', icon: 'basket', photo: STORES[0].photo, nameLabel: 'Shop name', sample: 'Fresh Basket' },
  { id: 'barber', role: 'barber', shop: 'sharp-line', title: 'Barber', note: 'Take haircut bookings and set prices', icon: 'cut', photo: SHOPS[0].photo, nameLabel: 'Barbershop name', sample: 'Sharp Line Barbers' },
  { id: 'hairdresser', role: 'barber', shop: 'bloom-hair', title: 'Hairdresser', note: 'Show your styles and take bookings', icon: 'color-wand', photo: require('../../assets/hair/braiding.webp'), nameLabel: 'Salon name', sample: 'Bloom Hair Salon' },
  { id: 'rider', role: 'rider', title: 'Dispatch rider', note: 'Deliver by bike, keke or car', icon: 'bicycle', photo: STORES[2].photo, nameLabel: 'Your name', sample: 'Demo Rider 1' },
]
export const joiningBy = (role: string) => JOINING.find((j) => j.id === role)

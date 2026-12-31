import type { ImageSource } from 'expo-image'
import type { IconName } from '../components/ui/controls'
import type { Account } from '../lib/auth'
import { SHOPS } from './barbing'
import { MEALS } from './menu'
import { RESTAURANTS, STORES } from './restaurants'

/** Admin is left out on purpose: admins are added by QIVENEX, never through sign-up. */
export interface Joining { role: Account['role']; title: string; note: string; icon: IconName; photo: ImageSource; nameLabel: string; sample: string }
export const JOINING: Joining[] = [
  { role: 'customer', title: 'Customer', note: 'Order food, shop and book a barber', icon: 'person', photo: MEALS[0].photo, nameLabel: 'Name', sample: '' },
  { role: 'kitchen', title: 'Restaurant owner', note: 'Sell meals and manage orders', icon: 'restaurant', photo: RESTAURANTS[1].photo, nameLabel: 'Restaurant name', sample: 'Bun Street' },
  { role: 'shop', title: 'Supermarket seller', note: 'Sell groceries and home items', icon: 'basket', photo: STORES[0].photo, nameLabel: 'Shop name', sample: 'Fresh Basket' },
  { role: 'barber', title: 'Barber or stylist', note: 'Take bookings and set your prices', icon: 'cut', photo: SHOPS[0].photo, nameLabel: 'Barbing shop name', sample: 'Sharp Line Barbers' },
  { role: 'rider', title: 'Dispatch rider', note: 'Deliver by bike, keke or car', icon: 'bicycle', photo: STORES[2].photo, nameLabel: 'Your name', sample: 'Demo Rider 1' },
]
export const joiningBy = (role: string) => JOINING.find((j) => j.role === role)

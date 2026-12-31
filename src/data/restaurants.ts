import type { ImageSource } from 'expo-image'
import { mealById } from './menu'

/* DEMO DATA. These restaurants are invented. The photos are stock images. */
export interface Restaurant {
  id: string
  kind: 'food' | 'market'
  name: string
  tags: string
  area: string
  rating: number
  distance: string
  photo: ImageSource
  menu: string[]
  hours: string
}

/** Sold by every kitchen, so they never clash with what is in the cart. */
export const SHARED = ['fries', 'iced-cola']

const make = (id: string, name: string, tags: string, area: string, rating: number, distance: string, menu: string[], photo: ImageSource, kind: 'food' | 'market' = 'food'): Restaurant => ({
  id, kind, name, tags, area, rating, distance, photo, menu: kind === 'food' ? [...menu, ...SHARED] : menu, hours: '9:00 AM to 10:00 PM',
})

export const RESTAURANTS: Restaurant[] = [
  make('jollof-house', 'Sahara Jollof House', 'Rice, Chicken, Party food', 'Gidan Kwano', 4.9, '0.8 km', ['jollof', 'fried-rice', 'spicy-chicken'], require('../../assets/restaurants/jollof-house.webp')),
  make('bun-street', 'Bun Street', 'Burgers, Fast food', 'Gidan Kwano', 4.8, '1.2 km', ['double-burger', 'flame-burger', 'garden-burger'], require('../../assets/restaurants/bun-street.webp')),
  make('home-pot', 'The Home Pot', 'Soups, Swallow', 'Bosso', 4.8, '2.1 km', ['soup-swallow'], require('../../assets/restaurants/home-pot.webp')),
  make('ember-grill', 'Ember Grill', 'Grill, Chicken', 'Tunga', 4.7, '2.7 km', ['beef-ribs', 'chicken-strips'], require('../../assets/restaurants/ember-grill.webp')),
  make('clay-oven', 'Clay Oven', 'Pizza', 'Tunga', 4.6, '3.0 km', ['margherita', 'chicken-pizza'], require('../../assets/restaurants/clay-oven.webp')),
  make('wrap-corner', 'Wrap Corner', 'Shawarma, Quick bites', 'Gidan Kwano', 4.8, '0.5 km', ['chicken-shawarma'], require('../../assets/restaurants/wrap-corner.webp')),
  make('green-table', 'Green Table', 'Salads, Healthy', 'Bosso', 4.4, '1.9 km', ['protein-bowl', 'garden-bowl'], require('../../assets/restaurants/green-table.webp')),
]

/** Supermarkets */
export const STORES: Restaurant[] = [
  make('fresh-basket', 'Fresh Basket', 'Fruit, Vegetables', 'Gidan Kwano', 4.7, '0.9 km', ['apple', 'banana', 'tomato', 'onion', 'potato'], require('../../assets/market/store-fresh.webp'), 'market'),
  make('corner-mart', 'Corner Mart', 'Rice, Staples, Bakery', 'Bosso', 4.6, '1.6 km', ['rice-bag', 'pasta', 'oil', 'bread', 'eggs'], require('../../assets/market/store-corner.webp'), 'market'),
  make('quick-shop', 'Quick Shop', 'Drinks, Snacks, Home', 'Tunga', 4.5, '2.2 km', ['juice', 'water', 'cookies', 'choc', 'soap'], require('../../assets/market/store-quick.webp'), 'market'),
]
export const SELLERS = [...RESTAURANTS, ...STORES]

export const restaurantById = (id: string) => SELLERS.find((r) => r.id === id)
/** Null for shared items, which any kitchen can make. */
export const kitchenOf = (mealId: string) =>
  SHARED.includes(mealId) ? null : (SELLERS.find((r) => r.menu.includes(mealId))?.id ?? null)
export const menuOf = (r: Restaurant) => r.menu.flatMap((id) => mealById(id) ?? [])

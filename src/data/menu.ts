import type { ImageSource } from 'expo-image'
import type { Option } from '../lib/pricing'
import { PRODUCTS } from './products'

/* DEMO DATA. Meals, prices, ratings and times are samples, not any restaurant's real menu. */

export interface Category {
  id: string
  name: string
  image: ImageSource
}

export interface Meal {
  id: string
  name: string
  category: string
  price: number
  /** Price before a sample discount, shown struck through. */
  was?: number
  rating: number
  minutes: string
  /** Pack size, for supermarket items. */
  unit?: string
  spicy?: boolean
  popular?: boolean
  description: string
  /** Cut-out on a transparent background, for cards. */
  image: ImageSource
  /** Full photo, for the detail screen. */
  photo: ImageSource
}

const cut = {
  jollof: require('../../assets/food/rice3.webp'),
  friedRice: require('../../assets/food/rice2.webp'),
  burger1: require('../../assets/food/burger1.webp'),
  burger3: require('../../assets/food/burger3.webp'),
  burger5: require('../../assets/food/burger5.webp'),
  chicken1: require('../../assets/food/chicken1.webp'),
  chicken3: require('../../assets/food/chicken3.webp'),
  pizza1: require('../../assets/food/pizza1.webp'),
  pizza3: require('../../assets/food/pizza3.webp'),
  shawarma2: require('../../assets/food/shawarma2.webp'),
  grill1: require('../../assets/food/grill1.webp'),
  swallow: require('../../assets/food/rice1.webp'),
  salad1: require('../../assets/food/salad1.webp'),
  salad2: require('../../assets/food/salad2.webp'),
  fries: require('../../assets/food/fries2.webp'),
  drink: require('../../assets/food/drink3.webp'),
}
export const CUTOUT = cut

export const CATEGORIES: Category[] = [
  { id: 'rice', name: 'Rice', image: cut.jollof },
  { id: 'burgers', name: 'Burgers', image: cut.burger1 },
  { id: 'chicken', name: 'Chicken', image: cut.chicken1 },
  { id: 'swallow', name: 'Swallow', image: cut.swallow },
  { id: 'pizza', name: 'Pizza', image: cut.pizza3 },
  { id: 'shawarma', name: 'Shawarma', image: cut.shawarma2 },
  { id: 'grill', name: 'Grill', image: cut.grill1 },
  { id: 'salads', name: 'Salads', image: cut.salad2 },
  { id: 'sides', name: 'Sides', image: cut.fries },
  { id: 'drinks', name: 'Drinks', image: cut.drink },
]

export const MEALS: Meal[] = [
  { id: 'jollof', name: 'Jollof Rice and Chicken Skewers', category: 'rice', price: 3500, rating: 4.9, minutes: '20-30 min', spicy: true, popular: true, description: 'Smoky party-style jollof rice topped with grilled chicken and pepper skewers.', image: cut.jollof, photo: require('../../assets/photo/rice3.webp') },
  { id: 'double-burger', name: 'Double Cheeseburger', category: 'burgers', price: 4200, was: 5250, rating: 4.8, minutes: '15-25 min', popular: true, description: 'Two beef patties with melted cheese, lettuce, tomato, onion and burger sauce in a toasted bun.', image: cut.burger1, photo: require('../../assets/photo/burger1.webp') },
  { id: 'spicy-chicken', name: 'Spicy Fried Chicken', category: 'chicken', price: 3800, was: 4750, rating: 4.7, minutes: '20-30 min', spicy: true, popular: true, description: 'Crunchy chicken in a hot, seasoned coating, served with a sweet chilli dip.', image: cut.chicken1, photo: require('../../assets/photo/chicken1.webp') },
  { id: 'flame-burger', name: 'Flame Beef Burger', category: 'burgers', price: 3900, rating: 4.6, minutes: '15-25 min', popular: true, description: 'Flame-grilled beef with beef bacon, cheese, tomato and crisp lettuce in a sesame bun.', image: cut.burger5, photo: require('../../assets/photo/burger5.webp') },
  { id: 'soup-swallow', name: 'Vegetable Soup and Swallow', category: 'swallow', price: 3000, rating: 4.8, minutes: '25-35 min', popular: true, description: 'Rich leafy vegetable soup with assorted protein and a smooth serving of swallow.', image: cut.swallow, photo: require('../../assets/photo/rice1.webp') },
  { id: 'fried-rice', name: 'Fried Rice', category: 'rice', price: 2800, rating: 4.6, minutes: '20-30 min', description: 'Stir-fried rice with peas, carrots and egg.', image: cut.friedRice, photo: require('../../assets/photo/rice2.webp') },
  { id: 'garden-burger', name: 'Garden Beef Burger', category: 'burgers', price: 3600, rating: 4.5, minutes: '15-25 min', description: 'A single beef patty with cheese and plenty of fresh lettuce, onion and tomato.', image: cut.burger3, photo: require('../../assets/photo/burger3.webp') },
  { id: 'chicken-strips', name: 'Crispy Chicken Strips', category: 'chicken', price: 3200, rating: 4.5, minutes: '15-25 min', description: 'Golden crumbed chicken strips with a creamy dip.', image: cut.chicken3, photo: require('../../assets/photo/chicken3.webp') },
  { id: 'margherita', name: 'Margherita Pizza', category: 'pizza', price: 5800, rating: 4.7, minutes: '25-35 min', popular: true, description: 'Tomato sauce, melted mozzarella and fresh basil on a blistered crust.', image: cut.pizza3, photo: require('../../assets/photo/pizza3.webp') },
  { id: 'chicken-pizza', name: 'Chicken Basil Pizza', category: 'pizza', price: 6500, rating: 4.6, minutes: '25-35 min', description: 'Tender chicken, mozzarella and basil on a thin crust.', image: cut.pizza1, photo: require('../../assets/photo/pizza1.webp') },
  { id: 'chicken-shawarma', name: 'Chicken Shawarma', category: 'shawarma', price: 2500, was: 3125, rating: 4.8, minutes: '10-20 min', popular: true, description: 'Seasoned chicken, crunchy vegetables and creamy sauce in a soft toasted wrap.', image: cut.shawarma2, photo: require('../../assets/photo/shawarma2.webp') },
  { id: 'beef-ribs', name: 'Barbecue Beef Ribs', category: 'grill', price: 7500, rating: 4.7, minutes: '30-40 min', description: 'Slow-cooked ribs glazed with barbecue sauce, with potato wedges and pickles.', image: cut.grill1, photo: require('../../assets/photo/grill1.webp') },
  { id: 'protein-bowl', name: 'Protein Salad Bowl', category: 'salads', price: 3200, rating: 4.4, minutes: '10-20 min', description: 'Chicken, egg, cucumber, tomato, sweetcorn and red cabbage.', image: cut.salad2, photo: require('../../assets/photo/salad2.webp') },
  { id: 'garden-bowl', name: 'Garden Bowl', category: 'salads', price: 2600, rating: 4.3, minutes: '10-20 min', description: 'Avocado, chickpeas, tomato, sweet potato and fresh leaves.', image: cut.salad1, photo: require('../../assets/photo/salad1.webp') },
  { id: 'fries', name: 'Golden Fries', category: 'sides', price: 1500, rating: 4.6, minutes: '10-15 min', description: 'Thick-cut potatoes fried until crisp and lightly salted.', image: cut.fries, photo: require('../../assets/photo/fries2.webp') },
  { id: 'iced-cola', name: 'Iced Cola with Lime', category: 'drinks', price: 900, rating: 4.5, minutes: '5-10 min', description: 'Chilled cola over ice with a slice of lime.', image: cut.drink, photo: require('../../assets/photo/drink3.webp') },
]

const FOOD_SIZES: Option[] = [
  { id: 'regular', name: 'Regular', price: 0 },
  { id: 'large', name: 'Large', price: 800 },
  { id: 'xl', name: 'X Large', price: 1500 },
]
const DRINK_SIZES: Option[] = [
  { id: 'regular', name: 'Regular', price: 0 },
  { id: 'large', name: 'Large', price: 300 },
]
const NAMES = {
  cheese: { id: 'cheese', name: 'Extra cheese', price: 500 },
  patty: { id: 'patty', name: 'Extra patty', price: 1200 },
  egg: { id: 'egg', name: 'Fried egg', price: 400 },
  plantain: { id: 'plantain', name: 'Fried plantain', price: 600 },
  chicken: { id: 'chicken', name: 'Extra chicken', price: 1500 },
  pepper: { id: 'pepper', name: 'Extra pepper sauce', price: 200 },
  ice: { id: 'ice', name: 'Extra ice', price: 0 },
} satisfies Record<string, Option>
const EXTRAS: Record<string, Option[]> = {
  rice: [NAMES.plantain, NAMES.chicken, NAMES.egg],
  burgers: [NAMES.cheese, NAMES.patty, NAMES.egg],
  swallow: [NAMES.chicken, NAMES.pepper],
  pizza: [NAMES.cheese, NAMES.chicken, NAMES.pepper],
  salads: [NAMES.chicken, NAMES.egg],
  drinks: [NAMES.ice],
}

/** Finds meals and supermarket items alike. */
export const mealById = (id: string) => MEALS.find((m) => m.id === id) ?? PRODUCTS.find((m) => m.id === id)
export const isProduct = (meal: Meal) => meal.category.startsWith('m-')
export const itemHref = (meal: Meal) => (isProduct(meal) ? `/market/product/${meal.id}` : `/meal/${meal.id}`)
export const sizesFor = (meal: Meal) => (isProduct(meal) ? [FOOD_SIZES[0]] : meal.category === 'drinks' ? DRINK_SIZES : FOOD_SIZES)
export const extrasFor = (meal: Meal) => isProduct(meal) ? [] : EXTRAS[meal.category] ?? [NAMES.cheese, NAMES.pepper]

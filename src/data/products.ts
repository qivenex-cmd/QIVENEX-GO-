import type { Category, Meal } from './menu'

/* DEMO DATA. Sample supermarket items and prices. They use the Meal shape so cart, checkout and tracking work unchanged. */
const p = (id: string, name: string, category: string, price: number, unit: string, photo: Meal['photo'], description: string, was?: number): Meal => ({
  id, name, category, price, was, unit, rating: 4.6, minutes: '15-25 min', description, image: photo, photo,
})

export const PRODUCTS: Meal[] = [
  p('apple', 'Red Apples', 'm-fresh', 2500, 'Pack of 6', require('../../assets/market/apple.webp'), 'Crisp, sweet red apples.'),
  p('banana', 'Ripe Bananas', 'm-fresh', 1200, 'One bunch', require('../../assets/market/banana.webp'), 'Ready to eat, or slice into breakfast.', 1500),
  p('tomato', 'Fresh Tomatoes', 'm-fresh', 1800, '1 kg', require('../../assets/market/tomato.webp'), 'Firm tomatoes for stew, salad and jollof.'),
  p('onion', 'Red Onions', 'm-fresh', 1500, '1 kg', require('../../assets/market/onion.webp'), 'The start of every good pot.'),
  p('potato', 'Irish Potatoes', 'm-fresh', 2200, '2 kg', require('../../assets/market/potato.webp'), 'Good for frying, boiling or roasting.'),
  p('rice-bag', 'Long Grain Rice', 'm-staples', 9500, '5 kg', require('../../assets/market/rice.webp'), 'Cooks fluffy and separate.', 10500),
  p('pasta', 'Spaghetti', 'm-staples', 1100, '500 g', require('../../assets/market/pasta.webp'), 'Quick dinner for the whole house.'),
  p('oil', 'Cooking Oil', 'm-staples', 4800, '1 litre', require('../../assets/market/oil.webp'), 'For frying, stews and dressings.'),
  p('bread', 'Bakery Bread', 'm-bakery', 1600, 'One loaf', require('../../assets/market/bread.webp'), 'Baked fresh with a good crust.'),
  p('eggs', 'Eggs', 'm-bakery', 3000, 'Half crate', require('../../assets/market/eggs.webp'), 'Large brown eggs.'),
  p('juice', 'Orange Juice', 'm-drinks', 1700, '1 litre', require('../../assets/market/juice.webp'), 'Chilled and not too sweet.'),
  p('water', 'Table Water', 'm-drinks', 1400, 'Pack of 12', require('../../assets/market/water.webp'), 'Keep a pack in the house.'),
  p('cookies', 'Chocolate Chip Cookies', 'm-snacks', 1300, '200 g', require('../../assets/market/cookies.webp'), 'Soft in the middle, crisp at the edge.', 1625),
  p('choc', 'Dark Chocolate', 'm-snacks', 1900, '100 g', require('../../assets/market/choc.webp'), 'Rich and slightly bitter.'),
  p('soap', 'Bath Soap', 'm-home', 900, 'Two bars', require('../../assets/market/soap.webp'), 'Gentle, lightly scented bars.'),
]
const img = (id: string) => PRODUCTS.find((x) => x.id === id)!.photo
export const AISLES: Category[] = [
  { id: 'm-fresh', name: 'Fruit and veg', image: img('tomato') },
  { id: 'm-staples', name: 'Rice and staples', image: img('rice-bag') },
  { id: 'm-bakery', name: 'Bread and eggs', image: img('bread') },
  { id: 'm-drinks', name: 'Drinks', image: img('juice') },
  { id: 'm-snacks', name: 'Snacks', image: img('cookies') },
  { id: 'm-home', name: 'Home and bath', image: img('soap') },
]
/** Each kit uses one store's items, so it arrives in one delivery. */
export const KITS = [
  { id: 'fruit-bowl', name: 'Fruit bowl', items: ['apple', 'banana'], steps: ['Wash the apples.', 'Slice the fruit into a bowl.', 'Eat straight away, or chill for 20 minutes.'] },
  { id: 'breakfast', name: 'Egg breakfast', items: ['bread', 'eggs', 'oil'], steps: ['Slice and toast the bread.', 'Beat the eggs with a pinch of salt.', 'Fry in a little hot oil until just set.'] },
  { id: 'movie-night', name: 'Film night', items: ['juice', 'cookies', 'choc'], steps: ['Chill the juice.', 'Break the chocolate into squares.', 'Share it all on one tray.'] },
]

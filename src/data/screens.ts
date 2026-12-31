import type { Role } from '../lib/orders'
import { ADMIN } from './specs/admin'
import { BARBER } from './specs/barber'
import { BARBING } from './specs/barbing'
import { CUSTOMER } from './specs/customer'
import { KITCHEN, SHOP } from './specs/kitchen'
import { MARKET } from './specs/market'
import { RIDER } from './specs/rider'
import { BOOKS } from './records'
import type { BusinessPortal } from './records/kind'
import type { Specs } from './spec'

type Entry = [name: string, href: string]
export interface ScreenGroup { title: string; role: Role; screens: Entry[] }
const forms = (base: string, specs: Specs): Entry[] => Object.entries(specs).map(([id, s]) => [s.title, `${base}/${id}`])
/** Each business book has a list, one entry and a form. */
const books = (portal: BusinessPortal): Entry[] => Object.entries(BOOKS[portal]).flatMap(([id, k]): Entry[] => [[k.title, `/${portal}/${id}`], [`${k.title}: details`, `/${portal}/${id}/s1`], [`Add ${k.one}`, `/${portal}/${id}/new`]])
const seller = (base: string, order: string, item: string, items: string): Entry[] => [
  ['Today', base], ['Orders', `${base}/orders`], ['Order details', `${base}/order/${order}`], [items, `${base}/menu`], ['Item details', `${base}/item/${item}`], ['Sales', `${base}/sales`], ['More', `${base}/more`],
]

/** Every different screen, once. Screens that repeat for each meal or order are listed with one example. */
export const SCREENS: ScreenGroup[] = [
  { title: 'Start and account', role: 'customer', screens: [
    ['Splash', '/'], ['Onboarding', '/onboarding'], ['Sign in', '/sign-in'], ['How will you use it?', '/join'], ['Female or male', '/about-you'], ['Where to start', '/start'], ['Create account', '/create-account'], ['Business details', '/join/kitchen'], ['Hairdresser details', '/join/hairdresser'], ['Business account', '/join/kitchen/account'], ['Portal ready', '/join/kitchen/ready'], ['Rider details', '/join/rider'], ['Profile', '/profile'], ['Notifications', '/notifications'], ['Addresses', '/addresses'],
    ['Wallet', '/wallet'], ['Wallet history', '/transactions'], ['About', '/info/about'], ['FAQ', '/info/faq'], ['Terms', '/info/terms'], ['Privacy policy', '/info/privacy'], ['Picture credits', '/info/credits'],
  ] },
  { title: 'Food', role: 'customer', screens: [
    ['Home', '/home'], ['Categories', '/categories'], ['Category', '/category/burgers'], ['Meal details', '/meal/double-burger'], ['Restaurants', '/restaurants'], ['Favourite restaurants', '/restaurants/favourites'], ['Restaurant', '/restaurant/bun-street'],
    ['Restaurant information', '/restaurant/bun-street/info'], ['Restaurant reviews', '/restaurant/bun-street/reviews'], ['Restaurant photos', '/restaurant/bun-street/gallery'], ['Near you map', '/nearby'], ['Offers', '/offers'], ['Popular meals', '/meals/popular'],
    ['Quick meals', '/meals/quick'], ['Meals under ₦3,000', '/meals/budget'], ['Spicy meals', '/meals/spicy'], ['Meal deals', '/meals/deals'], ['Surprise me', '/surprise'], ['Favourite meals', '/favourites'],
  ] },
  { title: 'Cart, payment and tracking', role: 'customer', screens: [
    ['Cart', '/cart'], ['Swipe to choose a vehicle', '/delivery-vehicle'], ['Checkout', '/checkout'], ['Placing order', '/processing'], ['Paystack payment', '/pay'], ['Order confirmed', '/order-placed/DEMO-S4'], ['Order not placed', '/payment-failed'], ['My orders', '/orders'], ['Order details', '/order/DEMO-S4'],
    ['Receipt', '/order/DEMO-S4/receipt'], ['Track order', '/track/DEMO-S4'], ['Your rider', '/rider-profile/DEMO-S4'], ['Rider chat', '/chat/DEMO-S4'], ['Rider call', '/call/DEMO-S4'], ['Delivery PIN', '/pin/DEMO-S4'],
  ] },
  { title: 'Customer settings and help', role: 'customer', screens: forms('', CUSTOMER) },
  { title: 'Supermarket', role: 'customer', screens: [
    ['Market home', '/market'], ['Aisles', '/market/aisles'], ['Aisle', '/market/aisle/m-fresh'], ['Search groceries', '/market/search'], ['Item details', '/market/product/rice-bag'], ['Supermarkets', '/market/stores'], ['Store', '/market/store/fresh-basket'],
    ['Store information', '/market/store/fresh-basket/info'], ['Store reviews', '/market/store/fresh-basket/reviews'], ['Store photos', '/market/store/fresh-basket/gallery'], ['Market cart', '/market/cart'], ['On offer', '/market/deals'], ['Under ₦1,500', '/market/budget'],
    ['Ready-made baskets', '/market/kits'], ['Basket details', '/market/kit/breakfast'], ['Shopping list', '/market/list'], ['Buy again', '/market/reorder'], ['Market favourites', '/market/favourites'], ['Market more', '/market/more'], ...forms('/market', MARKET),
  ] },
  { title: 'Haircut and hairdresser', role: 'customer', screens: [
    ['Hair home', '/barbing'], ['Barbershops and salons', '/barbing/shops'], ['Barbershop', '/barbing/shop/sharp-line'], ['Salon', '/barbing/shop/crown-braids'], ['Shop information', '/barbing/shop/sharp-line/info'], ['Shop reviews', '/barbing/shop/sharp-line/reviews'], ['Shop photos', '/barbing/shop/sharp-line/gallery'], ['Shops map', '/barbing/map'],
    ['Barbers and hairdressers', '/barbing/barbers'], ['Barber profile', '/barbing/barber/k1'], ['Hairdresser profile', '/barbing/barber/h3'], ['Search styles', '/barbing/services'], ['Haircut details', '/barbing/service/fade'], ['Hairstyle details', '/barbing/service/pattern-cornrows'], ['Styles by person', '/barbing/lookbook'], ['Book: service', '/barbing/book/service'], ['Book: barber', '/barbing/book/barber'],
    ['Book: time', '/barbing/book/time'], ['Book: place', '/barbing/book/place'], ['Book: check details', '/barbing/book/review'], ['Booking sent', '/barbing/booked/BOOK-S2'], ['My bookings', '/barbing/bookings'], ['Booking details', '/barbing/booking/BOOK-S2'],
    ['Move booking', '/barbing/reschedule/BOOK-S2'], ['Favourite shops', '/barbing/favourites'], ['Hair more', '/barbing/more'], ...forms('/barbing', BARBING),
  ] },
  { title: 'Restaurant portal', role: 'kitchen', screens: [...seller('/kitchen', 'DEMO-S1', 'double-burger', 'Menu'), ['Cooking board', '/kitchen/board'], ['Cook order', '/kitchen/cook/DEMO-S2'], ['Business profile', '/kitchen/profile'], ['Run the kitchen', '/kitchen/tools'], ...books('kitchen'), ...forms('/kitchen', KITCHEN)] },
  { title: 'Supermarket portal', role: 'shop', screens: [...seller('/shop', 'DEMO-S6', 'tomato', 'Stock'), ['Stock count', '/shop/stock-count'], ['Low stock', '/shop/low-stock'], ['Aisles', '/shop/aisles'], ['Aisle', '/shop/aisle/m-fresh'], ['Pack order', '/shop/pack/DEMO-S6'], ['Business profile', '/shop/profile'], ['Run the store', '/shop/tools'], ...books('shop'), ...forms('/shop', SHOP)] },
  { title: 'Barbershop and salon portal', role: 'barber', screens: [['Today', '/barber'], ['Bookings', '/barber/bookings'], ['Booking details', '/barber/booking/BOOK-S1'], ['Services', '/barber/services'], ['Calendar', '/barber/calendar'], ['Barbers', '/barber/team'], ['Earnings', '/barber/earnings'], ['More', '/barber/more'], ['Service details', '/barber/service/fade'], ['Barber details', '/barber/staff/k1'], ['Business profile', '/barber/profile'], ['Run the shop', '/barber/tools'], ...books('barber'), ...forms('/barber', BARBER)] },
  { title: 'Rider portal', role: 'rider', screens: [['Today', '/rider'], ['Jobs', '/rider/jobs'], ['Job details', '/rider/job/DEMO-S3'], ['Active delivery', '/rider/active/DEMO-S5'], ['Complete delivery', '/rider/complete/DEMO-S5'], ['Earnings', '/rider/earnings'], ['Past deliveries', '/rider/history'], ['More', '/rider/more'], ['Customer chat', '/rider/chat/DEMO-S5'], ['Pay breakdown', '/rider/pay/DEMO-S5'], ['Route plan', '/rider/plan'], ['My profile', '/rider/profile'], ['Bike and money', '/rider/tools'], ...books('rider'), ...forms('/rider', RIDER)] },
  { title: 'Admin portal', role: 'admin', screens: [['Overview', '/admin'], ['Orders', '/admin/orders'], ['Order details', '/admin/order/DEMO-S1'], ['Issues', '/admin/issues'], ['Issue details', '/admin/issue/I1'], ['Sellers', '/admin/sellers'], ['Seller details', '/admin/seller/bun-street'], ['Riders', '/admin/riders'], ['Rider details', '/admin/rider/r3'], ['Customers', '/admin/customers'], ['Hair bookings', '/admin/bookings'], ['Payments', '/admin/payments'], ['Reports', '/admin/reports'], ['Activity', '/admin/activity'], ['More', '/admin/more'], ['Live deliveries', '/admin/live'], ['Customer details', '/admin/customer/Demo%20customer%201'], ['Operations desk', '/admin/tools'], ...books('admin'), ...forms('/admin', ADMIN)] },
]
/** The admin portal is never listed in the app. */
export const LISTED = SCREENS.filter((g) => g.role !== 'admin')

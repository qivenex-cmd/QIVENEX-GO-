import AsyncStorage from '@react-native-async-storage/async-storage'
import type { ImageSource } from 'expo-image'
import { createContext, use, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { extrasFor, mealById, sizesFor } from '../data/menu'
import { settleChoice, type HairView } from '../lib/hair'
import { DEMO_ACCOUNTS, isAdminCode, isAdminLogin } from '../data/accounts'
import { BARBERS, barberById, HOME_VISIT_FEE, serviceById, shopById } from '../data/barbing'
import { START_RECORDS } from '../data/records'
import { kitchenOf, restaurantById } from '../data/restaurants'
import { vehicleById, type VehicleId } from '../data/vehicles'
import { cleanEmail, failed, OPEN, passwordKey, secondsLocked, type Account, type Guard } from '../lib/auth'
import { BOOKING_LABEL, canChange, nextBooking, slotTaken, type BookingStatus } from '../lib/bookings'
import { canAdvance, canCancel, isOpen, nextStage, STAGE_LABEL, type Role, type Stage } from '../lib/orders'
import { restorePhotos } from '../lib/photos'
import { pack, unpack } from '../lib/saved'
import { afterPacking, type Rec } from '../lib/records'
import { addBills, billsFor, DELIVERY_FEE, lineKey, naira, splitBySeller, totals, unitPrice, wholeQuantity, type BillTotals, type CartLine } from '../lib/pricing'

export interface Address { id: string; label: string; detail: string }
export type PaymentMethod = 'card' | 'transfer' | 'wallet' | 'paystack'
/** A Paystack payment that was started but not yet confirmed, and the cart it was for. */
export interface UnpaidPayment { reference: string; url: string; basket: string }
export interface Order {
  ref: string
  mine: boolean
  customer: string
  restaurantId: string
  lines: CartLine[]
  bill: BillTotals
  address: string
  payment: PaymentMethod
  /** Paystack's reference, when it was paid that way. */
  paymentRef?: string
  vehicle: VehicleId
  stage: Stage
  rider: string | null
  /** 0 at the kitchen, 1 at the customer's door. */
  ride: number
  pin: string
  /** Orders paid for together share the first one's reference. */
  batch?: string
}
export interface Rider { id: string; name: string; vehicle: VehicleId; status: 'active' | 'pending' | 'suspended'; trips: number }
export interface Notice { id: string; title: string; body: string; href?: string }
export interface Issue { id: string; topic: string; orderRef: string; detail: string; status: 'open' | 'resolved' }
export interface Transaction { id: string; label: string; amount: number }
export interface Booking {
  ref: string
  mine: boolean
  customer: string
  shopId: string
  barberId: string
  serviceId: string
  day: string
  time: string
  place: 'shop' | 'home'
  price: number
  status: BookingStatus
}
export type BookingDraft = Pick<Booking, 'shopId' | 'barberId' | 'serviceId' | 'day' | 'time' | 'place'>
type Value = string | string[] | boolean

export const MY_KITCHEN = 'bun-street'
export const MY_SHOP = 'fresh-basket'
export const MY_RIDER = 'r1'
/** Photos of people are filed by name, and photos of businesses by their id. */
export const personPhoto = (name: string) => `person:${name}`
export const CUSTOMER_PHOTO = 'customer'

/** Sides are sold by every restaurant, so the seller is part of what makes them one line. */
export const cartKey = (mealId: string, size: string, extras: string[], seller: string) => lineKey(mealId, size, extras) + (kitchenOf(mealId) ? '' : `|@${seller}`)
const line = (mealId: string, quantity: number): CartLine => ({ key: lineKey(mealId, 'regular', []), mealId, size: 'regular', extras: [], quantity })
const sample = (ref: string, customer: string, restaurantId: string, lines: CartLine[], stage: Stage, rider: string | null, vehicle: VehicleId, ride = 0): Order => {
  const subtotal = lines.reduce((n, l) => n + (mealById(l.mealId)?.price ?? 0) * l.quantity, 0)
  return { ref, mine: false, customer, restaurantId, lines, bill: totals(subtotal, false, DELIVERY_FEE + vehicleById(vehicle).extra), address: 'Sample address, Minna', payment: 'card', vehicle, stage, rider, ride, pin: '4821' }
}
const START = {
  orders: [
    sample('DEMO-S1', 'Demo customer 1', 'bun-street', [line('double-burger', 2), line('fries', 1)], 'placed', null, 'bike'),
    sample('DEMO-S2', 'Demo customer 2', 'bun-street', [line('flame-burger', 1)], 'preparing', null, 'bike'),
    sample('DEMO-S3', 'Demo customer 3', 'jollof-house', [line('jollof', 3)], 'ready', null, 'keke'),
    sample('DEMO-S4', 'Demo customer 4', 'clay-oven', [line('margherita', 1)], 'onway', 'r2', 'car', 0.4),
    sample('DEMO-S5', 'Demo customer 5', 'bun-street', [line('garden-burger', 2)], 'received', 'r1', 'bike', 1),
    sample('DEMO-S6', 'Demo customer 6', 'fresh-basket', [line('tomato', 2), line('onion', 1)], 'placed', null, 'bike'),
    sample('DEMO-S7', 'Demo customer 7', 'fresh-basket', [line('apple', 1), line('banana', 2)], 'received', 'r2', 'bike', 1),
  ] as Order[],
  bookings: [
    { ref: 'BOOK-S1', mine: false, customer: 'Demo customer 1', shopId: 'sharp-line', barberId: 'k1', serviceId: 'fade', day: 'Tomorrow', time: '10:00 AM', place: 'shop', price: 2500, status: 'requested' },
    { ref: 'BOOK-S2', mine: false, customer: 'Demo customer 2', shopId: 'sharp-line', barberId: 'k2', serviceId: 'beard', day: 'Tomorrow', time: '12:00 PM', place: 'shop', price: 1200, status: 'confirmed' },
    { ref: 'BOOK-S3', mine: false, customer: 'Demo customer 3', shopId: 'sharp-line', barberId: 'k1', serviceId: 'low-cut', day: 'Today', time: '9:00 AM', place: 'shop', price: 1500, status: 'done' },
    { ref: 'BOOK-S4', mine: false, customer: 'Demo customer 4', shopId: 'bloom-hair', barberId: 'h1', serviceId: 'box-braids', day: 'Tomorrow', time: '9:00 AM', place: 'shop', price: 12000, status: 'requested' },
    { ref: 'BOOK-S5', mine: false, customer: 'Demo customer 5', shopId: 'bloom-hair', barberId: 'h2', serviceId: 'twists', day: 'Tomorrow', time: '1:00 PM', place: 'shop', price: 10000, status: 'confirmed' },
    { ref: 'BOOK-S6', mine: false, customer: 'Demo customer 6', shopId: 'bloom-hair', barberId: 'h2', serviceId: 'bantu-knots', day: 'Today', time: '10:00 AM', place: 'shop', price: 3500, status: 'done' },
  ] as Booking[],
  riders: [
    { id: 'r1', name: 'Demo Rider 1', vehicle: 'bike', status: 'active', trips: 12 },
    { id: 'r2', name: 'Demo Rider 2', vehicle: 'car', status: 'active', trips: 8 },
    { id: 'r3', name: 'Demo Rider 3', vehicle: 'keke', status: 'pending', trips: 0 },
  ] as Rider[],
  /** Sample counts for the supermarket portal. */
  stock: { apple: 14, banana: 4, tomato: 12, onion: 3, potato: 9 } as Record<string, number>,
  issues: [{ id: 'I1', topic: 'Missing item', orderRef: 'DEMO-S5', detail: 'Sample issue: one drink was missing.', status: 'open' }] as Issue[],
  transactions: [{ id: 'T0', label: 'Sample opening balance', amount: 15000 }] as Transaction[],
  addresses: [
    { id: 'a1', label: 'Home', detail: 'Sample address, Gidan Kwano, Minna' },
    { id: 'a2', label: 'Work', detail: 'Sample office, Bosso Road, Minna' },
  ] as Address[],
}
const FIRST_DRAFT: BookingDraft = { shopId: 'sharp-line', barberId: 'k1', serviceId: 'fade', day: 'Tomorrow', time: '', place: 'shop' }
const draftFor = (view: HairView | null): BookingDraft => (view === 'women' ? settleChoice(FIRST_DRAFT, { shopId: 'bloom-hair' }, BARBERS) : FIRST_DRAFT)
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

/** What was saved on this phone last time. Anything missing uses its starting value. */
interface Saved {
  role?: Role | null; name?: string; cart?: CartLine[]; promo?: boolean; favourites?: string[]; favouriteRestaurants?: string[]
  addresses?: Address[]; addressId?: string; vehicle?: VehicleId; tip?: number; deliveryFee?: number; bookings?: Booking[]; draft?: BookingDraft
  hair?: HairView | null; mail?: string | null; salonId?: string; favouriteShops?: string[]; shoppingList?: string[]; orders?: Order[]; riders?: Rider[]
  issues?: Issue[]; transactions?: Transaction[]; notices?: Notice[]; log?: string[]; closed?: string[]; soldOut?: string[]
  photos?: Record<string, string>; stock?: Record<string, number>; records?: Record<string, Rec[]>; prices?: Record<string, number>
  liveBlur?: boolean; values?: Record<string, Value>; accounts?: Record<string, Account>; guard?: Guard; unpaid?: UnpaidPayment | null
  used?: string[]; counter?: number
}
const SAVE_KEY = 'qivenex-go'

/** Everything lives on this phone, so all the portals see the same orders and work with no internet. There is no backend. */
function useAppState(saved: Saved) {
  const [role, setRole] = useState<Role | null>(saved.role ?? null)
  const [name, setName] = useState(saved.name ?? 'Guest')
  const [cart, setCart] = useState<CartLine[]>(saved.cart ?? [])
  const [promo, setPromo] = useState(saved.promo ?? false)
  const [favourites, setFavourites] = useState<string[]>(saved.favourites ?? [])
  const [favouriteRestaurants, setFavouriteRestaurants] = useState<string[]>(saved.favouriteRestaurants ?? ['jollof-house', 'bun-street'])
  const [addresses, setAddresses] = useState(saved.addresses ?? START.addresses)
  const [addressId, setAddressId] = useState(saved.addressId ?? 'a1')
  const [vehicle, setVehicle] = useState<VehicleId>(saved.vehicle ?? 'bike')
  const [tip, setTip] = useState(saved.tip ?? 0)
  const [deliveryFee, setDeliveryFee] = useState(saved.deliveryFee ?? DELIVERY_FEE)
  const [bookings, setBookings] = useState(saved.bookings ?? START.bookings)
  const [draft, setDraft] = useState(saved.draft ?? FIRST_DRAFT)
  /** Which hair services the customer sees. Null until they say. */
  const [hair, setHairView] = useState<HairView | null>(saved.hair ?? null)
  /** The email signed in with, so choices stay with the account. */
  const [mail, setMail] = useState<string | null>(saved.mail ?? null)
  /** The barbershop or salon this business account runs. */
  const [salonId, setSalonId] = useState(saved.salonId ?? FIRST_DRAFT.shopId)
  const [favouriteShops, setFavouriteShops] = useState<string[]>(saved.favouriteShops ?? ['sharp-line', 'bloom-hair'])
  const [shoppingList, setShoppingList] = useState<string[]>(saved.shoppingList ?? [])
  const [orders, setOrders] = useState(saved.orders ?? START.orders)
  const [riders, setRiders] = useState(saved.riders ?? START.riders)
  const [issues, setIssues] = useState(saved.issues ?? START.issues)
  const [transactions, setTransactions] = useState(saved.transactions ?? START.transactions)
  const [notices, setNotices] = useState<Notice[]>(saved.notices ?? [])
  const [log, setLog] = useState<string[]>(saved.log ?? [])
  const [closed, setClosed] = useState<string[]>(saved.closed ?? [])
  const [soldOut, setSoldOut] = useState<string[]>(saved.soldOut ?? [])
  const [photos, setPhotos] = useState<Record<string, string>>(() => restorePhotos(saved.photos ?? {}))
  const [stock, setStock] = useState(saved.stock ?? START.stock)
  const [records, setRecords] = useState({ ...START_RECORDS, ...saved.records })
  const [prices, setPrices] = useState<Record<string, number>>(saved.prices ?? {})
  const [liveBlur, setLiveBlur] = useState(saved.liveBlur ?? true)
  const [values, setValues] = useState<Record<string, Value>>(saved.values ?? { online: true, promosOn: true })
  const [accounts, setAccounts] = useState({ ...DEMO_ACCOUNTS, ...saved.accounts })
  const [guard, setGuard] = useState(saved.guard ?? OPEN)
  /** Set between the password and the security code. Never saved. */
  const [pending, setPending] = useState<string | null>(null)
  const [unpaid, setUnpaid] = useState<UnpaidPayment | null>(saved.unpaid ?? null)
  /** Paystack references already turned into orders, so one payment can never place two. */
  const used = useRef(new Set<string>(saved.used))
  const counter = useRef(saved.counter ?? 0)
  const snapshot = { role, name, cart, promo, favourites, favouriteRestaurants, addresses, addressId, vehicle, tip, deliveryFee, bookings, draft, hair, mail, salonId, favouriteShops, shoppingList, orders, riders, issues, transactions, notices, log, closed, soldOut, photos, stock, records, prices, liveBlur, values, accounts, guard, unpaid }
  const latest = useRef(snapshot)
  // Saves shortly after a change, and at once when the app is left.
  const save = useRef(() => {})
  useEffect(() => {
    latest.current = snapshot
    save.current = () => {
      save.current = () => {}
      AsyncStorage.setItem(SAVE_KEY, pack({ ...latest.current, used: [...used.current], counter: counter.current }, new Date())).catch(() => {})
    }
    const later = setTimeout(() => save.current(), 500)
    return () => clearTimeout(later)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, name, cart, promo, favourites, favouriteRestaurants, addresses, addressId, vehicle, tip, deliveryFee, bookings, draft, hair, mail, salonId, favouriteShops, shoppingList, orders, riders, issues, transactions, notices, log, closed, soldOut, photos, stock, records, prices, liveBlur, values, accounts, guard, unpaid])
  useEffect(() => {
    const leaving = AppState.addEventListener('change', (s) => s !== 'active' && save.current())
    return () => leaving.remove()
  }, [])

  return useMemo(() => {
    const id = () => `N${++counter.current}`
    const priceOf = (mealId: string) => prices[mealId] ?? mealById(mealId)?.price ?? 0
    const linePrice = (l: CartLine) => {
      const meal = mealById(l.mealId)
      return meal ? unitPrice(priceOf(l.mealId), sizesFor(meal), extrasFor(meal), l.size, l.extras) : 0
    }
    const promoActive = promo && values.promosOn === true
    /** The cart as it will be ordered: one part per seller. */
    const parts = splitBySeller(cart)
    const bills = billsFor(parts.map((p) => p.lines.reduce((n, l) => n + linePrice(l) * l.quantity, 0)), promoActive, deliveryFee + vehicleById(vehicle).extra, tip)
    const bill = addBills(bills)
    const address = addresses.find((a) => a.id === addressId)
    const wallet = transactions.reduce((n, t) => n + t.amount, 0)
    const notify = (title: string, body: string, href?: string) => setNotices((n) => [{ id: id(), title, body, href }, ...n])
    const record = (entry: string) => setLog((l) => [entry, ...l].slice(0, 50))
    const transact = (label: string, amount: number) => setTransactions((t) => [{ id: id(), label, amount }, ...t])
    const patch = (ref: string, change: Partial<Order>) => setOrders((all) => all.map((o) => (o.ref === ref ? { ...o, ...change } : o)))
    const merge = (lines: CartLine[], l: CartLine) =>
      lines.some((x) => x.key === l.key)
        ? lines.map((x) => (x.key === l.key ? { ...x, quantity: wholeQuantity(x.quantity + l.quantity) } : x))
        : [...lines, l]
    /** An item at zero is sold out for customers until it is counted again. */
    const countStock = (counts: Record<string, number>) => {
      setStock((s) => ({ ...s, ...counts }))
      setSoldOut((list) => [...list.filter((x) => !(x in counts)), ...Object.keys(counts).filter((x) => counts[x] === 0)])
    }
    const servicePrice = (sid: string) => prices[sid] ?? serviceById(sid)?.price ?? 0
    const cancel = (ref: string, reason: string) => {
      const order = orders.find((o) => o.ref === ref)
      if (!order || !isOpen(order.stage)) return
      patch(ref, { stage: 'cancelled' })
      if (order.mine) {
        transact(`Refund for ${ref}`, order.bill.total)
        notify(`Order ${ref} cancelled`, `${reason} The demo refund is in your wallet.`, `/order/${ref}`)
      }
      record(`${ref} cancelled. ${reason}`)
    }

    return {
      role, setRole, name, setName, cart, parts, promo: promoActive, setPromo, favourites, favouriteRestaurants, addresses, addressId,
      setAddressId, address, vehicle, setVehicle, tip, setTip, deliveryFee, orders, riders, issues, transactions, notices, log, closed,
      soldOut, liveBlur, setLiveBlur, values, bill, wallet, priceOf, linePrice, notify, transact, cancel,
      unpaid, setUnpaid, hair, salon: shopById(salonId)!, bookings, draft, favouriteShops, shoppingList, servicePrice, stock, records, photos,
      /** Null goes back to the sample picture. */
      setPhoto: (key: string, uri: string | null) => setPhotos(({ [key]: _, ...rest }) => (uri ? { ...rest, [key]: uri } : rest)),
      /** The uploaded photo of a business, or its sample one. */
      photoOf: (business: { id: string; photo: ImageSource }): ImageSource => (photos[business.id] ? { uri: photos[business.id] } : business.photo),
      setStock(itemId: string, count: number) {
        countStock({ [itemId]: Math.max(0, count) })
        record(`${mealById(itemId)?.name} counted: ${Math.max(0, count)}`)
      },
      /** Adds an entry to a business's book, or replaces the one with the same id. */
      saveRecord(book: string, entry: Omit<Rec, 'id'> & { id?: string }) {
        const saved: Rec = { ...entry, id: entry.id ?? id() }
        setRecords((all) => {
          const list = all[book] ?? []
          return { ...all, [book]: list.some((r) => r.id === saved.id) ? list.map((r) => (r.id === saved.id ? saved : r)) : [saved, ...list] }
        })
        return saved.id
      },
      removeRecord: (book: string, rid: string) => setRecords((all) => ({ ...all, [book]: (all[book] ?? []).filter((r) => r.id !== rid) })),
      draftPrice: servicePrice(draft.serviceId) + (draft.place === 'home' ? HOME_VISIT_FEE : 0),
      myBookings: bookings.filter((b) => b.mine),
      updateDraft: (change: Partial<BookingDraft>) => setDraft((d) => settleChoice(d, change, BARBERS)),
      /** Remembered with the account when someone is signed in. */
      setHair(view: HairView) {
        setHairView(view)
        setDraft(draftFor(view))
        if (mail) setAccounts((a) => ({ ...a, [mail]: { ...a[mail], hair: view } }))
      },
      toggleShop: (sid: string) => setFavouriteShops((f) => toggle(f, sid)),
      toggleListItem: (pid: string) => setShoppingList((l) => toggle(l, pid)),
      /** Returns the booking reference, or null if the time has gone. */
      book() {
        if (!draft.time || closed.includes(draft.shopId) || slotTaken(bookings, draft.barberId, draft.day, draft.time)) return null
        const ref = `BOOK-${String(bookings.filter((b) => b.mine).length + 1).padStart(4, '0')}`
        setBookings((all) => [{ ...draft, ref, mine: true, customer: name, price: servicePrice(draft.serviceId) + (draft.place === 'home' ? HOME_VISIT_FEE : 0), status: 'requested' }, ...all])
        notify(`Booking ${ref} sent`, `${shopById(draft.shopId)?.name}, ${draft.day} at ${draft.time}`, `/barbing/booking/${ref}`)
        record(`${ref} requested by ${name}`)
        setDraft((d) => ({ ...d, time: '' }))
        return ref
      },
      advanceBooking(ref: string) {
        const b = bookings.find((x) => x.ref === ref)
        const next = b && nextBooking(b.status)
        if (!b || !next) return
        setBookings((all) => all.map((x) => (x.ref === ref ? { ...x, status: next } : x)))
        if (b.mine) notify(`${ref}: ${BOOKING_LABEL[next].toLowerCase()}`, `With ${barberById(b.barberId)?.name}`, `/barbing/booking/${ref}`)
        record(`${ref}: ${BOOKING_LABEL[next].toLowerCase()}`)
      },
      cancelBooking(ref: string, by: string) {
        const b = bookings.find((x) => x.ref === ref)
        if (!b || !canChange(b.status)) return false
        setBookings((all) => all.map((x) => (x.ref === ref ? { ...x, status: 'cancelled' } : x)))
        if (b.mine) notify(`${ref} cancelled`, `Cancelled by ${by}.`, `/barbing/booking/${ref}`)
        record(`${ref} cancelled by ${by}`)
        return true
      },
      /** A moved booking needs the shop to accept it again. */
      moveBooking(ref: string, day: string, time: string) {
        const b = bookings.find((x) => x.ref === ref)
        if (!b || !canChange(b.status) || slotTaken(bookings, b.barberId, day, time)) return false
        setBookings((all) => all.map((x) => (x.ref === ref ? { ...x, day, time, status: 'requested' } : x)))
        record(`${ref} moved to ${day} at ${time}`)
        return true
      },
      myOrders: orders.filter((o) => o.mine),
      count: cart.reduce((n, l) => n + l.quantity, 0),
      setValue: (key: string, value: Value) => setValues((v) => ({ ...v, [key]: value })),

      /** Returns false when the item is finished. Checkout explains if a seller is closed. Any number of sellers can share a cart. */
      addToCart(mealId: string, size = 'regular', extras: string[] = [], quantity = 1, from?: string) {
        const seller = kitchenOf(mealId) ?? from ?? cart.at(-1)?.seller ?? MY_KITCHEN
        if (soldOut.includes(mealId)) return false
        setCart((lines) => merge(lines, { key: cartKey(mealId, size, extras, seller), mealId, size, extras, quantity, seller }))
        return true
      },
      /** A quantity below one removes the line. */
      setQuantity: (key: string, quantity: number) =>
        setCart((lines) => (quantity < 1 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, quantity: wholeQuantity(quantity) } : l)))),
      toggleFavourite: (mealId: string) => setFavourites((f) => toggle(f, mealId)),
      toggleRestaurant: (rid: string) => setFavouriteRestaurants((f) => toggle(f, rid)),
      addAddress(label: string, detail: string) {
        const aid = id()
        setAddresses((a) => [...a, { id: aid, label, detail }])
        setAddressId(aid)
      },
      removeAddress(aid: string) {
        const rest = addresses.filter((a) => a.id !== aid)
        setAddresses(rest)
        if (aid === addressId) setAddressId(rest[0]?.id ?? '')
      },
      /** Places one order per seller. Returns the first reference, or null if it could not be placed. */
      placeOrder(payment: PaymentMethod, paymentRef?: string) {
        if (!address || !cart.length || (payment === 'wallet' && wallet < bill.total)) return null
        // Once money is taken the order goes ahead, even if a seller has just paused.
        if (paymentRef ? used.current.has(paymentRef) : parts.some((p) => closed.includes(p.seller))) return null
        if (paymentRef) used.current.add(paymentRef)
        const before = orders.filter((o) => o.mine).length
        const batch = `DEMO-${String(before + 1).padStart(4, '0')}`
        const placed = parts.map((p, i): Order => {
          const n = before + 1 + i
          return { ref: `DEMO-${String(n).padStart(4, '0')}`, batch, mine: true, customer: String(values.giftName || name), restaurantId: p.seller, lines: p.lines, bill: bills[i], address: address.label, payment, paymentRef, vehicle, stage: 'placed', rider: null, ride: 0, pin: String(1000 + ((n * 2741) % 9000)) }
        })
        setOrders((all) => [...placed, ...all])
        for (const o of placed) {
          if (payment === 'wallet') transact(`Order ${o.ref}`, -o.bill.total)
          notify(`Order ${o.ref} placed`, `${restaurantById(o.restaurantId)?.name}. Tap to follow it.`, `/track/${o.ref}`)
          record(`${o.ref} placed by ${name}, ${naira(o.bill.total)}`)
        }
        setCart([])
        setPromo(false)
        setTip(0)
        setValues((v) => ({ ...v, giftName: '' }))
        return batch
      },
      advance(ref: string, by: string) {
        const order = orders.find((o) => o.ref === ref)
        const next = order && nextStage(order.stage)
        if (!order || !next || !canAdvance(order.stage, order.rider)) return
        patch(ref, { stage: next, ...(next === 'arrived' || next === 'received' ? { ride: 1 } : {}) })
        if (next === 'ready' && order.restaurantId === MY_SHOP) {
          const used: Record<string, number> = {}
          for (const l of order.lines) used[l.mealId] = (used[l.mealId] ?? 0) + l.quantity
          countStock(Object.fromEntries(Object.entries(used).map(([item, n]) => [item, afterPacking(stock[item] ?? 0, n)])))
        }
        if (order.mine) notify(`${ref}: ${STAGE_LABEL[next].toLowerCase()}`, 'Tap to follow it.', `/track/${ref}`)
        if (next === 'received' && order.rider) setRiders((all) => all.map((r) => (r.id === order.rider ? { ...r, trips: r.trips + 1 } : r)))
        record(`${ref}: ${STAGE_LABEL[next].toLowerCase()} (${by})`)
      },
      setRide: (ref: string, ride: number) => patch(ref, { ride: Math.min(1, ride) }),
      assignRider(ref: string, rider: string | null) {
        patch(ref, { rider })
        record(`${ref}: ${rider ? `${riders.find((r) => r.id === rider)?.name} assigned` : 'rider removed'}`)
      },
      cancelMine(ref: string, reason: string) {
        const order = orders.find((o) => o.ref === ref)
        if (!order || !canCancel(order.stage)) return false
        cancel(ref, reason)
        return true
      },
      setRiderStatus(rid: string, status: Rider['status']) {
        setRiders((all) => all.map((r) => (r.id === rid ? { ...r, status } : r)))
        record(`${riders.find((r) => r.id === rid)?.name} is now ${status}`)
      },
      setRiderVehicle: (rid: string, v: VehicleId) => setRiders((all) => all.map((r) => (r.id === rid ? { ...r, vehicle: v } : r))),
      toggleClosed(rid: string, by: string) {
        setClosed((c) => toggle(c, rid))
        record(`${restaurantById(rid)?.name ?? shopById(rid)?.name} ${closed.includes(rid) ? 'opened' : 'paused'} (${by})`)
      },
      toggleSoldOut: (mealId: string) => setSoldOut((s) => toggle(s, mealId)),
      setPrice(mealId: string, price: number) {
        setPrices((p) => ({ ...p, [mealId]: price }))
        record(`${mealById(mealId)?.name ?? serviceById(mealId)?.name} price set to ${naira(price)}`)
      },
      setDeliveryFee(fee: number) {
        setDeliveryFee(fee)
        record(`Delivery fee set to ${naira(fee)}`)
      },
      reportIssue(topic: string, orderRef: string, detail: string) {
        setIssues((all) => [{ id: id(), topic, orderRef, detail, status: 'open' }, ...all])
        record(`Issue reported on ${orderRef || 'no order'}: ${topic}`)
      },
      resolveIssue(iid: string, refund: boolean) {
        const issue = issues.find((i) => i.id === iid)
        if (!issue || issue.status === 'resolved') return
        setIssues((all) => all.map((i) => (i.id === iid ? { ...i, status: 'resolved' } : i)))
        const order = orders.find((o) => o.ref === issue.orderRef)
        if (order?.mine) {
          if (refund) transact(`Refund for ${order.ref}`, order.bill.total)
          notify('Your report is resolved', refund ? 'The demo refund is in your wallet.' : 'Support has closed your report.', '/wallet')
        }
        record(`${issue.topic} on ${issue.orderRef || 'no order'} resolved${refund ? ' with refund' : ''}`)
      },
      pending: pending !== null,
      /** Seconds left on the lock, after too many wrong tries. */
      locked: () => secondsLocked(guard, Date.now()),
      /** One sign-in page for everyone. The account decides which portal opens. */
      signIn(email: string, password: string): Role | 'code' | null {
        if (secondsLocked(guard, Date.now())) return null
        if (isAdminLogin(email, password)) {
          setPending(password)
          return 'code'
        }
        const account = Object.hasOwn(accounts, cleanEmail(email)) ? accounts[cleanEmail(email)] : undefined
        if (!account || account.key !== passwordKey(email, password)) {
          setGuard((g) => failed(g, Date.now()))
          return null
        }
        setGuard(OPEN)
        setRole(account.role)
        setMail(cleanEmail(email))
        if (account.role === 'customer') {
          setName(account.name)
          const view = account.hair ?? hair
          setHairView(view)
          setDraft(draftFor(view))
        }
        if (account.shop) setSalonId(account.shop)
        return account.role
      },
      verifyCode(code: string) {
        if (pending === null || secondsLocked(guard, Date.now())) return false
        if (!isAdminCode(pending, code)) {
          setGuard((g) => failed(g, Date.now()))
          return false
        }
        setPending(null)
        setGuard(OPEN)
        setRole('admin')
        record('Admin signed in')
        return true
      },
      cancelCode: () => setPending(null),
      /** Returns false when the email is already used. */
      register(accountRole: Account['role'], accountName: string, email: string, password: string, more: Pick<Account, 'hair' | 'shop'> = {}) {
        const address = cleanEmail(email)
        if (Object.hasOwn(accounts, address)) return false
        setAccounts((a) => ({ ...a, [address]: { ...more, role: accountRole, name: accountName, key: passwordKey(address, password) } }))
        setRole(accountRole)
        setMail(address)
        if (more.shop) setSalonId(more.shop)
        if (accountRole === 'customer') setName(accountName)
        record(`New ${accountRole} account`)
        return true
      },
      signOut() {
        setPending(null)
        setRole(null)
        setName('Guest')
        setMail(null)
        setHairView(null)
        setDraft(FIRST_DRAFT)
        // The next person on this phone must not see the last one's face.
        setPhotos(({ [CUSTOMER_PHOTO]: _, ...rest }) => rest)
      },
      resetDemo() {
        setPhotos({}); setStock(START.stock); setRecords(START_RECORDS)
        setBookings(START.bookings); setFavouriteShops(['sharp-line', 'bloom-hair']); setShoppingList([])
        setCart([]); setPromo(false); setTip(0); setVehicle('bike'); setFavourites([]); setFavouriteRestaurants(['jollof-house', 'bun-street'])
        setAddresses(START.addresses); setAddressId('a1'); setOrders(START.orders); setRiders(START.riders); setIssues(START.issues)
        setTransactions(START.transactions); setNotices([]); setLog([]); setClosed([]); setSoldOut([]); setPrices({}); setDeliveryFee(DELIVERY_FEE)
        setValues({ online: true, promosOn: true })
      },
    }
  }, [unpaid, hair, mail, salonId, role, name, cart, promo, favourites, favouriteRestaurants, addresses, addressId, vehicle, tip, deliveryFee, orders, riders, issues, transactions, notices, log, closed, soldOut, prices, liveBlur, values, bookings, draft, favouriteShops, shoppingList, accounts, guard, pending, stock, records, photos])
}

export type App = ReturnType<typeof useAppState>
const Context = createContext<App | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved | null>(null)
  useEffect(() => {
    AsyncStorage.getItem(SAVE_KEY).then((text) => setSaved((unpack(text, new Date()) as Saved | null) ?? {}), () => setSaved({}))
  }, [])
  return saved && <Loaded saved={saved}>{children}</Loaded>
}

function Loaded({ saved, children }: { saved: Saved; children: ReactNode }) {
  return <Context value={useAppState(saved)}>{children}</Context>
}

export function useApp() {
  const value = use(Context)
  if (!value) throw new Error('useApp must be used inside AppProvider')
  return value
}

import { naira } from '../../lib/pricing'
import { MY_KITCHEN, MY_SHOP, type App } from '../../state/app'
import { mealById } from '../menu'
import { restaurantById } from '../restaurants'
import type { Specs } from '../spec'

const str = (v: unknown) => String(v ?? '').trim()
export const sellerSales = (app: App, sellerId: string) => app.orders.filter((o) => o.restaurantId === sellerId && o.stage === 'received').reduce((n, o) => n + o.bill.subtotal, 0)

/** Restaurants and supermarkets run the same way, so one set of screens serves both. */
const sellerSpecs = (sellerId: string, base: '/kitchen' | '/shop'): Specs => {
  const market = base === '/shop'
  const seller = restaurantById(sellerId)!
  const items = () => seller.menu
  const byName = (name: string) => items().find((id) => mealById(id)?.name === name)
  /** Keeps the two sellers' saved choices apart. */
  const k = (key: string) => (market ? `shop-${key}` : key)
  return {
  'edit-price': {
    title: 'Change a price',
    blocks: (app) => [{ t: 'facts', rows: items().map((id) => [mealById(id)!.name, naira(app.priceOf(id))]) }, { t: 'pick', key: k('priceItem'), label: 'Item', options: items().map((id) => mealById(id)!.name), required: true }, { t: 'field', key: k('newPrice'), label: 'New price in naira', icon: 'pricetag-outline', rule: 'amount' }],
    action: { label: 'Save price', run: (app, v) => { const id = byName(str(v[k('priceItem')])); if (!id) return 'Choose a meal.'; app.setPrice(id, Number(v[k('newPrice')])) }, done: ['Price updated', 'Customers see it straight away.'], next: `${base}/menu` },
  },
  'request-item': {
    title: market ? 'Add an item' : 'Add a meal',
    blocks: [{ t: 'text', body: `${market ? 'New items need' : 'New meals need'} a photo and a check by admin, so this sends a request.` }, { t: 'field', key: k('itemName'), label: 'Name', icon: 'restaurant-outline' }, { t: 'field', key: k('itemPrice'), label: 'Price in naira', icon: 'pricetag-outline', rule: 'amount' }, { t: 'field', key: k('itemAbout'), label: 'Description' }],
    action: { label: 'Send for approval', run: (app, v) => app.reportIssue('New item request', '', `${str(v[k('itemName')])}, ${naira(Number(v[k('itemPrice')]))}. ${str(v[k('itemAbout')])}`), done: ['Request sent', 'Admin can see it under Issues.'], next: `${base}/menu` },
  },
  hours: {
    title: 'Opening hours',
    blocks: [{ t: 'pick', key: k('openDays'), label: 'Open on', options: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], multi: true }, { t: 'pick', key: k('openFrom'), label: 'Open from', options: ['8:00 AM', '9:00 AM', '10:00 AM', '12:00 PM'] }, { t: 'pick', key: k('openTo'), label: 'Close at', options: ['8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM'] }],
    action: { label: 'Save hours', run: (_, v) => (v[k('openDays')]?.toString() ? undefined : 'Choose at least one day.') },
  },
  'prep-time': {
    title: market ? 'Packing time' : 'Preparation time',
    blocks: [{ t: 'text', body: 'How long do most orders take right now?' }, { t: 'pick', key: k('prepTime'), options: ['10 min', '15 min', '20 min', '30 min', '45 min'], required: true }],
    action: { label: 'Save time' },
  },
  delay: {
    title: 'Report a delay',
    blocks: (app) => {
      const refs = app.orders.filter((o) => o.restaurantId === sellerId && (o.stage === 'placed' || o.stage === 'preparing')).map((o) => o.ref)
      return [refs.length ? { t: 'pick', key: k('delayOrder'), label: 'Order', options: refs, required: true } : { t: 'text', body: 'No orders are waiting on you.' }, { t: 'pick', key: k('delayTime'), label: 'Extra time', options: ['10 min', '20 min', '30 min'], required: true }]
    },
    action: {
      label: 'Tell the customer',
      run: (app, v) => { const o = app.orders.find((x) => x.ref === v[k('delayOrder')]); if (!o) return 'Choose an order.'; if (o.mine) app.notify(`${o.ref} needs ${str(v[k('delayTime')])} more`, `${seller.name} is running late.`, `/track/${o.ref}`) },
      done: ['Delay recorded', 'If this is an order you placed as a customer, it now shows in their notifications.'],
    },
  },
  staff: {
    title: 'Staff access',
    blocks: (app) => [{ t: 'facts', rows: [['Demo owner', 'Full access'], ...(app.values[k('staffName')] ? [[str(app.values[k('staffName')]), str(app.values[k('staffRole')])] as [string, string]] : [])] }, { t: 'field', key: k('staffName'), label: 'Name', icon: 'person-outline', keep: true }, { t: 'pick', key: k('staffRole'), label: 'Can do', options: ['Orders only', 'Orders and menu', 'Full access'], required: true }],
    action: { label: 'Add staff', done: ['Staff added', 'They appear in the list. No invite is sent.'], next: `${base}/more` },
  },
  payouts: {
    title: 'Payouts',
    blocks: (app) => [{ t: 'facts', rows: [['Completed sales (sample)', naira(sellerSales(app, sellerId))], ['Commission', 'Not decided'], ['Next payout', 'Not scheduled']] }, { t: 'text', body: 'Payout dates and any commission must be agreed by the business. Nothing is assumed here.' }, { t: 'links', items: [{ icon: 'help-buoy', label: 'Ask about a payout', href: `${base}/support` }] }],
  },
  offer: {
    title: 'Run an offer',
    blocks: [{ t: 'pick', key: k('offerKind'), label: 'Offer', options: ['10% off', '20% off', 'Free drink'], required: true }, { t: 'pick', key: k('offerDays'), label: 'For', options: ['Today', 'This weekend', 'One week'], required: true }],
    action: { label: 'Ask admin to approve', run: (app, v) => app.reportIssue('Offer request', '', `${seller.name}: ${str(v[k('offerKind')])}, ${str(v[k('offerDays')])}`), done: ['Offer sent', 'Admin can see it under Issues.'], next: `${base}/more` },
  },
  'reply-review': {
    title: 'Reply to reviews',
    blocks: (app) => [app.values.review ? { t: 'facts', rows: [['Customer review', str(app.values.review)]] } : { t: 'text', body: 'Sample review: “Hot and well packed.” Reviews you write as a customer also show here.' }, { t: 'field', key: 'reviewReply', label: 'Your reply', icon: 'chatbubble-outline', keep: true }],
    action: { label: 'Post reply', done: ['Reply posted', 'Customers see it on your reviews page.'], next: `${base}/more` },
  },
  alerts: {
    title: 'Order alerts',
    blocks: [{ t: 'text', body: 'Sound and phone alerts need a push service, which is not connected.' }, { t: 'toggle', key: k('kNew'), label: 'New orders' }, { t: 'toggle', key: k('kRider'), label: 'Rider arriving' }, { t: 'toggle', key: k('kDaily'), label: 'Daily summary' }],
  },
  support: {
    title: 'Seller support',
    blocks: [{ t: 'field', key: k('kSupport'), label: 'What do you need help with?' }],
    action: { label: 'Send to admin', run: (app, v) => app.reportIssue('Seller support', '', str(v[k('kSupport')])), done: ['Message sent', 'Admin can see it under Issues.'], next: `${base}/more` },
  },
}
}

export const KITCHEN = sellerSpecs(MY_KITCHEN, '/kitchen')
export const SHOP = sellerSpecs(MY_SHOP, '/shop')

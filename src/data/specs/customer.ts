import { Share } from 'react-native'
import { APP_NAME } from '../../config'
import { isOpen } from '../../lib/orders'
import { naira, PROMO } from '../../lib/pricing'
import type { App } from '../../state/app'
import type { Block, Specs } from '../spec'

const DEMO_ONLY: Block = { t: 'text', body: 'Demo only. Nothing you enter leaves this phone.' }
const str = (v: unknown) => String(v ?? '').trim()
/** Lets the person choose which of their orders a form is about. */
const orderPick = (app: App, open?: boolean): Block => {
  const refs = app.myOrders.filter((o) => !open || isOpen(o.stage)).map((o) => o.ref)
  return refs.length
    ? { t: 'pick', key: 'aboutOrder', label: 'Which order?', options: refs, required: true }
    : { t: 'text', body: open ? 'You have no open orders. Place one first.' : 'You have no orders yet. Place one first.' }
}
const spend = (app: App, raw: unknown, label: string) => {
  const amount = Number(raw)
  if (amount > app.wallet) return `Your wallet has ${naira(app.wallet)}. Enter a smaller amount.`
  app.transact(label, -amount)
}

export const CUSTOMER: Specs = {
  'forgot-password': {
    title: 'Forgot password',
    blocks: [{ t: 'text', body: 'Enter your email to get a reset code. This demo does not send one: the code is 1234.' }, { t: 'field', key: 'resetEmail', label: 'Email address', icon: 'mail-outline', rule: 'email' }],
    action: { label: 'Continue', next: '/verify-code' },
  },
  'verify-code': {
    title: 'Enter code',
    blocks: [{ t: 'text', body: 'Enter the demo code, 1234.' }, { t: 'field', key: 'code', label: 'Code', icon: 'keypad-outline' }],
    action: { label: 'Verify', run: (_, v) => (str(v.code) === '1234' ? undefined : 'That code is not right. Use 1234.'), next: '/new-password' },
  },
  'new-password': {
    title: 'New password',
    blocks: [{ t: 'text', body: 'Please do not use a real password.' }, { t: 'field', key: 'pw1', label: 'New password', icon: 'lock-closed-outline', rule: 'password' }, { t: 'field', key: 'pw2', label: 'Repeat password', icon: 'lock-closed-outline', rule: 'password' }],
    action: { label: 'Save password', run: (_, v) => (v.pw1 === v.pw2 ? undefined : 'The passwords do not match.'), done: ['End of the demo steps', 'Your password was not changed. Real resets need an email service.'], next: '/sign-in' },
  },
  'food-preferences': {
    title: 'What do you like?',
    blocks: [{ t: 'text', body: 'Choose as many as you want. We show these first on Home.' }, { t: 'pick', key: 'likes', options: ['Rice', 'Burgers', 'Chicken', 'Swallow', 'Pizza', 'Shawarma', 'Grill', 'Salads'], multi: true }],
    action: { label: 'Save and continue', next: '/restaurants/favourites' },
  },
  schedule: {
    title: 'Delivery time',
    blocks: [{ t: 'pick', key: 'when', label: 'When should it arrive?', options: ['As soon as possible', 'In 1 hour', 'In 2 hours', 'This evening'], required: true }],
    action: { label: 'Save time' },
  },
  'delivery-note': {
    title: 'Delivery note',
    blocks: [{ t: 'pick', key: 'handover', label: 'How should the rider hand it over?', options: ['Meet at the door', 'Meet at the gate', 'Leave with security'] }, { t: 'field', key: 'landmark', label: 'Landmark (optional)', icon: 'flag-outline', rule: 'optional', keep: true, placeholder: 'Near the blue gate' }],
    action: { label: 'Save note' },
  },
  'kitchen-note': {
    title: 'Note to the kitchen',
    blocks: [{ t: 'pick', key: 'spice', label: 'Pepper level', options: ['No pepper', 'Mild', 'Normal', 'Extra hot'] }, { t: 'toggle', key: 'cutlery', label: 'Include cutlery', hint: 'Leave off to reduce waste' }, { t: 'field', key: 'kitchenNote', label: 'Anything else? (optional)', rule: 'optional', keep: true }],
    action: { label: 'Save note' },
  },
  tip: {
    title: 'Tip your rider',
    blocks: [{ t: 'text', body: 'Tips are optional. In this demo the whole tip goes to the rider.' }, { t: 'pick', key: 'tipChoice', options: ['No tip', '₦200', '₦500', '₦1,000'], required: true }],
    action: { label: 'Save tip', run: (app, v) => app.setTip(Number(str(v.tipChoice).replace(/\D/g, ''))) },
  },
  'promo-codes': {
    title: 'Promo codes',
    blocks: (app) => [
      { t: 'facts', rows: [[PROMO.code, app.values.promosOn ? '20% off food' : 'Paused by admin']] },
      { t: 'text', body: app.promo ? 'This code is applied to your cart.' : 'Apply it here, or type it in your cart.' },
    ],
    action: { label: `Apply ${PROMO.code}`, run: (app) => (app.values.promosOn ? app.setPromo(true) : 'Promo codes are paused right now.'), done: ['Code applied', '20% comes off the food in your cart.'], next: '/cart' },
  },
  'gift-order': {
    title: 'Send as a gift',
    blocks: [DEMO_ONLY, { t: 'field', key: 'giftName', label: 'Their name', icon: 'person-outline', keep: true }, { t: 'field', key: 'giftPhone', label: 'Their phone', icon: 'call-outline', rule: 'phone', placeholder: '0800 000 0000' }, { t: 'field', key: 'giftMessage', label: 'Message (optional)', icon: 'heart-outline', rule: 'optional' }],
    action: { label: 'Save gift details', done: ['Gift details saved', 'Your next order will show their name.'], next: '/cart' },
  },
  'add-address': {
    title: 'Add address',
    blocks: [{ t: 'text', body: 'Demo only. A made-up address is fine.' }, { t: 'field', key: 'addressName', label: 'Name', icon: 'bookmark-outline', placeholder: 'Hostel' }, { t: 'field', key: 'addressDetail', label: 'Address', icon: 'location-outline', placeholder: 'Street or landmark' }],
    action: { label: 'Save address', run: (app, v) => app.addAddress(str(v.addressName), str(v.addressDetail)) },
  },
  'cancel-order': {
    title: 'Cancel order',
    blocks: (app) => [{ t: 'text', body: 'You can cancel until the kitchen accepts. The demo refund goes to your wallet.' }, orderPick(app, true), { t: 'pick', key: 'cancelReason', label: 'Why?', options: ['Ordered by mistake', 'Changed my mind', 'Wrong address', 'Taking too long'], required: true }],
    action: {
      label: 'Cancel order',
      run: (app, v) => (!v.aboutOrder ? 'Choose an order first.' : app.cancelMine(str(v.aboutOrder), `${str(v.cancelReason)}.`) ? undefined : 'The kitchen has already accepted this order, so it cannot be cancelled.'),
      done: ['Order cancelled', 'The demo refund is in your wallet.'],
      next: '/orders',
    },
  },
  'order-problem': {
    title: 'Report a problem',
    blocks: (app) => [orderPick(app), { t: 'pick', key: 'problem', label: 'What went wrong?', options: ['Missing item', 'Wrong order', 'Food was cold', 'Arrived late', 'Not delivered'], required: true }, { t: 'field', key: 'problemDetail', label: 'Tell us more' }],
    action: { label: 'Send report', run: (app, v) => (v.aboutOrder ? app.reportIssue(str(v.problem), str(v.aboutOrder), str(v.problemDetail)) : 'Choose an order first.'), done: ['Report sent', 'It is now in the admin portal under Issues.'], next: '/orders' },
  },
  'refund-request': {
    title: 'Ask for a refund',
    blocks: (app) => [{ t: 'text', body: 'Admin reviews each request. Approved demo refunds go to your wallet.' }, orderPick(app), { t: 'field', key: 'refundWhy', label: 'Why should this be refunded?' }],
    action: { label: 'Send request', run: (app, v) => (v.aboutOrder ? app.reportIssue('Refund request', str(v.aboutOrder), str(v.refundWhy)) : 'Choose an order first.'), done: ['Request sent', 'Sign in as admin to approve it.'], next: '/orders' },
  },
  'rate-order': {
    title: 'Rate your order',
    blocks: [{ t: 'stars', key: 'foodStars', label: 'Food', required: true }, { t: 'stars', key: 'riderStars', label: 'Delivery', required: true }, { t: 'pick', key: 'praise', label: 'What stood out?', options: ['Tasty', 'Hot', 'Big portion', 'Fast', 'Friendly rider'], multi: true }, { t: 'field', key: 'review', label: 'Review (optional)', rule: 'optional', keep: true }],
    action: { label: 'Send rating', done: ['Thank you', 'Your demo review now shows on the restaurant’s reviews page.'], next: '/home' },
  },
  'add-money': {
    title: 'Add money',
    blocks: (app) => [{ t: 'facts', rows: [['Wallet balance (sample)', naira(app.wallet)]] }, { t: 'text', body: 'No real payment is taken.' }, { t: 'field', key: 'topUp', label: 'Amount in naira', icon: 'cash-outline', rule: 'amount' }],
    action: { label: 'Add money', run: (app, v) => app.transact('Money added', Number(v.topUp)), done: ['Money added', 'Your sample balance is updated.'], next: '/wallet' },
  },
  withdraw: {
    title: 'Withdraw',
    blocks: (app) => [{ t: 'facts', rows: [['Available (sample)', naira(app.wallet)]] }, { t: 'text', body: 'No bank is connected, so we do not ask for account details.' }, { t: 'field', key: 'withdrawAmount', label: 'Amount in naira', icon: 'cash-outline', rule: 'amount' }],
    action: { label: 'Withdraw', run: (app, v) => spend(app, v.withdrawAmount, 'Withdrawal'), done: ['Withdrawal recorded', 'Your sample balance is updated.'], next: '/wallet' },
  },
  'send-money': {
    title: 'Send money',
    blocks: (app) => [{ t: 'facts', rows: [['Available (sample)', naira(app.wallet)]] }, { t: 'field', key: 'sendTo', label: 'Send to (any name)', icon: 'person-outline' }, { t: 'field', key: 'sendAmount', label: 'Amount in naira', icon: 'cash-outline', rule: 'amount' }],
    action: { label: 'Send', run: (app, v) => spend(app, v.sendAmount, `Sent to ${str(v.sendTo)}`), done: ['Money sent', 'This is a sample transfer. Nobody received money.'], next: '/wallet' },
  },
  refer: {
    title: 'Invite a friend',
    blocks: [{ t: 'facts', rows: [['Your sample code', 'DEMO-FRIEND']] }, { t: 'text', body: 'Opens your phone’s share menu. Rewards and rules still need to be decided by the business.' }],
    action: { label: 'Share code', run: () => void Share.share({ message: `Try the ${APP_NAME} concept app with my sample code DEMO-FRIEND.` }).catch(() => {}) },
  },
  'edit-profile': {
    title: 'Edit profile',
    blocks: [DEMO_ONLY, { t: 'field', key: 'profileName', label: 'Name', icon: 'person-outline', keep: true }, { t: 'field', key: 'profilePhone', label: 'Phone', icon: 'call-outline', rule: 'phone', keep: true, placeholder: '0800 000 0000' }],
    action: { label: 'Save profile', run: (app, v) => app.setName(str(v.profileName)) },
  },
  'notification-settings': {
    title: 'Notification settings',
    blocks: [{ t: 'text', body: 'Choices save as you tap. Phone alerts need a push service, which is not connected.' }, { t: 'toggle', key: 'nOrders', label: 'Order updates' }, { t: 'toggle', key: 'nOffers', label: 'Offers' }, { t: 'toggle', key: 'nTips', label: 'Food ideas' }],
  },
  accessibility: {
    title: 'Accessibility',
    blocks: [{ t: 'toggle', key: 'largeText', label: 'Larger text', hint: 'Makes text bigger across the app' }, { t: 'text', body: 'The app also follows your phone’s text size and reduced motion settings. Live glass blur can be turned off in Profile.' }],
  },
  'dietary-needs': {
    title: 'Dietary needs',
    blocks: [{ t: 'pick', key: 'diet', options: ['Halal', 'Vegetarian', 'No nuts', 'No milk', 'No egg', 'No shellfish', 'Low salt'], multi: true }, { t: 'text', body: 'Saved on this phone. If you have an allergy, always confirm with the restaurant before you eat.' }],
    action: { label: 'Save needs' },
  },
  security: {
    title: 'Security',
    blocks: [{ t: 'toggle', key: 'pinCheckout', label: 'Ask before wallet payments', hint: 'Shows a confirmation step at checkout' }, { t: 'links', items: [{ icon: 'key', label: 'Change password', href: '/new-password' }, { icon: 'trash', label: 'Clear my demo data', href: '/delete-account' }] }],
  },
  'delete-account': {
    title: 'Clear demo data',
    blocks: [{ t: 'text', body: 'This resets orders, cart, wallet and settings in all four portals, and signs you out.' }, { t: 'pick', key: 'confirmClear', label: 'Are you sure?', options: ['Yes, clear everything'], required: true }],
    action: { label: 'Clear demo data', run: (app) => { app.signOut() }, next: (app) => { app.resetDemo(); return '/portals' } },
  },
  help: {
    title: 'Help centre',
    blocks: [{ t: 'links', items: [
      { icon: 'receipt', label: 'Orders', href: '/help-orders' }, { icon: 'bicycle', label: 'Delivery', href: '/help-delivery' }, { icon: 'card', label: 'Payments and refunds', href: '/help-payments' },
      { icon: 'chatbubbles', label: 'Contact support', href: '/contact' }, { icon: 'bug', label: 'Report a bug', href: '/report-bug' }, { icon: 'storefront', label: 'Suggest a restaurant', href: '/suggest-restaurant' },
    ] }],
  },
  'help-orders': {
    title: 'Help with orders',
    blocks: [{ t: 'qa', items: [['Can I order from two restaurants at once?', 'Yes. Add from as many restaurants and supermarkets as you like. Each one gets its own order and delivery, and you pay once.'], ['Can I cancel?', 'Yes, until the kitchen accepts. Open the order and choose Cancel.'], ['How do I change my order?', 'Cancel it if the kitchen has not accepted, then order again.']] }, { t: 'links', items: [{ icon: 'close-circle', label: 'Cancel an order', href: '/cancel-order' }, { icon: 'alert-circle', label: 'Report a problem', href: '/order-problem' }] }],
  },
  'help-delivery': {
    title: 'Help with delivery',
    blocks: [{ t: 'qa', items: [['How do I choose a bike, keke or car?', 'Tap Delivery vehicle at checkout and swipe. Bigger vehicles cost more.'], ['What is the delivery PIN?', 'Four numbers you give the rider, so food reaches the right person.'], ['Is the map live?', 'Not in this demo. It plays a sample journey.']] }],
  },
  'help-payments': {
    title: 'Payments and refunds',
    blocks: [{ t: 'qa', items: [['Is any money taken?', 'No. Payments are samples, or Paystack test payments that move no real money.'], ['Where do refunds go?', 'To your demo wallet, after admin approves.']] }, { t: 'links', items: [{ icon: 'return-down-back', label: 'Ask for a refund', href: '/refund-request' }] }],
  },
  contact: {
    title: 'Contact support',
    blocks: [{ t: 'text', body: 'Your message goes to Issues in the admin portal. No real support team sees it.' }, { t: 'pick', key: 'contactTopic', label: 'Topic', options: ['Order', 'Payment', 'Account', 'Other'], required: true }, { t: 'field', key: 'contactMessage', label: 'Message' }],
    action: { label: 'Send message', run: (app, v) => app.reportIssue(`Message: ${str(v.contactTopic)}`, '', str(v.contactMessage)), done: ['Message sent', 'Admin can see it under Issues.'] },
  },
  'report-bug': {
    title: 'Report a bug',
    blocks: [{ t: 'text', body: 'Saved in the admin portal under Issues.' }, { t: 'field', key: 'bug', label: 'What happened?', icon: 'bug-outline' }],
    action: { label: 'Send report', run: (app, v) => app.reportIssue('Bug report', '', str(v.bug)), done: ['Report saved', 'Thank you.'] },
  },
  'suggest-restaurant': {
    title: 'Suggest a restaurant',
    blocks: [{ t: 'field', key: 'suggestName', label: 'Restaurant name', icon: 'storefront-outline' }, { t: 'field', key: 'suggestArea', label: 'Area', icon: 'location-outline' }],
    action: { label: 'Send suggestion', run: (app, v) => app.reportIssue('Restaurant suggestion', '', `${str(v.suggestName)}, ${str(v.suggestArea)}`), done: ['Suggestion sent', 'Admin can see it under Issues.'] },
  },
}

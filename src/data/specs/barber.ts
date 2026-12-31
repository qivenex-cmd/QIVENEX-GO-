import { naira } from '../../lib/pricing'
import { MY_BARBERSHOP, type App } from '../../state/app'
import { SERVICES } from '../barbing'
import type { Specs } from '../spec'

const str = (v: unknown) => String(v ?? '').trim()
export const barberSales = (app: App) => app.bookings.filter((b) => b.shopId === MY_BARBERSHOP && b.status === 'done').reduce((n, b) => n + b.price, 0)

export const BARBER: Specs = {
  'edit-price': {
    title: 'Change a price',
    blocks: (app) => [{ t: 'facts', rows: SERVICES.map((s) => [s.name, naira(app.servicePrice(s.id))]) }, { t: 'pick', key: 'bService', label: 'Service', options: SERVICES.map((s) => s.name), required: true }, { t: 'field', key: 'bPrice', label: 'New price in naira', icon: 'pricetag-outline', rule: 'amount' }],
    action: { label: 'Save price', run: (app, v) => { const s = SERVICES.find((x) => x.name === v.bService); if (!s) return 'Choose a service.'; app.setPrice(s.id, Number(v.bPrice)) }, done: ['Price updated', 'New bookings use it. Bookings already made keep their price.'], next: '/barber/services' },
  },
  hours: {
    title: 'Opening hours',
    blocks: [{ t: 'pick', key: 'bDays', label: 'Open on', options: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], multi: true }, { t: 'pick', key: 'bFrom', label: 'Open from', options: ['8:00 AM', '9:00 AM', '10:00 AM'] }, { t: 'pick', key: 'bTo', label: 'Close at', options: ['6:00 PM', '7:00 PM', '9:00 PM'] }],
    action: { label: 'Save hours', run: (_, v) => (Array.isArray(v.bDays) && v.bDays.length ? undefined : 'Choose at least one day.') },
  },
  'add-barber': {
    title: 'Add a barber',
    blocks: [{ t: 'text', body: 'Admin should check who a person is before they take bookings, so this sends a request.' }, { t: 'field', key: 'bName', label: 'Name', icon: 'person-outline' }, { t: 'pick', key: 'bSkill', label: 'Best at', options: ['Fades', 'Beards', 'Children’s cuts', 'Styling'], required: true }],
    action: { label: 'Send for approval', run: (app, v) => app.reportIssue('New barber request', '', `${str(v.bName)}, ${str(v.bSkill)}`), done: ['Request sent', 'Admin can see it under Issues.'], next: '/barber/team' },
  },
  'home-service': {
    title: 'Home visits',
    blocks: [{ t: 'toggle', key: 'bHome', label: 'Offer home visits' }, { t: 'pick', key: 'bAreas', label: 'Where will you go?', options: ['Gidan Kwano', 'Bosso', 'Tunga', 'Chanchaga'], multi: true }, { t: 'text', body: 'Saved as your preference. Customers can still request a home visit in this demo, and you can decline it.' }],
  },
  offer: {
    title: 'Run an offer',
    blocks: [{ t: 'pick', key: 'bOffer', label: 'Offer', options: ['10% off', 'Free beard trim', 'Student price'], required: true }, { t: 'pick', key: 'bOfferDays', label: 'For', options: ['Weekdays', 'This weekend', 'One week'], required: true }],
    action: { label: 'Ask admin to approve', run: (app, v) => app.reportIssue('Barbing offer request', '', `${str(v.bOffer)}, ${str(v.bOfferDays)}`), done: ['Offer sent', 'Admin can see it under Issues.'], next: '/barber/more' },
  },
  reviews: {
    title: 'Reviews',
    blocks: (app) => [app.values.cutReview ? { t: 'facts', rows: [['Customer review', str(app.values.cutReview)]] } : { t: 'text', body: 'No customer has left a written review in this demo yet. Rate a cut as a customer and it shows here.' }],
  },
  payouts: {
    title: 'Payments',
    blocks: (app) => [{ t: 'facts', rows: [['Finished cuts (sample)', naira(barberSales(app))], ['Commission', 'Not decided']] }, { t: 'text', body: 'Customers pay the shop directly in this demo. Any commission must be agreed by the business.' }],
  },
  hygiene: {
    title: 'Cleaning checklist',
    blocks: [{ t: 'pick', key: 'bClean', label: 'Done today', options: ['Clippers cleaned', 'New blades ready', 'Fresh towels', 'Chairs wiped', 'Floor swept'], multi: true }],
    action: { label: 'Save checklist', next: '/barber/more' },
  },
  alerts: {
    title: 'Booking alerts',
    blocks: [{ t: 'text', body: 'Phone alerts need a push service, which is not connected.' }, { t: 'toggle', key: 'bNew', label: 'New bookings' }, { t: 'toggle', key: 'bCancel', label: 'Cancelled bookings' }],
  },
  support: {
    title: 'Shop support',
    blocks: [{ t: 'field', key: 'bSupport', label: 'What do you need help with?' }],
    action: { label: 'Send to admin', run: (app, v) => app.reportIssue('Barbing shop support', '', str(v.bSupport)), done: ['Message sent', 'Admin can see it under Issues.'], next: '/barber/more' },
  },
}

import { naira, PROMO } from '../../lib/pricing'
import type { Specs } from '../spec'
import { VEHICLES } from '../vehicles'

const str = (v: unknown) => String(v ?? '').trim()

export const ADMIN: Specs = {
  fees: {
    title: 'Delivery fees',
    blocks: (app) => [{ t: 'facts', rows: VEHICLES.map((v) => [v.name, naira(app.deliveryFee + v.extra)]) }, { t: 'field', key: 'feeBase', label: 'New base fee in naira', icon: 'cash-outline', rule: 'amount' }],
    action: { label: 'Save fee', run: (app, v) => app.setDeliveryFee(Number(v.feeBase)), done: ['Fee updated', 'It applies to every cart from now on.'], next: '/admin/more' },
  },
  promos: {
    title: 'Promo codes',
    blocks: [{ t: 'facts', rows: [[PROMO.code, '20% off food']] }, { t: 'toggle', key: 'promosOn', label: `Allow ${PROMO.code}`, hint: 'Turning it off removes it from every cart' }],
  },
  broadcast: {
    title: 'Message customers',
    blocks: [{ t: 'text', body: 'Appears in this demo’s customer notifications. No text, email or push is sent.' }, { t: 'field', key: 'castTitle', label: 'Title', icon: 'megaphone-outline' }, { t: 'field', key: 'castBody', label: 'Message' }],
    action: { label: 'Send message', run: (app, v) => app.notify(str(v.castTitle), str(v.castBody)), done: ['Message sent', 'Open Notifications as a customer to see it.'], next: '/admin/more' },
  },
  zones: {
    title: 'Service areas',
    blocks: [{ t: 'pick', key: 'serviceAreas', label: 'Deliver to', options: ['Gidan Kwano', 'Bosso', 'Tunga', 'Chanchaga', 'Maitumbi'], multi: true }],
    action: { label: 'Save areas', run: (_, v) => (Array.isArray(v.serviceAreas) && v.serviceAreas.length ? undefined : 'Choose at least one area.') },
  },
  team: {
    title: 'Admin team',
    blocks: (app) => [{ t: 'facts', rows: [['Demo admin', 'Everything'], ...(app.values.teamName ? [[str(app.values.teamName), str(app.values.teamRole)] as [string, string]] : [])] }, { t: 'field', key: 'teamName', label: 'Name', icon: 'person-outline', keep: true }, { t: 'pick', key: 'teamRole', label: 'Can manage', options: ['Support', 'Payments', 'Everything'], required: true }],
    action: { label: 'Add to team', done: ['Added', 'They appear in the list. No invite is sent.'], next: '/admin/more' },
  },
  'order-rules': {
    title: 'Order rules',
    blocks: [{ t: 'facts', rows: [['Sellers per cart', 'Any number, one order each'], ['Items per cart', 'No limit'], ['Customer can cancel', 'Until the seller accepts'], ['Order leaves the seller', 'Only with a rider'], ['Hair booking', 'One person per barber or hairdresser and time'], ['Handover', 'With 4-digit PIN']] }, { t: 'text', body: 'These rules are assumptions made for the demo. Confirm each one with the business before building the real system.' }],
  },
  alerts: {
    title: 'Admin alerts',
    blocks: [{ t: 'text', body: 'Phone alerts need a push service, which is not connected.' }, { t: 'toggle', key: 'aIssue', label: 'New issues' }, { t: 'toggle', key: 'aWait', label: 'Orders waiting too long' }, { t: 'toggle', key: 'aRider', label: 'Ready orders without a rider' }],
  },
  privacy: {
    title: 'Data and privacy',
    blocks: (app) => [{ t: 'facts', rows: [['Orders held', String(app.orders.length)], ['Issues held', String(app.issues.length)], ['Stored where', 'This phone, until the demo is reset']] }, { t: 'text', body: 'A live system needs a privacy notice, retention periods and access controls that meet Nigerian data protection law.' }],
  },
  reset: {
    title: 'Reset demo',
    blocks: [{ t: 'text', body: 'Puts every portal back to the starting sample data.' }, { t: 'pick', key: 'confirmReset', label: 'Are you sure?', options: ['Yes, reset'], required: true }],
    action: { label: 'Reset demo', next: (app) => { app.resetDemo(); return '/admin' } },
  },
}

import { naira } from '../../lib/pricing'
import { MY_RIDER, type App } from '../../state/app'
import type { Specs } from '../spec'
import { VEHICLES } from '../vehicles'

const str = (v: unknown) => String(v ?? '').trim()
/** Sample rule: the rider keeps the delivery fee and the tip. */
export const riderEarnings = (app: App) => app.orders.filter((o) => o.rider === MY_RIDER && o.stage === 'received').reduce((n, o) => n + o.bill.delivery + o.bill.tip, 0)
const mine = (app: App) => app.orders.filter((o) => o.rider === MY_RIDER && o.stage !== 'received' && o.stage !== 'cancelled').map((o) => o.ref)

export const RIDER: Specs = {
  vehicle: {
    title: 'My vehicle',
    blocks: [{ t: 'pick', key: 'riderVehicle', label: 'What do you ride or drive?', options: VEHICLES.map((v) => v.name), required: true }, { t: 'field', key: 'plate', label: 'Sample plate number', icon: 'car-outline', keep: true, placeholder: 'DEMO-000' }],
    action: { label: 'Save vehicle', run: (app, v) => app.setRiderVehicle(MY_RIDER, VEHICLES.find((x) => x.name === v.riderVehicle)!.id), next: '/rider/more' },
  },
  checklist: {
    title: 'Before you ride',
    blocks: [{ t: 'text', body: 'Tick each one before your first delivery of the day.' }, { t: 'pick', key: 'rideCheck', label: 'Checked today', options: ['Brakes', 'Lights', 'Tyres', 'Horn', 'Helmet', 'Phone charged', 'Delivery bag clean'], multi: true }],
    action: { label: 'Ready to ride', run: (_, v) => (Array.isArray(v.rideCheck) && ['Brakes', 'Lights', 'Tyres', 'Helmet'].every((x) => v.rideCheck && (v.rideCheck as string[]).includes(x)) ? undefined : 'Check brakes, lights, tyres and helmet before you ride.'), done: ['Ready to ride', 'Ride safely.'], next: '/rider' },
  },
  documents: {
    title: 'Documents',
    blocks: (app) => [{ t: 'facts', rows: ['Identity', 'Licence', 'Vehicle papers'].map((d) => [d, Array.isArray(app.values.docs) && app.values.docs.includes(d) ? 'Marked ready' : 'Needed']) }, { t: 'text', body: 'Mark what you have ready. Please do not upload or type real document details.' }, { t: 'pick', key: 'docs', options: ['Identity', 'Licence', 'Vehicle papers'], multi: true }],
    action: { label: 'Save', next: '/rider/more' },
  },
  availability: {
    title: 'Working times',
    blocks: [{ t: 'pick', key: 'shiftDays', label: 'Days', options: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], multi: true }, { t: 'pick', key: 'shift', label: 'Times', options: ['Morning', 'Afternoon', 'Evening'], multi: true }],
    action: { label: 'Save times', run: (_, v) => (Array.isArray(v.shiftDays) && v.shiftDays.length ? undefined : 'Choose at least one day.') },
  },
  zones: {
    title: 'Delivery areas',
    blocks: [{ t: 'pick', key: 'zones', label: 'Where will you deliver?', options: ['Gidan Kwano', 'Bosso', 'Tunga', 'Chanchaga', 'Maitumbi'], multi: true }],
    action: { label: 'Save areas', run: (_, v) => (Array.isArray(v.zones) && v.zones.length ? undefined : 'Choose at least one area.') },
  },
  'cash-out': {
    title: 'Cash out',
    blocks: (app) => [{ t: 'facts', rows: [['Earned (sample)', naira(riderEarnings(app))]] }, { t: 'text', body: 'No bank is connected. This sends a request to admin.' }, { t: 'field', key: 'cashOut', label: 'Amount in naira', icon: 'cash-outline', rule: 'amount' }],
    action: { label: 'Request cash out', run: (app, v) => (Number(v.cashOut) > riderEarnings(app) ? `You have earned ${naira(riderEarnings(app))}. Enter a smaller amount.` : app.reportIssue('Rider cash out', '', naira(Number(v.cashOut)))), done: ['Request sent', 'Admin can see it under Issues.'], next: '/rider/earnings' },
  },
  'failed-delivery': {
    title: 'Cannot deliver',
    blocks: (app) => [mine(app).length ? { t: 'pick', key: 'failedOrder', label: 'Order', options: mine(app), required: true } : { t: 'text', body: 'You have no active delivery.' }, { t: 'pick', key: 'failedWhy', label: 'What happened?', options: ['Cannot find address', 'Customer not answering', 'Vehicle problem', 'Not safe'], required: true }],
    action: { label: 'Tell admin', run: (app, v) => (mine(app).includes(str(v.failedOrder)) ? app.reportIssue(`Delivery problem: ${str(v.failedWhy)}`, str(v.failedOrder), 'Reported by the rider.') : 'Choose an order.'), done: ['Admin told', 'Keep the food safe until they reply.'], next: '/rider' },
  },
  safety: {
    title: 'Safety',
    blocks: [{ t: 'text', body: 'In a real emergency, stop and call 112 from your phone. This app does not call for help.' }, { t: 'qa', items: [['Before you ride', 'Check brakes, lights and tyres. Wear a helmet and make sure your phone is charged.'], ['Handing over food', 'Meet in a lit place. Ask for the PIN before you give the food.'], ['If something feels wrong', 'Leave, then report it. No delivery is worth getting hurt.']] }, { t: 'links', items: [{ icon: 'warning', label: 'Report an incident', href: '/rider/incident' }] }],
  },
  incident: {
    title: 'Report an incident',
    blocks: [{ t: 'pick', key: 'incidentKind', label: 'What was it?', options: ['Accident', 'Theft', 'Threat', 'Damage'], required: true }, { t: 'field', key: 'incidentDetail', label: 'What happened?' }],
    action: { label: 'Send report', run: (app, v) => app.reportIssue(`Rider incident: ${str(v.incidentKind)}`, '', str(v.incidentDetail)), done: ['Report sent', 'Admin can see it under Issues.'], next: '/rider/more' },
  },
  guide: {
    title: 'Rider guide',
    blocks: [{ t: 'qa', items: [['1. Accept a job', 'Go online, open Jobs and accept one. Food must be ready before you can pick up.'], ['2. Pick up', 'Check the order number with the kitchen, then confirm pickup.'], ['3. Deliver', 'Follow the route, tap I have arrived, then enter the customer’s PIN.']] }],
  },
  support: {
    title: 'Rider support',
    blocks: [{ t: 'field', key: 'rSupport', label: 'What do you need help with?' }],
    action: { label: 'Send to admin', run: (app, v) => app.reportIssue('Rider support', '', str(v.rSupport)), done: ['Message sent', 'Admin can see it under Issues.'], next: '/rider/more' },
  },
}

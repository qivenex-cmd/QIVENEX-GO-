import { naira } from '../../lib/pricing'
import type { Specs } from '../spec'

const str = (v: unknown) => String(v ?? '').trim()

export const MARKET: Specs = {
  substitutions: {
    title: 'Out of stock choices',
    blocks: [{ t: 'text', body: 'What should the store do if something is finished?' }, { t: 'pick', key: 'substitute', options: ['Call me first', 'Pick something similar', 'Leave it out'], required: true }],
    action: { label: 'Save choice' },
  },
  bags: {
    title: 'Bag choice',
    blocks: [{ t: 'pick', key: 'bag', label: 'How should we pack it?', options: ['Paper bag', 'Carton', 'No bag'], required: true }, { t: 'toggle', key: 'coldBag', label: 'Keep cold items apart' }],
    action: { label: 'Save choice' },
  },
  weekly: {
    title: 'Weekly shop',
    blocks: (app) => [{ t: 'facts', rows: [['Items on your list', String(app.shoppingList.length)]] }, { t: 'pick', key: 'weeklyDay', label: 'Remind me on', options: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], required: true }, { t: 'text', body: 'Saves your day. Real reminders need a push service, which is not connected.' }],
    action: { label: 'Save day' },
  },
  spending: {
    title: 'Spending limit',
    blocks: (app) => {
      const limit = Number(app.values.limit ?? 0)
      return [{ t: 'facts', rows: [['In your cart now', naira(app.bill.subtotal)], ['Your limit', limit ? naira(limit) : 'Not set'], ...(limit ? [['Left to spend', naira(Math.max(0, limit - app.bill.subtotal))] as [string, string]] : [])] }, { t: 'field', key: 'limit', label: 'Limit in naira', icon: 'calculator-outline', rule: 'amount', keep: true }]
    },
    action: { label: 'Save limit', done: ['Limit saved', 'Come back here to compare it with your cart.'], next: '/market/more' },
  },
  returns: {
    title: 'Returns',
    blocks: [{ t: 'qa', items: [['What can I return?', 'Sample rule: unopened items on the day of delivery. The real rule must be agreed with each store.'], ['What about fresh food?', 'Tell us straight away if it arrives damaged or spoiled.'], ['How do I get my money?', 'In this demo, refunds go to your sample wallet.']] }, { t: 'links', items: [{ icon: 'alert-circle', label: 'Start a return', href: '/refund-request' }] }],
  },
  'request-item': {
    title: 'Ask for an item',
    blocks: [{ t: 'text', body: 'Cannot find something? Tell the stores what you want.' }, { t: 'field', key: 'wantItem', label: 'Item', icon: 'basket-outline' }, { t: 'pick', key: 'wantSize', label: 'How often would you buy it?', options: ['Once', 'Every week', 'Every month'], required: true }],
    action: { label: 'Send request', run: (app, v) => app.reportIssue('Grocery request', '', `${str(v.wantItem)}, ${str(v.wantSize).toLowerCase()}`), done: ['Request sent', 'Admin can see it under Issues.'], next: '/market/more' },
  },
  help: {
    title: 'Market help',
    blocks: [{ t: 'qa', items: [['Can I shop in two stores at once?', 'Each order goes to one store, so the app asks before it replaces your cart.'], ['Who brings it?', 'The same riders who bring food. You can pick a bike, keke or car.'], ['Which vehicle for heavy bags?', 'Keke or car. A 5 kg bag of rice fits on a bike, but a full weekly shop does not.']] }, { t: 'links', items: [{ icon: 'chatbubbles', label: 'Contact support', href: '/contact' }] }],
  },
}

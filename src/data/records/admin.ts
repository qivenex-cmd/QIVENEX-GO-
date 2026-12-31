import { book, type Books } from './kind'

const TRADES = ['Restaurant', 'Supermarket', 'Barbershop', 'Hair salon', 'Rider']
export const ADMIN_BOOKS: Books = {
  applications: book({ title: 'Seller applications', one: 'application', icon: 'document-text', about: 'Businesses asking to join.', states: ['New', 'Checking', 'Approved', 'Refused'], alert: 'New',
    fields: [{ key: 'name', label: 'Business name' }, { key: 'trade', label: 'Type', options: TRADES }, { key: 'area', label: 'Area' }] },
  [['New', 'Demo Suya Spot', 'Restaurant', 'Tunga'], ['Checking', 'Demo Mini Mart', 'Supermarket', 'Bosso']]),
  disputes: book({ title: 'Disputes', one: 'dispute', icon: 'git-compare', about: 'When a customer and a business disagree.', states: ['Open', 'Waiting for reply', 'Settled'], alert: 'Open',
    fields: [{ key: 'name', label: 'What it is about' }, { key: 'order', label: 'Order reference' }, { key: 'side', label: 'Raised by', options: ['Customer', 'Seller', 'Rider'] }] },
  [['Open', 'Late delivery', 'DEMO-S4', 'Customer']]),
  settlements: book({ title: 'Settlements', one: 'settlement', icon: 'swap-vertical', about: 'What each business should be paid. No bank is connected.', states: ['To check', 'Approved', 'Paid', 'On hold'], alert: 'To check',
    fields: [{ key: 'name', label: 'Business' }, { key: 'amount', label: 'Amount in naira', rule: 'amount' }] },
  [['To check', 'Bun Street', '9600'], ['On hold', 'Fresh Basket', '4900']]),
  inspections: book({ title: 'Quality visits', one: 'visit', icon: 'clipboard', about: 'Checks on hygiene, packing and service.', states: ['Planned', 'Passed', 'Needs work'], alert: 'Needs work',
    fields: [{ key: 'name', label: 'Business' }, { key: 'trade', label: 'Type', options: TRADES }, { key: 'note', label: 'Notes' }] },
  [['Planned', 'Sharp Line Barbers', 'Barbershop', 'Check towels and tools.']]),
  tasks: book({ title: 'Team tasks', one: 'task', icon: 'checkbox', about: 'Work for the operations team.', states: ['To do', 'Doing', 'Done'], alert: 'To do',
    fields: [{ key: 'name', label: 'Task' }, { key: 'who', label: 'Who', options: ['Support', 'Payments', 'Field team'] }] },
  [['To do', 'Call the seller about DEMO-S1', 'Support']]),
  banners: book({ title: 'App banners', one: 'banner', icon: 'image', about: 'Plan what the home screen promotes. Customers do not see drafts.', states: ['Draft', 'Approved', 'Ended'],
    fields: [{ key: 'name', label: 'Headline' }, { key: 'service', label: 'Service', options: ['Food', 'Supermarket', 'Haircut', 'Hairdresser'] }] },
  [['Draft', 'Weekend grocery offers', 'Supermarket']]),
  incidents: book({ title: 'Service incidents', one: 'service incident', icon: 'warning', about: 'Outages and big problems, with what was done.', states: ['Happening now', 'Being watched', 'Fixed'], alert: 'Happening now',
    fields: [{ key: 'name', label: 'What went wrong' }, { key: 'action', label: 'What was done' }] },
  [['Fixed', 'Sample: slow payments', 'Customers were told to use transfer.']]),
}

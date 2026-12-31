import { book, DAYS, type Books } from './kind'

const SHOP_STAFF = ['Demo Barber 1', 'Demo Barber 2']
export const BARBER_BOOKS: Books = {
  walkins: book({ title: 'Walk-in queue', one: 'walk-in', icon: 'walk', about: 'People who came without a booking.', states: ['Waiting', 'In the chair', 'Done', 'Left'], alert: 'Waiting',
    fields: [{ key: 'name', label: 'Customer name' }, { key: 'wants', label: 'Service', options: ['Skin fade', 'Low cut', 'Classic trim', 'Beard shape-up'] }, { key: 'barber', label: 'Barber', options: SHOP_STAFF }] },
  [['Waiting', 'Demo walk-in 1', 'Low cut', 'Demo Barber 2']]),
  clients: book({ title: 'Client cards', one: 'client', icon: 'id-card', about: 'How each regular likes their cut.', states: ['Regular', 'New', 'Not seen lately'],
    fields: [{ key: 'name', label: 'Client name' }, { key: 'cut', label: 'Usual cut' }, { key: 'note', label: 'Notes, such as sensitive skin', rule: 'optional' }] },
  [['Regular', 'Demo customer 1', 'Skin fade, guard 1', 'Sample: likes a sharp line-up.'], ['New', 'Demo customer 2', 'Beard shape-up', '']]),
  supplies: book({ title: 'Shop supplies', one: 'supply', icon: 'flask', about: 'Blades, oils, towels and what to buy.', states: ['Enough', 'Low', 'Finished'], alert: 'Finished',
    fields: [{ key: 'name', label: 'Supply' }, { key: 'left', label: 'How much is left' }] },
  [['Enough', 'Clean towels', 'Sample: 18'], ['Low', 'Clipper oil', 'Sample: one bottle']]),
  chairs: book({ title: 'Chairs', one: 'chair', icon: 'grid', about: 'Who works where, and which chairs are free.', states: ['Free', 'In use', 'Needs repair'], alert: 'Needs repair',
    fields: [{ key: 'name', label: 'Chair' }, { key: 'barber', label: 'Barber', options: SHOP_STAFF }] },
  [['In use', 'Chair 1', 'Demo Barber 1'], ['Free', 'Chair 2', 'Demo Barber 2']]),
  clippers: book({ title: 'Clippers and tools', one: 'tool', icon: 'cut', about: 'Cleaning and servicing for each tool.', states: ['Clean and ready', 'Needs cleaning', 'Needs service'], alert: 'Needs service',
    fields: [{ key: 'name', label: 'Tool' }, { key: 'note', label: 'Condition' }] },
  [['Clean and ready', 'Clipper 1', 'Oiled this morning.'], ['Needs service', 'Trimmer 2', 'Blade is pulling.']]),
  expenses: book({ title: 'Shop expenses', one: 'expense', icon: 'wallet', about: 'Money the shop spends.', states: ['To pay', 'Paid'], alert: 'To pay',
    fields: [{ key: 'name', label: 'What for' }, { key: 'cost', label: 'Amount in naira', rule: 'amount' }] },
  [['To pay', 'Generator fuel', '6000'], ['Paid', 'Aftershave', '3500']]),
  daysoff: book({ title: 'Days off', one: 'day off', icon: 'sunny', about: 'Plan cover before anyone is away.', states: ['Asked', 'Approved', 'Refused'], alert: 'Asked',
    fields: [{ key: 'name', label: 'Reason' }, { key: 'who', label: 'Barber', options: SHOP_STAFF }, { key: 'day', label: 'Day', options: DAYS }] },
  [['Asked', 'Family event', 'Demo Barber 2', 'Fri']]),
  packages: book({ title: 'Grooming packages', one: 'package', icon: 'gift', about: 'Services you plan to sell together. Customers do not see drafts.', states: ['Draft', 'Ready to sell', 'Stopped'],
    fields: [{ key: 'name', label: 'Package name' }, { key: 'includes', label: 'What it includes' }, { key: 'price', label: 'Price in naira', rule: 'amount' }] },
  [['Draft', 'Groom package', 'Skin fade, shave and beard shape-up', '5000']]),
}

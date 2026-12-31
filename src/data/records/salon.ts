import { BARBER_BOOKS } from './barber'
import { book, DAYS, type Books } from './kind'

const TEAM = ['Demo Hairdresser 1', 'Demo Hairdresser 2']
/** The same books as a barbershop, at the same addresses, in a hairdresser's words. */
export const SALON_BOOKS: Books = {
  walkins: book({ ...BARBER_BOOKS.walkins, fields: [{ key: 'name', label: 'Customer name' }, { key: 'wants', label: 'Style', options: ['Braids', 'Twists', 'Cornrows', 'Natural hair care'] }, { key: 'barber', label: 'Hairdresser', options: TEAM }] },
    [['Waiting', 'Demo walk-in 1', 'Cornrows', 'Demo Hairdresser 2']]),
  clients: book({ ...BARBER_BOOKS.clients, about: 'What each regular likes, and how their hair is doing.', fields: [{ key: 'name', label: 'Client name' }, { key: 'cut', label: 'Usual style' }, { key: 'note', label: 'Notes, such as tender edges', rule: 'optional' }] },
    [['Regular', 'Demo customer 5', 'Passion twists, shoulder length', 'Sample: likes a side part.'], ['New', 'Demo customer 6', 'Bantu knots', '']]),
  supplies: book({ ...BARBER_BOOKS.supplies, about: 'Extensions, creams, oils and what to buy.' },
    [['Enough', 'Braiding hair, black', 'Sample: 30 packs'], ['Low', 'Edge control', 'Sample: two tubs']]),
  chairs: book({ ...BARBER_BOOKS.chairs, fields: [{ key: 'name', label: 'Chair' }, { key: 'barber', label: 'Hairdresser', options: TEAM }] },
    [['In use', 'Chair 1', 'Demo Hairdresser 1'], ['Free', 'Wash basin', 'Demo Hairdresser 2']]),
  clippers: book({ ...BARBER_BOOKS.clippers, title: 'Dryers and tools', icon: 'color-wand' },
    [['Clean and ready', 'Hood dryer 1', 'Filter cleaned this morning.'], ['Needs service', 'Hand dryer 2', 'Runs too hot.']]),
  expenses: book(BARBER_BOOKS.expenses, [['To pay', 'Generator fuel', '6000'], ['Paid', 'Braiding hair', '18000']]),
  daysoff: book({ ...BARBER_BOOKS.daysoff, fields: [{ key: 'name', label: 'Reason' }, { key: 'who', label: 'Hairdresser', options: TEAM }, { key: 'day', label: 'Day', options: DAYS }] },
    [['Asked', 'Family event', 'Demo Hairdresser 2', 'Fri']]),
  packages: book({ ...BARBER_BOOKS.packages, title: 'Style packages' }, [['Draft', 'Bridal package', 'Wash, braids and a home visit', '30000']]),
}

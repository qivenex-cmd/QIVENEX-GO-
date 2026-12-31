import { book, type Books } from './kind'

export const RIDER_BOOKS: Books = {
  fuel: book({ title: 'Fuel log', one: 'fuel entry', icon: 'water', about: 'What you spend on fuel.', states: ['Recorded', 'Paid back'],
    fields: [{ key: 'name', label: 'Filling station' }, { key: 'cost', label: 'Amount in naira', rule: 'amount' }, { key: 'litres', label: 'Litres', rule: 'number' }] },
  [['Recorded', 'Demo Filling Station', '4500', '5']]),
  repairs: book({ title: 'Vehicle repairs', one: 'repair', icon: 'construct', about: 'Keep your vehicle safe and know what it costs.', states: ['Needed', 'Booked', 'Done'], alert: 'Needed',
    fields: [{ key: 'name', label: 'What needs fixing' }, { key: 'cost', label: 'Cost in naira', rule: 'amount' }] },
  [['Needed', 'Rear brake pads', '3500'], ['Done', 'Oil change', '5000']]),
  spending: book({ title: 'Other spending', one: 'spending entry', icon: 'card', about: 'Airtime, parking, meals and more.', states: ['Recorded', 'Paid back'],
    fields: [{ key: 'name', label: 'What for' }, { key: 'cost', label: 'Amount in naira', rule: 'amount' }, { key: 'kind', label: 'Type', options: ['Airtime', 'Parking', 'Food', 'Other'] }] },
  [['Recorded', 'Data for the week', '1000', 'Airtime']]),
  goals: book({ title: 'Savings goals', one: 'goal', icon: 'flag', about: 'What you are riding towards.', states: ['Saving', 'Reached', 'Stopped'],
    fields: [{ key: 'name', label: 'Goal' }, { key: 'cost', label: 'Target in naira', rule: 'amount' }] },
  [['Saving', 'New helmet', '18000']]),
  gear: book({ title: 'My gear', one: 'item of gear', icon: 'shield', about: 'Helmet, bag, raincoat and their condition.', states: ['Good', 'Worn', 'Replace now'], alert: 'Replace now',
    fields: [{ key: 'name', label: 'Gear' }, { key: 'note', label: 'Condition' }] },
  [['Good', 'Helmet', 'Strap is firm.'], ['Replace now', 'Raincoat', 'Torn at the shoulder.']]),
  places: book({ title: 'Place notes', one: 'place', icon: 'location', about: 'Gates, landmarks and shortcuts. Do not write a customer’s name or phone number.', states: ['Easy', 'Hard to find', 'Avoid at night'],
    fields: [{ key: 'name', label: 'Area or landmark' }, { key: 'note', label: 'How to get there' }] },
  [['Hard to find', 'Sample hostel, Gidan Kwano', 'Use the second gate after the filling station.']]),
}

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addBills, billsFor, lineKey, naira, splitBySeller, totals, unitPrice, wholeQuantity } from './pricing.ts'

const sizes = [{ id: 'regular', name: 'Regular', price: 0 }, { id: 'large', name: 'Large', price: 800 }]
const extras = [{ id: 'cheese', name: 'Cheese', price: 400 }, { id: 'egg', name: 'Egg', price: 300 }]

test('formats naira with thousands separators', () => {
  assert.deepEqual([0, 900, 3500, 1234567].map(naira), ['₦0', '₦900', '₦3,500', '₦1,234,567'])
})
test('adds size and extras, and ignores unknown ones', () => {
  assert.equal(unitPrice(3000, sizes, extras, 'large', ['cheese', 'egg']), 4500)
  assert.equal(unitPrice(3000, sizes, extras, 'nope', ['nope']), 3000)
})
test('treats extras in any order as the same line', () => {
  assert.equal(lineKey('a', 'large', ['egg', 'cheese']), lineKey('a', 'large', ['cheese', 'egg']))
  assert.notEqual(lineKey('a', 'large', []), lineKey('a', 'regular', []))
})
test('discounts food but not delivery, and charges nothing for an empty cart', () => {
  assert.deepEqual(totals(5000, true), { subtotal: 5000, discount: 1000, delivery: 700, tip: 0, total: 4700 })
  assert.equal(totals(5000, false).total, 5700)
  assert.equal(totals(0, true, 700, 500).total, 0)
  assert.equal(totals(5000, true, 1500, 300).total, 5800)
})
test('keeps quantity within limits', () => {
  assert.deepEqual([0, 5, 99, 2500].map(wholeQuantity), [1, 5, 99, 2500])
})
test('one cart becomes one order per seller, and the bills add up', () => {
  const line = (mealId: string, seller: string) => ({ key: mealId + seller, mealId, size: 'regular', extras: [], quantity: 1, seller })
  const groups = splitBySeller([line('burger', 'a'), line('rice', 'b'), line('fries', 'a')])
  assert.deepEqual(groups.map((g) => [g.seller, g.lines.length]), [['a', 2], ['b', 1]])
  const bills = billsFor([5000, 3000], true, 700, 200)
  assert.deepEqual(bills.map((b) => b.total), [4900, 3100])
  assert.equal(addBills(bills).total, 8000)
  assert.equal(addBills(bills).delivery, 1400)
  assert.equal(addBills([]).total, 0)
})

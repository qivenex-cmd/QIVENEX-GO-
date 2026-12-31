import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayFrom } from './bookings.ts'
import { pack, unpack } from './saved.ts'

const thu = new Date(2026, 11, 31, 22)
test('saved days still mean the same day later', () => {
  const next = (n: number) => new Date(2026, 11, 31 + n, 7)
  assert.equal(dayFrom('Tomorrow', thu, thu), 'Tomorrow')
  assert.equal(dayFrom('Tomorrow', thu, next(1)), 'Today')
  assert.equal(dayFrom('Tomorrow', thu, next(3)), 'Fri 1')
  assert.equal(dayFrom('Sat 2', thu, next(1)), 'Tomorrow')
  assert.equal(dayFrom('Sat 2', thu, next(2)), 'Today')
  assert.equal(dayFrom('Fri 1', next(3), next(9)), 'Fri 1')
})
test('a save comes back as it was', () => {
  const back = unpack(pack({ role: 'customer', cart: [1], bookings: [{ day: 'Tomorrow' }] }, thu), thu)
  assert.deepEqual(back, { role: 'customer', cart: [1], bookings: [{ day: 'Tomorrow' }] })
})
test('admin is never kept signed in', () => assert.equal(unpack(pack({ role: 'admin', mail: 'x' }, thu), thu)?.role, null))
test('damaged or old saves start fresh', () => {
  for (const bad of [null, '', '{', '{}', 'null', '{"version":0,"state":{}}', '{"version":1}']) assert.equal(unpack(bad, thu), null)
})

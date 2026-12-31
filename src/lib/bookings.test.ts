import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bookingDays, canChange, freeTimes, nextBooking, slotTaken, TIMES } from './bookings.ts'

const taken = [{ barberId: 'a', day: 'Tomorrow', time: '9:00 AM', status: 'confirmed' as const }]

test('a barber cannot be booked twice at once', () => {
  assert.equal(slotTaken(taken, 'a', 'Tomorrow', '9:00 AM'), true)
  assert.equal(slotTaken(taken, 'b', 'Tomorrow', '9:00 AM'), false)
  assert.equal(freeTimes(taken, 'a', 'Tomorrow').length, TIMES.length - 1)
})
test('cancelling frees the time', () => {
  assert.equal(slotTaken([{ ...taken[0], status: 'cancelled' }], 'a', 'Tomorrow', '9:00 AM'), false)
})
test('a booking moves forward and stops', () => {
  assert.equal(nextBooking('requested'), 'confirmed')
  assert.equal(nextBooking('started'), 'done')
  assert.equal(nextBooking('done'), null)
  assert.equal(nextBooking('cancelled'), null)
  assert.equal(canChange('started'), false)
})
test('days run on correctly over a month end', () => {
  assert.deepEqual(bookingDays(new Date(2026, 11, 30)), ['Tomorrow', 'Fri 1', 'Sat 2', 'Sun 3', 'Mon 4'])
})

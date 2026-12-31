import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canAdvance, canCancel, minutesLeft, moveFor, nextStage, trackStep, type Stage } from './orders.ts'

test('an order passes through every stage and then stops', () => {
  const seen: Stage[] = ['placed']
  for (let s = nextStage('placed'); s; s = nextStage(s)) seen.push(s)
  assert.deepEqual(seen, ['placed', 'preparing', 'ready', 'onway', 'arrived', 'received'])
  assert.equal(nextStage('cancelled'), null)
})
test('food waits for a rider', () => {
  assert.equal(canAdvance('ready', null), false)
  assert.equal(canAdvance('ready', 'r1'), true)
  assert.equal(canAdvance('received', 'r1'), false)
})
test('only the right portal can move an order', () => {
  assert.equal(moveFor('kitchen', 'placed'), 'Accept order')
  assert.equal(moveFor('rider', 'placed'), null)
  assert.equal(moveFor('kitchen', 'onway'), null)
  assert.equal(moveFor('rider', 'arrived'), 'Complete delivery')
})
test('customers can cancel only before the kitchen accepts', () => {
  assert.equal(canCancel('placed'), true)
  assert.equal(canCancel('preparing'), false)
})
test('time left falls as the order moves', () => {
  const t = [minutesLeft('placed', 0, 10), minutesLeft('preparing', 0, 10), minutesLeft('ready', 0, 10), minutesLeft('onway', 0.5, 10), minutesLeft('arrived', 1, 10)]
  assert.deepEqual(t, [25, 20, 13, 5, 0])
  assert.ok(trackStep('received') > trackStep('onway'))
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { HAIR_WORDS, settleChoice, shows } from './hair.ts'

const team = [
  { id: 'k1', shopId: 'cuts', styles: ['fade', 'low'] },
  { id: 'k2', shopId: 'cuts', styles: ['beard'] },
  { id: 'h1', shopId: 'salon', styles: ['braids'] },
  { id: 'h2', shopId: 'other', styles: ['braids', 'twists'] },
]
const start = { shopId: 'cuts', barberId: 'k1', serviceId: 'fade', time: '9:00 AM' }

test('women see hairdressers and men see haircuts', () => {
  assert.equal(shows('women', 'men'), false)
  assert.equal(shows('men', 'women'), false)
  assert.ok(shows('both', 'men') && shows('both', 'women'))
  assert.equal(HAIR_WORDS.women.tab, 'Hairdresser')
  assert.equal(HAIR_WORDS.men.tab, 'Haircut')
})
test('a new style moves the booking to someone who does it', () => {
  assert.deepEqual(settleChoice(start, { serviceId: 'low' }, team), { ...start, serviceId: 'low' })
  assert.deepEqual(settleChoice(start, { serviceId: 'beard' }, team), { shopId: 'cuts', barberId: 'k2', serviceId: 'beard', time: '' })
  assert.deepEqual(settleChoice(start, { serviceId: 'braids' }, team), { shopId: 'salon', barberId: 'h1', serviceId: 'braids', time: '' })
})
test('a new shop or stylist changes a style they do not do', () => {
  assert.deepEqual(settleChoice(start, { shopId: 'other' }, team), { shopId: 'other', barberId: 'h2', serviceId: 'braids', time: '' })
  assert.deepEqual(settleChoice(start, { barberId: 'h1' }, team), { shopId: 'salon', barberId: 'h1', serviceId: 'braids', time: '' })
  assert.equal(settleChoice({ ...start, serviceId: 'braids', barberId: 'h1', shopId: 'salon' }, { shopId: 'other' }, team).serviceId, 'braids')
})
test('picking a time keeps everything else', () => assert.equal(settleChoice(start, { time: '2:00 PM' }, team).time, '2:00 PM'))

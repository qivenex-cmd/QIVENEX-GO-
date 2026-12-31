import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { failed, OPEN, passwordKey, secondsLocked, sha256, strongPassword } from './auth.ts'

test('sha256 matches the standard library', () => {
  for (const s of ['', 'abc', 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(64), 'é₦ long '.repeat(40)]) assert.equal(sha256(s), createHash('sha256').update(s).digest('hex'))
})
test('email case and spaces do not matter, password case does', () => {
  assert.equal(passwordKey(' A@B.test ', 'x'), passwordKey('a@b.test', 'x'))
  assert.notEqual(passwordKey('a@b.test', 'x'), passwordKey('a@b.test', 'X'))
})
test('five wrong tries lock sign in, and the next lock is longer', () => {
  let g = OPEN
  for (let i = 0; i < 4; i++) g = failed(g, 0)
  assert.equal(secondsLocked(g, 0), 0)
  g = failed(g, 0)
  assert.equal(secondsLocked(g, 0), 60)
  assert.equal(secondsLocked(g, 61_000), 0)
  for (let i = 0; i < 5; i++) g = failed(g, 100_000)
  assert.equal(secondsLocked(g, 100_000), 120)
})
test('new passwords need length, a letter and a number', () => {
  assert.equal(strongPassword('abc123'), false)
  assert.equal(strongPassword('abcdefgh'), false)
  assert.equal(strongPassword('abcdefg1'), true)
})

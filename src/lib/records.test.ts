import assert from 'node:assert/strict'
import { test } from 'node:test'
import { afterPacking, recordErrors, recordTotal, type RecordField } from './records.ts'

const fields: RecordField[] = [{ key: 'name', label: 'Name' }, { key: 'cost', label: 'Cost', rule: 'amount' }, { key: 'kind', label: 'Kind', options: ['A', 'B'] }]

test('a record needs every field filled in properly', () => {
  assert.deepEqual(Object.keys(recordErrors(fields, {})), ['name', 'cost', 'kind'])
  assert.deepEqual(Object.keys(recordErrors(fields, { name: 'Gas', cost: '5', kind: 'C' })), ['cost', 'kind'])
  assert.deepEqual(recordErrors(fields, { name: 'Gas', cost: '5000', kind: 'A' }), {})
})
test('totals add the money field only when there is one', () => {
  const list = [{ id: '1', status: '', data: { cost: '500' } }, { id: '2', status: '', data: { cost: '700' } }]
  assert.equal(recordTotal(fields, list), 1200)
  assert.equal(recordTotal([fields[0]], list), null)
})
test('packing never takes stock below zero', () => {
  assert.equal(afterPacking(10, 3), 7)
  assert.equal(afterPacking(1, 3), 0)
})

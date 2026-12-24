import { test } from 'node:test'
import assert from 'node:assert/strict'
import { escapeHtml, singleLine, validate, renderTable } from './lib.js'

test('escapeHtml neutralises markup', () => {
  assert.equal(escapeHtml('<img src=x onerror="a()">&\''), '&lt;img src=x onerror=&quot;a()&quot;&gt;&amp;&#39;')
  assert.equal(escapeHtml(undefined), '')
})

test('singleLine strips header-injection characters', () => {
  assert.equal(singleLine('a\r\nBcc: x@y.z'), 'a Bcc: x@y.z')
})

const rules = {
  name: { required: true, max: 10 },
  email: { type: 'email', required: true },
  travelers: { type: 'int', required: true, min: 1, max: 30 },
  date: { type: 'date' },
}

test('validate accepts good input and coerces ints', () => {
  const r = validate({ name: ' Ann ', email: 'a@b.co', travelers: '2', date: '2030-02-28' }, rules)
  assert.deepEqual(r, { ok: true, data: { name: 'Ann', email: 'a@b.co', travelers: 2, date: '2030-02-28' } })
})

test('validate rejects bad input', () => {
  const r = validate({ name: 'x'.repeat(11), email: 'nope', travelers: '99', date: '2030-02-31' }, rules)
  assert.equal(r.ok, false)
  assert.deepEqual(Object.keys(r.errors).sort(), ['date', 'email', 'name', 'travelers'])
})

test('validate rejects objects and missing required fields', () => {
  const r = validate({ name: { $ne: 1 }, email: 'a@b.co' }, rules)
  assert.equal(r.ok, false)
  assert.equal(r.errors.name, 'invalid')
  assert.equal(r.errors.travelers, 'required')
})

test('renderTable escapes values', () => {
  assert.ok(!renderTable('t', [['k', '<script>']]).includes('<script>'))
})

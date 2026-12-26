import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkListing, suggest } from '../src/rules.js'
import { LISTINGS, REGISTRY } from '../src/data.js'

test('suggestions', () => {
  assert.equal(suggest({ age: 2, condition: 'working', faults: [] }).choice, 'reuse')
  assert.equal(suggest({ age: 2, condition: 'partly', faults: ['screen'] }).choice, 'repair')
  assert.equal(suggest({ age: 2, condition: 'dead', faults: ['water'] }).choice, 'recycle')
  assert.equal(suggest({ age: 9, condition: 'working', faults: [] }).choice, 'recycle')
})

test('one accepted and one rejected listing per service', () => {
  for (const service of ['repair', 'reuse', 'recycle']) {
    const results = LISTINGS.filter((l) => l.service === service).map((l) => checkListing(l, REGISTRY).ok)
    assert.deepEqual(results, [true, false])
  }
})

const test = require('node:test')
const assert = require('node:assert/strict')
let closed, venues
 test.before(async () => {
  closed = (await import('../src/lib/pavilion-closures.mjs')).isPavilionClosed
  venues = (await import('../src/data/pavilion-venues.mjs')).pavilionVenues
})
const check = (slug, date) => closed(venues.find(v => v.slug === slug), new Date(date))
test('regular closures follow KST even before UTC midnight', () => {
  assert.equal(check('eunam-museum-of-art', '2026-09-06T15:00:00Z'), true)
  assert.equal(check('eunam-museum-of-art', '2026-09-06T14:59:59Z'), false)
})
test('Monday opening and Sunday closure exceptions', () => {
  assert.equal(check('cinema-gwangju', '2026-09-07'), false)
  assert.equal(check('chungjang-22', '2026-09-07'), false)
  assert.equal(check('chungjang-22', '2026-09-06'), true)
  assert.equal(check('house-of-missionary-wilson', '2026-09-08'), true)
})
test('ACC opens on holiday Monday and closes the following day', () => {
  assert.equal(check('national-asian-culture-center', '2026-10-05'), false)
  assert.equal(check('national-asian-culture-center', '2026-10-06'), true)
})
test('explicit holidays and SEEUM gaps', () => {
  assert.equal(check('yangnim-cultural-spring', '2026-09-24'), true)
  assert.equal(check('g-map', '2026-09-24'), false)
  assert.equal(check('g-map', '2026-09-25'), true)
  assert.equal(check('seeum', '2026-09-13'), true)
  assert.equal(check('seeum', '2026-09-14'), false)
})
test('expired schedule and invalid date never claim closure', () => {
  assert.equal(check('eunam-museum-of-art', '2027-09-06'), false)
  assert.equal(closed(venues[0], new Date('invalid')), false)
})

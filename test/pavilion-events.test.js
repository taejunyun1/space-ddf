const test = require('node:test')
const assert = require('node:assert/strict')
let eventCountdown, venueEventSchedule
test.before(async () => { ({ eventCountdown, venueEventSchedule } = await import('../src/lib/pavilion-events.mjs')) })
const now = new Date('2026-09-06T12:00:00+09:00')
for (const [date,badge] of [['2026-09-06','D-day'],['2026-09-09','D-3'],['2026-09-13','D-7'],['2026-10-17','D-41']]) {
 test(`calendar date ${date} displays ${badge}`,()=>assert.equal(eventCountdown({date},now),badge))
}
test('Korean midnight advances the day regardless of viewer timezone',()=>{
 assert.equal(eventCountdown({date:'2026-09-07'},new Date('2026-09-06T14:59:59Z')),'D-1')
 assert.equal(eventCountdown({date:'2026-09-07'},new Date('2026-09-06T15:00:00Z')),'D-day')
})
test('finished timed sessions and past dates have no upcoming badge',()=>{
 assert.equal(eventCountdown({date:'2026-09-06',endAt:'2026-09-06T12:00:00+09:00'},now),null)
 assert.equal(eventCountdown({date:'2026-09-05'},now),null)
})
test('date-only events remain D-day without inventing a time',()=>assert.equal(eventCountdown({date:'2026-09-06'},new Date('2026-09-06T23:59:00+09:00')),'D-day'))
test('cancelled and invalid dates never get a countdown',()=>{
 assert.equal(eventCountdown({date:'2026-09-09',cancelled:true},now),null)
 for(const date of ['2026-02-30','bad','']) assert.equal(eventCountdown({date},now),null)
})
test('venue schedules isolate venues and sort the nearest event first',()=>{
 const events=[{id:'later',venueSlug:'a',date:'2026-10-17'},{id:'other',venueSlug:'b',date:'2026-09-06'},{id:'past',venueSlug:'a',date:'2026-09-05'},{id:'soon',venueSlug:'a',date:'2026-09-09'}]
 const schedule=venueEventSchedule(events,'a',now)
 assert.deepEqual(schedule.upcoming.map(e=>e.id),['soon','later'])
 assert.equal(schedule.next.badge,'D-3')
 assert.deepEqual(schedule.past.map(e=>e.id),['past'])
})

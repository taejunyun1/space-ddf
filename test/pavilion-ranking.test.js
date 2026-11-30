const test = require('node:test')
const assert = require('node:assert/strict')
let rankPavilionVenues
test.before(async()=>{ ({ rankPavilionVenues } = await import('../src/lib/pavilion-ranking.mjs')) })
const venues=[{id:'near',slug:'near',lat:35.15,lng:126.91},{id:'far',slug:'far',lat:35.3,lng:127},{id:'middle',slug:'middle',lat:35.2,lng:126.95}]
const origin={lat:35.15,lng:126.91}
const schedules = (slug,badge)=>({[slug]:{next:{badge,date:'2026-09-09'}}})
test('with location and no events, nearest venues come first',()=>assert.deepEqual(rankPavilionVenues(venues,{},origin).map(v=>v.id),['near','middle','far']))
test('today, three days and seven days take priority before distance',()=>{
 const events={far:{next:{badge:'D-day'}},middle:{next:{badge:'D-3'}},near:{next:{badge:'D-7'}}}
 assert.deepEqual(rankPavilionVenues(venues,events,origin).map(v=>v.id),['far','middle','near'])
})
test('within the same event priority, distance decides',()=>{
 const events={near:{next:{badge:'D-day'}},far:{next:{badge:'D-day'}},middle:{next:{badge:'D-day'}}}
 assert.deepEqual(rankPavilionVenues(venues,events,origin).map(v=>v.id),['near','middle','far'])
})
test('events more than seven days away do not outrank nearby places with location',()=>assert.equal(rankPavilionVenues(venues,schedules('far','D-41'),origin)[0].id,'near'))
test('without location all future dates sort first, preserving stable order for ties',()=>{
 const events={far:{next:{badge:'D-41'}},middle:{next:{badge:'D-3'}}}
 assert.deepEqual(rankPavilionVenues(venues,events,null).map(v=>v.id),['middle','far','near'])
})
test('invalid coordinates are unknown, never treated as zero',()=>{
 const results=rankPavilionVenues([{id:'invalid',slug:'invalid',lat:'',lng:126},...venues],{},origin)
 assert.equal(results.at(-1).id,'invalid')
 assert.equal(results.at(-1).distanceKm,null)
 assert.equal(rankPavilionVenues(venues,{}, {lat:91,lng:126})[0].distanceKm,null)
})
test('no position and no event preserves source order without mutating inputs',()=>{
 const before=JSON.stringify(venues)
 assert.deepEqual(rankPavilionVenues(venues,{},null).map(v=>v.id),['near','far','middle'])
 assert.equal(JSON.stringify(venues),before)
})
test('distance is a straight-line kilometer measurement',()=>{
 const results=rankPavilionVenues(venues,{},origin)
 assert.equal(results[0].distanceKm,0)
 assert.ok(results[1].distanceKm>6 && results[1].distanceKm<7)
})

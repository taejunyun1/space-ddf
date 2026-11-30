const test = require('node:test')
const assert = require('node:assert/strict')

let buildPavilionDirectionsUrl
let formatTravelDuration
let requestRouteComparison
let summarizePavilionRoute

test.before(async () => {
  ({
    buildPavilionDirectionsUrl,
    formatTravelDuration,
    requestRouteComparison,
    summarizePavilionRoute,
  } = await import('../src/lib/pavilion-travel.mjs'))
})

test('directions link prefers valid coordinates and omits an absent origin', () => {
  assert.equal(
    buildPavilionDirectionsUrl({
      origin: null,
      destination: { lat: 35.1595, lng: 126.8526, address: 'fallback' },
      mode: 'transit',
    }),
    'https://www.google.com/maps/dir/?api=1&destination=35.1595%2C126.8526&travelmode=transit',
  )
})

test('directions link falls back from invalid coordinates to a trimmed address or name', () => {
  const url = buildPavilionDirectionsUrl({
    origin: { lat: '', lng: 181, address: ' 광주송정역 ' },
    destination: { lat: 91, lng: 126, name: 'Space DDF' },
    mode: 'driving',
  })

  assert.equal(
    url,
    'https://www.google.com/maps/dir/?api=1&origin=%EA%B4%91%EC%A3%BC%EC%86%A1%EC%A0%95%EC%97%AD&destination=Space+DDF&travelmode=driving',
  )
})

test('directions link rejects a destination with no usable coordinates or text', () => {
  assert.equal(buildPavilionDirectionsUrl({
    origin: '광주역',
    destination: { lat: null, lng: undefined, address: '   ' },
    mode: 'transit',
  }), '')
})

test('directions link maps the UI taxi mode to Google driving directions', () => {
  const url = buildPavilionDirectionsUrl({
    origin: { lat: true, lng: [], address: '광주역' },
    destination: { venue: 'Space DDF' },
    mode: 'taxi',
  })

  assert.equal(
    url,
    'https://www.google.com/maps/dir/?api=1&origin=%EA%B4%91%EC%A3%BC%EC%97%AD&destination=Space+DDF&travelmode=driving',
  )
})

test('travel duration rounds to useful Korean hour and minute text', () => {
  assert.equal(formatTravelDuration(29_500), '1분')
  assert.equal(formatTravelDuration(60 * 60_000 + 29 * 60_000), '1시간 29분')
  assert.equal(formatTravelDuration(2 * 60 * 60_000), '2시간')
  assert.equal(formatTravelDuration(NaN), '시간 정보 없음')
  assert.equal(formatTravelDuration(-1), '시간 정보 없음')
})

test('route summary extracts distance, transit lines, and walking time', () => {
  const summary = summarizePavilionRoute({
    durationMillis: 2_130_000,
    distanceMeters: 12_450,
    legs: [{
      steps: [
        { travelMode: 'WALKING', staticDurationMillis: 240_000 },
        { travelMode: 'TRANSIT', transitDetails: { transitLine: { nameShort: '송정98', name: '송정98번' } } },
        { travelMode: 'TRANSIT', transitDetails: { transitLine: { name: '송정98' } } },
        { travelMode: 'WALKING', staticDurationMillis: 91_000 },
      ],
    }],
  })

  assert.deepEqual(summary, {
    durationText: '36분',
    distanceText: '12.5km',
    transitLines: ['송정98', '송정98'],
    walkingText: '도보 6분',
  })
})

test('route comparison sends independent transit and traffic-aware driving requests', async () => {
  const calls = []
  const departureTime = new Date('2026-09-06T03:00:00.000Z')
  const computeRoutes = async request => {
    calls.push(request)
    const durationMillis = request.travelMode === 'TRANSIT' ? 1_800_000 : 900_000
    return { routes: [{ durationMillis, distanceMeters: 5_000, legs: [] }] }
  }

  const result = await requestRouteComparison({
    origin: { lat: 35.1, lng: 126.8 },
    destination: { address: 'Space DDF' },
    computeRoutes,
    departureTime,
  })

  assert.equal(result.transit.status, 'ok')
  assert.equal(result.transit.durationText, '30분')
  assert.equal(result.taxi.status, 'ok')
  assert.equal(result.taxi.durationText, '15분')
  assert.deepEqual(calls.map(call => call.travelMode).sort(), ['DRIVING', 'TRANSIT'])
  assert.equal(calls.find(call => call.travelMode === 'DRIVING').routingPreference, 'TRAFFIC_AWARE')
  assert.equal(calls.find(call => call.travelMode === 'TRANSIT').routingPreference, undefined)
  assert.ok(calls.every(call => call.departureTime === departureTime))
  assert.ok(calls.every(call => call.destination === 'Space DDF'))
})

test('route comparison keeps a valid taxi result when transit fails', async () => {
  const result = await requestRouteComparison({
    origin: '광주송정역',
    destination: { name: 'Space DDF' },
    computeRoutes: async request => {
      if (request.travelMode === 'TRANSIT') {
        const error = new Error('private provider detail')
        error.code = 'REQUEST_DENIED'
        throw error
      }
      return { routes: [{ durationMillis: 600_000, distanceMeters: 4_500 }] }
    },
  })

  assert.deepEqual(result.transit, { status: 'unavailable' })
  assert.equal(result.taxi.status, 'ok')
  assert.equal(result.taxi.durationText, '10분')
})

test('route comparison marks missing or non-finite durations unavailable without guessing', async () => {
  const result = await requestRouteComparison({
    origin: '광주역',
    destination: 'Space DDF',
    computeRoutes: async request => request.travelMode === 'TRANSIT'
      ? { routes: [] }
      : { routes: [{ durationMillis: Infinity, distanceMeters: 1_000 }] },
  })

  assert.deepEqual(result, {
    transit: { status: 'unavailable' },
    taxi: { status: 'unavailable' },
  })
})

test('route comparison times out one mode without discarding the other result', async () => {
  const result = await requestRouteComparison({
    origin: '광주역',
    destination: 'Space DDF',
    timeoutMs: 10,
    computeRoutes: request => request.travelMode === 'TRANSIT'
      ? new Promise(() => {})
      : Promise.resolve({ routes: [{ durationMillis: 720_000, distanceMeters: 4_000, legs: [] }] }),
  })

  assert.deepEqual(result.transit, { status: 'unavailable' })
  assert.equal(result.taxi.status, 'ok')
  assert.equal(result.taxi.durationText, '12분')
  assert.equal(result.taxi.walkingText, '')
})

const test = require('node:test')
const assert = require('node:assert/strict')
let buildPavilionMapLaunch, startMapAppLaunch
const destination = { lat: 35.15, lng: 126.91, venue: '광주극장' }
const origin = { lat: 35.1, lng: 126.9, name: '현재 위치' }
test.before(async () => { ({ buildPavilionMapLaunch, startMapAppLaunch } = await import('../src/lib/pavilion-map-launch.mjs')) })
for (const provider of ['google', 'naver']) {
  for (const mode of ['transit', 'taxi']) {
    test(`${provider} ${mode} iOS opens the specific app with destination and origin`, () => {
      const launch = buildPavilionMapLaunch({ provider, mode, platform: 'ios', destination, origin })
      const url = new URL(launch.url)
      assert.equal(url.protocol, provider === 'google' ? 'comgooglemaps:' : 'nmap:')
      if (provider === 'google') {
        assert.equal(url.searchParams.get('daddr'), '35.15,126.91')
        assert.equal(url.searchParams.get('saddr'), '35.1,126.9')
        assert.equal(url.searchParams.get('directionsmode'), mode === 'taxi' ? 'driving' : 'transit')
      } else {
        assert.equal(url.pathname, mode === 'taxi' ? '/car' : '/public')
        assert.equal(url.searchParams.get('dname'), '광주극장')
        assert.equal(url.searchParams.get('slat'), '35.1')
      }
      assert.match(launch.webUrl, /^https:\/\//)
    })
  }
  test(`${provider} Android targets its app package with encoded web fallback`, () => {
    const launch = buildPavilionMapLaunch({ provider, platform: 'android', destination, mode: 'transit' })
    assert.match(launch.url, /^intent:\/\//)
    assert.ok(launch.url.includes(`package=${provider === 'google' ? 'com.google.android.apps.maps' : 'com.nhn.android.nmap'};`))
    assert.ok(launch.url.includes(`S.browser_fallback_url=${encodeURIComponent(launch.webUrl)};`))
  })
  test(`${provider} desktop keeps web directions`, () => {
    const launch = buildPavilionMapLaunch({ provider, platform: 'desktop', destination })
    assert.equal(launch.url, launch.webUrl)
    assert.match(launch.url, /^https:\/\//)
  })
}
test('unknown current position is left for the map app to resolve', () => {
  const google = new URL(buildPavilionMapLaunch({ provider: 'google', platform: 'ios', destination }).url)
  assert.equal(google.searchParams.get('saddr'), '')
  const naver = new URL(buildPavilionMapLaunch({ provider: 'naver', platform: 'ios', destination }).url)
  assert.equal(naver.searchParams.has('slat'), false)
})
function harness() {
  const listeners = new Map(), timers = new Map(), navigations = []
  let id = 0
  const doc = { hidden: false, addEventListener: (k, v) => listeners.set(k, v), removeEventListener: k => listeners.delete(k) }
  const win = { location: { assign: url => navigations.push(url) }, setTimeout: fn => { timers.set(++id, fn); return id }, clearTimeout: n => timers.delete(n), addEventListener: doc.addEventListener, removeEventListener: doc.removeEventListener }
  return { win, doc, listeners, timers, navigations }
}
const ios = { platform: 'ios', url: 'comgooglemaps://?daddr=35,126', webUrl: 'https://www.google.com/maps/dir/?api=1' }
test('iOS launches synchronously and falls back to web while still visible', () => {
  const env = harness()
  startMapAppLaunch(ios, env)
  assert.deepEqual(env.navigations, [ios.url])
  ;[...env.timers.values()][0]()
  assert.deepEqual(env.navigations, [ios.url, ios.webUrl])
  assert.equal(env.listeners.size, 0)
})
test('opening the app cancels fallback even after returning to the browser', () => {
  const env = harness()
  startMapAppLaunch(ios, env)
  env.doc.hidden = true
  env.listeners.get('visibilitychange')()
  env.doc.hidden = false
  assert.equal(env.timers.size, 0)
  assert.deepEqual(env.navigations, [ios.url])
})
test('unmount/repeated click cleanup cancels stale fallback and listeners', () => {
  const env = harness()
  const cancel = startMapAppLaunch(ios, env)
  cancel()
  assert.equal(env.timers.size, 0)
  assert.equal(env.listeners.size, 0)
})
test('Android relies on intent fallback without a competing timer', () => {
  const env = harness()
  startMapAppLaunch({ ...ios, platform: 'android', url: 'intent://maps' }, env)
  assert.equal(env.timers.size, 0)
  assert.deepEqual(env.navigations, ['intent://maps'])
})

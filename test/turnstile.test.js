const assert = require('node:assert/strict')
const test = require('node:test')

test('Turnstile rejects missing token before calling the provider', async () => {
  const { verifyTurnstileToken } = await import('../src/server/turnstile.mjs')
  let calls = 0
  await assert.rejects(
    verifyTurnstileToken({ secret: 'secret', fetchImpl: async () => { calls += 1 } }),
    error => error.code === 'turnstile_required' && error.status === 400,
  )
  assert.equal(calls, 0)
})

test('Turnstile maps failed provider responses to a stable error', async () => {
  const { verifyTurnstileToken } = await import('../src/server/turnstile.mjs')
  await assert.rejects(
    verifyTurnstileToken({ token: 'bad', secret: 'secret', fetchImpl: async () => Response.json({ success: false }) }),
    error => error.code === 'turnstile_failed' && error.status === 400,
  )
})

test('Turnstile accepts the expected hostname and action', async () => {
  const { verifyTurnstileToken, TURNSTILE_VERIFY_URL } = await import('../src/server/turnstile.mjs')
  let request
  const result = await verifyTurnstileToken({
    token: 'good', secret: 'secret', expectedHostname: 'spaceddf.xyz', expectedAction: 'rental_request',
    remoteIp: '203.0.113.10',
    fetchImpl: async (url, init) => {
      request = { url, init }
      return Response.json({ success: true, hostname: 'spaceddf.xyz', action: 'rental_request' })
    },
  })
  assert.deepEqual(result, { success: true })
  assert.equal(request.url, TURNSTILE_VERIFY_URL)
  assert.match(request.init.body, /secret=secret/)
  assert.match(request.init.body, /response=good/)
  assert.match(request.init.body, /remoteip=203\.0\.113\.10/)
})

test('Turnstile maps network failures to an unavailable error', async () => {
  const { verifyTurnstileToken } = await import('../src/server/turnstile.mjs')
  await assert.rejects(
    verifyTurnstileToken({ token: 'good', secret: 'secret', fetchImpl: async () => { throw new Error('offline') } }),
    error => error.code === 'turnstile_unavailable' && error.status === 503,
  )
})

test('Turnstile rejects a missing server secret', async () => {
  const { verifyTurnstileToken } = await import('../src/server/turnstile.mjs')
  await assert.rejects(
    verifyTurnstileToken({ token: 'good' }),
    error => error.code === 'turnstile_unavailable' && error.status === 503,
  )
})

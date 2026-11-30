const assert = require('node:assert/strict')
const test = require('node:test')

test('runtime verification config exposes only the public key with no caching', async () => {
  const { handleRentalVerificationConfig } = await import('../src/server/rental-verification-config.mjs')
  const response = handleRentalVerificationConfig({ env: {
    TURNSTILE_SITE_KEY: 'runtime-public-key',
    TURNSTILE_SECRET_KEY: 'server-secret',
    MANAGE_AUTH_PASSWORD: 'private-password',
  } })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await response.json(), { data: { turnstileSiteKey: 'runtime-public-key' } })
})

test('existing VITE runtime binding is accepted for deployment compatibility', async () => {
  const { handleRentalVerificationConfig } = await import('../src/server/rental-verification-config.mjs')
  const response = handleRentalVerificationConfig({ env: {
    VITE_TURNSTILE_SITE_KEY: 'existing-public-key', TURNSTILE_SECRET_KEY: 'server-secret',
  } })
  assert.equal((await response.json()).data.turnstileSiteKey, 'existing-public-key')
})

test('missing key or server verification fails closed without exposing credentials', async () => {
  const { handleRentalVerificationConfig } = await import('../src/server/rental-verification-config.mjs')
  for (const env of [{}, { TURNSTILE_SITE_KEY: 'public' }, { TURNSTILE_SECRET_KEY: 'private' }]) {
    const response = handleRentalVerificationConfig({ env })
    assert.equal(response.status, 503)
    const payload = await response.json()
    assert.equal(payload.error.code, 'turnstile_unavailable')
    assert.equal(payload.data, undefined)
  }
})

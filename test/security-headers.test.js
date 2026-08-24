const assert = require('node:assert/strict')
const test = require('node:test')

test('shared security headers preserve response metadata and cache policy', async () => {
  const { applySecurityHeaders } = await import('../src/server/security-headers.mjs')
  const response = applySecurityHeaders(new Response('{"ok":true}', {
    status: 401,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'set-cookie': 'a=b' },
  }))
  assert.equal(response.status, 401)
  assert.equal(response.headers.get('content-type'), 'application/json')
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(response.headers.get('set-cookie'), 'a=b')
  assert.equal(response.headers.get('x-frame-options'), 'DENY')
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff')
  assert.match(response.headers.get('content-security-policy'), /frame-ancestors 'none'/)
})

test('HTML policy allows existing styles but denies framing and unsafe forms', async () => {
  const { applySecurityHeaders } = await import('../src/server/security-headers.mjs')
  const response = applySecurityHeaders(new Response('<html />', {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  }), { isHtml: true })
  const csp = response.headers.get('content-security-policy')
  assert.match(csp, /frame-ancestors 'none'/)
  assert.match(csp, /base-uri 'self'/)
  assert.match(csp, /form-action 'self'/)
  assert.match(csp, /style-src 'self' 'unsafe-inline'/)
  assert.match(csp, /www\.googletagmanager\.com/)
  assert.match(csp, /challenges\.cloudflare\.com/)
})

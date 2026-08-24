const COMMON_HEADERS = {
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'x-permitted-cross-domain-policies': 'none',
  'permissions-policy': 'camera=(), geolocation=(self), microphone=(), payment=(), usb=()',
}

const HTML_CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com https://fastly.jsdelivr.net",
  "img-src 'self' data: blob:",
  "frame-src https://challenges.cloudflare.com https://www.google.com",
  "connect-src 'self' https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const JSON_CSP = "default-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'"

export function applySecurityHeaders(response, { isHtml = false } = {}) {
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(COMMON_HEADERS)) headers.set(name, value)
  headers.set('content-security-policy', isHtml ? HTML_CSP : JSON_CSP)
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

export { HTML_CSP, JSON_CSP }

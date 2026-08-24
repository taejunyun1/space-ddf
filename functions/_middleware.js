import { applySecurityHeaders } from '../src/server/security-headers.mjs'

export async function onRequest(context) {
  const response = await context.next()
  const contentType = response.headers.get('content-type') || ''
  return applySecurityHeaders(response, { isHtml: contentType.toLowerCase().includes('text/html') })
}

import { applySecurityHeaders } from '../src/server/security-headers.mjs'

export async function onRequest(context) {
  const response = await context.next()
  const pathname = new URL(context.request.url).pathname
  if (/^\/(admin|api)(\/|$)/.test(pathname)) {
    const headers = new Headers(response.headers)
    headers.set('X-Robots-Tag', 'noindex, nofollow')
    return applySecurityHeaders(new Response(response.body, { status: response.status, statusText: response.statusText, headers }), { isHtml: (headers.get('content-type') || '').includes('text/html') })
  }
  const contentType = response.headers.get('content-type') || ''
  return applySecurityHeaders(response, { isHtml: contentType.toLowerCase().includes('text/html') })
}

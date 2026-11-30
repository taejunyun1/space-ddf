import { isPublicContent } from '../lib/content-visibility.mjs'
export async function serveManagedDetailRoute(context) {
  const slug = new URL(context.request.url).pathname.split('/').filter(Boolean)[1]
  if (!isPublicContent({ slug })) return new Response('공개되지 않은 페이지입니다.', { status: 410, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' } })
  const assetResponse = await context.env.ASSETS.fetch(context.request)
  if (assetResponse.status !== 404) return assetResponse

  const shellUrl = new URL('/', context.request.url)
  return context.env.ASSETS.fetch(new Request(shellUrl, context.request))
}

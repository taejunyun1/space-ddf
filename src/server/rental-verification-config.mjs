// Only the public widget key belongs in this response. Secrets stay server-side.
export function handleRentalVerificationConfig({ env }) {
  const turnstileSiteKey = String(env.TURNSTILE_SITE_KEY || env.VITE_TURNSTILE_SITE_KEY || '').trim()
  const ready = Boolean(turnstileSiteKey && env.TURNSTILE_SECRET_KEY)
  return new Response(JSON.stringify(ready
    ? { data: { turnstileSiteKey } }
    : { error: { code: 'turnstile_unavailable', message: '보안 인증을 준비하지 못했습니다. 잠시 후 다시 시도해주세요.' } }), {
    status: ready ? 200 : 503,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

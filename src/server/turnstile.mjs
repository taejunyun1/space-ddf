import { RentalApiError } from './rental-api-error.mjs'

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const DEFAULT_ACTION = 'rental_request'

export async function verifyTurnstileToken({
  token,
  secret,
  expectedHostname = '',
  expectedAction = DEFAULT_ACTION,
  remoteIp = '',
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!token) throw new RentalApiError(400, 'turnstile_required', '보안 인증을 완료해주세요.')
  if (!secret) throw new RentalApiError(503, 'turnstile_unavailable', '보안 인증을 준비하지 못했습니다. 잠시 후 다시 시도해주세요.')
  if (typeof fetchImpl !== 'function') throw new RentalApiError(503, 'turnstile_unavailable', '보안 인증을 준비하지 못했습니다. 잠시 후 다시 시도해주세요.')

  const form = new URLSearchParams({ secret, response: token })
  if (remoteIp) form.set('remoteip', remoteIp)
  try {
    const response = await fetchImpl(VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    })
    if (!response.ok) throw new Error('provider_not_ok')
    const payload = await response.json()
    const hostnameMatches = !expectedHostname || payload.hostname === expectedHostname
    const actionMatches = !expectedAction || payload.action === expectedAction
    if (payload.success !== true || !hostnameMatches || !actionMatches) {
      throw new RentalApiError(400, 'turnstile_failed', '보안 인증에 실패했습니다. 다시 시도해주세요.')
    }
    return { success: true }
  } catch (error) {
    if (error instanceof RentalApiError) throw error
    throw new RentalApiError(503, 'turnstile_unavailable', '보안 인증을 확인하지 못했습니다. 잠시 후 다시 시도해주세요.')
  }
}

export { VERIFY_URL as TURNSTILE_VERIFY_URL }

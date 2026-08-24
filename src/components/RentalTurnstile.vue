<template>
  <div class="rental-turnstile" aria-live="polite">
    <div ref="container" />
    <p v-if="message" class="rental-turnstile-message">{{ message }}</p>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ siteKey: { type: String, default: '' } })
const emit = defineEmits(['verified', 'expired', 'error'])
const container = ref(null)
const message = ref('')
let widgetId = null
let scriptPromise

function loadTurnstileScript() {
  if (globalThis.turnstile) return Promise.resolve(globalThis.turnstile)
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-turnstile-script]')
    if (existing) {
      existing.addEventListener('load', () => resolve(globalThis.turnstile), { once: true })
      existing.addEventListener('error', reject, { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.defer = true
    script.dataset.turnstileScript = 'true'
    script.onload = () => resolve(globalThis.turnstile)
    script.onerror = reject
    document.head.appendChild(script)
  })
  return scriptPromise
}

onMounted(async () => {
  if (!props.siteKey) {
    message.value = '보안 인증을 불러오지 못했습니다. 관리자에게 문의해주세요.'
    emit('error', new Error('turnstile_site_key_missing'))
    return
  }
  try {
    const turnstile = await loadTurnstileScript()
    if (!turnstile || !container.value) throw new Error('turnstile_unavailable')
    widgetId = turnstile.render(container.value, {
      sitekey: props.siteKey,
      action: 'rental_request',
      callback: token => { message.value = ''; emit('verified', token) },
      'expired-callback': () => { message.value = '보안 인증이 만료되었습니다. 다시 인증해주세요.'; emit('expired') },
      'error-callback': () => { message.value = '보안 인증에 실패했습니다. 다시 시도해주세요.'; emit('error', new Error('turnstile_failed')) },
    })
  } catch (error) {
    message.value = '보안 인증을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.'
    emit('error', error)
  }
})

onBeforeUnmount(() => {
  if (widgetId !== null && globalThis.turnstile?.remove) globalThis.turnstile.remove(widgetId)
})
</script>

<style scoped>
.rental-turnstile { min-height: 72px; }
.rental-turnstile-message { margin: 6px 0 0; color: #a32f22; font-size: 12px; }
</style>

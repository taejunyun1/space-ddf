<template>
  <div class="rental-turnstile" aria-live="polite" :aria-busy="isLoading">
    <span class="rental-turnstile-label">보안 확인</span>
    <div ref="container" />
    <p v-if="isLoading" class="rental-turnstile-loading">보안 인증을 불러오는 중입니다.</p>
    <p v-if="message" class="rental-turnstile-message">{{ message }}</p>
    <button v-if="message" type="button" class="rental-turnstile-retry" :disabled="isLoading" @click="reset">
      보안 인증 다시 시도
    </button>
  </div>
</template>

<script>
// Shared across SPA mounts; a failed load must not poison subsequent attempts.
let scriptPromise = null

function loadTurnstileScript() {
  if (globalThis.turnstile) return Promise.resolve(globalThis.turnstile)
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise((resolve, reject) => {
    let script = document.querySelector('script[data-turnstile-script]')
    const isNew = !script
    if (isNew) {
      script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.dataset.turnstileScript = 'true'
    }
    const finish = (error) => {
      clearTimeout(timeout)
      script.removeEventListener('load', loaded)
      script.removeEventListener('error', failed)
      if (error) {
        script.remove()
        reject(error)
      } else {
        resolve(globalThis.turnstile)
      }
    }
    const loaded = () => finish(globalThis.turnstile ? null : new Error('turnstile_unavailable'))
    const failed = () => finish(new Error('turnstile_script_failed'))
    const timeout = setTimeout(() => finish(new Error('turnstile_script_timeout')), 15000)
    script.addEventListener('load', loaded, { once: true })
    script.addEventListener('error', failed, { once: true })
    if (isNew) document.head.appendChild(script)
  }).catch(error => {
    scriptPromise = null
    throw error
  })
  return scriptPromise
}
</script>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { fetchRentalVerificationConfig } from '@/services/rentals'

const props = defineProps({ siteKey: { type: String, default: '' } })
const emit = defineEmits(['verified', 'expired', 'error'])
const container = ref(null)
const message = ref('')
const isLoading = ref(false)
let widgetId = null
let disposed = false

async function initialize() {
  if (isLoading.value || disposed) return
  isLoading.value = true
  message.value = ''
  try {
    const siteKey = props.siteKey.trim() || (await fetchRentalVerificationConfig())?.turnstileSiteKey
    if (!siteKey) throw new Error('turnstile_site_key_missing')
    if (disposed) return
    const turnstile = await loadTurnstileScript()
    if (disposed || !container.value) return
    widgetId = turnstile.render(container.value, {
      sitekey: siteKey,
      action: 'rental_request',
      size: 'flexible',
      theme: 'light',
      callback: token => { message.value = ''; emit('verified', token) },
      'expired-callback': () => {
        message.value = '보안 인증이 만료되었습니다. 다시 인증해주세요.'
        emit('expired')
      },
      'timeout-callback': () => {
        message.value = '보안 인증 시간이 초과되었습니다. 다시 시도해주세요.'
        emit('expired')
      },
      'error-callback': () => {
        message.value = '보안 인증에 실패했습니다. 다시 시도해주세요.'
        emit('error', new Error('turnstile_failed'))
      },
    })
  } catch (error) {
    if (!disposed) {
      message.value = '보안 인증을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.'
      emit('error', error)
    }
  } finally {
    isLoading.value = false
  }
}

async function reset() {
  if (isLoading.value || disposed) return
  emit('expired')
  message.value = ''
  if (widgetId !== null && globalThis.turnstile) {
    try {
      globalThis.turnstile.reset(widgetId)
      return
    } catch {
      try {
        globalThis.turnstile.remove(widgetId)
      } catch {
        // An already-removed widget can still be rendered again below.
      }
      widgetId = null
    }
  }
  await initialize()
}

defineExpose({ reset })
onMounted(initialize)
onBeforeUnmount(() => {
  disposed = true
  if (widgetId !== null && globalThis.turnstile?.remove) globalThis.turnstile.remove(widgetId)
})
</script>

<style scoped>
.rental-turnstile { min-height: 72px; min-width: 0; }
.rental-turnstile-label { display: block; margin-bottom: 8px; font-size: 13px; }
.rental-turnstile-loading { margin: 6px 0 0; color: #666; font-size: 12px; }
.rental-turnstile-message { margin: 6px 0 0; color: #a32f22; font-size: 12px; }
.rental-turnstile-retry {
  margin-top: 8px;
  padding: 8px 12px;
  border: 1px solid currentColor;
  background: #fff;
  color: #1c1c1c;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.rental-turnstile-retry:disabled { opacity: 0.5; cursor: wait; }
</style>

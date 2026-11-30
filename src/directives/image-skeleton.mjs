const states = new WeakMap()
const sourceKey = el => `${el.getAttribute('src') || ''}|${el.getAttribute('srcset') || ''}`
export const imageSkeleton = {
  mounted(el, binding) {
    let generation = 0
    let disposed = false
    let key = sourceKey(el)
    const finish = async () => {
      const token = generation
      if (!el.complete || !el.naturalWidth) return
      try { await el.decode?.() } catch { /* A loaded image can still be displayed if decoding rejects. */ }
      if (!disposed && token === generation && key === sourceKey(el)) el.classList.remove('image-skeleton-loading')
    }
    const fail = () => {
      el.classList.remove('image-skeleton-loading')
      el.classList.add('image-skeleton-error')
    }
    const reset = () => {
      generation++
      key = sourceKey(el)
      el.classList.remove('image-skeleton-error')
      el.classList.add('image-skeleton-loading')
      if (el.complete) { if (el.naturalWidth) finish(); else fail() }
    }
    if (binding.value) el.style.setProperty('aspect-ratio', `auto ${binding.value}`)
    el.addEventListener('load', finish)
    el.addEventListener('error', fail)
    states.set(el, { reset, key: () => key, dispose: () => { disposed = true; generation++; el.removeEventListener('load', finish); el.removeEventListener('error', fail) } })
    reset()
  },
  updated(el) {
    const state = states.get(el)
    if (state && state.key() !== sourceKey(el)) state.reset()
  },
  beforeUnmount(el) { states.get(el)?.dispose(); states.delete(el) },
}

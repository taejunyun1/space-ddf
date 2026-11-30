<template>
  <section v-if="images.length" class="detail-carousel" aria-label="포스터와 전시 사진" aria-roledescription="캐러셀" @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
    <div class="carousel-stage">
      <button class="carousel-image" type="button" :aria-label="`${active.alt} 크게 보기`" @click="open" @pointerdown="startSwipe" @pointerup="endSwipe" @pointercancel="swipe = null">
        <img :key="active.src" v-image-skeleton :src="active.src" :srcset="active.srcset" :sizes="active.sizes" :alt="active.alt" decoding="async" :fetchpriority="index === 0 ? 'high' : 'auto'" draggable="false">
      </button>
      <template v-if="images.length > 1">
        <button type="button" class="carousel-arrow previous" aria-label="이전 사진" @click="move(-1)">‹</button>
        <button type="button" class="carousel-arrow next" aria-label="다음 사진" @click="move(1)">›</button>
      </template>
      <button type="button" class="carousel-expand" aria-label="선택한 사진 크게 보기" @click="open">Expand ↗</button>
      <span class="carousel-count" aria-live="polite" aria-atomic="true">{{ String(index + 1).padStart(2, '0') }} / {{ String(images.length).padStart(2, '0') }}</span>
    </div>
    <div v-if="images.length > 1" ref="rail" class="carousel-thumbnails" aria-label="사진 선택">
      <button v-for="(image, i) in images" :key="`${i}-${image.src}`" type="button" :aria-label="`${i + 1}번 ${image.label === 'Poster' ? '포스터' : '전시 사진'} 보기`" :aria-pressed="index === i" @click="select(i)">
        <img v-image-skeleton :src="image.thumb || image.src" alt="" loading="lazy" decoding="async" draggable="false">
        <span>{{ image.label }}</span>
      </button>
    </div>
    <p v-if="active.caption" class="carousel-caption">{{ active.caption }}</p>
  </section>
</template>
<script setup>
import { computed, nextTick, ref } from 'vue'
import { nextImageIndex, swipeDirection } from '@/lib/detail-images.mjs'
const props = defineProps({ images: { type: Array, default: () => [] } })
const emit = defineEmits(['open'])
const index = ref(0)
const active = computed(() => props.images[index.value] || props.images[0])
const rail = ref(null)
let swipe = null
let suppressClickUntil = 0
async function select(value) {
  index.value = value
  await nextTick()
  const button = rail.value?.children[value]
  if (button) rail.value.scrollTo({ left: button.offsetLeft - rail.value.clientWidth / 2 + button.offsetWidth / 2, behavior: 'instant' })
}
function move(direction) { select(nextImageIndex(index.value, direction, props.images.length)) }
function open() { if (Date.now() >= suppressClickUntil) emit('open', index.value) }
function startSwipe(event) { if (event.pointerType === 'touch') { swipe = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId) } }
function endSwipe(event) {
  if (!swipe) return
  const dx = event.clientX - swipe.x
  const dy = event.clientY - swipe.y
  swipe = null
  const direction = swipeDirection(dx, dy)
  if (direction) {
    suppressClickUntil = Date.now() + 500
    move(direction)
  }
}
</script>
<style scoped>
.detail-carousel { min-width: 0; padding: 16px; border-right: 1px solid var(--ddf-line); background: var(--ddf-paper-soft, #f5f4f1); }
.carousel-stage { position: relative; aspect-ratio: 4 / 3; background: #eeedeb; }
.carousel-image { display: block; width: 100%; height: 100%; padding: 0; border: 0; background: transparent; cursor: zoom-in; touch-action: pan-y pinch-zoom; }
.carousel-image img { display: block; width: 100%; height: 100%; object-fit: contain; }
.carousel-arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 44px; height: 44px; border: 1px solid var(--ddf-line); color: var(--ddf-ink); background: #fffffff0; font-size: 28px; line-height: 1; cursor: pointer; }
.previous { left: 0; }.next { right: 0; }
.carousel-expand { position: absolute; top: 10px; right: 10px; min-height: 44px; padding: 8px 12px; border: 1px solid var(--ddf-line); background: #fffffff0; color: var(--ddf-ink); font: 11px/1.3 var(--ddf-font-mono); cursor: zoom-in; }
.carousel-count { position: absolute; bottom: 10px; right: 10px; padding: 5px 8px; background: #fffffff0; font: 11px/1.3 var(--ddf-font-mono); pointer-events: none; }
.carousel-thumbnails { position: relative; display: flex; gap: 8px; overflow-x: auto; overscroll-behavior-x: contain; margin-top: 12px; padding: 2px 2px 8px; scrollbar-width: thin; }
.carousel-thumbnails button { flex: 0 0 64px; width: 64px; padding: 3px; border: 1px solid transparent; background: transparent; color: var(--ddf-muted); cursor: pointer; }
.carousel-thumbnails button[aria-pressed="true"] { border-color: var(--ddf-ink); color: var(--ddf-ink); }
.carousel-thumbnails img { display: block; width: 56px; height: 56px; object-fit: cover; }
.carousel-thumbnails span { display: block; text-align: left; margin-top: 5px; font: 10px/1.3 var(--ddf-font-mono); }
.carousel-caption { margin: 8px 0 0; font-size: 12px; line-height: 1.6; color: var(--ddf-muted); }
button:focus-visible { outline: 2px solid var(--ddf-ink); outline-offset: 2px; }
@media(max-width:760px) { .detail-carousel { border-right: 0; border-bottom: 1px solid var(--ddf-line); padding: 12px; }.carousel-thumbnails button { flex-basis: 56px; width: 56px; }.carousel-thumbnails img { width: 48px; height: 48px; } }
</style>

<template>
  <NotFound v-if="!item" />
  <article v-else class="detail-wrap">
    <div class="main">
      <header class="detail-head">
        <RouterLink :to="`/home#${type === 'project' ? 'project' : 'show'}`">← {{ typeLabel }} archive</RouterLink>
        <span>{{ recordNumber }} / {{ typeLabel }}</span>
      </header>

      <section class="content-grid">
        <div class="poster-row">
          <DetailCarousel :key="`${type}-${slug}`" :images="carouselImages" @open="openLightbox" />

          <div
            class="credit-block"
          >
            <p class="record-label">Space DDF · {{ typeLabel }}</p>
            <h1 class="detail-title">{{ item?.title }}</h1>
            <p
              v-if="item?.dateRange"
              class="detail-date date-chip"
              style="margin-top:0"
            >
              <span class="credit-label">Date</span><span>{{ item?.dateRange }}</span>
            </p>

            <p
              v-for="group in creditGroups"
              :key="group.label"
              class="credit-line"
            >
              <span class="credit-label">{{ group.label }}</span>
              <span v-if="group.entries.length" class="credit-values">
                <template v-for="(entry, entryIndex) in group.entries" :key="`${group.label}-${entryIndex}`">
                  <span v-if="entryIndex" class="credit-separator">, </span>
                  <template v-if="entry.kind === 'instagram'">
                    <span>{{ entry.value }}</span>
                    <a
                      class="instagram-link"
                      :href="entry.href"
                      :aria-label="`${entry.value || group.label} Instagram 열기`"
                      target="_blank"
                      rel="noopener noreferrer"
                    ><InstagramIcon /></a>
                  </template>
                  <a
                    v-else-if="entry.href"
                    :href="entry.href"
                    target="_blank"
                    rel="noopener noreferrer"
                  >{{ entry.value || entry.linkLabel }}</a>
                  <span v-else>{{ entry.value }}</span>
                </template>
              </span>
            </p>

            <p v-if="item?.location" class="location-line">
              <span class="credit-label">Location</span><span>스페이스 DDF</span>
            </p>
          </div>
        </div>

        <div class="text-row">
          <section v-if="bodyParas.length" class="body-block detail-copy-intro" aria-labelledby="detail-short-intro-label">
            <p id="detail-short-intro-label" class="detail-copy-label">짧은 소개</p>
            <p
              v-for="(para, i) in bodyParas"
              :key="'body' + i"
              class="body-text"
            >
              {{ para }}
            </p>
          </section>

          <section v-if="descriptionParas.length" class="desc-block detail-copy-body" aria-labelledby="detail-body-label">
            <p id="detail-body-label" class="detail-copy-label">본문</p>
            <p
              v-for="(d, i) in descriptionParas"
              :key="'desc' + i"
              class="desc-text"
            >
              {{ d }}
            </p>
          </section>
        </div>
      </section>

      <section class="detail-rental-link" aria-label="Space DDF 대관 안내">
        <p>Space DDF는 예술전시와 예술 워크숍 프로젝트의 공간 대관 신청을 받습니다.</p>
        <RouterLink to="/rental">광주 전시공간 대관 안내 →</RouterLink>
      </section>
    </div>

    <aside class="side">
      <div class="sticky-wrap">
        <div
          class="panel list-section"
          :class="{
            'is-bottom': sideAtBottom,
            'can-scroll': sideCanScroll
          }"
        >
          <div class="code-block panel-wrap">
            <div>
              <h2 class="panel-title">{{ typeLabel }}</h2>
            </div>

            <div>
              <RouterLink class="back-link" to="/">← Back to Home</RouterLink>
            </div>
          </div>

          <ul
            ref="sideListRef"
            class="item-list side-list"
            @scroll.passive="updateSideListState"
          >
            <li v-for="(it, index) in sideList" :key="it.slug">
              <RouterLink
                :to="makeTo(it)"
                class="side-item row row-link"
                :class="{ active: it.slug === slug }"
                :aria-label="`${it.title} 상세로 이동`"
                :aria-current="it.slug === slug ? 'page' : undefined"
              >
                <span class="side-index">{{ String(index + 1).padStart(3, '0') }}</span>
                <div class="title side-title">{{ it.title }}</div>
                <div class="date side-date">{{ it.dateRange }}</div>
                <div class="meta side-meta">
                  {{ formatSideCredits(it) }}
                </div>
                <span class="side-arrow" aria-hidden="true">↗</span>
              </RouterLink>
            </li>
          </ul>

          <button
            v-if="sideCanScroll"
            type="button"
            class="scroll-control-btn"
            :class="{ 'is-up': sideAtBottom }"
            :aria-label="sideAtBottom ? `${typeLabel} 목록 위로 이동` : `${typeLabel} 목록 아래로 이동`"
            @click="scrollSideList"
          >
            {{ sideAtBottom ? '↑' : '↓' }}
          </button>
        </div>
      </div>
    </aside>
  </article>

  <vue-easy-lightbox
    v-if="item"
    :visible="lightboxVisible"
    :index="lightboxIndex"
    :imgs="carouselImages.map(image => image.original)"
    :maskClosable="true"
    :escDisabled="false"
    :downloadButton="false"
    @hide="lightboxVisible = false"
  />
</template>

<script setup>
import {
  ref,
  computed,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
} from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useContentStore } from '@/stores/content'
import VueEasyLightbox from 'vue-easy-lightbox'
import DetailCarousel from '@/components/DetailCarousel.vue'
import { detailImages } from '@/lib/detail-images.mjs'
import InstagramIcon from '@/components/icons/InstagramIcon.vue'
import { formatCreditSummary, groupContentCredits } from '@/lib/credit-links.js'
import { splitContentParagraphs } from '@/lib/content-text.js'
import NotFound from '@/views/NotFound.vue'

const props = defineProps({
  type: { type: String, required: false },
  slug: { type: String, required: false },
})

const route = useRoute()
const store = useContentStore()

const type = computed(() => {
  if (props.type) return props.type

  const name = route.name?.toString() || ''
  return name.includes('project') ? 'project' : 'show'
})

const slug = computed(() => props.slug || route.params.slug)

const item = computed(() => {
  const s = slug.value

  return type.value === 'project'
    ? store.projectBySlug(s)
    : store.showBySlug(s)
})

const collection = computed(() =>
  type.value === 'project'
    ? store.projectsSortedDesc
    : store.showsSortedDesc
)

const sideList = computed(() => collection.value || [])

const typeLabel = computed(() =>
  type.value === 'project' ? 'Project' : 'Show'
)

const recordNumber = computed(() => String(Math.max(0, sideList.value.findIndex(entry => entry.slug === slug.value)) + 1).padStart(3, '0'))

const makeTo = (it) =>
  type.value === 'project'
    ? `/projects/${it.slug}`
    : `/shows/${it.slug}`

function formatSideCredits(it) {
  if (!it) return ''

  if (Array.isArray(it.credits)) {
    return formatCreditSummary(it.credits)
  }

  return it.meta || it.summary || ''
}

const bodyParas = computed(() => splitContentParagraphs(item.value?.body))
const descriptionParas = computed(() => splitContentParagraphs(item.value?.description ?? item.value?.desc))

const creditGroups = computed(() => {
  const grouped = groupContentCredits(item.value?.credits || [])
  return [...grouped.standard, ...grouped.custom]
    .filter(group => group.entries.length > 0)
})

const carouselImages = computed(() => detailImages(item.value))
const lightboxVisible = ref(false)
const lightboxIndex = ref(0)

const openLightbox = (i) => {
  lightboxIndex.value = i
  lightboxVisible.value = true
}

/* ===== 사이드 리스트 스크롤 상태 ===== */
const sideListRef = ref(null)
const sideAtBottom = ref(false)
const sideCanScroll = ref(false)

function updateSideListState(event = null) {
  const target = event?.currentTarget || sideListRef.value

  if (!target) return

  const threshold = 4
  const canScroll = target.scrollHeight > target.clientHeight + threshold
  const atBottom =
    canScroll &&
    target.scrollTop + target.clientHeight >= target.scrollHeight - threshold

  sideCanScroll.value = canScroll
  sideAtBottom.value = atBottom
}

function scrollSideList() {
  const target = sideListRef.value

  if (!target) return

  if (sideAtBottom.value) {
    target.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  } else {
    target.scrollBy({
      top: Math.max(target.clientHeight * 0.8, 180),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
}

watch(
  () => [sideList.value.length, type.value, slug.value],
  async () => {
    await nextTick()
    updateSideListState()
  },
  { immediate: true }
)

onMounted(() => {
  nextTick(() => {
    updateSideListState()
  })

  window.addEventListener('resize', updateSideListState)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateSideListState)
})

</script>



<style scoped>
.detail-wrap { color: var(--ddf-ink); padding: var(--ddf-page-top) var(--ddf-page-x) 48px; width: 100%; box-sizing: border-box; overflow-x: clip; }
.main,.side,.content-grid,.poster-row,.credit-block,.text-row { min-width: 0; }
.detail-head { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding-bottom: 16px; font: 11px/1.5 var(--ddf-font-mono); text-transform: uppercase; }
.detail-head a { color: inherit; text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; }
.detail-head span,.record-label { color: var(--ddf-muted); }
.poster-row:has(.credit-block:only-child) { grid-template-columns: 1fr; }
.poster-row { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); border: 1px solid var(--ddf-line); align-items: stretch; }
.credit-block { padding: clamp(20px, 3vw, 48px); }
.record-label { margin: 0 0 32px; font: 11px/1.5 var(--ddf-font-mono); text-transform: uppercase; }
.detail-title { margin: 0 0 48px; padding: 0; font-size: clamp(32px, 4.2vw, 64px); font-weight: 700; line-height: 1.08; letter-spacing: -.055em; word-break: keep-all; overflow-wrap: anywhere; max-width: 22ch; }
.detail-date,.credit-line,.location-line { display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 14px; border-top: 1px solid var(--ddf-line); margin: 0; padding: 12px 0; font-size: 13px; line-height: 1.7; overflow-wrap: anywhere; }
.credit-label { color: var(--ddf-muted); font: 11px/1.8 var(--ddf-font-mono); }
.credit-values { min-width: 0; }
.credit-block a { color: inherit; text-underline-offset: 3px; }
.instagram-link { display: inline-flex; align-items: center; vertical-align: middle; margin-left: 5px; min-width: 24px; min-height: 24px; }
.instagram-link :deep(svg) { width: 16px; height: 16px; }
.text-row { margin: 64px 0; }
.body-block,.desc-block { display: grid; grid-template-columns: minmax(120px, .3fr) minmax(0, 1fr); column-gap: 40px; padding: 28px 0; border-top: 1px solid var(--ddf-line); }
.detail-copy-label { grid-column: 1; grid-row: 1 / span 100; margin: 0; color: var(--ddf-muted); font: 11px/1.8 var(--ddf-font-mono); }
.body-text,.desc-text { grid-column: 2; margin: 0 0 24px; max-width: 760px; font-size: 15px; line-height: 1.95; white-space: pre-line; word-break: keep-all; overflow-wrap: anywhere; }
.body-text:last-child,.desc-text:last-child { margin-bottom: 0; }
.panel-wrap { display: flex; justify-content: space-between; align-items: baseline; gap: 20px; border-top: 1px solid var(--ddf-line); padding: 16px 0; }
.panel-title { margin: 0; font-size: 20px; font-weight: 700; }
.back-link { font: 11px/1.5 var(--ddf-font-mono); color: var(--ddf-muted); }
.detail-rental-link { margin: 64px 0; padding: 20px; background: var(--ddf-ink); color: white; display: flex; align-items: center; justify-content: space-between; gap: 24px; font-size: 12px; line-height: 1.6; }
.detail-rental-link p { margin: 0; }
.detail-rental-link a { color: inherit; flex-shrink: 0; padding: 10px 0; text-underline-offset: 4px; }
.panel.list-section { position: relative; padding-bottom: 48px; }
.item-list { list-style: none; margin: 0; padding: 0; max-height: 480px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-gutter: stable; }
.side-item { display: grid; grid-template-columns: 48px minmax(0,1fr) minmax(160px,.4fr) 24px; column-gap: 16px; row-gap: 6px; padding: 20px 12px; border-top: 1px solid var(--ddf-line); color: inherit; text-decoration: none; }
.side-item:hover,.side-item.active { background: var(--ddf-paper-soft, #f5f4f1); }
.side-item.active { box-shadow: inset 3px 0 var(--ddf-ink); }
.side-index { grid-column: 1; grid-row: 1 / 3; font: 11px/1.6 var(--ddf-font-mono); color: var(--ddf-muted); }
.side-title { grid-column: 2; font-weight: 650; font-size: 16px; line-height: 1.4; overflow-wrap: anywhere; }
.side-meta { grid-column: 2; grid-row: 2; font: 11px/1.6 var(--ddf-font-mono); color: var(--ddf-muted); }
.side-date { grid-column: 3; grid-row: 1 / 3; text-align: right; align-self: center; font: 11px/1.6 var(--ddf-font-mono); color: var(--ddf-muted); }
.side-arrow { grid-column: 4; grid-row: 1 / 3; align-self: center; }
.scroll-control-btn { position: absolute; right: 0; bottom: 0; width: 44px; height: 44px; border: 1px solid var(--ddf-line); background: white; color: inherit; font-size: 20px; cursor: pointer; }
.detail-wrap :is(a,button,[role="button"]):focus-visible { outline: 2px solid var(--ddf-ink); outline-offset: 3px; }
@media(max-width:760px) {
  .detail-wrap { padding: 40px 12px; }
  .detail-head { font-size: 10px; padding-bottom: 8px; }
  .poster-row { grid-template-columns: minmax(0,1fr); }
  .credit-block { padding: 20px 16px; }
  .record-label { margin-bottom: 20px; }
  .detail-title { font-size: clamp(30px,8.5vw,46px); margin-bottom: 28px; }
  .detail-date,.credit-line,.location-line { grid-template-columns: 72px minmax(0,1fr); gap: 12px; font-size: 12px; }
  .text-row { margin: 40px 0; }
  .body-block,.desc-block { grid-template-columns: minmax(0,1fr); padding: 20px 0; }
  .detail-copy-label { grid-row: auto; margin-bottom: 20px; }
  .body-text,.desc-text { grid-column: 1; font-size: 14px; line-height: 1.9; }
  .panel-title { font-size: 18px; }
  .detail-rental-link { flex-direction: column; align-items: flex-start; gap: 8px; margin: 40px 0; padding: 16px; }
  .side-item { grid-template-columns: 30px minmax(0,1fr) 18px; gap: 6px 8px; padding: 16px 8px; }
  .side-title { font-size: 14px; }
  .side-date { grid-column: 2; grid-row: 3; text-align: left; }
  .side-meta { grid-column: 2; }
  .side-arrow { grid-column: 3; grid-row: 1 / 4; }
  .side-index { grid-row: 1 / 4; }
}
@media(prefers-reduced-motion:reduce) { .item-list { scroll-behavior: auto; } }
</style>

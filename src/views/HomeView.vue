<template>
  <div class="archive-home">
    <h1 class="ddf-visually-hidden">Space DDF - 광주 충장로 대안 예술 공간</h1>
    <section v-if="currentShow" class="current-record" aria-labelledby="current-show-title">
      <RouterLink class="current-media" :to="currentLink"><img v-image-skeleton :src="currentHero" :alt="`${currentShow.title} 포스터`" fetchpriority="high" /></RouterLink>
      <div class="current-info">
        <p class="current-label"><span>Current Show</span><span>001 / Show</span></p>
        <div class="current-title-wrap"><h2 id="current-show-title" class="current-title">{{ currentShow.title }}</h2><p class="current-credits">{{ credits(currentShow) }}</p></div>
        <div class="current-details">
          <dl><div v-if="currentShow.dateRange"><dt>Date</dt><dd>{{ currentShow.dateRange }}</dd></div><div v-if="currentLocation"><dt>Location</dt><dd>{{ currentLocation }}</dd></div></dl>
          <p v-if="currentDescription" class="current-description">{{ currentDescription }}</p>
          <RouterLink class="outline-cta" :to="currentLink"><span>View Show</span><span aria-hidden="true">↗</span></RouterLink>
        </div>
      </div>
    </section>
    <section v-else class="current-empty"><p class="current-label"><span>Current Show</span><span>Preparing</span></p><h2>현재 전시준비중입니다</h2></section>

    <section id="show" class="ledger-section" aria-labelledby="show-heading">
      <header class="section-heading"><h2 id="show-heading">Show</h2><span>{{ countLabel(shows) }}</span></header>
      <ArchiveList :items="shows" kind="show" />
    </section>
    <section id="project" class="ledger-section" aria-labelledby="project-heading">
      <header class="section-heading"><h2 id="project-heading">Project</h2><span>{{ countLabel(projects) }}</span></header>
      <ArchiveList :items="projects" kind="project" />
    </section>
    <section id="field" class="ledger-section" aria-labelledby="field-heading">
      <header class="section-heading"><h2 id="field-heading">Exhibition Field</h2><span>Gwangju · Jeonbuk · Jeonnam</span></header>
      <nav class="field-list" aria-label="지역 전시 탐색">
        <RouterLink class="field-row" to="/archive-map"><span class="field-mark">⌖</span><span class="field-copy"><b>패스파인더</b><small>진행 중인 전시와 내 주변 전시를 지도에서 탐색</small></span><span class="field-action">MAP →</span></RouterLink>
        <RouterLink class="field-row" to="/archive-route"><span class="field-mark">↗</span><span class="field-copy"><b>경로 만들기</b><small>여러 전시장을 골라 경유 경로 구성</small></span><span class="field-action">ROUTE →</span></RouterLink>
      </nav>
    </section>
    <section id="space-rental"><RouterLink class="rental-cta" to="/rental"><span><b>Space Rental</b> / 전시·워크숍 대관 문의</span><span>일정 확인 및 신청 ↗</span></RouterLink></section>
    <footer class="page-footer"><span>© SPACE DDF · GWANGJU</span><span>8-8, CHUNGJANG-RO 46BEON-GIL, DONG-GU</span></footer>
  </div>
</template>

<script setup>
import { computed, defineComponent, h, onMounted, onUnmounted, ref, withDirectives } from 'vue'
import { imageSkeleton } from '@/directives/image-skeleton.mjs'
import { RouterLink } from 'vue-router'
import { useContentStore } from '@/stores/content'
import { formatCreditSummary } from '@/lib/credit-links.js'
import { selectCurrentShow } from '@/lib/home-content.js'

const store = useContentStore()
const shows = computed(() => store.showsSortedDesc)
const projects = computed(() => store.projectsSortedDesc)
const now = ref(new Date())
let dateRefreshTimer
function refreshCurrentDate() {
  now.value = new Date()
  clearTimeout(dateRefreshTimer)
  const nextMidnight = new Date(now.value)
  nextMidnight.setUTCHours(15, 0, 0, 0)
  if (nextMidnight <= now.value) nextMidnight.setUTCDate(nextMidnight.getUTCDate() + 1)
  dateRefreshTimer = setTimeout(refreshCurrentDate, nextMidnight - now.value)
}
onMounted(() => {
  refreshCurrentDate()
  document.addEventListener('visibilitychange', refreshCurrentDate)
})
onUnmounted(() => {
  clearTimeout(dateRefreshTimer)
  document.removeEventListener('visibilitychange', refreshCurrentDate)
})
const currentShow = computed(() => selectCurrentShow(store.shows, store.featuredContent, now.value))
const currentHero = computed(() => store.heroOf(currentShow.value))
const currentLink = computed(() => store.linkOf(currentShow.value))
const currentLocation = computed(() => (currentShow.value?.location || currentShow.value?.venue) ? '스페이스 DDF' : '')
const currentDescription = computed(() => String(currentShow.value?.summary || currentShow.value?.excerpt || currentShow.value?.description || currentShow.value?.body || '').replace(/\s+/g, ' ').trim().slice(0, 220))
const credits = item => Array.isArray(item?.credits) ? formatCreditSummary(item.credits) : item?.meta || ''
const countLabel = items => `${String(items.length).padStart(2, '0')} records`
const recordIndex = (index, kind) => kind === 'project' ? `P${String(index + 1).padStart(2, '0')}` : String(index + 1).padStart(3, '0')

const ArchiveList = defineComponent({
  props: { items: { type: Array, default: () => [] }, kind: String },
  setup(props) {
    return () => h('ol', { class: 'archive-list' }, props.items.map((item, index) => h('li', { class: 'archive-row', key: item.slug }, [
      h(RouterLink, { class: 'archive-link', to: store.linkOf(item), 'aria-label': `${item.title} 상세 보기` }),
      h('span', { class: 'record-index' }, recordIndex(index, props.kind)),
      h('div', { class: 'record-copy' }, [h('h3', item.title), h('small', credits(item))]),
      h('time', { class: 'record-date' }, item.dateRange),
      h('span', { class: 'thumb-slot' }, [withDirectives(h('img', { class: 'row-thumb', src: store.thumbOf(item), alt: '', loading: 'lazy' }), [[imageSkeleton]])]),
      h('span', { class: 'row-arrow', 'aria-hidden': 'true' }, '→'),
    ])))
  },
})
</script>

<style>
.archive-home{width:100%;padding:var(--ddf-page-top) var(--ddf-page-x) 0;overflow-x:clip}.current-record{min-height:352px;display:grid;grid-template-columns:260px minmax(0,1fr);border:1px solid var(--ddf-line);background:#fff}.current-media{min-width:0;padding:12px;border-right:1px solid var(--ddf-line);background:var(--ddf-paper-soft);overflow:hidden}.current-media img{display:block;width:100%;height:100%;object-fit:cover}.current-info{min-width:0;display:grid;grid-template-columns:minmax(260px,1fr) minmax(280px,.9fr);grid-template-rows:auto 1fr;gap:24px 32px;padding:16px}.current-label{grid-column:1/-1;display:flex;justify-content:space-between;gap:16px;margin:0;color:var(--ddf-muted);font:11px/1.2 var(--ddf-font-mono);text-transform:uppercase}.current-title-wrap,.current-details{align-self:center}.current-title{max-width:18ch;margin:0;font-size:clamp(38px,3vw,46px);font-weight:700;line-height:.98;letter-spacing:-.07em;word-break:keep-all}.current-credits{margin:24px 0 0;color:var(--ddf-muted);font:11px/1.5 var(--ddf-font-mono)}.current-details dl{margin:0 0 16px}.current-details dl div{display:grid;grid-template-columns:74px minmax(0,1fr);gap:8px;padding:8px 0;border-top:1px solid var(--ddf-line);font-size:12px}.current-details dt{color:var(--ddf-muted);font-family:var(--ddf-font-mono);text-transform:uppercase}.current-details dd{margin:0}.current-description{margin:0;font-size:13px;line-height:1.55}.outline-cta{min-height:44px;display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding:12px;border:1px solid;color:inherit;text-decoration:none;font-size:12px;font-weight:700}.outline-cta:hover{color:#fff;background:var(--ddf-ink)}.current-empty{min-height:240px;padding:16px;border:1px solid}.current-empty h2{margin-top:64px;font-size:clamp(28px,4vw,46px)}
.ledger-section{margin-top:64px;scroll-margin-top:64px}.section-heading{min-height:42px;display:flex;justify-content:space-between;align-items:center;gap:16px;border-top:1px solid;border-bottom:1px solid}.section-heading h2{margin:0;font:700 13px/1.2 var(--ddf-font-mono);text-transform:uppercase}.section-heading span{color:var(--ddf-muted);font:10px/1.2 var(--ddf-font-mono);text-transform:uppercase}.archive-list{margin:0;padding:0;list-style:none}.archive-row{position:relative;min-height:72px;display:grid;grid-template-columns:44px minmax(0,1fr) 220px 72px 28px;align-items:center;gap:12px;padding:0 12px;border-bottom:1px solid;transition:background 140ms ease}.archive-row:hover,.archive-row:focus-within{background:var(--ddf-paper-soft)}.archive-link{position:absolute;inset:0;z-index:2}.archive-link:focus-visible{outline-offset:-3px}.record-index,.record-date{color:var(--ddf-muted);font:10px/1.35 var(--ddf-font-mono);font-variant-numeric:tabular-nums}.record-date{justify-self:end;text-align:right;white-space:nowrap}.record-copy{min-width:0;padding:8px 0}.record-copy h3{margin:0;overflow:hidden;font-size:16px;line-height:1.25;letter-spacing:-.025em;text-overflow:ellipsis;white-space:nowrap}.record-copy small{display:block;overflow:hidden;margin-top:4px;color:var(--ddf-muted);font:10px/1.4 var(--ddf-font-mono);text-overflow:ellipsis;white-space:nowrap}.thumb-slot{position:relative;z-index:3;width:72px;height:52px;pointer-events:none}.row-thumb{position:absolute;top:50%;left:0;width:72px;height:96px;object-fit:cover;border:1px solid;background:#fff;opacity:0;transform:translateY(-46%);transition:opacity 160ms ease,transform 160ms ease}.archive-row:hover .row-thumb,.archive-row:focus-within .row-thumb{opacity:1;transform:translateY(-50%)}.row-arrow{position:relative;z-index:3;justify-self:end;font:11px/1 var(--ddf-font-mono);pointer-events:none;transition:transform 160ms ease}.archive-row:hover .row-arrow{transform:translateX(4px)}
.field-list{border-bottom:1px solid}.field-row{min-height:68px;display:grid;grid-template-columns:26px minmax(0,1fr) auto;align-items:center;gap:12px;padding:10px 12px;border-bottom:1px solid;color:inherit;text-decoration:none}.field-row:last-child{border-bottom:0}.field-row:hover{background:var(--ddf-route)}.field-mark{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--ddf-route);font-size:11px}.field-copy b,.field-copy small{display:block}.field-copy b{font-size:13px}.field-copy small{margin-top:3px;color:var(--ddf-muted);font-size:10px}.field-action{font:9px/1 var(--ddf-font-mono)}.rental-cta{min-height:58px;display:flex;justify-content:space-between;align-items:center;gap:24px;margin-top:32px;padding:0 16px;color:#fff;background:var(--ddf-ink);text-decoration:none;font:11px/1.3 var(--ddf-font-mono)}.rental-cta:hover{color:var(--ddf-ink);background:var(--ddf-paper-soft);outline:1px solid;outline-offset:-1px}.page-footer{display:flex;justify-content:space-between;gap:24px;padding:32px 0 24px;color:var(--ddf-muted);font:10px/1.4 var(--ddf-font-mono)}
@media(max-width:1100px){.current-record{grid-template-columns:220px minmax(0,1fr)}.current-info{grid-template-columns:1fr;gap:16px}.current-title-wrap,.current-details{align-self:start}.current-credits{margin-top:12px}.archive-row{grid-template-columns:40px minmax(0,1fr) 190px 72px 26px}}
@media (max-width:760px){.archive-home{padding:56px 12px 0}.current-record{min-height:0;grid-template-columns:88px minmax(0,1fr)}.current-media{padding:6px}.current-media img{min-height:126px;object-fit:cover}.current-info{padding:12px;gap:12px}.current-label{font-size:9px}.current-title{font-size:clamp(26px,7.8vw,36px);line-height:1}.current-credits{font-size:10px}.current-details{grid-column:1/-1}.current-description{font-size:12px}.ledger-section{margin-top:48px}.archive-row{min-height:88px;grid-template-columns:32px minmax(0,1fr) 24px;grid-template-rows:auto auto;gap:4px 8px;padding:12px 8px}.record-index{grid-row:1/span 2;align-self:start;padding-top:3px}.record-copy{grid-column:2;grid-row:1;padding:0}.record-copy h3,.record-copy small{white-space:normal;text-overflow:clip}.record-date{grid-column:2;grid-row:2;justify-self:start;text-align:left;white-space:normal}.thumb-slot{display:none}.row-arrow{grid-column:3;grid-row:1/span 2}.field-copy b{font-size:15px}.field-copy small{font-size:12px}.page-footer{flex-direction:column;gap:8px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition-duration:.01ms!important}}
</style>

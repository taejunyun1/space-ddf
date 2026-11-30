<template>
  <article class="artist-archive">
    <header class="archive-heading">
      <p class="ddf-kicker">Space DDF · Artist index</p>
      <template v-if="isDetail"><RouterLink to="/archive">← 전체 작가</RouterLink><h1>{{ selectedArtist?.name || '작가를 찾을 수 없습니다' }}<span>참여 전시 아카이브</span></h1></template><h1 v-else>Archive<span>함께한 작가들</span></h1>
      <div v-if="!isDetail" class="archive-intro"><p>전시에서 만난 작가들, 그리고 이어지는 연결.</p><span>{{ people.length }} artists / {{ store.shows.length }} exhibitions</span></div>
    </header>
    <section v-if="!isDetail" class="archive-tools" aria-label="작가 검색 및 필터">
      <label class="artist-search"><span>작가 · 전시 검색</span><input v-model="query" type="search" placeholder="이름 또는 전시명" /></label>
      <label><span>참여 연도</span><select v-model="year"><option value="">전체 연도</option><option v-for="value in years" :key="value" :value="value">{{ value }}</option></select></label>
    </section>
    <div v-if="!isDetail" class="index-heading"><span>Artist / 가나다순</span><span aria-live="polite">{{ filtered.length }} artists</span></div>
    <div class="artist-list">
      <details v-for="artist in filtered" :key="artist.name" class="artist-row" :open="isDetail" @toggle="onPreviewToggle(artist, $event)">
        <summary @pointerenter="activatePreview(artist, $event)" @pointermove="positionPreview($event)" @focus="activatePreview(artist, $event)"><span class="artist-name">{{ artist.name }}</span><span class="artist-years">{{ [...new Set(artist.exhibitions.map(show => show.year))].filter(Boolean).join(' · ') }}</span><span class="artist-count">{{ artist.exhibitions.length }} 전시 <b aria-hidden="true">+</b></span>
          <span v-if="previewFor(artist) && activated.has(artist.name) && !failed.has(artist.name)" class="artist-preview" :style="previewPosition">
            <img v-image-skeleton :src="previewFor(artist).image" :alt="`${previewFor(artist).title} 전시 대표 이미지`" decoding="async" @error="failed.add(artist.name)" />
            <span>참여 전시 · {{ previewFor(artist).title }}</span>
          </span>
        </summary>
        <div class="artist-detail">
          <section :aria-label="`${artist.name} 연락처`" class="artist-contact">
            <RouterLink v-if="!isDetail" :to="artistPath(artist.name)">{{ artist.name }} 작가 아카이브 ↗</RouterLink><h2>Connect</h2>
            <a v-if="artist.website" :href="artist.website" target="_blank" rel="noopener noreferrer">홈페이지 ↗</a>
            <a v-if="artist.instagram" :href="artist.instagram" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
            <a v-if="artist.profile" :href="artist.profile" target="_blank" rel="noopener noreferrer">기관 작가 소개 ↗</a>
            <a v-if="artist.email" :href="`mailto:${artist.email}`">{{ artist.email }} ↗</a>
            <p v-if="!artist.email">공개 이메일 확인 전</p>
            <p v-if="!artist.website && !artist.instagram && !artist.profile">공식 링크 확인 전</p>
            <a v-if="artist.source" class="source" :href="artist.source" target="_blank" rel="noopener noreferrer">출처 · {{ CONTACTS_CHECKED_AT }} 확인 ↗</a>
          </section>
          <section :aria-label="`${artist.name} 참여 전시`" class="artist-shows"><h2>Exhibitions at DDF</h2><RouterLink v-for="show in artist.exhibitions" :key="show.slug" :to="`/shows/${show.slug}`"><span>{{ show.year }}</span><strong>{{ show.title }}</strong><span aria-hidden="true">↗</span></RouterLink></section>
        </div>
      </details>
    </div>
    <p v-if="!isDetail && !filtered.length" class="empty">검색 결과가 없습니다. <button type="button" @click="query = ''; year = ''">전체 작가 보기</button></p>
    <section v-if="!isDetail && groups.length && !query && !year" class="group-records"><h2>함께한 기관</h2><div v-for="group in groups" :key="group.name"><strong>{{ group.name }}</strong><RouterLink v-for="show in group.exhibitions" :key="show.slug" :to="`/shows/${show.slug}`">{{ show.title }} ↗</RouterLink></div></section>
    <footer>DDF Show 전체 전시 기록 기준. 기획·공동기획·대관 전시를 포함합니다. 홈페이지·연락처는 공개 출처에서 확인한 정보만 제공합니다.</footer>
  </article>
</template>
<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { artistPath } from '@/lib/artist-seo.mjs'
import { useContentStore } from '@/stores/content'
import { artistContacts, CONTACTS_CHECKED_AT } from '@/data/artist-contacts.mjs'
import { buildArtistArchive, filterArtists } from '@/lib/artist-archive.mjs'
const store = useContentStore()
const route = useRoute()
const isDetail = computed(() => route.name === 'artist-detail')
const selectedArtist = computed(() => people.value.find(artist => artist.name.normalize('NFC') === String(route.params.name || '').normalize('NFC')))
const query = ref('')
const year = ref('')
const activated = ref(new Set())
const failed = ref(new Set())
const previewPosition = ref({})
function previewFor(artist) {
  return artist.exhibitions.find(show => show.solo && show.image) || artist.exhibitions.find(show => show.image)
}
function positionPreview(event) {
  const rect = event.currentTarget.getBoundingClientRect()
  const y = event.clientY || rect.top + rect.height / 2
  previewPosition.value = { left: `${Math.max(12, Math.min(rect.right - 350, window.innerWidth - 244))}px`, top: `${Math.max(56, Math.min(y - 110, window.innerHeight - 246))}px` }
}
function activatePreview(artist, event) {
  activated.value.add(artist.name)
  positionPreview(event)
}
function onPreviewToggle(artist, event) {
  if (event.target.open) activated.value.add(artist.name)
}
const records = computed(() => buildArtistArchive(store.shows, artistContacts))
const people = computed(() => records.value.filter(item => !item.institution))
const groups = computed(() => records.value.filter(item => item.institution))
const years = computed(() => [...new Set(people.value.flatMap(item => item.exhibitions.map(show => show.year)))].filter(Boolean).sort().reverse())
const filtered = computed(() => isDetail.value ? (selectedArtist.value ? [selectedArtist.value] : []) : filterArtists(people.value, query.value, year.value))
</script>
<style scoped>
.artist-archive{max-width:1440px;margin:auto;padding:var(--ddf-page-top) var(--ddf-page-x) 32px;color:var(--ddf-ink)}
.archive-heading h1{margin:16px 0 20px;font-size:clamp(38px,3vw,46px);letter-spacing:-.07em;line-height:1.05;font-weight:700}
.archive-heading h1 span{display:block;margin-top:12px;font-size:16px;letter-spacing:-.04em}
.archive-intro{display:flex;align-items:end;justify-content:space-between;gap:20px;border-bottom:1px solid var(--ddf-line);padding-bottom:20px}
.archive-intro p{margin:0;font-size:13px;line-height:1.55}.archive-intro>span,.index-heading,.artist-years,.artist-count{font:10px/1.5 var(--ddf-font-mono)}
.archive-tools{display:grid;grid-template-columns:1fr 180px;gap:24px;padding:20px 0}.archive-tools label>span{display:block;font-size:11px;margin-bottom:10px}.archive-tools input,.archive-tools select{box-sizing:border-box;width:100%;height:48px;padding:10px 0;background:white;border:0;border-bottom:1px solid var(--ddf-line);border-radius:0;font:inherit;font-size:13px;line-height:1.4;color:inherit}
.index-heading{display:flex;justify-content:space-between;padding:16px 0;border-bottom:1px solid var(--ddf-line);text-transform:uppercase;color:var(--ddf-muted)}
.artist-row{border-bottom:1px solid var(--ddf-line)}.artist-row summary{display:grid;grid-template-columns:1fr 1fr 100px;align-items:center;gap:20px;min-height:72px;cursor:pointer;list-style:none}.artist-row summary::-webkit-details-marker{display:none}.artist-row summary:hover{background:var(--ddf-paper-soft)}.artist-name{font-size:16px;line-height:1.25;font-weight:700;letter-spacing:-.025em}.artist-years{color:var(--ddf-muted)}.artist-count{text-align:right}.artist-count b{display:inline-block;font-size:18px;font-weight:400;margin-left:16px}.artist-row[open] .artist-count b{transform:rotate(45deg)}
.artist-detail{display:grid;grid-template-columns:1fr 2fr;gap:32px;padding:12px 0 32px}.artist-detail h2{font:11px/1.4 var(--ddf-font-mono);text-transform:uppercase;margin:0 0 16px;color:var(--ddf-muted)}.artist-contact a{display:flex;align-items:center;min-height:44px;width:fit-content;max-width:100%;overflow-wrap:anywhere;color:inherit;text-underline-offset:4px;font-size:12px}.artist-contact p{font-size:12px;color:var(--ddf-muted);margin:12px 0}.artist-contact .source{font-size:10px;color:var(--ddf-muted);margin-top:12px}.artist-shows a{display:grid;grid-template-columns:45px 1fr 20px;gap:16px;align-items:center;min-height:52px;padding:10px 0;border-bottom:1px solid #ddd;text-decoration:none;color:inherit}.artist-shows a span{font:11px/1.4 var(--ddf-font-mono)}.artist-shows strong{font-size:13px;font-weight:500;line-height:1.5;word-break:keep-all}.artist-shows a:hover strong{text-decoration:underline}
.group-records{margin-top:48px}.group-records h2{font-size:13px}.group-records>div{display:flex;gap:24px;padding:12px 0;font-size:13px}.group-records a{color:inherit;text-underline-offset:4px}footer{margin-top:48px;max-width:650px;font-size:11px;line-height:1.8;color:var(--ddf-muted)}.empty{padding:40px 0}.empty button{min-height:44px;background:white;color:inherit;border:1px solid}
@media(max-width:700px){.archive-heading h1{font-size:clamp(26px,7.8vw,36px)}.artist-archive{padding:30px 12px}.archive-intro{display:block}.archive-intro>span{display:block;margin-top:18px}.archive-tools{gap:18px;grid-template-columns:1fr 105px}.archive-tools input,.archive-tools select{font-size:16px}.artist-row summary{grid-template-columns:1fr auto;gap:4px 12px;padding:12px 0;min-height:48px}.artist-name{font-size:16px}.artist-years{grid-row:2;font-size:10px}.artist-count{grid-column:2;grid-row:1 / 3}.artist-detail{grid-template-columns:1fr;gap:24px}.group-records>div{flex-direction:column;gap:8px}}
.artist-preview{display:none;pointer-events:none;background:var(--ddf-paper);border:1px solid var(--ddf-line);padding:8px;box-sizing:border-box;font-weight:400;letter-spacing:normal}
.artist-preview img{display:block;width:100%;height:168px;object-fit:contain;background:var(--ddf-paper-soft)}
.artist-preview>span{display:block;margin-top:8px;font:10px/1.5 var(--ddf-font-mono);max-height:45px;overflow:hidden}
@media(hover:hover) and (pointer:fine) and (min-width:701px){
  .artist-preview{position:fixed;width:232px;z-index:35;box-shadow:0 8px 24px #00000012}
  summary:hover .artist-preview,summary:focus-visible .artist-preview{display:block}
}
@media(hover:none),(pointer:coarse),(max-width:700px){
  .artist-row[open] .artist-preview{display:block;grid-column:1 / -1;grid-row:3;position:static;width:min(232px,100%);margin-top:16px}
}
</style>

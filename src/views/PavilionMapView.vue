<template>
  <div :lang="language" class="pavilion-page" :class="`mobile-panel-${mobilePanel}`">
    <div class="pavilion-language" role="group" aria-label="Language / 언어">
      <button class="ddf-focusable" :aria-pressed="language === 'en'" lang="en" @click="setLanguage('en')">EN</button>
      <button class="ddf-focusable" :aria-pressed="language === 'ko'" lang="ko" @click="setLanguage('ko')">한국어</button>
    </div>
    <div class="closure-announcer" role="status" aria-live="polite" aria-atomic="true">
      <div v-if="closureToast" class="closure-toast">
        <span><strong>{{ language === 'ko' ? '오늘 휴관' : 'Closed today' }}</strong><span>{{ venueName(closureToast) }}</span></span>
        <button type="button" :aria-label="language === 'ko' ? '닫기' : 'Dismiss'" @click="dismissClosure">×</button>
      </div>
    </div>
    <header class="pavilion-header">
      <p class="ddf-kicker">{{ t('광주비엔날레 2026 · PAVILION GUIDE') }}</p>
      <h1 class="ddf-section-title">{{ t('파빌리온, 어디로 갈까요?') }}</h1>
      <p>{{ t('24개 장소의 운영시간부터 내 위치에서 길찾기까지.') }}</p>
      <button class="location-button ddf-focusable" :disabled="locating" @click="requestLocation">{{ locating ? t('내 위치 확인 중…') : currentLocation ? t('내 위치 새로고침') : t('내 위치로 길찾기') }}</button>
      <p v-if="locationError" class="source-note" role="status">{{ t(locationError) }}</p>
      <p v-else class="source-note" role="status">{{ currentLocation ? t('현재 위치를 길찾기의 출발지로 사용합니다.') : t('위치를 허용하면 내 위치에서 출발하는 길찾기를 열 수 있습니다.') }}</p>
    </header>

    <nav class="mobile-explorer" :aria-label="t('장소 탐색 방식')">
      <button class="ddf-focusable" :aria-pressed="mobilePanel === 'list'" @click="showPanel('list')">{{ t('장소 목록') }} <span>{{ venues.length }}</span></button>
      <button class="ddf-focusable" :aria-pressed="mobilePanel === 'map'" @click="showPanel('map')">{{ t('지도에서 찾기') }}</button>
    </nav>

    <section class="pavilion-list" tabindex="0" aria-labelledby="venues-heading">
      <div class="list-heading"><h2 id="venues-heading">{{ t('방문할 장소') }}</h2><span>{{ filteredVenues.length }} / {{ venues.length }}</span></div>
      <p class="ranking-note" role="status">{{ currentLocation ? (language === 'ko' ? '오늘 · 3일 · 7일 이내 행사 우선, 같은 순위는 가까운 장소부터' : 'Events today, within 3 days, then 7 days first. Nearest venues within each group.') : (language === 'ko' ? '다가오는 행사순 · 위치를 허용하면 가까운 장소도 반영됩니다.' : 'Upcoming events first. Allow location access to include distance.') }}</p>
      <label class="search-label" for="venue-search">{{ t('장소 검색') }}</label>
      <input id="venue-search" v-model="query" type="search" :placeholder="t('국가 · 파빌리온 · 장소 검색')" class="ddf-focusable" autocomplete="off" enterkeyhint="search">
      <ul>
        <li v-for="venue in filteredVenues" :key="venue.id">
          <button class="venue-card ddf-focusable" :class="{ selected: venue.id === selectedId }" :aria-pressed="venue.id === selectedId" @click="selectVenue(venue.id)">
            <span class="venue-number">↗</span>
            <span class="venue-copy">
              <span class="pavilion-affiliation">{{ pavilionLabel(venue) }}</span><strong>{{ venueName(venue) }}</strong><span class="venue-english">{{ language === 'en' ? venue.venue : venue.nameEn }}</span>
              <span v-if="venue.distanceKm !== null" class="venue-distance">{{ distanceLabel(venue.distanceKm) }}</span>
              <span class="venue-hours">{{ t(venue.hours) }}</span>
              <span v-if="venue.notice" class="venue-notice">{{ t(venue.notice) }}</span>
            </span>
          </button>
          <button v-if="eventSchedules[venue.slug].next" class="venue-event-badge ddf-focusable" :class="{ today: eventSchedules[venue.slug].next.badge === 'D-day' }" @click="openVenueEvents(venue.id)">
            <strong>{{ eventSchedules[venue.slug].next.badge }}</strong><span>{{ eventTitle(eventSchedules[venue.slug].next) }}</span><span aria-hidden="true">↗</span>
          </button>
        </li>
      </ul>
      <div v-if="!filteredVenues.length" class="empty-search" role="status"><strong>{{ t('검색한 장소가 없어요') }}</strong><p>{{ t('다른 이름을 입력하거나 전체 장소를 확인하세요.') }}</p><button class="ddf-focusable" @click="query = ''">{{ t('전체 장소 보기') }}</button></div>
      <p class="source-note">{{ t('운영시간은 공식 안내 기준입니다. 특별 휴관과 전시별 일정을 확인해 주세요.') }}<br>{{ t('장소 목록 확인') }} {{ PAVILION_CHECKED_AT }}</p>
      <a :href="PAVILION_VENUES_SOURCE_URL" target="_blank" rel="noopener noreferrer" class="ddf-source-link">{{ t('공식 장소 목록 ↗') }}</a>
    </section>

    <section ref="visitPane" class="pavilion-visit" tabindex="0" :aria-label="t('선택 장소 지도와 이동 정보')">
      <ArchiveMap v-if="!isMobile || mobilePanel === 'map'" :title="t('파빌리온 장소')" gesture-handling="cooperative" :empty-message="t('검색 조건에 맞는 장소가 없습니다.')" :cities="archiveCities" :items="mapVenues" :selected-id="selected?.id || ''" :selected-item="selected" :show-details="false" @select="selectVenue" />

      <div v-if="selected && mobilePanel === 'map'" class="mobile-map-selection">
        <div><span>{{ pavilionLabel(selected) }}</span><strong>{{ venueName(selected) }}</strong></div>
        <button class="ddf-focusable" @click="selectVenue(selected.id)">{{ t('길찾기 ↗') }}</button>
      </div>
      <div v-if="selected" ref="visitDetail" class="visit-detail">
        <div class="mobile-detail-nav"><button class="ddf-focusable" @click="showPanel('list')">{{ t('← 목록으로') }}</button><button class="ddf-focusable" @click="showPanel('map')">{{ t('지도에서 보기 ↗') }}</button></div>
        <div class="detail-title"><div><div class="pavilion-badges"><a v-for="pavilion in selected.pavilions" :key="pavilion.sourceUrl" :href="pavilion.sourceUrl" target="_blank" rel="noopener noreferrer" class="ddf-focusable">{{ pavilionName(pavilion) }} {{ language === 'en' ? 'Pavilion' : '파빌리온' }} ↗</a></div><h2 ref="detailHeading" tabindex="-1">{{ venueName(selected) }}</h2><p>{{ language === 'en' ? selected.venue : selected.nameEn }}</p></div><a :href="selected.sourceUrl" target="_blank" rel="noopener noreferrer">{{ t('공식 안내 ↗') }}</a></div>
        <dl class="venue-facts">
          <div><dt>{{ t('운영시간') }}</dt><dd>{{ t(selected.hours) }}</dd></div>
          <div v-if="selected.address"><dt>{{ t('주소') }}</dt><dd>{{ t(selected.address) }}</dd></div>
        </dl>
        <p v-if="selected.notice" class="venue-notice">{{ t(selected.notice) }}</p>
        <p v-if="selected.coordinateNote" class="source-note">{{ t(selected.coordinateNote) }}</p>
        <PavilionEvents v-if="selectedSchedule.upcoming.length || selectedSchedule.past.length" ref="eventsPanel" :schedule="selectedSchedule" :language="language" :checked-at="PAVILION_EVENTS_CHECKED_AT" />
        <div class="origin-controls">
          <span class="location-dot" aria-hidden="true"></span><div><span>{{ t('출발지') }}</span><strong>{{ currentLocation ? t('현재 위치 확인됨') : t('내 현재 위치') }}</strong></div><button class="ddf-focusable" :disabled="locating" @click="requestLocation">{{ locating ? t('확인 중…') : currentLocation ? t('새로고침') : t('위치 확인') }}</button>
        </div>
        <p v-if="locationError" class="source-note" role="status">{{ t(locationError) }}</p>
        <p v-else-if="!currentLocation" class="source-note">{{ t('위치를 허용하지 않아도 지도에서 출발지를 직접 정할 수 있어요.') }}</p>
        <div class="travel-heading"><span>{{ t('현재 위치에서 선택한 장소까지') }}</span><button v-if="routeTimesEnabled" class="ddf-focusable" :disabled="travelLoading || !origin" @click="loadTravel">{{ travelLoading ? t('시간 조회 중…') : t('이동시간 새로고침') }}</button></div>
        <div class="mobile-mode-switch" :aria-label="t('이동 수단')">
          <button v-for="mode in travelModes" :key="mode.id" class="ddf-focusable" :aria-pressed="activeMode === mode.id" @click="activeMode = mode.id">{{ mode.label }}</button>
        </div>
        <div class="travel-options">
          <article v-for="mode in travelModes" :key="mode.id" class="travel-option" :class="{ 'mode-active': activeMode === mode.id }">
            <h3>{{ mode.label }}</h3>
            <strong v-if="routeTimesEnabled" class="travel-duration">{{ travelLoading ? t('조회 중…') : !origin ? t('출발지 확인 필요') : travel?.[mode.id]?.status === 'ok' ? travelText(travel[mode.id].durationText) : t('예상시간 확인 불가') }}</strong>
            <template v-if="!travelLoading && travel?.[mode.id]?.status === 'ok'">
              <p v-if="travel[mode.id].distanceText">{{ travelText(travel[mode.id].distanceText) }}</p>
              <p v-if="travel[mode.id].transitLines?.length">{{ travel[mode.id].transitLines.join(' → ') }}</p>
              <p v-if="travel[mode.id].walkingText">{{ travelText(travel[mode.id].walkingText) }}</p>
            </template>
            <p class="travel-description">{{ mode.description }}</p>
            <div class="provider-links"><a :href="mapLaunch('google', mode.id).url" :target="mapPlatform === 'desktop' ? '_blank' : '_self'" @click="openMapApp($event, 'google', mode.id)" rel="noopener noreferrer" class="travel-link ddf-focusable" :aria-label="`${venueName(selected)} ${mode.label} ${t('구글 지도')} ${mapPlatform === 'desktop' ? t('길찾기 (새 탭)') : t('앱으로 길찾기')}`">{{ t('구글 지도') }}{{ mapPlatform === 'desktop' ? ' ↗' : language === 'en' ? ' app ↗' : ' 앱 ↗' }}</a>
            <a :href="mapLaunch('naver', mode.id).url" :target="mapPlatform === 'desktop' ? '_blank' : '_self'" @click="openMapApp($event, 'naver', mode.id)" rel="noopener noreferrer" class="travel-link naver-link ddf-focusable" :aria-label="`${venueName(selected)} ${mode.label} ${t('네이버 지도')} ${mapPlatform === 'desktop' ? t('길찾기 (새 탭)') : t('앱으로 길찾기')}`">{{ t('네이버 지도') }}{{ mapPlatform === 'desktop' ? ' ↗' : language === 'en' ? ' app ↗' : ' 앱 ↗' }}</a></div>
          </article>
        </div>
        <p v-if="routeTimesEnabled" class="source-note">{{ language === 'en' ? 'Google Maps route estimates. Traffic and service frequency may vary. Check the map app for unavailable routes.' : 'Google Maps 경로 정보. 교통 상황과 배차에 따라 달라집니다. 조회되지 않는 경로는 지도 앱에서 확인해 주세요.' }} {{ travelCheckedAt }}</p>
        <p v-else class="source-note">{{ mapPlatform === 'desktop' ? t('구글 지도 또는 네이버 지도에서 예상 이동시간과 상세 경로를 확인하세요.') : t('선택한 지도 앱에서 경로를 엽니다. 앱이 없으면 웹 지도로 연결됩니다.') }}</p>
        <p v-if="appFallback" class="source-note" role="status">{{ t('앱이 열리지 않나요?') }} <a :href="appFallback.url" class="app-web-fallback ddf-focusable" target="_blank" rel="noopener noreferrer">{{ t(appFallback.label) }} · {{ t('웹으로 보기 ↗') }}</a></p>
      </div>
      <p v-else class="visit-detail">{{ t('목록에서 장소를 선택해 주세요.') }}</p>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PavilionEvents from '@/components/archive/PavilionEvents.vue'
import { pavilionEvents, PAVILION_EVENTS_CHECKED_AT } from '@/data/pavilion-events.mjs'
import { isPavilionClosed } from '@/lib/pavilion-closures.mjs'
import { rankPavilionVenues } from '@/lib/pavilion-ranking.mjs'
import { venueEventSchedule } from '@/lib/pavilion-events.mjs'
import ArchiveMap from '@/components/archive/ArchiveMap.vue'
import { archiveCities } from '@/data/regionalArchive'
import { pavilionVenues, PAVILION_CHECKED_AT, PAVILION_VENUES_SOURCE_URL } from '@/data/pavilion-venues.mjs'
import { pavilionEnglish } from '@/data/pavilion-translations.mjs'
import { detectArchiveRoutePlatform } from '@/lib/archive-route.mjs'
import { buildPavilionMapLaunch, startMapAppLaunch } from '@/lib/pavilion-map-launch.mjs'

const language = ref('en')
try { if (localStorage.getItem('ddf-pavilion-language') === 'ko') language.value = 'ko' } catch { /* Storage can be unavailable in private browsing. */ }
function setLanguage(value) {
  language.value = value
  document.title = value === 'ko' ? '2026 파빌리온 장소 지도 | Space DDF' : '2026 Pavilion Venue Guide | Space DDF'
  try { localStorage.setItem('ddf-pavilion-language', value) } catch { /* The toggle still works without persistence. */ }
}
function t(value) { return language.value === 'ko' ? value : pavilionEnglish[value] || value }
function travelText(value) { return language.value === 'ko' ? value : value.replace('시간 정보 없음', 'Time unavailable').replace('거리 정보 없음', 'Distance unavailable').replace(/(\d+)시간/g, '$1 hr').replace(/(\d+)분/g, '$1 min').replace('도보', 'Walk') }
function venueName(venue) { return language.value === 'en' ? venue.nameEn : venue.venue }
function pavilionName(pavilion) { return language.value === 'en' ? pavilion.name : pavilion.nameKo }
const route = useRoute()
const router = useRouter()
const routeTimesEnabled = import.meta.env.VITE_PAVILION_ROUTE_TIMES_ENABLED === 'true'
const venues = pavilionVenues.map(venue => ({ ...venue, title: venue.venue, city: 'gwangju', cityLabel: '광주', status: 'unknown', archiveType: 'venue', typeLabel: '파빌리온 장소', venueGroupKey: venue.id }))
const closureToast = ref(null)
let closureTimer
function dismissClosure() { clearTimeout(closureTimer); closureToast.value = null }
function notifyClosure(venue) {
  dismissClosure()
  if (!isPavilionClosed(venue, new Date())) return
  closureToast.value = venue
  closureTimer = setTimeout(dismissClosure, 6000)
}
const eventNow = ref(new Date())
const eventsPanel = ref(null)
let eventClock
function refreshEventClock() { eventNow.value = new Date() }
const eventSchedules = computed(() => Object.fromEntries(venues.map(venue => [venue.slug, venueEventSchedule(pavilionEvents, venue.slug, eventNow.value)])))
const selectedSchedule = computed(() => selected.value ? eventSchedules.value[selected.value.slug] : { upcoming: [], past: [] })
function distanceLabel(km) { const amount = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`; return language.value === 'ko' ? `내 위치에서 ${amount} · 직선거리` : `${amount} away · straight-line distance` }
function eventTitle(event) { return language.value === 'ko' ? event.titleKo : event.titleEn }
async function openVenueEvents(id) { await selectVenue(id); await nextTick(); eventsPanel.value?.focus() }
const query = ref('')
const visitDetail = ref(null)
const visitPane = ref(null)
const detailHeading = ref(null)
const isMobile = ref(typeof window !== 'undefined' && window.matchMedia('(max-width: 800px)').matches)
const mobilePanel = ref(route.query.venue ? 'detail' : 'list')
const activeMode = ref('transit')
const mapPlatform = ref('desktop')
const appFallback = ref(null)
let cancelAppLaunch = () => {}
let mobileMedia
let listScroll = 0
let lastVenueButton = null
function syncViewport() { isMobile.value = mobileMedia.matches }
onMounted(() => {
  if (route.query.venue) notifyClosure(venues.find(venue => venue.slug === route.query.venue))
  eventClock = window.setInterval(refreshEventClock, 60_000)
  document.addEventListener('visibilitychange', refreshEventClock)
  mapPlatform.value = detectArchiveRoutePlatform(navigator.userAgent, navigator.platform, navigator.maxTouchPoints)
  mobileMedia = window.matchMedia('(max-width: 800px)')
  syncViewport()
  mobileMedia.addEventListener('change', syncViewport)
})
const selectedId = ref(venues.find(venue => venue.slug === route.query.venue)?.id || venues[0]?.id || '')
const filteredVenues = computed(() => {
  const term = query.value.trim().toLocaleLowerCase()
  return rankPavilionVenues(venues, eventSchedules.value, currentLocation.value).filter(venue => [venue.venue, venue.nameEn, venue.hours, pavilionEnglish[venue.hours], venue.address, ...venue.pavilions.flatMap(pavilion => [pavilion.name, pavilion.nameKo])].join(' ').toLocaleLowerCase().includes(term))
})
const mapVenues = computed(() => filteredVenues.value.map(venue => ({ ...venue, venue: venueName(venue) })))
const selected = computed(() => filteredVenues.value.find(venue => venue.id === selectedId.value) || null)
const currentLocation = ref(null)
const locating = ref(false)
const locationError = ref('')
const origin = computed(() => currentLocation.value)
const travelModes = computed(() => [
  { id: 'transit', label: t('대중교통'), description: t('버스·지하철과 도보 구간을 포함한 경로') },
  { id: 'taxi', label: t('택시'), description: t('자동차 이동시간 기준 · 배차 대기 미포함') },
])
const travel = ref(null)
const travelLoading = ref(false)
const travelCheckedAt = ref('')
let requestId = 0
let locationRequestId = 0

watch(filteredVenues, values => {
  if (!values.some(value => value.id === selectedId.value)) selectedId.value = values[0]?.id || ''
})
watch(() => route.query.venue, slug => {
  const venue = venues.find(value => value.slug === slug)
  if (venue) {
    if (!filteredVenues.value.some(value => value.id === venue.id)) query.value = ''
    selectedId.value = venue.id
  }
})
watch(selectedId, id => {
  const venue = venues.find(value => value.id === id)
  if (route.query.venue !== venue?.slug) router.replace({ query: { ...route.query, venue: venue?.slug } })
})
watch([selected, origin], loadTravel, { immediate: true })
onBeforeUnmount(() => { dismissClosure(); window.clearInterval(eventClock); document.removeEventListener('visibilitychange', refreshEventClock); cancelAppLaunch(); requestId++; locationRequestId++; mobileMedia?.removeEventListener('change', syncViewport) })

async function selectVenue(id) {
  notifyClosure(venues.find(venue => venue.id === id))
  if (isMobile.value && mobilePanel.value === 'list') {
    listScroll = window.scrollY
    lastVenueButton = document.activeElement
  }
  selectedId.value = id
  if (!isMobile.value) visitPane.value?.scrollTo({ top: 0, behavior: 'instant' })
  mobilePanel.value = 'detail'
  await nextTick()
  if (isMobile.value) {
    window.scrollTo({ top: 0, behavior: 'instant' })
    detailHeading.value?.focus({ preventScroll: true })
  }
}

async function showPanel(panel) {
  if (mobilePanel.value === 'list') listScroll = window.scrollY
  mobilePanel.value = panel
  await nextTick()
  if (panel === 'list') {
    window.scrollTo({ top: listScroll, behavior: 'instant' })
    if (lastVenueButton?.isConnected) lastVenueButton.focus({ preventScroll: true })
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
}

async function loadTravel() {
  const token = ++requestId
  travel.value = null
  travelCheckedAt.value = ''
  travelLoading.value = false
  if (!routeTimesEnabled || !selected.value || !origin.value) return
  travelLoading.value = true
  try {
    const { fetchPavilionTravel } = await import('@/services/pavilion-routes')
    if (token !== requestId) return
    const result = await fetchPavilionTravel({ origin: origin.value, destination: selected.value })
    if (token !== requestId) return
    travel.value = result
    travelCheckedAt.value = new Date().toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit' })
  } catch {
    if (token === requestId) travel.value = null
  } finally {
    if (token === requestId) travelLoading.value = false
  }
}

function requestLocation() {
  if (!navigator.geolocation) { locationError.value = '이 브라우저에서는 위치를 확인할 수 없습니다. 지도 앱에서 출발지를 설정해 주세요.'; return }
  const token = ++locationRequestId
  locating.value = true
  locationError.value = ''
  navigator.geolocation.getCurrentPosition(position => {
    if (token !== locationRequestId) return
    currentLocation.value = { name: '현재 위치', lat: position.coords.latitude, lng: position.coords.longitude }
    locating.value = false
  }, () => {
    if (token !== locationRequestId) return
    locationError.value = '위치를 가져오지 못했습니다. 위치 권한을 확인하고 다시 시도하거나 지도 앱에서 출발지를 설정해 주세요.'
    locating.value = false
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 })
}

function pavilionLabel(venue) { return `${venue.pavilions.map(pavilionName).join(' · ')} ${language.value === 'en' ? 'Pavilion' : '파빌리온'}` }

function mapLaunch(provider, mode) {
  return buildPavilionMapLaunch({ provider, mode, origin: origin.value, destination: selected.value, platform: mapPlatform.value })
}
function openMapApp(event, provider, mode) {
  if (mapPlatform.value === 'desktop' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  cancelAppLaunch()
  const launch = mapLaunch(provider, mode)
  appFallback.value = { url: launch.webUrl, label: provider === 'google' ? '구글 지도' : '네이버 지도' }
  cancelAppLaunch = startMapAppLaunch(launch)
}
watch([selectedId, activeMode], () => { cancelAppLaunch(); appFallback.value = null })
</script>

<style scoped>
.closure-announcer { position: fixed; bottom: calc(24px + env(safe-area-inset-bottom, 0px)); left: 50%; transform: translateX(-50%); width: min(420px, calc(100% - 32px)); z-index: 100; pointer-events: none; }
.closure-toast { display: flex; align-items: center; gap: 16px; padding: 12px 14px 12px 18px; border-radius: 14px; background: #252526; color: #fff; box-shadow: 0 6px 24px #0003; pointer-events: auto; }
.closure-toast > span { display: grid; gap: 4px; flex: 1; min-width: 0; font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; }
.closure-toast strong { font-size: 15px; color: #ffd8a0; }
.closure-toast button { flex-shrink: 0; width: 44px; height: 44px; border: 0; border-radius: 8px; background: transparent; color: white; font-size: 24px; cursor: pointer; }
.closure-toast button:focus-visible { outline: 2px solid #ffd8a0; }

.ranking-note { font-size: 12px; line-height: 1.6; color: #626975; margin: 0 0 12px; }
.venue-distance { font-size: 12px; color: #2459cf; line-height: 1.5; }
.venue-event-badge { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; box-sizing: border-box; padding: 10px 12px; margin: 0 0 12px; border: 1px solid #c9d8f3; border-radius: 10px; background: #edf2fd; color: #2459cf; font: inherit; font-size: 12px; cursor: pointer; text-align: left; }
.venue-event-badge strong { white-space: nowrap; }.venue-event-badge > span:nth-child(2) { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.venue-event-badge.today { background: #fff3e4; color: #874000; border-color: #e9cba3; }
.pavilion-language { position: fixed; top: 2px; right: 14px; z-index: 45; display: flex; gap: 4px; }
.pavilion-language button { min-width: 48px; min-height: 44px; padding: 8px 10px; border: 0; border-radius: 8px; background: transparent; color: #666; font: inherit; font-size: 13px; cursor: pointer; }
.pavilion-language button[aria-pressed="true"] { background: #edf2fd; color: #2459cf; font-weight: 700; }
.pavilion-page[lang="en"] .pavilion-header h1 { letter-spacing: -.03em; }
.pavilion-page { display: grid; grid-template-columns: minmax(280px, .8fr) minmax(0, 1.4fr); gap: 28px; padding: 32px 24px 64px; max-width: 1600px; margin: auto; color: var(--ddf-ink); }
.pavilion-header { grid-column: 1 / -1; }
.pavilion-header > p:not(.ddf-kicker) { color: var(--ddf-muted); font-size: 14px; }
.location-button { min-height: 44px; padding: 12px 20px; background: var(--ddf-ink); color: var(--ddf-paper); border: 1px solid var(--ddf-ink); font: inherit; font-size: 13px; cursor: pointer; }
.pavilion-header > .source-note { font-size: 11px; }
.list-heading,.detail-title,.travel-heading { display: flex; justify-content: space-between; gap: 12px; align-items: center; }
.list-heading h2 { font-size: 16px; }.list-heading span,.venue-number { font-family: var(--ddf-font-mono); font-size: 12px; color: var(--ddf-muted); }
.search-label { display: block; font-size: 12px; margin: 10px 0 6px; }
input,select,.origin-controls button,.travel-heading button { border: 1px solid var(--ddf-line); background: var(--ddf-paper); color: var(--ddf-ink); border-radius: 0; min-height: 44px; padding: 10px; font: inherit; font-size: 13px; }
input { width: 100%; box-sizing: border-box; } .pavilion-list ul { list-style: none; margin: 16px 0; padding: 0; }
.venue-card { display: flex; gap: 14px; text-align: left; width: 100%; padding: 18px 12px; border: 0; border-top: 1px solid var(--ddf-line); background: transparent; color: inherit; cursor: pointer; }
.venue-card.selected { background: var(--ddf-soft); box-shadow: inset 3px 0 var(--ddf-ink); }.venue-card:hover { background: var(--ddf-soft); }
.venue-copy { display: grid; gap: 6px; min-width: 0; }.venue-copy strong { font-size: 15px; }.venue-english { color: var(--ddf-muted); font-size: 12px; }.venue-hours { font-size: 12px; line-height: 1.7; }
.pavilion-visit { min-width: 0; align-self: start; position: sticky; top: 20px; }.pavilion-visit :deep(.archive-map-pane) { position: static; min-height: 0; }.pavilion-visit :deep(.map-shell) { height: clamp(260px, 35dvh, 440px); }
.visit-detail { padding: 20px; border: 1px solid var(--ddf-line); border-top: 0; background: var(--ddf-paper); }.detail-title { align-items: start; }.detail-title h2 { margin: 4px 0; font-size: 21px; }.detail-title p { margin: 4px 0; font-size: 12px; }.detail-title a { flex-shrink: 0; font-size: 12px; color: inherit; padding: 12px 0; }
.venue-facts { font-size: 13px; line-height: 1.7; }.venue-facts > div { display: grid; grid-template-columns: 64px 1fr; gap: 10px; margin: 8px 0; }.venue-facts dt { color: var(--ddf-muted); }.venue-facts dd { margin: 0; }
.venue-notice { font-size: 12px; line-height: 1.6; color: #993b24; }.origin-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; border-top: 1px solid var(--ddf-line); padding-top: 16px; }.origin-controls label { font-size: 12px; }.origin-controls select { flex: 1; min-width: 0; max-width: 100%; }
.travel-heading { font-size: 11px; color: var(--ddf-muted); margin: 12px 0; }.travel-heading button { font-size: 11px; cursor: pointer; }.travel-options { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }.travel-option { border: 1px solid var(--ddf-line); padding: 14px; min-width: 0; }.travel-option h3 { font-size: 13px; margin: 0 0 10px; }.travel-duration { font-size: 20px; display: block; }.travel-option p { font-size: 12px; line-height: 1.6; }.travel-description { color: var(--ddf-muted); }.travel-link { display: block; background: var(--ddf-ink); color: var(--ddf-paper); text-align: center; padding: 13px 4px; font-size: 12px; text-decoration: none; }
.source-note { font-size: 11px; line-height: 1.8; color: var(--ddf-muted); }button:disabled { opacity: .55; cursor: default; }
.visit-detail { scroll-margin-top: 64px; }
.travel-link { box-sizing: border-box; min-height: 44px; border: 1px solid var(--ddf-ink); }
.naver-link { margin-top: 8px; background: var(--ddf-paper); color: var(--ddf-ink); }

.pavilion-affiliation { color: #2459cf; font-size: 12px; line-height: 1.6; font-weight: 600; }
.pavilion-badges { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
.detail-title .pavilion-badges a { display: inline-flex; align-items: center; flex-shrink: 1; padding: 8px 12px; min-height: 44px; box-sizing: border-box; border-radius: 10px; background: #edf2fd; color: #2459cf; font-size: 13px; line-height: 1.5; text-decoration: none; }
.app-web-fallback { display: inline-flex; align-items: center; min-height: 44px; color: inherit; }
.mobile-explorer,.mobile-detail-nav,.mobile-mode-switch,.mobile-map-selection { display: none; }
.origin-controls > div { display: grid; gap: 4px; flex: 1; }.origin-controls > div > span { font-size: 12px; color: var(--ddf-muted); }.origin-controls strong { font-size: 14px; }
.location-dot { width: 9px; height: 9px; border-radius: 50%; background: #2459cf; box-shadow: 0 0 0 5px #edf2fd; margin: 0 6px; }
.origin-controls button { cursor: pointer; border-radius: 8px; }
.empty-search { padding: 32px 12px; text-align: center; }.empty-search p { font-size: 14px; line-height: 1.6; }.empty-search button { min-height: 48px; padding: 12px 20px; border: 1px solid var(--ddf-line); background: white; border-radius: 10px; font: inherit; }
@media(max-width: 800px) {
  .pavilion-page { display: block; padding: 20px 16px max(32px, env(safe-area-inset-bottom)); overflow-wrap: anywhere; }
  .mobile-panel-detail { padding-top: 0; }
  .mobile-panel-detail .pavilion-header { display: none; }
  .pavilion-header .ddf-kicker { font-size: 10px; letter-spacing: .04em; margin: 0 0 10px; }
  .pavilion-header h1 { font-size: clamp(22px, 6vw, 29px); letter-spacing: -.06em; line-height: 1.3; margin: 0 0 8px; }
  .pavilion-header > p:not(.ddf-kicker) { font-size: 13px; line-height: 1.6; margin: 0 0 14px; }
  .location-button { min-height: 48px; border-radius: 12px; width: 100%; font-size: 14px; font-weight: 600; }
  .pavilion-header > .source-note { margin: 8px 0 18px !important; font-size: 12px !important; }
  .mobile-explorer { display: grid; grid-template-columns: 1fr 1fr; position: sticky; top: 48px; z-index: 20; margin: 0 -16px 18px; padding: 8px 16px; background: #fff; border-bottom: 1px solid var(--ddf-line); }
  .mobile-explorer button { border: 0; min-height: 48px; font: inherit; font-size: 14px; font-weight: 600; border-radius: 10px; background: #f4f5f7; color: #61636b; }
  .mobile-explorer button[aria-pressed="true"] { color: #fff; background: #171717; }
  .mobile-explorer span { margin-left: 4px; font: 11px var(--ddf-font-mono); opacity: .7; }
  .pavilion-list { margin: 0; }.list-heading h2 { margin: 0; font-size: 15px; }.list-heading { margin: 0 0 12px; }
  .search-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  input { min-height: 52px; font-size: 16px; border-radius: 12px; padding: 12px 16px; background: #f8f9fb; }
  .pavilion-list ul { margin: 12px 0 24px; }
  .venue-card { padding: 18px 12px; gap: 12px; border-radius: 12px; border: 1px solid var(--ddf-line); margin-bottom: 8px; align-items: center; }
  .venue-card.selected { box-shadow: none; background: #f1f5fe; border-color: #b9caf0; }
  .venue-number { order: 2; font-size: 20px; color: #2459cf; margin-left: auto; }
  .venue-copy { gap: 5px; }.venue-copy strong { font-size: 16px; font-weight: 650; line-height: 1.4; }.venue-english { font-size: 12px; }.venue-hours { font-size: 13px; color: #51545d; line-height: 1.6; }
  .pavilion-visit { position: static; }
  .mobile-panel-list .pavilion-visit,.mobile-panel-map .pavilion-list,.mobile-panel-detail .pavilion-list { display: none; }
  .mobile-panel-map .visit-detail { display: none; }
  .pavilion-visit :deep(.map-toolbar) { display: none; }
  .pavilion-visit :deep(.map-shell) { height: clamp(280px, 49dvh, 520px); border-radius: 16px; }
  .pavilion-visit :deep(.archive-map-pane) { border: 0; }
  .mobile-map-selection { display: flex; gap: 12px; align-items: center; padding: 16px 0; }
  .mobile-map-selection > div { display: grid; gap: 6px; flex: 1; }.mobile-map-selection span { font-size: 12px; color: var(--ddf-muted); }.mobile-map-selection strong { font-size: 16px; }
  .mobile-map-selection button { min-height: 48px; padding: 12px 18px; border: 0; border-radius: 12px; background: #2459cf; color: white; font: inherit; font-size: 14px; }
  .visit-detail { padding: 0; border: 0; scroll-margin-top: 122px; }
  .mobile-detail-nav { display: flex; justify-content: space-between; margin: -10px 0 14px; }
  .mobile-detail-nav button { min-height: 48px; padding: 10px 4px; border: 0; background: none; color: #2459cf; font: inherit; font-size: 14px; }
  .detail-title { display: block; }.detail-title h2 { font-size: 26px; line-height: 1.3; letter-spacing: -.045em; margin: 8px 0; }.detail-title p { font-size: 13px; color: var(--ddf-muted); }.detail-title .ddf-kicker { font-size: 11px; }
  .detail-title a { display: inline-flex; align-items: center; min-height: 44px; padding: 0; font-size: 13px; }
  .venue-facts { margin: 8px 0 18px; padding: 16px; border-radius: 12px; background: #f5f6f8; font-size: 14px; line-height: 1.8; }.venue-facts > div { display: block; margin: 0; }.venue-facts dt { margin-bottom: 4px; font-size: 12px; }
  .venue-notice { font-size: 13px; }.origin-controls { padding-top: 18px; }.source-note { font-size: 12px; line-height: 1.7; }
  .travel-heading { margin: 20px 0 12px; font-size: 12px; }
  .mobile-mode-switch { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 4px; border-radius: 12px; background: #eef0f4; }
  .mobile-mode-switch button { min-height: 48px; border: 0; border-radius: 9px; background: transparent; color: #61636b; font: inherit; font-size: 15px; }
  .mobile-mode-switch button[aria-pressed="true"] { background: #fff; color: #171717; box-shadow: 0 1px 4px #00000012; font-weight: 700; }
  .travel-options { display: block; }.travel-option { display: none; border: 0; padding: 12px 0 0; }.travel-option.mode-active { display: block; }.travel-option h3 { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }.travel-option p { font-size: 13px; margin: 0 0 12px; }
  .provider-links { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }.travel-link { display: flex; align-items: center; justify-content: center; border-radius: 12px; min-height: 56px; padding: 14px 8px; font-size: 14px; font-weight: 650; background: #2459cf; border-color: #2459cf; color: #fff; }.naver-link { margin: 0; background: #edf8f0; border-color: #a4d8b3; color: #176b36; }
}
@media (min-width: 801px) {
  .pavilion-page { height: calc(100dvh - 48px); box-sizing: border-box; grid-template-rows: auto minmax(0, 1fr); padding-bottom: 20px; overflow: hidden; }
  .pavilion-list,.pavilion-visit { min-height: 0; overflow-y: auto; overscroll-behavior-y: contain; scrollbar-gutter: stable; padding-right: 8px; }
  .pavilion-visit { position: static; align-self: stretch; }
  .pavilion-list:focus-visible,.pavilion-visit:focus-visible { outline: 2px solid #2459cf; outline-offset: -2px; }
}
@media (prefers-reduced-motion: reduce) { *,*::before,*::after { scroll-behavior: auto !important; } }
</style>

<template>
  <section ref="section" class="pavilion-events" :aria-label="ko ? '프로그램 및 퍼포먼스' : 'Programs & performances'">
    <h3 ref="heading" tabindex="-1">{{ ko ? '프로그램 · 퍼포먼스' : 'Programs & performances' }}</h3>
    <p v-if="!schedule.upcoming.length" class="event-note">{{ ko ? '확인된 예정 행사가 없습니다. 새 일정은 공식 캘린더를 확인하세요.' : 'No upcoming events in this snapshot. Check the official calendar for new dates.' }}</p>
    <div v-for="event in schedule.upcoming" :key="event.id" class="event-item">
      <details :open="schedule.upcoming.length === 1">
        <summary><span class="event-countdown" :class="{ today: event.badge === 'D-day' }">{{ event.badge }}</span><span><strong>{{ title(event) }}</strong><small>{{ date(event) }} · {{ time(event) }}</small></span><span aria-hidden="true">＋</span></summary>
        <div class="event-body"><p>{{ ko ? event.descriptionKo : event.descriptionEn }}</p><p v-if="event.noteEn" class="event-warning">{{ ko ? event.noteKo : event.noteEn }}</p><a :href="event.sourceUrl" target="_blank" rel="noopener noreferrer" class="ddf-focusable">{{ ko ? '공식 행사 안내 ↗' : 'Official event guide ↗' }}</a><a :href="event.calendarUrl" target="_blank" rel="noopener noreferrer" class="ddf-focusable">{{ ko ? '캘린더에서 확인 ↗' : 'View calendar ↗' }}</a></div>
      </details>
    </div>
    <details v-if="schedule.past.length" class="past-events">
      <summary>{{ ko ? '지난 행사' : 'Past events' }} ({{ schedule.past.length }})</summary>
      <article v-for="event in schedule.past" :key="event.id"><strong>{{ title(event) }}</strong><p>{{ date(event) }} · {{ time(event) }}</p><p>{{ ko ? event.descriptionKo : event.descriptionEn }}</p><a :href="event.sourceUrl" target="_blank" rel="noopener noreferrer">{{ ko ? '공식 안내 ↗' : 'Official guide ↗' }}</a></article>
    </details>
    <p class="event-note">{{ ko ? '한국 시간(KST) 기준 · 공식 일정 확인' : 'Korea time (KST) · Schedule checked' }} {{ checkedAt }}<br>{{ ko ? '일정은 변경될 수 있습니다. 방문 전 공식 안내를 확인해 주세요.' : 'Schedules may change. Confirm details before visiting.' }}</p>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
const props = defineProps({ schedule: { type: Object, required: true }, language: { type: String, default: 'en' }, checkedAt: { type: String, required: true } })
const ko = computed(() => props.language === 'ko')
const section = ref(null)
const heading = ref(null)
const title = event => ko.value ? event.titleKo : event.titleEn
const date = event => new Intl.DateTimeFormat(ko.value ? 'ko-KR' : 'en-GB', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date(`${event.date}T00:00:00+09:00`))
function time(event) {
  if (!event.startAt) return ko.value ? '시간 확인 필요' : 'Time to be confirmed'
  const format = value => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Seoul' }).format(new Date(value))
  return format(event.startAt) + (event.endAt ? `–${format(event.endAt)}` : '')
}
defineExpose({ focus() { section.value?.scrollIntoView({ block: 'start' }); heading.value?.focus({ preventScroll: true }) } })
</script>

<style scoped>
.pavilion-events { border-top: 1px solid var(--ddf-line); margin: 20px 0; padding-top: 18px; scroll-margin-top: 124px; }
h3 { font-size: 16px; margin: 0 0 12px; }
.event-item { border: 1px solid #c9d8f3; border-radius: 12px; margin: 8px 0; overflow: hidden; }
summary { cursor: pointer; min-height: 48px; padding: 12px; display: flex; align-items: center; gap: 10px; list-style: none; }
details[open] > summary > span:last-child { transform: rotate(45deg); }
summary::-webkit-details-marker { display: none; }
summary:focus-visible { outline: 2px solid #2459cf; outline-offset: -3px; }
summary > span:nth-child(2) { flex: 1; min-width: 0; } summary strong { font-size: 14px; line-height: 1.5; display: block; }
summary small { display: block; margin-top: 4px; color: #626975; font-size: 12px; line-height: 1.6; }
.event-countdown { border-radius: 7px; background: #edf2fd; color: #2459cf; font-size: 12px; font-weight: 700; padding: 7px; white-space: nowrap; }
.event-countdown.today { background: #fff0df; color: #874000; }
.event-body { padding: 0 14px 12px; font-size: 13px; line-height: 1.7; }
.event-body a { display: inline-flex; min-height: 44px; align-items: center; margin-right: 14px; color: #2459cf; }
.event-warning { color: #874000; background: #fff7ed; padding: 10px; border-radius: 8px; }
.event-note { color: #626975; font-size: 12px; line-height: 1.7; }
.past-events { margin-top: 12px; } .past-events summary { color: #626975; font-size: 13px; padding-left: 0; }
.past-events article { font-size: 13px; line-height: 1.6; padding: 12px; border-top: 1px solid var(--ddf-line); }.past-events a { color: #2459cf; display: inline-block; padding: 12px 0; }
</style>

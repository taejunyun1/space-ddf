const DAY_MS = 86_400_000
const koreanDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' })
function dayNumber(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return NaN
  const time = Date.parse(`${date}T00:00:00Z`)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date ? time / DAY_MS : NaN
}
export function eventCountdown(event, now = new Date()) {
  if (event.cancelled || !Number.isFinite(now.getTime())) return null
  const days = dayNumber(event.date) - dayNumber(koreanDate.format(now))
  if (!Number.isFinite(days) || days < 0) return null
  if (event.endAt && Date.parse(event.endAt) <= now.getTime()) return null
  return days === 0 ? 'D-day' : `D-${days}`
}
export function venueEventSchedule(events, venueSlug, now = new Date()) {
  const matches = events.filter(event => event.venueSlug === venueSlug && !event.cancelled && Number.isFinite(dayNumber(event.date)))
    .map(event => ({ ...event, badge: eventCountdown(event, now) }))
    .sort((a, b) => (a.startAt || a.date).localeCompare(b.startAt || b.date))
  const upcoming = matches.filter(event => event.badge)
  return { upcoming, next: upcoming[0] || null, past: matches.filter(event => !event.badge).reverse() }
}

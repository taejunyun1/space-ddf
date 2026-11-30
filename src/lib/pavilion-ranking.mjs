function validPosition(position) {
  return position && typeof position.lat === 'number' && typeof position.lng === 'number'
    && Number.isFinite(position.lat) && Number.isFinite(position.lng)
    && Math.abs(position.lat) <= 90 && Math.abs(position.lng) <= 180
}
function distanceKm(a, b) {
  if (!validPosition(a) || !validPosition(b)) return null
  const radians = degrees => degrees * Math.PI / 180
  const h = Math.sin(radians(b.lat - a.lat) / 2) ** 2
    + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(radians(b.lng - a.lng) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))))
}
function eventDays(event) {
  if (event?.badge === 'D-day') return 0
  const match = /^D-(\d+)$/.exec(event?.badge || '')
  return match ? Number(match[1]) : Infinity
}
function priority(days) { return days === 0 ? 0 : days <= 3 ? 1 : days <= 7 ? 2 : 3 }
export function rankPavilionVenues(venues, schedules = {}, origin = null) {
  const hasLocation = validPosition(origin)
  return venues.map((venue, index) => {
    const days = eventDays(schedules[venue.slug]?.next)
    return { ...venue, distanceKm: distanceKm(origin, venue), eventPriority: priority(days), eventDays: days, sourceIndex: index }
  }).sort((a, b) => {
    if (!hasLocation) return (a.eventDays - b.eventDays) || a.sourceIndex - b.sourceIndex
    return a.eventPriority - b.eventPriority
      || ((a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity))
      || (a.eventDays - b.eventDays)
      || a.sourceIndex - b.sourceIndex
  })
}

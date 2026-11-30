// Published venue schedules: src/data/pavilion-venues.mjs (checked 2026-09-06).
// 2026 autumn holidays: https://www.kasi.re.kr/file/1764661238731_1.pdf
// These are scheduled closure days, not live opening status.
const holidays = new Set(['2026-09-24', '2026-09-25', '2026-09-26', '2026-10-03', '2026-10-05', '2026-10-09'])
const holidayVenues = new Set(['dong-gu-inmunhakdang', 'eunam-museum-of-art', 'heegyeongru', 'the-house-of-lee-jang-woo'])
export function isPavilionClosed(venue, now = new Date()) {
  if (!venue || !Number.isFinite(now.getTime())) return false
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  // This snapshot covers the 2026 pavilion season only.
  if (date < '2026-09-05' || date > '2026-11-15') return false
  const day = new Date(`${date}T00:00:00Z`).getUTCDay()
  const slug = venue.slug
  if (slug === 'cinema-gwangju') return false
  if (slug === 'seeum') return date === '2026-09-13' || date === '2026-09-20'
  if (slug === 'national-asian-culture-center') return date === '2026-10-06' || (day === 1 && !holidays.has(date))
  if (holidayVenues.has(slug) && holidays.has(date)) return true
  if (['dong-gok-museum-of-art', 'g-map'].includes(slug) && date === '2026-09-25') return true
  if (slug === 'leekangha-art-museum' && ['2026-09-24', '2026-09-25', '2026-09-26'].includes(date)) return true
  if (slug === 'yangnim-cultural-spring' && ['2026-09-24', '2026-09-25', '2026-09-26', '2026-10-09'].includes(date)) return true
  if (['chungjang-22', 'dong-gu-inmunhakdang'].includes(slug)) return day === 0
  if (slug === 'house-of-missionary-wilson') return day === 1 || day === 2
  return venue.hours?.includes('월요일') && venue.hours?.includes('휴관') && day === 1
}

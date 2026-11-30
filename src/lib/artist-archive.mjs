import { isPublicContent } from './content-visibility.mjs'
const institutions = new Set(['CAU', 'ECAL', 'Gwangju Univ.'])

export function exhibitionArtists(show) {
  // The imported fragile record copied another show's credits. Its title identifies the artist.
  if (show.slug === 'fragile' && /신수와/.test(show.title)) return ['신수와']
  return [...new Set((show.credits || []).flatMap(credit => {
    const text = typeof credit === 'string' ? credit : `${credit.label} ${credit.value}`
    const match = text.trim().match(/^Artists?\s+(.+)$/i)
    if (!match) return []
    return match[1].replace(/https?:\/\/\S+/g, '').split(/[,、]/).flatMap(name => {
      const clean = name.trim()
      return clean === '박한얼 최찬' ? ['박한얼', '최찬'] : [clean]
    }).filter(Boolean)
  }))]
}

export function buildArtistArchive(shows, contacts = {}) {
  const artists = new Map()
  for (const show of (shows || []).filter(isPublicContent)) {
    for (const name of exhibitionArtists(show)) {
      if (!artists.has(name)) artists.set(name, { name, institution: institutions.has(name), ...contacts[name], exhibitions: [] })
      const artist = artists.get(name)
      if (!artist.exhibitions.some(item => item.slug === show.slug)) artist.exhibitions.push({
        slug: show.slug, title: show.title, year: String(show.startDate || show.dateRange || '').match(/\d{4}/)?.[0] || '',
        date: show.startDate || show.dateRange || '',
        image: show.preview || show.thumb || show.hero || '',
        solo: exhibitionArtists(show).length === 1,
      })
    }
  }
  return [...artists.values()].map(artist => ({ ...artist, exhibitions: artist.exhibitions.sort((a,b) => b.date.localeCompare(a.date)) }))
    .sort((a,b) => a.name.localeCompare(b.name, 'ko'))
}

export function filterArtists(artists, query = '', year = '') {
  const term = query.trim().normalize('NFC').toLocaleLowerCase()
  return artists.filter(artist => (!year || artist.exhibitions.some(show => show.year === year)) &&
    (!term || [artist.name, ...artist.exhibitions.map(show => show.title)].join(' ').normalize('NFC').toLocaleLowerCase().includes(term)))
}

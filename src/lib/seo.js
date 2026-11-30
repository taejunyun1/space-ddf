import { buildArtistArchive } from './artist-archive.mjs'
import { artistContacts } from '../data/artist-contacts.mjs'
import { artistSeo } from './artist-seo.mjs'
import { SITE_TITLE, SITE_DESCRIPTION, PAGE_SEO, pageStructuredData } from '@/lib/page-seo.mjs'
import { useContentStore } from '@/stores/content'
import { parseDateRange } from '@/stores/lib/date-helpers'
import {
  RENTAL_CANONICAL_PATH,
  RENTAL_DESCRIPTION,
  RENTAL_TITLE,
  rentalStructuredData,
} from '@/lib/rental-seo.mjs'

const SITE_URL = 'https://spaceddf.xyz'
const SITE_NAME = 'Space DDF'
const DEFAULT_TITLE = SITE_TITLE
const DEFAULT_DESCRIPTION = SITE_DESCRIPTION
const DEFAULT_IMAGE = '/og-default.jpg'
const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
const ARCHIVE_TITLE = PAGE_SEO['/archive-map'].title
const ARCHIVE_DESCRIPTION = PAGE_SEO['/archive-map'].description
const ARCHIVE_ROUTE_TITLE = PAGE_SEO['/archive-route'].title
const ARCHIVE_ROUTE_DESCRIPTION = PAGE_SEO['/archive-route'].description

function compactText(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
}

function truncate(value, maxLength = 160) {
  const text = compactText(value)

  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength - 1).trim()}…`
}

function absoluteUrl(path = '/') {
  return new URL(path || '/', SITE_URL).href
}

function setMeta(attribute, name, content) {
  let element = document.head.querySelector(`meta[${attribute}="${name}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, name)
    document.head.appendChild(element)
  }

  element.setAttribute('content', content)
}

function removeMeta(attribute, name) {
  document.head.querySelector(`meta[${attribute}="${name}"]`)?.remove()
}

function setCanonical(path) {
  let element = document.head.querySelector('link[rel="canonical"]')

  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }

  element.setAttribute('href', absoluteUrl(path))
}

function dateToIso(date) {
  if (!date) return undefined

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function setStructuredData(value) {
  let element = document.getElementById('route-structured-data')

  if (!element) {
    element = document.createElement('script')
    element.id = 'route-structured-data'
    element.type = 'application/ld+json'
    document.head.appendChild(element)
  }

  element.textContent = JSON.stringify(value)
}

function getItem(route, store) {
  const slug = route.params.slug

  if (route.name === 'show-detail') return store.showBySlug(slug)
  if (route.name === 'project-detail') return store.projectBySlug(slug)

  return null
}

function artGalleryStructuredData() {
  return {
    '@type': ['ArtGallery', 'EventVenue'],
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: ['스페이스 디디에프', '디디에프'],
    url: absoluteUrl('/'),
    description: '광주 동구 충장로에 위치한 전시공간 및 전시 대관이 가능한 대안 예술 공간 Space DDF.',
    logo: absoluteUrl('/apple-touch-icon.png'),
    image: absoluteUrl(DEFAULT_IMAGE),
    sameAs: [
      'https://www.instagram.com/space.ddf',
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'KR',
      addressRegion: '광주광역시',
      addressLocality: '동구',
      streetAddress: '충장로46번길 8-8 1층',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'space.ddf@gmail.com',
        availableLanguage: ['ko', 'en'],
      },
    ],
  }
}

function detailStructuredData(item, canonical, description, image) {
  const { start, end } = parseDateRange(item.dateRange)

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: SITE_NAME,
            item: absoluteUrl('/'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: item._kind === 'project' ? 'Project' : 'Show',
            item: absoluteUrl('/'),
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: compactText(item.title),
            item: canonical,
          },
        ],
      },
      {
        '@type': 'Event',
        '@id': `${canonical}#event`,
        name: compactText(item.title),
        description,
        url: canonical,
        image: [image],
        startDate: item.startDate || dateToIso(start),
        endDate: item.endDate || dateToIso(end || start),
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        eventStatus: 'https://schema.org/EventScheduled',
        location: {
          '@id': `${SITE_URL}/#organization`,
        },
        organizer: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
      artGalleryStructuredData(),
    ],
  }
}

export function updateSeo(route, pinia) {
  const store = useContentStore(pinia)
  const item = getItem(route, store)
  const artist = route.name === 'artist-detail' ? buildArtistArchive(store.shows, artistContacts).find(entry => !entry.institution && entry.name.normalize('NFC') === String(route.params.name || '').normalize('NFC')) : null
  const artistMeta = artist ? artistSeo(artist) : null
  const isNotFound = route.name === 'not-found'
    || (route.name === 'artist-detail' && !artist)
    || (['show-detail', 'project-detail'].includes(route.name) && !item)
  const isArtistArchive = route.name === 'artist-archive'
  const isArchive = route.name === 'regional-archive'
  const isArchiveRoute = route.name === 'archive-route'
  const isPavilion = route.name === 'pavilion-map'
  const isRental = route.name === 'rental'
  const canonicalPath = isNotFound ? route.path : artistMeta ? artistMeta.path : route.name === 'artist-detail' ? route.path : item ? route.path : isArtistArchive ? '/archive' : isRental ? RENTAL_CANONICAL_PATH : isArchive ? '/archive-map' : isArchiveRoute ? '/archive-route' : isPavilion ? '/pavilion-map' : '/'
  const canonical = absoluteUrl(canonicalPath)
  const title = artistMeta ? artistMeta.title : item
    ? `${compactText(item.title)} | ${SITE_NAME}`
    : isNotFound
      ? `페이지를 찾을 수 없습니다 | ${SITE_NAME}`
      : isArtistArchive ? PAGE_SEO['/archive'].title
      : isArchive
        ? ARCHIVE_TITLE
        : isArchiveRoute
          ? ARCHIVE_ROUTE_TITLE
          : isRental
            ? RENTAL_TITLE
            : isPavilion ? PAGE_SEO['/pavilion-map'].title : DEFAULT_TITLE
  const sourceDescription = artistMeta?.description || item?.summary || item?.description || item?.body?.[0] || (isArtistArchive ? PAGE_SEO['/archive'].description : isRental ? RENTAL_DESCRIPTION : isArchive ? ARCHIVE_DESCRIPTION : isArchiveRoute ? ARCHIVE_ROUTE_DESCRIPTION : isPavilion ? PAGE_SEO['/pavilion-map'].description : DEFAULT_DESCRIPTION)
  const description = truncate(sourceDescription) || DEFAULT_DESCRIPTION
  const image = absoluteUrl(item?.hero || item?.thumb || DEFAULT_IMAGE)
  const robots = (isNotFound || route.name === 'admin') ? 'noindex, nofollow' : DEFAULT_ROBOTS

  document.documentElement.lang = isPavilion ? 'en' : 'ko'
  setMeta('property', 'og:locale', isPavilion ? 'en_US' : 'ko_KR')
  document.title = title
  setCanonical(canonicalPath)
  setMeta('name', 'description', description)
  setMeta('name', 'robots', robots)
  setMeta('property', 'og:type', item ? 'article' : 'website')
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:url', canonical)
  setMeta('property', 'og:image', image)
  setMeta('property', 'og:image:alt', item ? `${compactText(item.title)} 대표 이미지` : 'Space DDF 전시공간 대표 이미지')
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image', image)
  setMeta('name', 'twitter:image:alt', item ? `${compactText(item.title)} 대표 이미지` : 'Space DDF 전시공간 대표 이미지')

  if (item) {
    removeMeta('property', 'og:image:width')
    removeMeta('property', 'og:image:height')
  } else {
    setMeta('property', 'og:image:width', '1200')
    setMeta('property', 'og:image:height', '630')
  }

  setStructuredData(artistMeta ? artistMeta.structuredData : item
    ? detailStructuredData(item, canonical, description, image)
    : isRental
      ? rentalStructuredData({ siteUrl: SITE_URL, venue: artGalleryStructuredData() })
    : pageStructuredData(canonicalPath, artGalleryStructuredData()))
}

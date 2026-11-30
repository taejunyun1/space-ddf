const ROUTE_FIELDS = Object.freeze([
  'durationMillis',
  'distanceMeters',
  'legs.steps.transitDetails',
  'legs.steps.travelMode',
  'legs.steps.staticDurationMillis',
])

export function buildPavilionDirectionsUrl({ origin, destination, mode } = {}) {
  const normalizedDestination = normalizeLocation(destination)
  if (!normalizedDestination) return ''

  const params = new URLSearchParams({ api: '1' })
  const normalizedOrigin = normalizeLocation(origin)
  if (normalizedOrigin) params.set('origin', locationText(normalizedOrigin))
  params.set('destination', locationText(normalizedDestination))
  params.set('travelmode', mode === 'driving' || mode === 'taxi' ? 'driving' : 'transit')

  return `https://www.google.com/maps/dir/?${params.toString()}`
}

export function formatTravelDuration(milliseconds) {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) return '시간 정보 없음'

  const roundedMinutes = milliseconds === 0
    ? 0
    : Math.max(1, Math.round(milliseconds / 60_000))
  const hours = Math.floor(roundedMinutes / 60)
  const minutes = roundedMinutes % 60

  if (!hours) return `${minutes}분`
  if (!minutes) return `${hours}시간`
  return `${hours}시간 ${minutes}분`
}

export function summarizePavilionRoute(route = {}) {
  const steps = Array.isArray(route.legs)
    ? route.legs.flatMap(leg => Array.isArray(leg?.steps) ? leg.steps : [])
    : []
  const transitLines = steps.flatMap(step => {
    const line = step?.transitDetails?.transitLine
    const name = cleanText(line?.shortName) || cleanText(line?.nameShort) || cleanText(line?.name)
    return name ? [name] : []
  })
  const walkingSteps = steps.filter(step => (
    step?.travelMode === 'WALKING'
    && Number.isFinite(step.staticDurationMillis)
    && step.staticDurationMillis >= 0
  ))
  const walkingMillis = walkingSteps.reduce((total, step) => total + step.staticDurationMillis, 0)

  return {
    durationText: formatTravelDuration(route.durationMillis),
    distanceText: formatDistance(route.distanceMeters),
    transitLines,
    walkingText: walkingSteps.length ? `도보 ${formatTravelDuration(walkingMillis)}` : '',
  }
}

export async function requestRouteComparison({
  origin,
  destination,
  computeRoutes,
  departureTime = new Date(),
  timeoutMs = 12_000,
} = {}) {
  const normalizedOrigin = normalizeLocation(origin)
  const normalizedDestination = normalizeLocation(destination)
  if (!normalizedOrigin || !normalizedDestination || typeof computeRoutes !== 'function') {
    return unavailableComparison()
  }

  const baseRequest = {
    origin: normalizedOrigin,
    destination: normalizedDestination,
    departureTime,
    fields: [...ROUTE_FIELDS],
  }
  const results = await Promise.allSettled([
    withTimeout(
      Promise.resolve().then(() => computeRoutes({ ...baseRequest, travelMode: 'TRANSIT' })),
      timeoutMs,
    ),
    withTimeout(
      Promise.resolve().then(() => computeRoutes({
        ...baseRequest,
        travelMode: 'DRIVING',
        routingPreference: 'TRAFFIC_AWARE',
      })),
      timeoutMs,
    ),
  ])

  return {
    transit: settledRouteResult(results[0]),
    taxi: settledRouteResult(results[1]),
  }
}

function settledRouteResult(result) {
  if (result.status !== 'fulfilled') return unavailableResult()
  const route = result.value?.routes?.[0]
  if (!route) return unavailableResult()
  if (!Number.isFinite(route.durationMillis) || route.durationMillis < 0) return unavailableResult()
  return { status: 'ok', ...summarizePavilionRoute(route) }
}

function normalizeLocation(location) {
  if (typeof location === 'string') return cleanText(location)
  if (!location || typeof location !== 'object') return null

  const lat = coordinateNumber(location.lat)
  const lng = coordinateNumber(location.lng)
  if (lat !== null && lng !== null && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
    return { lat, lng }
  }

  return cleanText(location.address) || cleanText(location.name) || cleanText(location.venue) || null
}

function coordinateNumber(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function cleanText(value) {
  return typeof value === 'string' && value.trim() ? value.trim() : ''
}

function locationText(location) {
  return typeof location === 'string' ? location : `${location.lat},${location.lng}`
}

function formatDistance(meters) {
  if (!Number.isFinite(meters) || meters < 0) return '거리 정보 없음'
  if (meters < 1_000) return `${Math.round(meters)}m`
  return `${(Math.round(meters / 100) / 10).toFixed(1).replace(/\.0$/, '')}km`
}

function unavailableComparison() {
  return {
    transit: unavailableResult(),
    taxi: unavailableResult(),
  }
}

function unavailableResult() {
  return { status: 'unavailable' }
}

function withTimeout(promise, timeoutMs) {
  if (!Number.isFinite(timeoutMs) || timeoutMs < 0) return promise

  let timeoutId
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      const error = new Error('Route request timed out')
      error.code = 'timeout'
      reject(error)
    }, timeoutMs)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId))
}

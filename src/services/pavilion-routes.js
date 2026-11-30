import { requestRouteComparison } from '../lib/pavilion-travel.mjs'
import { loadGoogleMapsLibrary } from './google-maps.js'

const ROUTE_TIMEOUT_MS = 12_000

export async function fetchPavilionTravel({ origin, destination } = {}) {
  try {
    const { Route } = await withTimeout(loadGoogleMapsLibrary('routes'), ROUTE_TIMEOUT_MS)
    if (typeof Route?.computeRoutes !== 'function') throw new Error('Google Routes is unavailable')

    return requestRouteComparison({
      origin,
      destination,
      computeRoutes: request => Route.computeRoutes(request),
      departureTime: new Date(),
      timeoutMs: ROUTE_TIMEOUT_MS,
    })
  } catch {
    return unavailableComparison()
  }
}

function unavailableComparison() {
  return {
    transit: { status: 'unavailable' },
    taxi: { status: 'unavailable' },
  }
}

function withTimeout(promise, timeoutMs) {
  let timeoutId
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      const error = new Error('Google Routes library timed out')
      error.code = 'timeout'
      reject(error)
    }, timeoutMs)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId))
}

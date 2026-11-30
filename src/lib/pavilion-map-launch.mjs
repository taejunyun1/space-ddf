import { buildArchiveRouteUrl, buildArchiveRouteWebUrl } from './archive-route.mjs'
import { buildPavilionDirectionsUrl } from './pavilion-travel.mjs'

export function buildPavilionMapLaunch({ provider, destination, origin, mode = 'transit', platform = 'desktop' }) {
  const naverOptions = { items: [destination], originId: 'current', originLocation: origin, modeId: mode === 'taxi' ? 'driving' : 'transit' }
  const webUrl = provider === 'naver'
    ? buildArchiveRouteWebUrl(naverOptions)
    : buildPavilionDirectionsUrl({ destination, origin, mode })
  if (!webUrl || platform === 'desktop') return { platform, url: webUrl, webUrl }

  let appUrl
  if (provider === 'naver') {
    appUrl = buildArchiveRouteUrl(naverOptions)
  } else {
    const webParams = new URL(webUrl).searchParams
    appUrl = `comgooglemaps://?${new URLSearchParams({
      saddr: webParams.get('origin') || '',
      daddr: webParams.get('destination'),
      directionsmode: webParams.get('travelmode'),
    })}`
  }
  if (platform === 'ios') return { platform, url: appUrl, webUrl }

  const scheme = provider === 'naver' ? 'nmap' : 'https'
  const packageName = provider === 'naver' ? 'com.nhn.android.nmap' : 'com.google.android.apps.maps'
  const path = (provider === 'naver' ? appUrl : webUrl).replace(/^[a-z]+:\/\//, '')
  return {
    platform,
    url: `intent://${path}#Intent;scheme=${scheme};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=${packageName};S.browser_fallback_url=${encodeURIComponent(webUrl)};end`,
    webUrl,
  }
}

// Called synchronously from the tap, preserving the browser's user gesture.
// iOS has no web API for checking installation. Stop fallback once the page hides.
export function startMapAppLaunch(launch, { win = window, doc = document } = {}) {
  let timer = null
  function cancel() {
    if (timer !== null) win.clearTimeout(timer)
    timer = null
    doc.removeEventListener('visibilitychange', onVisibility)
    win.removeEventListener('pagehide', cancel)
  }
  function onVisibility() { if (doc.hidden) cancel() }
  if (launch.platform === 'ios') {
    doc.addEventListener('visibilitychange', onVisibility)
    win.addEventListener('pagehide', cancel)
    timer = win.setTimeout(() => {
      cancel()
      if (!doc.hidden) win.location.assign(launch.webUrl)
    }, 2200)
  }
  try { win.location.assign(launch.url) } catch {
    cancel()
    win.location.assign(launch.webUrl)
  }
  return cancel
}

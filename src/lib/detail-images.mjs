export function detailImages(item) {
  if (!item) return []
  const images = []
  if (item.hero) images.push({ src: item.preview || item.hero, original: item.hero, alt: `${item.title} 포스터`, label: 'Poster' })
  // Legacy records also include the hero asset in their gallery.
  const posterSources = new Set(item.hero ? [item.hero, item.preview].filter(Boolean) : [])
  let photoNumber = 0
  for (const entry of (item.gallery || [])) {
    const image = typeof entry === 'string' ? { src: entry } : entry
    if (!image?.src) continue
    if (posterSources.has(image.src) || posterSources.has(image.original)) continue
    photoNumber += 1
    images.push({ ...image, original: image.original || image.src, alt: image.alt || `${item.title} 전시 사진 ${photoNumber}`, label: String(photoNumber).padStart(2, '0') })
  }
  return images
}
export function nextImageIndex(current, direction, count) {
  return count > 0 ? ((current + direction) % count + count) % count : 0
}

export function swipeDirection(dx, dy) {
  return Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx < 0 ? 1 : -1) : 0
}

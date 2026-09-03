export function mergeBySlug(fallback = [], published = [], managedSlugs = [], kind) {
  const managed = new Set(managedSlugs)
  const fallbackBySlug = new Map(fallback.map(item => [item.slug, item]))
  const result = new Map(fallback.filter(item => !managed.has(item.slug)).map(item => [item.slug, item]))

  for (const item of published) {
    const staticItem = fallbackBySlug.get(item.slug)
    const gallery = Array.isArray(item.gallery) && item.gallery.length
      ? item.gallery
      : (staticItem?.gallery || [])

    result.set(item.slug, { ...staticItem, ...item, gallery, _kind: kind })
  }

  return [...result.values()]
}

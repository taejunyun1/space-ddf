const SINGLE_ASSET_ROLES = new Set(['poster', 'preview'])

export function mergeUploadedAsset(assets = [], uploaded, replacedAssetId = '') {
  if (!uploaded?.id) return [...assets]
  const retained = assets.filter(asset => {
    if (asset.id === uploaded.id || asset.id === replacedAssetId) return false
    return !SINGLE_ASSET_ROLES.has(uploaded.role) || asset.role !== uploaded.role
  })
  return [...retained, uploaded]
}

export function canApplyAsyncResult(started, current) {
  return started?.contentId === current?.contentId
    && started?.selectionRevision === current?.selectionRevision
    && started?.editRevision === current?.editRevision
}

export function isSameContentSelection(started, current) {
  return started?.contentId === current?.contentId
    && started?.selectionRevision === current?.selectionRevision
}

export function nextAssetSortOrder(assets = [], role) {
  const orders = assets
    .filter(asset => asset.role === role)
    .map(asset => Number(asset.sortOrder))
    .filter(Number.isFinite)
  return orders.length ? Math.max(...orders) + 1 : 0
}

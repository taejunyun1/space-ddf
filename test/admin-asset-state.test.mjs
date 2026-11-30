import test from 'node:test'
import assert from 'node:assert/strict'

const state = await import('../src/lib/admin-asset-state.mjs').catch(() => ({}))

test('single-image upload replaces only its previous role while galleries accumulate', () => {
  assert.equal(typeof state.mergeUploadedAsset, 'function')
  const assets = [
    { id: 'poster', role: 'poster' },
    { id: 'preview-old', role: 'preview' },
    { id: 'gallery-1', role: 'gallery', sortOrder: 0 },
  ]
  const replaced = state.mergeUploadedAsset(assets, { id: 'preview-new', role: 'preview' }, 'preview-old')
  assert.deepEqual(replaced.map(asset => asset.id), ['poster', 'gallery-1', 'preview-new'])
  const appended = state.mergeUploadedAsset(replaced, { id: 'gallery-2', role: 'gallery', sortOrder: 1 })
  assert.deepEqual(appended.map(asset => asset.id), ['poster', 'gallery-1', 'preview-new', 'gallery-2'])
})

test('stale responses cannot overwrite another selection or newer edits', () => {
  assert.equal(typeof state.canApplyAsyncResult, 'function')
  assert.equal(typeof state.isSameContentSelection, 'function')
  const started = { contentId: 'A', selectionRevision: 3, editRevision: 5 }
  assert.equal(state.canApplyAsyncResult(started, { contentId: 'A', selectionRevision: 3, editRevision: 5 }), true)
  assert.equal(state.canApplyAsyncResult(started, { contentId: 'B', selectionRevision: 4, editRevision: 5 }), false)
  assert.equal(state.canApplyAsyncResult(started, { contentId: 'A', selectionRevision: 3, editRevision: 6 }), false)
  assert.equal(state.isSameContentSelection(started, { contentId: 'A', selectionRevision: 3, editRevision: 99 }), true)
  assert.equal(state.isSameContentSelection(started, { contentId: 'B', selectionRevision: 4, editRevision: 5 }), false)
})

test('gallery uploads receive stable increasing sort order', () => {
  assert.equal(typeof state.nextAssetSortOrder, 'function')
  assert.equal(state.nextAssetSortOrder([{ role: 'gallery', sortOrder: 0 }, { role: 'gallery', sortOrder: 4 }], 'gallery'), 5)
  assert.equal(state.nextAssetSortOrder([{ role: 'poster', sortOrder: 9 }], 'gallery'), 0)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { handleManageContentRequest, handlePublicContentRequest } from '../src/server/content-api.mjs'

function createHarness() {
  const sqlite = new DatabaseSync(':memory:')
  sqlite.exec(fs.readFileSync(new URL('../migrations/0004_content_management.sql', import.meta.url), 'utf8'))

  const statement = (sql, values = []) => ({
    sql,
    values,
    bind(...nextValues) { return statement(sql, nextValues) },
    async first() { return sqlite.prepare(sql).get(...values) || null },
    async all() { return { results: sqlite.prepare(sql).all(...values) } },
    async run() {
      const result = sqlite.prepare(sql).run(...values)
      return { meta: { changes: result.changes } }
    },
  })
  const db = {
    prepare: statement,
    async batch(statements) {
      sqlite.exec('BEGIN')
      try {
        const results = []
        for (const item of statements) results.push(await item.run())
        sqlite.exec('COMMIT')
        return results
      } catch (error) {
        sqlite.exec('ROLLBACK')
        throw error
      }
    },
  }
  const objects = new Map()
  const deletedKeys = []
  const bucket = {
    async put(key, bytes) { objects.set(key, bytes) },
    async get(key) { return objects.has(key) ? { body: objects.get(key), httpEtag: 'test' } : null },
    async delete(keys) {
      for (const key of Array.isArray(keys) ? keys : [keys]) {
        deletedKeys.push(key)
        objects.delete(key)
      }
    },
  }

  const addContent = ({ status = 'unpublished', publishedAssetIds = [] } = {}) => {
    sqlite.prepare("INSERT INTO contents(id,type,slug,title,status) VALUES('content-1','show','test-show','Test',?)").run(status)
    if (publishedAssetIds.length) {
      const gallery = publishedAssetIds.map(id => ({ src: `/api/contents/assets/${id}`, original: `/api/contents/assets/${id}` }))
      sqlite.prepare("INSERT INTO content_publications(content_id,type,slug,payload_json) VALUES('content-1','show','test-show',?)")
        .run(JSON.stringify({ type: 'show', slug: 'test-show', hero: gallery[0]?.src || '', preview: gallery[0]?.src || '', gallery }))
    }
  }
  const addAsset = (id, role, { deleted = false, sortOrder = 0 } = {}) => {
    sqlite.prepare(`INSERT INTO content_assets(
      id,content_id,role,r2_key_original,mime_type,byte_size,sort_order,upload_status,deleted_at
    ) VALUES(?,'content-1',?,?, 'image/png',4,?,'ready',?)`).run(id, role, id, sortOrder, deleted ? '2026-09-13T00:00:00Z' : null)
    objects.set(id, new Uint8Array([0x89, 0x50, 0x4e, 0x47]))
  }
  const request = (path, options) => new Request(`https://space-ddf.test${path}`, options)
  const manage = (path, options) => handleManageContentRequest({ env: { DB: db, CONTENT_ASSETS: bucket }, request: request(path, options) })
  const publicRequest = path => handlePublicContentRequest({ env: { DB: db, CONTENT_ASSETS: bucket }, request: request(path) })

  return { sqlite, objects, deletedKeys, addContent, addAsset, manage, publicRequest }
}

test('manager asset URLs display images for unpublished content through the authenticated route', async () => {
  const harness = createHarness()
  harness.addContent()
  harness.addAsset('poster-1', 'poster')

  const contentResponse = await harness.manage('/api/manage/contents/content-1')
  const content = (await contentResponse.json()).data
  assert.equal(content.assets[0].url, '/api/manage/contents/content-1/assets/poster-1')

  const imageResponse = await harness.manage(content.assets[0].url)
  assert.equal(imageResponse.status, 200)
  assert.equal(imageResponse.headers.get('cache-control'), 'private, no-store')
  assert.equal((await harness.publicRequest('/api/contents/assets/poster-1')).status, 404)
})

test('public image route serves only assets referenced by the current publication snapshot', async () => {
  const harness = createHarness()
  harness.addContent({ status: 'published', publishedAssetIds: ['old-preview'] })
  harness.addAsset('old-preview', 'preview', { deleted: true })
  harness.addAsset('draft-preview', 'preview')

  assert.equal((await harness.publicRequest('/api/contents/assets/old-preview')).status, 200)
  assert.equal((await harness.publicRequest('/api/contents/assets/draft-preview')).status, 404)
})

test('preview replacement preserves poster and gallery assets plus the published preview object', async () => {
  const harness = createHarness()
  harness.addContent({ status: 'published', publishedAssetIds: ['old-preview'] })
  harness.addAsset('poster-1', 'poster')
  harness.addAsset('old-preview', 'preview')
  harness.addAsset('gallery-1', 'gallery', { sortOrder: 0 })
  harness.addAsset('gallery-2', 'gallery', { sortOrder: 1 })

  const body = new FormData()
  body.set('role', 'preview')
  body.set('file', new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'preview.png', { type: 'image/png' }))
  const uploadResponse = await harness.manage('/api/manage/contents/content-1/assets', { method: 'POST', body })
  const upload = (await uploadResponse.json()).data

  assert.equal(upload.replacedAssetId, 'old-preview')
  const managerContent = (await (await harness.manage('/api/manage/contents/content-1')).json()).data
  assert.deepEqual(managerContent.assets.map(asset => asset.role).sort(), ['gallery', 'gallery', 'poster', 'preview'])
  assert.equal((await harness.publicRequest('/api/contents/assets/old-preview')).status, 200)
  assert.ok(!harness.deletedKeys.includes('old-preview'))
  assert.equal((await harness.publicRequest(`/api/contents/assets/${upload.asset.id}`)).status, 404)
})

test('unpublishing cleans retained replaced objects after their public reference is removed', async () => {
  const harness = createHarness()
  harness.addContent({ status: 'published', publishedAssetIds: ['old-preview'] })
  harness.addAsset('old-preview', 'preview', { deleted: true })

  const response = await harness.manage('/api/manage/contents/content-1/unpublish', { method: 'POST' })

  assert.equal(response.status, 200)
  assert.equal(harness.objects.has('old-preview'), false)
  assert.ok(harness.deletedKeys.includes('old-preview'))
})

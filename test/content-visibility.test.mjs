import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { isPublicContent, excludedContentSlugs } from '../src/lib/content-visibility.mjs'
import { exportStaticContent } from '../scripts/export-static-content.mjs'
import { serveManagedDetailRoute } from '../src/server/detail-route.mjs'

test('all seven excluded records remain in source but are absent from public pages and sitemap', () => {
  const source = exportStaticContent().contents
  const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8')
  for (const slug of excludedContentSlugs) {
    const item = source.find(item => item.slug === slug)
    assert.ok(item)
    assert.equal(isPublicContent(item), false)
    const path = `${item.type === 'show' ? 'shows' : 'projects'}/${slug}`
    assert.equal(fs.existsSync(`dist/${path}/index.html`), false)
    assert.ok(!sitemap.includes(`/${path}<`))
  }
  assert.equal(isPublicContent({slug:'new',credits:[{label:'기획',value:'김민지 최하얀'}]}), false)
  assert.equal(isPublicContent({slug:'other',credits:['Curating 다른 사람']}), true)
})
test('excluded direct URLs return Gone without serving their original content', async () => {
  const result = await serveManagedDetailRoute({request:new Request('https://spaceddf.xyz/shows/dokkaebi'),env:{}})
  assert.equal(result.status,410)
  assert.equal(result.headers.get('X-Robots-Tag'),'noindex, nofollow')
})

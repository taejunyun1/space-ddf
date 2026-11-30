import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { artistPath, artistSeo } from '../src/lib/artist-seo.mjs'
import { exportStaticContent } from '../scripts/export-static-content.mjs'
import { buildArtistArchive } from '../src/lib/artist-archive.mjs'

test('artist URLs normalize Korean names and metadata uses verified identity links', () => {
  const artist = { name: '윤태준', website: 'https://www.taejunyun.com/', exhibitions: [{ slug: 'example', title: '전시', year: '2026' }] }
  assert.equal(artistPath(artist.name.normalize('NFD')), artistPath(artist.name))
  const meta = artistSeo(artist)
  assert.match(meta.title, /윤태준/)
  assert.deepEqual(meta.structuredData['@graph'][1].sameAs, [artist.website])
  assert.equal(meta.structuredData['@graph'][2].itemListElement[0].url, 'https://spaceddf.xyz/shows/example')
})

test('every generated artist page has crawlable content, canonical, identity data and sitemap entry', () => {
  const names = fs.readdirSync('dist/archive/artists')
  const expectedNames = buildArtistArchive(exportStaticContent().contents.filter(item => item.type === 'show'))
    .filter(artist => !artist.institution).map(artist => artist.name).sort()
  assert.deepEqual(names.sort(), expectedNames)
  const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8')
  const index = fs.readFileSync('dist/archive/index.html', 'utf8')
  for (const name of names) {
    const html = fs.readFileSync(`dist/archive/artists/${name}/index.html`, 'utf8')
    assert.ok(html.includes(`<h1>${name}</h1>`))
    assert.ok(html.includes(`rel="canonical" href="https://spaceddf.xyz${artistPath(name)}"`))
    assert.ok(html.includes('href="/shows/'))
    const data = JSON.parse(html.match(/id="route-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
    assert.equal(data['@graph'].find(item => item['@type'] === 'Person').name, name)
    assert.ok(sitemap.includes(artistPath(name)))
    assert.ok(index.includes(`href="${artistPath(name)}"`))
  }
})

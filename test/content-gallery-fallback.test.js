import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { mergeBySlug } from '../src/stores/lib/content-merge.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const radarSlug = 'radar-without-a-signal-copy-4952'

test('published content with an empty gallery retains the static gallery', () => {
  const fallback = [{ slug: radarSlug, title: 'Static title', gallery: [{ src: '/image-1.webp' }] }]
  const published = [{ slug: radarSlug, title: 'Published title', gallery: [] }]

  const [merged] = mergeBySlug(fallback, published, [radarSlug], 'show')

  assert.equal(merged.title, 'Published title')
  assert.deepEqual(merged.gallery, fallback[0].gallery)
  assert.equal(merged._kind, 'show')
})

test('Radar exhibition registers all seven installation photographs', () => {
  const entries = fs.readFileSync(path.join(root, 'scripts/content-asset-entries.js'), 'utf8')
  const sourceDir = path.join(root, 'src/assets/show', radarSlug)

  assert.match(entries, /\['show', 'radar-without-a-signal-copy-4952'\]/)
  assert.equal(
    fs.readdirSync(sourceDir).filter(file => /^view-\d{2}\.jpg$/.test(file)).length,
    7,
  )
})

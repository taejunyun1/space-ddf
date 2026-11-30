const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')
const source = fs.readFileSync(path.join(root, 'src/views/HomeView.vue'), 'utf8')

test('home follows the approved vertical archive sequence', () => {
  const current = source.indexOf('class="current-record"')
  const show = source.indexOf('id="show"')
  const project = source.indexOf('id="project"')
  const field = source.indexOf('id="field"')
  const rental = source.indexOf('id="space-rental"')

  assert.ok(current >= 0)
  assert.ok(current < show)
  assert.ok(show < project)
  assert.ok(project < field)
  assert.ok(field < rental)
  assert.doesNotMatch(source, /Recent Updated|archive-poster-strip|archive-lower-grid/)
})

test('show and project records expose compact poster thumbnails', () => {
  assert.match(source, /class:\s*'archive-row'/)
  assert.match(source, /class:\s*'row-thumb'/)
  assert.match(source, /src:\s*store\.thumbOf\(item\)/)
  assert.match(source, /class:\s*'record-date'/)
})

test('current exhibition is compact and mobile discovery remains in document flow', () => {
  assert.doesNotMatch(source, /selectCurrentShow\([^)]+\)\s*\|\|/)
  assert.match(source, /현재 전시준비중입니다/)
  assert.match(source, /\.current-record\s*{[^}]*min-height:\s*352px/)
  assert.match(source, /grid-template-columns:\s*260px minmax\(0,\s*1fr\)/)

  const mobile = source.match(/@media \(max-width:\s*760px\)\s*{[\s\S]*?(?=@media|<\/style>)/)?.[0] || ''
  assert.doesNotMatch(mobile, /position:\s*fixed/)
})

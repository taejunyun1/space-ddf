import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

test('global styles expose the approved Archive Index tokens', () => {
  const styles = read('src/assets/styles/global.css')

  for (const token of [
    '--ddf-paper-soft',
    '--ddf-line-soft',
    '--ddf-signal',
    '--ddf-route',
    '--ddf-space-1',
    '--ddf-space-8',
  ]) {
    assert.match(styles, new RegExp(token))
  }
})

test('home follows the approved text-first vertical Archive Index hierarchy', () => {
  const home = read('src/views/HomeView.vue')

  const hero = home.indexOf('class="current-record"')
  const show = home.indexOf('id="show"')
  const project = home.indexOf('id="project"')
  const field = home.indexOf('id="field"')
  const rental = home.indexOf('id="space-rental"')

  assert.ok(hero > -1)
  assert.ok(hero < show)
  assert.ok(show < project)
  assert.ok(project < field)
  assert.ok(field < rental)
  assert.match(home, /패스파인더/)
  assert.doesNotMatch(home, /전시 레이더|mode=radar/)
  assert.match(home, /경로 만들기/)
  assert.match(home, /전시·워크숍 대관 문의/)
})

test('home content indexes use natural height without nested list scrolling', () => {
  const home = read('src/views/HomeView.vue')

  assert.doesNotMatch(home, /scroll-control-btn/)
  assert.doesNotMatch(home, /@scroll\.passive/)
  assert.doesNotMatch(home, /overflow-y:\s*auto/)
  assert.doesNotMatch(home, /--bottom-list-height/)
})

test('mobile home keeps Exhibition Field and Rental in document flow', () => {
  const home = read('src/views/HomeView.vue')
  const mobile = home.match(/@media \(max-width:760px\)[\s\S]*?<\/style>/)?.[0] || ''

  assert.match(mobile, /\.current-record\{min-height:0;grid-template-columns:88px minmax\(0,1fr\)/)
  assert.doesNotMatch(mobile, /position:\s*fixed/)
  assert.ok(home.indexOf('id="field"') < home.indexOf('id="space-rental"'))
})

test('app shell exposes the approved top-level Archive Index navigation', () => {
  const app = read('src/App.vue')
  const router = read('src/router/index.js')

  assert.match(app, /class="archive-site-header"/)
  assert.match(app, />Show</)
  assert.match(app, />Project</)
  assert.match(app, />Archive</)
  assert.match(app, />Rental</)
  assert.doesNotMatch(app, />About</)
  assert.match(app, /grid-template-columns:\s*1fr/)
  assert.match(app, /<router-link to="\/home#show"[^>]*>Show<\/router-link>/)
  assert.match(router, /if \(to\.hash\) return \{ el: to\.hash/)
  assert.match(app, /:inert="isAsideOpen \? undefined : ''"/)
  assert.match(app, /min-height:\s*44px/)
  assert.match(app, /const wasOpen = isAsideOpen\.value/)
  assert.match(app, /if \(wasOpen\) nextTick\(\(\) => menuButtonRef\.value\?\.focus\(\)\)/)
})

test('app shell highlights only the current show or project section and keeps the menu compact', () => {
  const app = read('src/App.vue')

  assert.match(app, /activeTopSection === 'show'/)
  assert.match(app, /activeTopSection === 'project'/)
  assert.doesNotMatch(app, /a\.router-link-active \{ border-bottom-color/)
  assert.match(app, /\.hamburger[\s\S]*?width:\s*44px/)
  assert.match(app, /\.hamburger[\s\S]*?min-height:\s*44px/)
})

test('home exposes compact thumbnails alongside Show and Project rows', () => {
  const home = read('src/views/HomeView.vue')

  assert.match(home, /class:\s*'row-thumb'/)
  assert.match(home, /src:\s*store\.thumbOf\(item\)/)
  assert.match(home, /\.archive-row:hover \.row-thumb/)
  assert.match(home, /\.thumb-slot\{display:none\}/)
})

test('desktop current record contains long Korean titles inside the metadata column', () => {
  const home = read('src/views/HomeView.vue')

  assert.match(home, /\.current-title\{[^}]*max-width:18ch/)
  assert.match(home, /font-size:clamp\(38px,3vw,46px\)/)
})

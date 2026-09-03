const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const appSource = fs.readFileSync(path.join(root, 'src/App.vue'), 'utf8')

test('top navigation does not duplicate the sidebar About control', () => {
  assert.doesNotMatch(appSource, /<button type="button" class="archive-about-trigger" @click="toggleAside">About<\/button>/)
})

test('sidebar is a right-side four-item index drawer', () => {
  assert.match(appSource, /class="section-left index-drawer"/)
  assert.match(appSource, /<span>Show<\/span>[\s\S]*<small>01<\/small>/)
  assert.match(appSource, /<span>Project<\/span>[\s\S]*<small>02<\/small>/)
  assert.match(appSource, /<span>Archive<\/span>[\s\S]*<small>03<\/small>/)
  assert.match(appSource, /<span>Rental<\/span>[\s\S]*<small>04<\/small>/)
  assert.doesNotMatch(appSource, /<iframe|intro-en|📍/)
  assert.match(appSource, /inset:\s*48px 0 0 auto/)
  assert.match(appSource, /transform:\s*translateX\(100%\)/)
})

test('menu trigger uses a restrained blinking status dot instead of hamburger bars', () => {
  assert.match(appSource, /class="menu-pulse"/)
  assert.doesNotMatch(appSource, /class="bar"/)
  assert.match(appSource, /background:\s*#B7FF18/)
  assert.match(appSource, /@keyframes menu-pulse/)
  assert.match(appSource, /prefers-reduced-motion:[\s\S]*?animation:\s*none/)
})

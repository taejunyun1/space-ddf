const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const read = route => fs.readFileSync(path.join(__dirname, '../../dist', route, 'index.html'), 'utf8')
const json = html => JSON.parse(html.match(/<script id="route-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
test('public static pages have distinct initial HTML titles and self canonicals', () => {
 const routes = ['', 'rental', 'archive-map', 'archive-route', 'pavilion-map']
 const titles = routes.map(route => {
  const html = read(route)
  assert.ok(html.includes(`rel="canonical" href="https://spaceddf.xyz/${route}"`))
  assert.ok(!html.includes('EventCompleted'))
  json(html)
  return html.match(/<title>(.*?)<\/title>/)[1]
 })
 assert.equal(new Set(titles).size, routes.length)
 assert.ok(read('pavilion-map').includes('<html lang="en">'))
 assert.ok(read('admin').includes('noindex, nofollow'))
})
test('sitemap includes every generated detail page and only canonical public routes', () => {
 const sitemap = fs.readFileSync(path.join(__dirname, '../../dist/sitemap.xml'), 'utf8')
 const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
 assert.equal(new Set(urls).size, urls.length)
 assert.ok(urls.includes('https://spaceddf.xyz/pavilion-map'))
 assert.ok(urls.includes('https://spaceddf.xyz/archive-route'))
 assert.ok(!urls.some(url=>/admin|\/home$/.test(url)))
 for (const type of ['shows','projects']) for (const slug of fs.readdirSync(path.join(__dirname,'../../dist',type))) {
  assert.ok(urls.includes(`https://spaceddf.xyz/${type}/${slug}`))
  const html=read(`${type}/${slug}`)
  const graph=json(html)['@graph']
  const event=graph.find(n=>n['@type']==='Event')
  assert.ok(event.name && event.url)
  assert.ok(!html.includes('EventCompleted'))
  const image=new URL(event.image[0]).pathname
  assert.ok(fs.existsSync(path.join(__dirname,'../../dist',image)))
 }
})
test('explicit exhibition dates and actual exhibition preview reach crawlers', () => {
 const graph=json(read('shows/radar-without-a-signal-copy-4952'))['@graph']
 const event=graph.find(n=>n['@type']==='Event')
 assert.equal(event.startDate,'2026-08-22')
 assert.equal(event.endDate,'2026-09-08')
 assert.ok(event.image[0].includes('radar-without-a-signal-copy-4952.'))
})

const test = require('node:test')
const assert = require('node:assert/strict')
let directive
test.before(async () => { directive = (await import('../src/directives/image-skeleton.mjs')).imageSkeleton })
function image() {
 const el=new EventTarget();const classes=new Set()
 Object.assign(el,{ complete:false,naturalWidth:0,src:'one.webp', getAttribute(name){return name==='src'?this.src:null},style:{setProperty(){}},classList:{add(c){classes.add(c)},remove(c){classes.delete(c)},contains(c){return classes.has(c)}},decode:async()=>{} })
 return el
}
const settle=()=>new Promise(resolve=>setImmediate(resolve))
test('placeholder persists until decoding completes then clears',async()=>{
 const el=image();let decoded;el.decode=()=>new Promise(resolve=>{decoded=resolve})
 directive.mounted(el,{})
 assert.ok(el.classList.contains('image-skeleton-loading'))
 el.complete=true;el.naturalWidth=500;el.dispatchEvent(new Event('load'))
 assert.ok(el.classList.contains('image-skeleton-loading'))
 decoded();await settle();assert.equal(el.classList.contains('image-skeleton-loading'),false)
 directive.beforeUnmount(el)
})
test('failure stops shimmer, new source retries, stale decode does not clear new placeholder',async()=>{
 const el=image();directive.mounted(el,{})
 el.dispatchEvent(new Event('error'));assert.ok(el.classList.contains('image-skeleton-error'));assert.equal(el.classList.contains('image-skeleton-loading'),false)
 el.src='two.webp';directive.updated(el);assert.ok(el.classList.contains('image-skeleton-loading'))
 let decoded;el.decode=()=>new Promise(resolve=>{decoded=resolve});el.complete=true;el.naturalWidth=500;el.dispatchEvent(new Event('load'))
 el.src='three.webp';el.complete=false;el.naturalWidth=0;directive.updated(el)
 decoded();await settle();assert.ok(el.classList.contains('image-skeleton-loading'))
 directive.beforeUnmount(el)
})
test('cached images resolve without getting stuck',async()=>{
 const el=image();el.complete=true;el.naturalWidth=500;directive.mounted(el,{value:'3 / 2'});await settle();assert.equal(el.classList.contains('image-skeleton-loading'),false);directive.beforeUnmount(el)
})

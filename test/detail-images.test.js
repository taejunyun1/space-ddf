const test = require('node:test')
const assert = require('node:assert/strict')
let detailImages, nextImageIndex, swipeDirection
test.before(async()=>{ ({detailImages,nextImageIndex,swipeDirection}=await import('../src/lib/detail-images.mjs')) })
test('poster is first and thumbnail selection shares lightbox original order',()=>{
 const slides=detailImages({title:'Show',hero:'poster-full',preview:'poster-small',gallery:['one',{src:'two',original:'two-full',caption:'Caption'}]})
 assert.deepEqual(slides.map(i=>i.src),['poster-small','one','two'])
 assert.deepEqual(slides.map(i=>i.original),['poster-full','one','two-full'])
 assert.equal(slides[2].caption,'Caption')
})
test('gallery-only and empty records have no phantom poster',()=>{
 assert.deepEqual(detailImages(null),[])
 assert.equal(detailImages({title:'Project',gallery:[null,{src:'photo'}]}).length,1)
})
test('legacy poster repeated in gallery is omitted and labels remain consecutive',()=>{
 const slides=detailImages({title:'Legacy',hero:'/assets/gallery-1',preview:'/assets/preview',gallery:[{src:'/assets/gallery-1'}, {src:'photo',caption:'View'}, {src:'/assets/preview'}, 'other-poster']})
 assert.deepEqual(slides.map(i=>i.src),['/assets/preview','photo','other-poster'])
 assert.deepEqual(slides.map(i=>i.label),['Poster','01','02'])
 assert.equal(slides[1].caption,'View')
})
test('a resized copy of the poster is omitted by its original URL',()=>{
 const slides=detailImages({title:'Show',hero:'poster',gallery:[{src:'small',original:'poster'},'photo']})
 assert.deepEqual(slides.map(i=>i.original),['poster','photo'])
})
test('arrows loop both ways and single-image records stay at zero',()=>{
 assert.equal(nextImageIndex(0,-1,8),7)
 assert.equal(nextImageIndex(7,1,8),0)
 assert.equal(nextImageIndex(0,1,1),0)
 assert.equal(nextImageIndex(0,1,0),0)
})

test('horizontal swipes change slides while vertical scrolling and taps do not',()=>{
 assert.equal(swipeDirection(-90,10),1)
 assert.equal(swipeDirection(90,10),-1)
 assert.equal(swipeDirection(10,90),0)
 assert.equal(swipeDirection(20,10),0)
})

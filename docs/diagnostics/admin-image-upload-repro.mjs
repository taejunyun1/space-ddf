import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import assert from 'node:assert/strict'
import { handleManageContentRequest, handlePublicContentRequest } from '../../src/server/content-api.mjs'
const root=new URL('../../', import.meta.url).pathname.replace(/\/$/, '')
const sqlite=new DatabaseSync(':memory:')
sqlite.exec(fs.readFileSync(`${root}/migrations/0004_content_management.sql`,'utf8'))
const wrap=(sql,values=[])=>({sql,values,bind(...args){return wrap(sql,args)},async first(){return sqlite.prepare(sql).get(...values)||null},async all(){return {results:sqlite.prepare(sql).all(...values)}},async run(){const r=sqlite.prepare(sql).run(...values);return {meta:{changes:r.changes}}}})
const db={prepare:wrap,async batch(items){sqlite.exec('BEGIN');try{const r=[];for(const item of items)r.push(await item.run());sqlite.exec('COMMIT');return r}catch(e){sqlite.exec('ROLLBACK');throw e}}}
const objects=new Map(),deleted=[]
const bucket={async put(key,bytes){objects.set(key,bytes)},async delete(keys){for(const key of Array.isArray(keys)?keys:[keys]){deleted.push(key);objects.delete(key)}},async get(key){return objects.has(key)?{body:objects.get(key),httpEtag:'test'}:null}}
const env={DB:db,CONTENT_ASSETS:bucket}
sqlite.prepare("INSERT INTO contents(id,type,slug,title,status) VALUES('case','show','case','Test','unpublished')").run()
for(const [id,role] of [['poster','poster'],['preview','preview'],['gallery1','gallery'],['gallery2','gallery']]){
 sqlite.prepare("INSERT INTO content_assets(id,content_id,role,r2_key_original,mime_type,byte_size,upload_status) VALUES(?,'case',?,?,'image/png',4,'ready')").run(id,role,id)
 objects.set(id,new Uint8Array([0x89,0x50,0x4e,0x47]))
}
const request=(p,options)=>new Request(`https://ddf.test${p}`,options)
const manager=async()=> (await (await handleManageContentRequest({env,request:request('/api/manage/contents/case')})).json()).data
const assetStatus=async id=>(await handlePublicContentRequest({env,request:request(`/api/contents/assets/${id}`)})).status
assert.equal((await manager()).assets.length,4)
assert.equal(await assetStatus('poster'),404)
const form=new FormData();form.set('role','preview');form.set('file',new File([new Uint8Array([0x89,0x50,0x4e,0x47])],'test.png',{type:'image/png'}))
const upload=await handleManageContentRequest({env,request:request('/api/manage/contents/case/assets',{method:'POST',body:form})})
assert.equal(upload.status,201)
const created=(await upload.json()).data
const after=await manager()
assert.deepEqual(after.assets.map(x=>x.role).sort(),['gallery','gallery','poster','preview'])
assert.deepEqual(deleted,['preview'])
assert.equal(await assetStatus(created.id),404)
console.log('PASS: nonpublic record keeps all 4 DB assets, but all admin image URLs return 404; replacing preview removes only old preview.')
sqlite.prepare("INSERT INTO content_publications(content_id,type,slug,payload_json) VALUES('case','show','case',?)").run(JSON.stringify({preview:'/api/contents/assets/preview'}))
assert.equal(await assetStatus('preview'),404)
assert.equal(await assetStatus(created.id),200)
console.log('PASS: publication snapshot still references old preview (404) after draft replacement, while new draft preview is already public (200).')
// Execute the current Vue handlers with controlled delayed service responses.
const source=fs.readFileSync(`${root}/src/views/AdminContentsView.vue`,'utf8')
const saveSource=source.slice(source.indexOf('async function saveDraft()'),source.indexOf('async function save()'))
const uploadSource=source.slice(source.indexOf('async function uploadAsset(input)'),source.indexOf('async function updateAsset('))
let resolveSave;const oldAssets=[{id:'poster',role:'poster'},{id:'gallery',role:'gallery'}]
const draft={value:{id:'A',assets:oldAssets}},saveState={value:'saved'},notice={value:''}
const handlers=new Function('draft','saveState','notice','updateAdminContent','uploadAdminContentAsset','loadContents',`${saveSource}\n${uploadSource}\nreturn {saveDraft,uploadAsset}`)(draft,saveState,notice,()=>new Promise(r=>resolveSave=r),async()=>({id:'new',role:'preview'}),async()=>{})
const saving=handlers.saveDraft();await handlers.uploadAsset({});assert.equal(draft.value.assets.length,3)
resolveSave({id:'A',assets:oldAssets});await saving;assert.equal(draft.value.assets.length,2)
console.log('PASS: late save response overwrites assets added by completed upload in the browser state (server images remain).')
let finishUpload
const switched={value:{id:'A',assets:[]}}
const uploadOnly=new Function('draft','saveState','notice','uploadAdminContentAsset',`${uploadSource};return uploadAsset`)(switched,saveState,notice,()=>new Promise(r=>finishUpload=r))
const uploading=uploadOnly({});switched.value={id:'B',assets:[]};finishUpload({id:'asset-of-A',role:'preview'});await uploading
assert.equal(switched.value.id,'B');assert.equal(switched.value.assets[0].id,'asset-of-A')
console.log('PASS: switching content during upload attaches A response to B UI (wrong content ID is not checked).')

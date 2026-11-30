<template>
  <section class="admin-contents-page">
    <aside class="admin-content-nav">
      <button class="new-button" type="button" :disabled="assetBusy" @click="createContent">+ 새 콘텐츠</button>
      <div class="filters">
        <button v-for="item in filters" :key="item.value" type="button" :class="{ active: activeFilter === item.value }" @click="activeFilter = item.value; loadContents()">{{ item.label }}</button>
      </div>
      <input v-model="query" aria-label="콘텐츠 검색" placeholder="제목 또는 slug 검색" @input="queueSearch">
      <button v-for="item in contents" :key="item.id" class="content-row" :class="{ active: draft?.id === item.id }" type="button" :disabled="assetBusy" @click="selectContent(item)">
        <strong>{{ item.title || '제목 없음' }}</strong><small>{{ item.type }} · {{ statusLabel(item.status) }}</small>
      </button>
      <p v-if="!contents.length" class="empty">콘텐츠가 없습니다.</p>
    </aside>

    <ContentEditor v-if="draft" :model-value="draft" :asset-busy="assetBusy" :asset-status-label="assetStatusLabel" v-model:section="activeSection" @update:modelValue="handleDraftUpdate" @upload="uploadAsset" @update-asset="updateAsset" @delete-asset="deleteAsset" />
    <section v-else class="empty-editor"><h2>콘텐츠를 선택하거나 새로 만드세요.</h2></section>
    <ContentPublishPanel v-if="draft" :content="draft" :validation="validation" :save-state-label="saveStateLabel" :asset-busy="assetBusy"
      @save="save" @preview="preview" @publish="publish" @unpublish="unpublish" @trash="trash" @restore="restore" @duplicate="duplicate" @focus-field="focusField" />
    <aside v-else class="empty-panel"></aside>
    <p v-if="notice" class="notice">{{ notice }}</p>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import ContentEditor from '@/components/admin/ContentEditor.vue'
import ContentPublishPanel from '@/components/admin/ContentPublishPanel.vue'
import {
  createAdminContent, deleteAdminContentAsset, duplicateAdminContent, fetchAdminContent,
  fetchAdminContents, publishAdminContent, restoreAdminContent, trashAdminContent,
  unpublishAdminContent, updateAdminContent, updateAdminContentAsset, uploadAdminContentAsset,
} from '@/services/contents'
import { canApplyAsyncResult, isSameContentSelection, mergeUploadedAsset, nextAssetSortOrder } from '@/lib/admin-asset-state.mjs'

const emit = defineEmits(['preview'])
const contents = ref([])
const draft = ref(null)
const activeFilter = ref('')
const activeSection = ref('basic')
const query = ref('')
const notice = ref('')
const saveState = ref('saved')
const pendingAssetCount = ref(0)
const publicationBusy = ref(false)
const assetStatusLabel = ref('')
const assetBusy = computed(() => pendingAssetCount.value > 0 || saveState.value === 'saving' || publicationBusy.value)
let searchTimer
let selectionRevision = 0
let editRevision = 0
let assetQueue = Promise.resolve()
const reservedSortOrders = new Map()
const filters = [
  { label: '전체', value: '' }, { label: 'Show', value: 'show' }, { label: 'Project', value: 'project' },
  { label: '임시', value: 'draft' }, { label: '공개', value: 'published' }, { label: '휴지통', value: 'trash' },
]
const saveStateLabel = computed(() => ({ saving: '저장 중…', saved: '저장됨', unsaved: '저장 필요', failed: '저장 실패' }[saveState.value] || '저장됨'))
const validation = computed(() => {
  if (!draft.value) return {}
  const fields = {}
  if (!draft.value.title?.trim()) fields.title = '제목을 입력해주세요.'
  if (!draft.value.startDate) fields.startDate = '시작일을 입력해주세요.'
  if (!draft.value.credits?.some(credit => credit?.label?.trim() && credit?.value?.trim())) {
    fields.credits = '내용이 있는 크레딧을 한 개 이상 입력해주세요.'
  }
  if (!draft.value.body?.trim() && !draft.value.description?.trim()) fields.body = '소개 또는 본문을 입력해주세요.'
  if (!draft.value.assets?.some(item => item.role === 'poster' && item.uploadStatus === 'ready')) fields.poster = '포스터를 업로드해주세요.'
  return fields
})

onMounted(loadContents)
async function loadContents() {
  const type = ['show', 'project'].includes(activeFilter.value) ? activeFilter.value : ''
  const status = ['draft', 'published', 'unpublished'].includes(activeFilter.value) ? activeFilter.value : ''
  try { contents.value = await fetchAdminContents({ type, status, q: query.value, deletedOnly: activeFilter.value === 'trash' }) }
  catch (error) { notice.value = error.message }
}
function queueSearch() { clearTimeout(searchTimer); searchTimer = setTimeout(loadContents, 300) }
function handleDraftUpdate(next) {
  draft.value = next
  editRevision += 1
  saveState.value = 'unsaved'
}
async function selectContent(item) {
  await assetQueue
  const requestRevision = ++selectionRevision
  const selected = await fetchAdminContent(item.id)
  if (requestRevision !== selectionRevision) return
  draft.value = selected
  editRevision = 0
  saveState.value = 'saved'
  assetStatusLabel.value = ''
  activeSection.value = 'basic'
}
async function createContent() {
  await assetQueue
  const requestRevision = ++selectionRevision
  const created = await createAdminContent({ type: ['show', 'project'].includes(activeFilter.value) ? activeFilter.value : 'show', title: '', credits: [], assets: [] })
  if (requestRevision !== selectionRevision) return
  draft.value = created
  editRevision = 0
  saveState.value = 'saved'
  contents.value.unshift(draft.value)
}
async function saveDraft() {
  if (!draft.value?.id) return false
  await assetQueue
  if (!draft.value?.id) return false
  const started = currentRevision()
  const snapshot = { ...draft.value, assets: [...(draft.value.assets || [])] }
  saveState.value = 'saving'
  try {
    const saved = await updateAdminContent(started.contentId, snapshot)
    if (!canApplyAsyncResult(started, currentRevision())) {
      if (isSameContentSelection(started, currentRevision())) saveState.value = 'unsaved'
      return false
    }
    draft.value = { ...saved, assets: draft.value.assets }
    saveState.value = 'saved'
    await loadContents()
    return true
  } catch (error) {
    saveState.value = 'failed'
    notice.value = error.message
    return false
  }
}
async function save() {
  if (await saveDraft()) notice.value = '변경사항을 저장했습니다.'
}
async function uploadAsset(input) {
  const started = currentRevision()
  const sortOrder = reserveSortOrder(started.contentId, input.role)
  return queueAssetOperation(async () => {
    assetStatusLabel.value = `${roleLabel(input.role)} 업로드 중…`
    const result = await uploadAdminContentAsset(started.contentId, { ...input, sortOrder })
    if (isSameContentSelection(started, currentRevision())) {
      draft.value = {
        ...draft.value,
        assets: mergeUploadedAsset(draft.value.assets, result.asset, result.replacedAssetId),
      }
      assetStatusLabel.value = `${roleLabel(input.role)} 저장 완료`
    }
  })
}
async function updateAsset({ asset, ...changes }) {
  const started = currentRevision()
  return queueAssetOperation(async () => {
    assetStatusLabel.value = '이미지 정보 저장 중…'
    const updated = await updateAdminContentAsset(started.contentId, asset.id, { ...asset, ...changes })
    if (isSameContentSelection(started, currentRevision())) {
      draft.value = { ...draft.value, assets: draft.value.assets.map(item => item.id === asset.id ? updated : item) }
      assetStatusLabel.value = '이미지 정보 저장 완료'
    }
  })
}
async function deleteAsset(asset) {
  const started = currentRevision()
  return queueAssetOperation(async () => {
    assetStatusLabel.value = '이미지 삭제 중…'
    await deleteAdminContentAsset(started.contentId, asset.id)
    if (isSameContentSelection(started, currentRevision())) {
      draft.value = { ...draft.value, assets: draft.value.assets.filter(item => item.id !== asset.id) }
      assetStatusLabel.value = '이미지 삭제 완료'
    }
  })
}
async function publish() {
  const wasPublished = draft.value?.status === 'published'
  if (!await saveDraft()) return
  await assetQueue
  publicationBusy.value = true
  try { draft.value = await publishAdminContent(draft.value.id); notice.value = wasPublished ? '콘텐츠 업데이트를 공개했습니다.' : '콘텐츠를 목록과 Recent Updated에 공개했습니다.'; await loadContents() }
  catch (error) { notice.value = error.message; activeSection.value = error.fields?.poster ? 'images' : 'basic' }
  finally { publicationBusy.value = false }
}
async function unpublish() { draft.value = await unpublishAdminContent(draft.value.id); await loadContents() }
async function trash() {
  if (!window.confirm('이 콘텐츠를 30일 휴지통으로 이동할까요?')) return
  await trashAdminContent(draft.value.id); draft.value = null; await loadContents()
}
async function restore() { draft.value = await restoreAdminContent(draft.value.id); await loadContents() }
async function duplicate() {
  draft.value = await duplicateAdminContent(draft.value.id)
  contents.value.unshift(draft.value)
}
function preview() { emit('preview', draft.value) }
function focusField(field) { activeSection.value = field === 'poster' ? 'images' : field === 'credits' ? 'basic' : field === 'body' ? 'content' : 'basic' }
const statusLabel = status => ({ draft: '임시저장', published: '공개', unpublished: '비공개' }[status] || status)
const roleLabel = role => ({ poster: '대표 포스터', preview: '목록 프리뷰', gallery: '갤러리 이미지' }[role] || '이미지')
function currentRevision() {
  return { contentId: draft.value?.id || '', selectionRevision, editRevision }
}
function reserveSortOrder(contentId, role) {
  if (role !== 'gallery') return 0
  const key = `${contentId}:${role}`
  const calculated = nextAssetSortOrder(draft.value?.assets, role)
  const reserved = Math.max(calculated, reservedSortOrders.get(key) || 0)
  reservedSortOrders.set(key, reserved + 1)
  return reserved
}
function queueAssetOperation(operation) {
  pendingAssetCount.value += 1
  const queued = assetQueue.then(operation)
  assetQueue = queued.catch(() => {})
  return queued.catch(error => {
    assetStatusLabel.value = '이미지 처리 실패 · 기존 이미지는 유지됩니다.'
    notice.value = error.message
  }).finally(() => {
    pendingAssetCount.value -= 1
  })
}
</script>

<style scoped>
.admin-contents-page{display:grid;grid-template-columns:minmax(210px,.7fr) minmax(420px,1.5fr) minmax(210px,.65fr);min-height:100vh;font-family:'D2Coding',monospace}.admin-content-nav{padding:18px;border-right:1px solid #1c1c1c;background:#f6f6f6}.admin-content-nav header p,.admin-content-nav header h1{margin:0 0 5px}.admin-content-nav nav{display:flex;gap:10px;margin:16px 0}.new-button,.filters button,.content-row{width:100%;padding:10px;border:1px solid #1c1c1c;background:#fff;text-align:left}.filters{display:grid;grid-template-columns:repeat(3,1fr);margin:12px 0}.filters .active,.content-row.active{background:#1c1c1c;color:#fff}.admin-content-nav>input{box-sizing:border-box;width:100%;padding:10px;margin-bottom:10px}.content-row{display:grid;gap:4px;border-bottom:0}.empty-editor{padding:28px}.empty-panel{background:#f6f6f6;border-left:1px solid #1c1c1c}.notice{position:fixed;right:20px;bottom:20px;padding:12px;background:#1c1c1c;color:#fff}@media(max-width:960px){.admin-contents-page{grid-template-columns:220px 1fr}.publish-panel,.empty-panel{grid-column:1/-1;border-left:0;border-top:1px solid #1c1c1c}}@media(max-width:700px){.admin-contents-page{display:block}.admin-content-nav{border-right:0;border-bottom:1px solid #1c1c1c}}
</style>

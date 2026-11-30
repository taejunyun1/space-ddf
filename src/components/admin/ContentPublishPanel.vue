<template>
  <aside class="publish-panel">
    <p>공개 상태</p>
    <h2>{{ content.status === 'published' ? '공개' : content.status === 'unpublished' ? '비공개' : '임시저장' }}</h2>
    <small>{{ saveStateLabel }}</small>
    <p v-if="assetBusy" class="asset-busy" aria-live="polite">이미지 처리 중…</p>
    <button type="button" class="save-button" :disabled="saveStateLabel === '저장 중…' || assetBusy" @click="$emit('save')">저장</button>
    <button type="button" :disabled="assetBusy" @click="$emit('preview')">미리보기</button>
    <button class="primary" type="button" :disabled="assetBusy" @click="$emit('publish')">{{ content.status === 'published' ? '업데이트 공개' : '공개하기' }}</button>
    <button v-if="content.status === 'published'" type="button" :disabled="assetBusy" @click="$emit('unpublish')">비공개 전환</button>
    <div v-if="Object.keys(validation).length" class="validation">
      <strong>공개 전 확인</strong>
      <a v-for="(message, key) in validation" :key="key" href="#" @click.prevent="$emit('focus-field', key)">{{ message }}</a>
    </div>
    <hr>
    <button type="button" :disabled="assetBusy" @click="$emit('duplicate')">콘텐츠 복제</button>
    <button v-if="content.deletedAt" type="button" :disabled="assetBusy" @click="$emit('restore')">휴지통에서 복구</button>
    <button class="danger" type="button" :disabled="assetBusy" @click="$emit('trash')">휴지통으로 이동</button>
  </aside>
</template>
<script setup>
defineProps({ content: { type: Object, required: true }, validation: { type: Object, default: () => ({}) }, saveStateLabel: { type: String, default: '저장됨' }, assetBusy: { type: Boolean, default: false } })
defineEmits(['save', 'preview', 'publish', 'unpublish', 'trash', 'restore', 'duplicate', 'focus-field'])
</script>
<style scoped>
.publish-panel{padding:20px;background:#f3f3f3;border-left:1px solid #1c1c1c;display:flex;flex-direction:column;gap:10px}.publish-panel p,.publish-panel h2{margin:0}.publish-panel button{padding:11px;border:1px solid #1c1c1c;background:#fff}.publish-panel button:disabled{cursor:wait;opacity:.5}.publish-panel .primary{background:#1c1c1c;color:#fff}.publish-panel .danger{color:#a32820}.asset-busy{padding:9px;border:1px solid;font-size:11px}.validation{display:grid;gap:7px;margin-top:12px}.validation a{color:#a32820;font-size:12px}
</style>

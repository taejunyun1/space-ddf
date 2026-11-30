<template>
  <section class="not-found" aria-labelledby="not-found-title">
    <p class="ddf-kicker">404 / Page not found</p>
    <h1 id="not-found-title">페이지를 찾을 수 없습니다.</h1>
    <p>주소가 바뀌었거나 공개되지 않은 페이지입니다.</p>
    <router-link to="/home">홈으로 돌아가기 ↗</router-link>
  </section>
</template>

<style scoped>
.not-found { padding: var(--ddf-page-top) var(--ddf-page-x); min-height: 60vh; }
.not-found h1 { margin: 32px 0 16px; font-size: clamp(28px, 4vw, 46px); line-height: 1.25; word-break: keep-all; }
.not-found > p:not(.ddf-kicker) { color: var(--ddf-muted); line-height: 1.7; }
.not-found a { display: inline-flex; align-items: center; min-height: 44px; margin-top: 24px; padding: 10px 16px; border: 1px solid; color: inherit; text-decoration: none; }
.not-found a:hover { background: var(--ddf-paper-soft); }
</style>

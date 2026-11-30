<template>
  <div id="app" class="layout">
    <header class="archive-site-header">
    <router-link to="/home" class="home-btn">
      <img
        src="@/assets/logo.png"
        alt="Space DDF"
        width="2363"
        height="2363"
        decoding="async"
      />
    </router-link>

    <button
      v-if="!isPavilionPage"
      ref="menuButtonRef"
      class="hamburger"
      type="button"
      aria-label="Open sidebar"
      :aria-expanded="isAsideOpen ? 'true' : 'false'"
      aria-controls="app-aside"
      @click="toggleAside"
    >
      <span class="menu-pulse" aria-hidden="true"></span>
    </button>
      <nav v-if="!isPavilionPage && !isPathfinderPage" class="archive-site-nav" aria-label="콘텐츠 바로가기">
        <router-link to="/home#show" :class="{ active: activeTopSection === 'show' }">Show</router-link>
        <router-link to="/home#project" :class="{ active: activeTopSection === 'project' }">Project</router-link>
        <router-link to="/archive">Archive</router-link>
        <router-link to="/rental">Rental</router-link>
      </nav>
    </header>

    <div v-if="isAsideOpen && !isPavilionPage" class="backdrop" @click="closeAside"></div>

    <aside
      v-if="!isPavilionPage"
      id="app-aside"
      ref="asideRef"
      class="section-left index-drawer"
      :class="{ open: isAsideOpen }"
      :inert="isAsideOpen ? undefined : ''"
      :aria-hidden="isAsideOpen ? 'false' : 'true'"
      @keydown.esc="closeAside"
      tabindex="-1"
    >
      <header class="drawer-head"><strong>Menu</strong><span>05</span><button type="button" aria-label="Close sidebar" @click="closeAside">×</button></header>
      <nav class="drawer-nav" aria-label="주요 페이지">
        <router-link to="/home#show" @click="closeAside"><span>Show</span><small>01</small></router-link>
        <router-link to="/home#project" @click="closeAside"><span>Project</span><small>02</small></router-link>
        <router-link to="/archive" @click="closeAside"><span>Archive</span><small>03</small></router-link>
        <router-link to="/rental" @click="closeAside"><span>Rental</span><small>04</small></router-link>
        <router-link to="/archive-map" @click="closeAside"><span>패스파인더 ↗</span><small>05</small></router-link>
      </nav>
      <p class="drawer-copy">광주 충장로에 위치한 스페이스 DDF는 동시대 사진과 이미지 기반 작업을 중심으로 전시와 프로젝트를 이어가는 대안 예술 공간입니다.</p>
      <section class="drawer-location" aria-labelledby="drawer-location-title">
        <h3 id="drawer-location-title">Location</h3>
        <address>광주광역시 동구 충장로46번길 8-8 1층</address>
        <p>운영시간·휴관일은 전시별 상세 안내를 확인해주세요.</p>
        <a href="mailto:space.ddf@gmail.com">space.ddf@gmail.com ↗</a>
        <a href="https://www.instagram.com/space.ddf" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
      </section>
      <p class="drawer-copyright">© 2026 SPACE DDF</p>
    </aside>

    <main class="main-content" @click="closeAside">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { computed, ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const isPathfinderPage = computed(() => ['regional-archive', 'archive-route'].includes(route.name))
const isPavilionPage = computed(() => route.name === 'pavilion-map')
const isAsideOpen = ref(false)
const asideRef = ref(null)
const menuButtonRef = ref(null)
const activeTopSection = computed(() => {
  if (route.name === 'show-detail') return 'show'
  if (route.name === 'project-detail') return 'project'
  if (route.name === 'home') {
    if (route.hash === '#show') return 'show'
    if (route.hash === '#project') return 'project'
  }
  return ''
})

const toggleAside = () => {
  isAsideOpen.value = !isAsideOpen.value
  if (isAsideOpen.value) nextTick(() => asideRef.value?.focus())
}

const closeAside = () => {
  const wasOpen = isAsideOpen.value
  isAsideOpen.value = false
  if (wasOpen) nextTick(() => menuButtonRef.value?.focus())
}

const onKeydown = (e) => {
  if (e.key === 'Escape' && isAsideOpen.value) {
    closeAside()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  min-height: 100vh;
  position: relative;
}

/* Home 버튼 */
.home-btn {
  position: fixed;
  top: 12px;
  left: 12px;
  z-index: 100;

  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.home-btn img {
  width: 40px;
  height: auto;
}

/* 좌측 섹션 */
.section-left {
  display: flex;
  flex-direction: column;

  padding: 20px;
  padding-top: 60px;

  border-right: 1px solid #1C1C1C;
  min-height: 100dvh;
  box-sizing: border-box;

  background: #fff;
  z-index: 20;

overflow: hidden;
overscroll-behavior: none;
}

/* 우측 컨텐츠 */
.main-content {
  min-width: 0;
}

/* 모바일 햄버거 */
.hamburger {
  display: none;

  position: fixed;
  top: 12px;
  right: 12px;
  z-index: 35;

  width: 44px;
  min-height: 44px;

  border: 0;
  background: transparent;
  border-radius: 0;

  padding: 6px;
  box-sizing: border-box;
}

.menu-pulse {
  display: block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #B7FF18;
  box-shadow: 0 0 0 1px var(--ddf-line);
  animation: menu-pulse 1.8s ease-in-out infinite;
}

.hamburger[aria-expanded='true'] .menu-pulse {
  animation: none;
  background: var(--ddf-ink);
  box-shadow: 0 0 0 4px var(--ddf-paper), 0 0 0 5px var(--ddf-line);
}

@keyframes menu-pulse {
  0%, 100% { opacity: .38; transform: scale(.82); }
  50% { opacity: 1; transform: scale(1); }
}

/* 모바일 백드롭 */
.backdrop {
  display: none;
}

/* 반응형 */
@media (max-width: 1024px) {
  .layout {
    grid-template-columns: 1fr;
    overflow-x: clip;
  }

  .hamburger {
    display: inline-flex;
    flex-direction: column;
    justify-content: center;
  }

  .backdrop {
    display: block;

    position: fixed;
    inset: 0;

    background: rgba(0, 0, 0, 0.32);
    z-index: 15;

    backdrop-filter: blur(1px);
  }

.section-left {

    position: fixed;
    top: 0;
    left: 0;
    width: 80vw;
    max-width: 320px;
    height: 100dvh;
    transform: translateX(-100%);
    transition: transform 220ms ease-out;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
    padding: 16px;
    padding-top: 60px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .section-left.open {
    transform: translateX(0);
  }

  .home-btn img {
    width: 40px;
  }
}

/* Archive Index shell */
.layout {
  grid-template-columns: 1fr;
  padding-top: 48px;
  overflow-x: clip;
}

.archive-site-header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 40;
  height: 48px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0 14px;
  border-bottom: 1px solid var(--ddf-line);
  background: rgba(255, 255, 255, .96);
  backdrop-filter: blur(8px);
}

.home-btn {
  position: static;
  justify-self: start;
}

.home-btn img { width: 32px; }

.archive-site-nav {
  grid-column: 2;
  display: flex;
  align-self: stretch;
  gap: 26px;
}

.archive-site-nav a {
  display: flex;
  align-items: center;
  border-bottom: 2px solid transparent;
  color: var(--ddf-ink);
  text-decoration: none;
  font: 11px/1 var(--ddf-font-mono);
  text-transform: uppercase;
}

.archive-site-nav a:hover,
.archive-site-nav a.active { border-bottom-color: var(--ddf-line); }

.hamburger {
  position: static;
  grid-column: 3;
  grid-row: 1;
  display: inline-flex;
  justify-self: end;
  align-items: center;
  justify-content: center;
  width: 44px;
  min-height: 44px;
  padding: 5px;
  border-radius: 0;
}

.section-left {
  position: fixed;
  inset: 48px 0 0 auto;
  z-index: 30;
  width: min(360px, 88vw);
  min-height: 0;
  height: calc(100dvh - 48px);
  padding: 0;
  border: 0;
  border-left: 1px solid var(--ddf-line);
  background: var(--ddf-paper);
  transform: translateX(100%);
  transition: transform 220ms ease-out;
  overflow-y: auto;
  overscroll-behavior: contain;
  box-shadow: none;
}

.section-left.open { transform: translateX(0); }
.backdrop { position: fixed; inset: 48px 0 0; z-index: 25; display: block; background: rgba(0,0,0,.28); }
.main-content { grid-column: 1; }

.drawer-head {
  min-height: 48px;
  display: grid;
  grid-template-columns: 1fr auto 44px;
  align-items: center;
  border-bottom: 1px solid var(--ddf-line);
  font: 11px/1 var(--ddf-font-mono);
  text-transform: uppercase;
}

.drawer-head strong { padding-left: 16px; }
.drawer-head span { color: var(--ddf-muted); }
.drawer-head button {
  align-self: stretch;
  margin-left: 12px;
  border: 0;
  border-left: 1px solid var(--ddf-line);
  border-radius: 0;
  background: transparent;
  color: var(--ddf-ink);
  font: 24px/1 var(--ddf-font-mono);
  cursor: pointer;
}
.drawer-head button:hover { color: var(--ddf-paper); background: var(--ddf-ink); }

.drawer-nav { border-bottom: 1px solid var(--ddf-line); }
.drawer-nav a {
  min-height: 56px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--ddf-line);
  color: var(--ddf-ink);
  text-decoration: none;
  font-size: 19px;
  font-weight: 700;
}
.drawer-nav a:last-child { border-bottom: 0; }
.drawer-nav a:hover { background: var(--ddf-paper-soft); }
.drawer-nav small { color: var(--ddf-muted); font: 10px/1 var(--ddf-font-mono); }

.drawer-copy { margin: 0; padding: 20px 16px; border-bottom: 1px solid var(--ddf-line); font-size: 13px; line-height: 1.65; word-break: keep-all; }
.drawer-location { padding: 18px 16px; border-bottom: 1px solid var(--ddf-line); }
.drawer-location h3 { margin: 0 0 12px; font: 700 11px/1.2 var(--ddf-font-mono); text-transform: uppercase; }
.drawer-location address,.drawer-location p,.drawer-location a { display: block; margin: 0 0 6px; color: var(--ddf-muted); font: normal 11px/1.5 var(--ddf-font-mono); text-decoration: none; }
.drawer-location a { width: fit-content; color: var(--ddf-ink); }
.drawer-location a:hover { text-decoration: underline; }
.drawer-copyright { margin: auto 0 0; padding: 16px; color: var(--ddf-muted); font: 10px/1.3 var(--ddf-font-mono); }

@media (max-width: 700px) {
  .archive-site-header { grid-template-columns: 36px minmax(0, 1fr) 44px; padding: 0 8px; }
  .archive-site-nav { display: flex; justify-content: center; gap: 14px; }
  .archive-site-nav a { font-size: 10px; }
  .hamburger { grid-column: 3; }
  .section-left { width: min(360px, 88vw); }
}

@media (prefers-reduced-motion: reduce) {
  .section-left { transition-duration: .01ms; }
  .menu-pulse { animation: none; }
}
</style>

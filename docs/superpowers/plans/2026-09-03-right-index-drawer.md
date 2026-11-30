# Right Index Drawer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the left piano-style sidebar with the approved right-side 360px index drawer.

**Architecture:** Keep the existing Vue state, focus restoration, Escape handling, backdrop, and route-closing behavior in `App.vue`. Replace only the drawer markup and directional/layout styles, using the existing router links and design tokens.

**Tech Stack:** Vue 3, Vue Router, CSS, Node test runner

## Global Constraints

- Desktop width is 360px; small screens use `min(360px, 88vw)`.
- Drawer begins below the 48px fixed header and enters from the right in 220ms.
- Menu order is Show, Project, Archive, Rental.
- Remove the map iframe, emoji navigation, and long English introduction.
- Preserve backdrop click, Escape close, link close, focus restoration, inert state, and reduced motion.

---

### Task 1: Right index drawer

**Files:**
- Modify: `src/App.vue`
- Modify: `test/header-navigation.test.js`

**Interfaces:**
- Consumes: `isAsideOpen`, `closeAside()`, `toggleAside()`, Vue Router links.
- Produces: `section-left index-drawer` panel with four indexed links and compact Space DDF information.

- [ ] **Step 1: Write the failing structural test**

```js
test('sidebar is a right-side four-item index drawer', () => {
  assert.match(appSource, /class="section-left index-drawer"/)
  assert.match(appSource, /<span>Show<\/span>[\s\S]*<small>01<\/small>/)
  assert.doesNotMatch(appSource, /<iframe|intro-en|📍/)
  assert.match(appSource, /right:\s*0/)
  assert.match(appSource, /transform:\s*translateX\(100%\)/)
})
```

- [ ] **Step 2: Verify the test fails**

Run: `node --test test/header-navigation.test.js`
Expected: FAIL because the existing sidebar enters from the left and contains the map and English copy.

- [ ] **Step 3: Implement the approved drawer**

Replace the sidebar content with a `MENU / 04` header, four indexed router links, concise Korean description, and location/contact links. Update `.section-left` to `inset: 48px 0 0 auto`, `width: min(360px, 88vw)`, and `transform: translateX(100%)`; use square 1px ruled rows and no shadow.

- [ ] **Step 4: Verify behavior and quality**

Run: `node --test test/header-navigation.test.js test/home-vertical-archive.test.js`
Expected: all tests pass.

Run: `npm run lint`
Expected: exit 0 with no lint errors.

Run: `npm run build`
Expected: exit 0 and a generated release archive.

- [ ] **Step 5: Browser verification**

Open `http://127.0.0.1:4174/home/`, click the hamburger, confirm the panel enters from the right, then close it with Escape and inspect browser console errors.

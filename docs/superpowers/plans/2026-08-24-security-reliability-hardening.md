# Space DDF Security and Reliability Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the confirmed public-submission, admin-login, response-header, content privacy, and D1/R2 lifecycle gaps without breaking the existing `/admin`, public content, or static fallback flows.

**Architecture:** Keep the Vue client responsible only for obtaining a public Turnstile token. Pages Functions verify it before any rental write. Cloudflare WAF supplies edge request budgets. A shared response-header module covers every Function response while `_headers` covers static files. Content asset replacement becomes write-new → switch-D1 → clean-old, and the scheduled operations Worker owns due content cleanup.

**Tech Stack:** Vue 3/Vite, Cloudflare Pages Functions, Turnstile, Cloudflare WAF Rate Limiting, D1, R2, Node test runner, Wrangler.

## Global Constraints

- Preserve the existing unified `/admin` route and current session-cookie contract.
- Do not commit credentials, Turnstile secret values, `.env.local`, `.wrangler/`, `dist/`, `output/`, or `.playwright-cli/`.
- The Turnstile site key is public; its secret is Pages-only and must be set with `wrangler pages secret put`.
- `GET /api/contents` may expose only published data. Draft/unpublished identifiers are private.
- Never delete the prior poster/preview until the replacement R2 object is durable and D1 has switched the active row.
- Deploy only after production header checks, public rental checks, and `/admin` authentication smoke checks pass.

## Finding-to-work map

| Priority | Confirmed issue | Implementation task |
| --- | --- | --- |
| P1 | Public rental request can create unlimited D1/email work | 1–2 |
| P2 | `/admin` permits unlimited password guesses | 2 |
| P2 | CSP is absent in live HTTP responses; Function routes omit security headers | 3 |
| P2 | PostCSS/nanoid advisories in the Vite build graph | 6 |
| P3 | Draft/unpublished content slugs are publicly listed | 4 |
| P3 | Poster replacement can erase the current asset on failed upload | 5 |
| P3 | Trashed content is not purged after the advertised 30 days | 5 |

## Task 1 — Require server-verified Turnstile before public rental creation

**Files:**

- Create: `src/server/turnstile.mjs`
- Create: `src/components/RentalTurnstile.vue`
- Modify: `src/server/rental-validation.mjs`
- Modify: `src/server/rental-api.mjs`
- Modify: `src/views/RentalView.vue`
- Modify: `src/services/rentals.js`
- Modify: `.env.example`
- Modify: `docs/cloudflare-rental-deployment.md`
- Create: `test/turnstile.test.js`
- Modify: `test/rental-api.test.js`
- Modify: `test/home-content-selection.test.js`

- [ ] **Step 1: Write failing server tests first.**

  Cover four cases in `test/turnstile.test.js`: missing token, a failed siteverify response, a successful response with the expected hostname/action, and a network failure. In `test/rental-api.test.js`, assert all failed verification cases return a stable `turnstile_failed`/`turnstile_required` error, do not call D1 writes, and do not queue notification work.

  Run: `node --test test/turnstile.test.js test/rental-api.test.js`

- [ ] **Step 2: Add the small, injectable verifier.**

  In `src/server/turnstile.mjs`, export `verifyTurnstileToken({ token, secret, expectedHostname, remoteIp, fetchImpl = fetch })`. POST form data to `https://challenges.cloudflare.com/turnstile/v0/siteverify`; reject an absent secret, absent token, non-OK response, `success !== true`, hostname mismatch, action mismatch, and network errors. Return a typed, user-safe rental API error—never return provider internals.

- [ ] **Step 3: Make token verification the first expensive operation.**

  Normalize `turnstileToken` in `validateRentalRequestInput`, but invoke the verifier in `handleCreateRentalRequest` immediately after reading/validating the body and before `getDb`, idempotency lookup, availability lookup, D1 batch, or `deliverRentalRequestNotification`. Supply `request.headers.get('cf-connecting-ip')` only when it exists. Use `TURNSTILE_SECRET_KEY`, `TURNSTILE_EXPECTED_HOSTNAME=spaceddf.xyz`, and fixed action `rental_request`.

- [ ] **Step 4: Add the accessible Vue widget boundary.**

  `RentalTurnstile.vue` must load Turnstile’s explicit-render script once, render with `action: 'rental_request'`, emit `verified(token)`, `expired`, and `error`, and remove its widget on unmount. In `RentalView.vue`, include `turnstileToken` in the submitted payload, clear it after an attempt, expose a clear verification error, and disable submission until a token exists. Preserve all typed form values on failure. `src/services/rentals.js` continues to send the JSON payload unchanged except for the added field.

- [ ] **Step 5: Document environment contracts without committing values.**

  Add empty `VITE_TURNSTILE_SITE_KEY` to `.env.example`, describe local test keys separately, and document production configuration in `docs/cloudflare-rental-deployment.md`:

  ```bash
  npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name space-ddf-home
  ```

  Set the matching public `VITE_TURNSTILE_SITE_KEY` and `TURNSTILE_EXPECTED_HOSTNAME=spaceddf.xyz` in the Pages build environment or the controlled production build environment. Do not put the secret in any `.env.production` file.

- [ ] **Step 6: Verify.**

  Run: `node --test test/turnstile.test.js test/rental-api.test.js test/home-content-selection.test.js`

  Expected: invalid/expired/replayed tokens cause no D1/outbox work; a valid mocked token retains the existing successful application flow.

- [ ] **Step 7: Commit the cohesive code change.**

  ```bash
  git add src/server/turnstile.mjs src/components/RentalTurnstile.vue src/server/rental-validation.mjs src/server/rental-api.mjs src/views/RentalView.vue src/services/rentals.js .env.example docs/cloudflare-rental-deployment.md test/turnstile.test.js test/rental-api.test.js test/home-content-selection.test.js
  git commit -m "2026-08-24 대관 Turnstile 제출 방어"
  ```

## Task 2 — Add edge rate limits for rental and administrator login

**Files:**

- Create: `docs/cloudflare-security-operations.md`
- Modify: `docs/cloudflare-rental-deployment.md`
- Modify: `test/cloudflare-pages-deploy.test.js`

- [ ] **Step 1: Write the operational contract test.**

  Add source-contract assertions that `docs/cloudflare-security-operations.md` documents both protected POST paths, request method, per-client-IP characteristic, threshold, mitigation window, response behavior, and a validation procedure.

- [ ] **Step 2: Document the two required dashboard rules.**

  In the new operations runbook, specify Cloudflare WAF Custom Rule/Rate Limiting setup:

  1. `POST /api/rentals/requests`: 5 requests per IP per 10 minutes; block for 10 minutes; return 429.
  2. `POST /admin`: 10 requests per IP per 10 minutes; block for 30 minutes; return 429.

  Include an explicit note that these are release blockers, are not represented by `wrangler.jsonc`, and must be created in the Cloudflare dashboard for `spaceddf.xyz`. Include safe validation from a disposable test IP; never repeatedly guess the production password.

- [ ] **Step 3: Confirm production secret and rate-limit setup at release time.**

  Run read-only checks:

  ```bash
  npx wrangler pages secret list --project-name space-ddf-home
  ```

  Expected: `TURNSTILE_SECRET_KEY`, `MANAGE_AUTH_PASSWORD`, and `MANAGE_AUTH_SECRET` appear as encrypted names. Record WAF rule IDs and creation time in the deployment handoff, not in source control.

- [ ] **Step 4: Verify documentation test.**

  Run: `node --test test/cloudflare-pages-deploy.test.js`

- [ ] **Step 5: Commit the operations contract.**

  ```bash
  git add docs/cloudflare-security-operations.md docs/cloudflare-rental-deployment.md test/cloudflare-pages-deploy.test.js
  git commit -m "2026-08-24 대관 관리자 속도 제한 운영"
  ```

## Task 3 — Deliver one security-header policy for static and Function responses

**Files:**

- Create: `src/server/security-headers.mjs`
- Create: `functions/_middleware.js`
- Modify: `public/_headers`
- Modify: `scripts/apply-csp-hashes.js`
- Modify: `test/manage-auth.test.js`
- Modify: `test/cloudflare-pages-deploy.test.js`
- Create: `test/security-headers.test.js`
- Modify: `docs/cloudflare-security-operations.md`

- [ ] **Step 1: Start with failing response-header tests.**

  Test the helper against a normal JSON response and the generated `/admin` login response. Assert `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `X-Frame-Options: DENY`; assert `Cache-Control: no-store` remains unchanged for admin/API responses. Test that the HTML CSP contains `frame-ancestors 'none'`, `base-uri 'self'`, and `form-action 'self'`.

- [ ] **Step 2: Build the shared Function header wrapper.**

  In `src/server/security-headers.mjs`, export `applySecurityHeaders(response, { isHtml = false } = {})`. Clone response headers rather than replacing them so content type, cookies, redirects, cache directives, ETag, and asset stream bodies survive. Use a strict no-script CSP for Function JSON, and an HTML CSP that permits the existing inline login style while denying frames. Do not add a cache directive to the helper.

  Add `functions/_middleware.js` that calls `await context.next()` and applies the helper to every included Pages Function response. It must preserve successful responses, 401/403 errors, redirects, and `Set-Cookie`.

- [ ] **Step 3: Make static CSP short and Turnstile-compatible.**

  Update `scripts/apply-csp-hashes.js` so it hashes only executable inline JavaScript, not `application/ld+json` structured-data scripts. The reviewed build has no executable inline application script; this removes the 26 per-route SEO hashes. Add `https://challenges.cloudflare.com` to static `script-src`, `frame-src`, and any required `connect-src` directive in `public/_headers`. Keep `frame-ancestors 'none'` in the HTTP policy.

  Add a test that runs `npm run build:pages`, reads `dist/_headers`, confirms the CSP line has no JSON-LD hash inflation, and stays below Cloudflare Pages’ 2,000-character `_headers` line limit.

- [ ] **Step 4: Make deployment validation executable.**

  Add a `scripts/smoke-test.js` header mode or a separate `scripts/check-security-headers.mjs` that checks `https://spaceddf.xyz/`, `/admin`, and `/api/rentals/availability` for the expected headers. Use it only after deployment; no authenticated mutation is necessary.

- [ ] **Step 5: Verify locally and in production.**

  Run:

  ```bash
  node --test test/security-headers.test.js test/manage-auth.test.js test/cloudflare-pages-deploy.test.js
  npm run build:pages
  SMOKE_BASE_URL=https://spaceddf.xyz npm run smoke:pages
  ```

  Expected: Function responses retain their current status/body/cookies and all checked live routes return a CSP response header.

- [ ] **Step 6: Commit the header policy.**

  ```bash
  git add src/server/security-headers.mjs functions/_middleware.js public/_headers scripts/apply-csp-hashes.js scripts/check-security-headers.mjs test/security-headers.test.js test/manage-auth.test.js test/cloudflare-pages-deploy.test.js docs/cloudflare-security-operations.md
  git commit -m "2026-08-24 Pages 보안 헤더 적용"
  ```

## Task 4 — Stop public disclosure of unpublished content identifiers

**Files:**

- Modify: `src/server/content-api.mjs`
- Modify: `src/stores/lib/content-actions.js`
- Modify: `test/content-api.test.js`
- Modify: `test/content-frontend.test.js`

- [ ] **Step 1: Write the publication-state matrix.**

  Add an API test with four rows: published, draft, unpublished, and trashed. The anonymous list must return only the published payload and published slug. Add a frontend merge test confirming a published dynamic item still overrides its static fallback and that unpublished manager records do not suppress or leak through the public list.

- [ ] **Step 2: Replace the manager-table leak.**

  In `handlePublicContentRequest`, derive `managedSlugs` from `content_publications` (or remove it if the merge no longer needs it), never from `contents`. Keep the API’s detailed lookup and featured query publication-only. If a static legacy item needs intentional removal, model that as a separate public tombstone rather than exposing a draft or unpublished `contents` row.

- [ ] **Step 3: Verify.**

  Run: `node --test test/content-api.test.js test/content-frontend.test.js`

  Expected: no public JSON field reveals draft/unpublished slugs; published show/project detail and static fallback behavior remain intact.

- [ ] **Step 4: Commit the public-content boundary fix.**

  ```bash
  git add src/server/content-api.mjs src/stores/lib/content-actions.js test/content-api.test.js test/content-frontend.test.js
  git commit -m "2026-08-24 비공개 콘텐츠 API 보호"
  ```

## Task 5 — Make R2 asset updates recoverable and complete the 30-day content purge

**Files:**

- Modify: `src/server/content-api.mjs`
- Modify: `workers/rental-ops/index.mjs`
- Modify: `wrangler.rental-ops.jsonc`
- Modify: `test/content-api.test.js`
- Modify: `test/rental-ops.test.js`
- Modify: `test/cloudflare-pages-deploy.test.js`
- Modify: `docs/cloudflare-content-management.md`
- Modify: `docs/cloudflare-rental-deployment.md`

- [ ] **Step 1: Add failure-first asset replacement tests.**

  Mock an existing poster and make `bucket.put` fail. Assert the prior `content_assets` row and prior R2 key remain active. Add the inverse failure: make the D1 switch fail after a successful put and assert the new orphan key is best-effort cleaned while the old asset remains active. Add a happy-path test that verifies switch-before-old-cleanup ordering.

- [ ] **Step 2: Change the replacement transaction order.**

  In `uploadAsset`, validate input, write the new immutable R2 key first, then use a single ordered D1 batch to mark the prior poster/preview row `deleted_at` and insert the new `ready` row. The existing partial unique index supports this ordered swap. If the D1 switch fails, remove only the new key. Delete old keys only after the D1 swap succeeds; make that cleanup idempotent and capture/log failures for later purge. Keep public asset serving limited to publication-joined, non-deleted rows.

- [ ] **Step 3: Add due content purge to the scheduled Worker.**

  Give `wrangler.rental-ops.jsonc` an `CONTENT_ASSETS` R2 binding matching the Pages binding. Extend `processRentalOperations` with `processDueContentPurge(env, nowIso)`:

  1. Read a bounded page of `contents` with `purge_after <= nowIso`.
  2. Load every asset key for those content IDs.
  3. Delete R2 keys idempotently; treat missing objects as already-cleaned.
  4. In D1, delete dependent publication, credit, slug-history, and asset rows, then the content row.
  5. Return `contentsPurged` and preserve existing rental notification/purge behavior.

  Keep retries safe: an interrupted run may leave keys or rows, but another run must converge without deleting a not-due restored content row. Re-check `deleted_at` and `purge_after` in the final D1 delete predicates.

- [ ] **Step 4: Document recovery behavior.**

  Update the content-management guide with: failed upload keeps the old poster, successful replacements may temporarily retain an old immutable object until cleanup, and trashed content is permanently removed only after 30 days. Document `CONTENT_ASSETS` in the operations Worker binding and remote deployment command.

- [ ] **Step 5: Verify.**

  Run:

  ```bash
  node --test test/content-api.test.js test/rental-ops.test.js test/cloudflare-pages-deploy.test.js
  npx wrangler d1 migrations apply space-ddf-rentals --local
  ```

  Expected: upload failures never unpublish the existing poster; due content removes D1/R2 records, not-due or restored content survives, and a second purge run is harmless.

- [ ] **Step 6: Commit content lifecycle hardening.**

  ```bash
  git add src/server/content-api.mjs workers/rental-ops/index.mjs wrangler.rental-ops.jsonc test/content-api.test.js test/rental-ops.test.js test/cloudflare-pages-deploy.test.js docs/cloudflare-content-management.md docs/cloudflare-rental-deployment.md
  git commit -m "2026-08-24 콘텐츠 자산 복구 및 정리"
  ```

## Task 6 — Patch dependency advisories and run the release gate

**Files:**

- Modify: `package-lock.json`
- Modify only if the audit requires it: `package.json`
- Modify: `docs/cloudflare-security-operations.md`

- [ ] **Step 1: Preview and apply the smallest lockfile update.**

  Run:

  ```bash
  npm audit fix --dry-run --package-lock-only
  npm audit fix --package-lock-only
  npm ls vite postcss nanoid --all
  npm audit --omit=dev --audit-level=moderate
  ```

  Review the lockfile diff. Keep a Vite major version unchanged unless the audit output proves it is necessary. If the audit changes production dependencies or introduces unexpected major versions, stop and revise the dependency plan before continuing.

- [ ] **Step 2: Run the full non-production release gate sequentially.**

  Do not run build and test in parallel: Vite clears `dist/`, and the Pages prerender test invokes a build.

  ```bash
  npm test
  npm run lint
  npm run build:pages
  ```

  Expected: 293 project tests plus scraper tests pass, lint passes, and Pages build completes.

- [ ] **Step 3: Apply remote configuration and deploy in this order.**

  1. Register/configure the Turnstile widget for `spaceddf.xyz` and set public site key + Pages secret.
  2. Create the two WAF rate-limit rules and record their IDs outside git.
  3. Deploy the updated rental-ops Worker (R2 binding first):

     ```bash
     npx wrangler deploy -c wrangler.rental-ops.jsonc
     ```

  4. Deploy Pages only after the static build is final:

     ```bash
     npx wrangler pages deploy dist --project-name space-ddf-home --branch space-ddf
     ```

- [ ] **Step 4: Run post-deploy QA.**

  ```bash
  SMOKE_BASE_URL=https://spaceddf.xyz npm run smoke:pages
  node scripts/check-security-headers.mjs https://spaceddf.xyz
  ```

  Manually submit one authorized rental request with a valid Turnstile token, confirm exactly one manager email/outbox entry, verify a normal `/admin` login, and verify show/project listing/detail pages. Do not test rate limiting against the live admin password repeatedly; use the WAF dashboard test facility or a disposable staging IP.

- [ ] **Step 5: Commit only the reviewed dependency update.**

  ```bash
  git add package-lock.json package.json docs/cloudflare-security-operations.md
  git commit -m "2026-08-24 의존성 보안 업데이트"
  ```

## Final acceptance checklist

- [ ] Missing/invalid Turnstile token returns an error before D1 or email work.
- [ ] Edge limits protect both public rental submission and `/admin` login POST.
- [ ] Static root, `/admin`, and API responses have a delivered HTTP CSP and expected defense headers.
- [ ] Public content APIs expose published content only; drafts/unpublished slugs are absent.
- [ ] A failed poster replacement leaves the previous asset visible.
- [ ] 30-day trashed content is eventually removed from both D1 and R2, safely on retry.
- [ ] `npm audit --omit=dev --audit-level=moderate`, `npm test`, `npm run lint`, `npm run build:pages`, and deployed smoke/header tests pass.

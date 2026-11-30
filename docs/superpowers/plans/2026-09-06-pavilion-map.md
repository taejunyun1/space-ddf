# Pavilion Map Implementation Plan

> **For agentic workers:** Use superpowers:subagent-driven-development for bounded data and route logic tasks.

**Goal:** 기존 DDF 구글 지도로 공식 장소 24개의 운영시간과 대중교통·택시 이동 정보를 제공한다.

**Architecture:** 공식 장소 데이터, 순수 경로 변환 로직, Google Routes 서비스, Vue 화면 분리. ArchiveMap 상세 표시 옵션으로 기존 지도 재사용.

**Tech Stack:** Vue 3, Vue Router, Google Maps JavaScript API, Node test runner, Vite.

## Global Constraints
실제 경로 응답만 시간으로 표시. 공식 출처 기록. 기존 Google Maps 활용. 택시는 자동차 시간 기준, 배차 대기 미포함.

## Tasks
- [x] src/data/pavilion-venues.mjs: 24개 공식 장소 데이터와 출처 검증.
- [x] test/pavilion-travel.test.js: URL 좌표 검증·기간 포맷·부분 실패 테스트 먼저 실행. src/lib/pavilion-travel.mjs와 src/services/pavilion-routes.js에 순수 로직과 서비스 구현.
- [x] src/views/PavilionMapView.vue: 검색 목록, 지도, 출발지, 운영시간, 대중교통·택시 비교와 늦은 응답 무시. ArchiveMap.vue의 showDetails 기본 true 옵션으로 기존 화면 보존.
- [x] router, ArchiveModeTabs, App 메뉴, seo, prerender에 /pavilion-map 연결.
- [x] node --test test/pavilion-travel.test.js test/archive-mobile-tabs.test.js test/archive-route-planner.test.js; 대상 ESLint; npm run build:pages.
- [x] 브라우저: 24개 목록→검색→선택→출발지 변경→길찾기 URL. 모바일, API 실패 상태 확인. 독립 변경 검토 후 관련 문제 수정.

## Verification and remaining external dependency
- 72 relevant Node tests pass; changed-file ESLint passes. Production build passes.
- Browser: Google map markers render; 24 venue schedules, search, selection, origin changes and transit/driving URL modes verified. Mobile rendered at 390px via a temporary iframe harness because the browser viewport override did not change the actual tab size. No horizontal overflow. Harness removed.
- Independent review found and verified a fix for search being cleared on selection and selection URL mismatch.
- Actual ETA success remains unverified: existing project returns Routes API 403 SERVICE_DISABLED. Automatic approval review denied Google Cloud Console access because the user had not authorized private cloud-account access. No API activation or deployment performed.

## Accepted fallback scope
User cannot complete passkey authentication while away and authorized proceeding. Keep current-position independent guide with logo-only header. Route-time UI and requests default off behind VITE_PAVILION_ROUTE_TIMES_ENABLED; external Google/Naver directions remain available. Publish the verified guide through the existing Pages deployment. Google settings are unchanged.

## Final fallback validation / deployment attempt
- Current-location standalone screen now hides inactive ETA controls and directs visitors to Google Maps for route/time information. Existing map API remains enabled.
- 59 focused tests and changed-file ESLint pass; production build succeeds. Browser confirms fallback copy and no failed ETA UI.
- Google Console access was subsequently approved by the user, but Google requires a passkey verification the user cannot complete while away.
- Existing Pages production deployment was attempted with Wrangler 4.129.0 and failed with authentication code 10000. The signed-in Cloudflare account differs from the account owning the configured DDF project; read-only project listing for the signed-in account contains no Pages projects. No production update occurred. Correct DDF Cloudflare authentication is required to deploy.

## 2026-09-06 모바일 개선 실행

- [x] PavilionMapView: 목록 우선 탐색, 지도 전환, 상세와 목록 복귀, 큰 지도 제공자 버튼.
- [x] ArchiveMap: 비동기 로드 후 언마운트 검사 및 협력 제스처 옵션.
- [x] ESLint와 파빌리온 이동 로직 10개 검증.
- [x] 320px·390px·1280px 검증, 관련 테스트 58개 통과, Pages 운영 배포 및 모바일 검색→상세→택시 링크 확인. 배포: https://e552f5c5.space-ddf-home.pages.dev

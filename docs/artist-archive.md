# Artist archive / 2026-09-11

Archive (`/archive`) indexes the Artists credits of currently published Show records (including co-organized exhibitions). It does not claim to include unregistered historical exhibitions or project-only participants. At launch: 20 exhibitions, 30 individual artists, 3 institutional credits.

`src/lib/artist-archive.mjs` builds the index from the content store, which hydrates the published API and retains its existing static fallback. Curators, critics, designers and sponsors are not counted as exhibiting artists. The legacy `fragile` record copied 윤태준's credits despite the title identifying 신수와; the index uses 신수와 for this record. `박한얼 최찬` is split into two people. Institutional credits are displayed separately without inventing their unnamed participants.

Professional contacts live in `src/data/artist-contacts.mjs`. Each entry carries its public source; checked date is displayed inside the artist detail. Official websites, organizer/institution artist profiles and DDF's own published artist links were cross-checked. Email addresses are copied only from the artist's own contact page. No outreach was sent. Missing contact data means unverified, not that the artist has no contact address.

Confirmed email sources:
- 윤태준: https://www.taejunyun.com/about#contact (rendered official page, mailto link)
- 김지혜: https://jihye-kim.de/contact.html (official contact page); identity confirmed by https://jihye-kim.de/about.html listing the 2025 DDF show.
- 고휘: https://www.kohui.xyz/contact (official contact page)

Other verified links and individual source URLs are recorded alongside data. Searches for the remaining artists did not establish a sufficiently certain personal website or professional email; similarly named academics, entertainers and business owners were excluded. Do not substitute venue or gallery general emails for an artist's email.

Pathfinder retains `/archive-map` and `/archive-route` so existing bookmarks and route queries continue to work. The top Archive navigation now opens the artist index; Pathfinder is in the right-hand drawer. Pathfinder screens omit the DDF content navigation but retain the logo and drawer for return navigation.

## 2026-09-11: Restore complete Show history

Restored the previously commented-out dokkaebi, meme and seungwan Show records and their images. The index now includes 23 Show records and 39 individual artists; rental status is not a filter. A regression check compares every src/assets/show directory with the active Show records. Operating DB audit confirmed 20 published records; draft placeholders, draft proposals and deleted duplicates were not published by this change.

## 작가별 검색 페이지 (2026-09-11)
- `/archive/artists/{NFC 작가명}` 고유 주소와 아카이브 내부 링크를 제공한다.
- 같은 아카이브 컴포넌트로 개별 작가의 전시·공식 링크를 보여준다.
- `artist-seo.mjs`에서 런타임/빌드 공통 제목, 설명, Person/WebPage/ItemList/BreadcrumbList를 만든다. 전시 포스터를 인물 사진으로 표기하지 않는다.
- 빌드 시 SHOW 전체 정적 기록에서 작가별 HTML 본문과 사이트맵을 생성한다. 새 CMS 전시만으로 추가되는 작가도 앱에서는 표시되지만 초기 HTML·사이트맵 갱신에는 원본 데이터 반영 후 재배포가 필요하다.
- 검증: `npm run build:pages && node --test test/artist-seo.test.mjs test/artist-archive.test.js`.

export const SITE_TITLE = 'Space DDF 스페이스 디디에프 | 광주 전시공간 · 전시 대관'
export const SITE_DESCRIPTION = '광주 동구 충장로의 대안 예술 공간, 스페이스 디디에프(Space DDF). 사진·미디어아트·설치 전시와 프로젝트, 전시공간 대관 및 워크숍 프로그램을 소개합니다.'
export const PAGE_SEO = {
  '/': { title: SITE_TITLE, description: SITE_DESCRIPTION, type: 'WebPage', language: 'ko-KR' },
  '/archive': { title: '작가 아카이브 | Space DDF 스페이스 디디에프', description: '스페이스 디디에프 전시에 참여한 작가들의 전시 기록과 공식 홈페이지, 공개 연락처를 찾아보세요.', type: 'CollectionPage', language: 'ko-KR' },
  '/archive-map': { title: '패스파인더 — 광주·전북·전남 전시 지도 | Space DDF', description: '광주, 전북, 전남의 전시와 상영 정보를 지도와 목록에서 확인하세요. 장소와 전시 일정으로 지역 문화공간을 탐색하는 Space DDF 패스파인더입니다.', type: 'CollectionPage', language: 'ko-KR' },
  '/archive-route': { title: '광주·전북·전남 전시 길찾기 | Space DDF', description: '현재 위치, 광주비엔날레전시관, ACC에서 진행 중인 광주·전북·전남 전시장까지 이동 경로를 확인하세요. Space DDF 전시 지도와 연결되는 전시 길찾기입니다.', type: 'WebPage', language: 'ko-KR' },
  '/pavilion-map': { title: 'Gwangju Biennale 2026 Pavilion Map | Space DDF', description: 'Explore 24 Gwangju Biennale 2026 pavilion venues, opening hours, programs and directions with Google Maps and NAVER Map. English and Korean guide by Space DDF.', type: 'CollectionPage', language: 'en' },
}
export function pageStructuredData(routePath, venue) {
  const page = PAGE_SEO[routePath] || PAGE_SEO['/']
  const site = 'https://spaceddf.xyz'
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebSite', '@id': `${site}/#website`, url: `${site}/`, name: 'Space DDF', alternateName: ['스페이스 디디에프', '디디에프'], inLanguage: ['ko-KR', 'en'], publisher: { '@id': `${site}/#organization` } },
    { '@type': page.type, '@id': `${site}${routePath}#webpage`, url: `${site}${routePath}`, name: page.title, description: page.description, inLanguage: page.language, isPartOf: { '@id': `${site}/#website` } },
    venue,
  ] }
}

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseDateRange, extractExhibitions } from '../lib/horang-parse.mjs'
import { parseHouseCurrent } from '../lib/house-parse.mjs'
import { parseDmgjList } from '../lib/dmgj.mjs'
import { parsePalbokList } from '../lib/palbok.mjs'
import { extractGmap } from '../lib/gmap-parse.mjs'

describe('parseDateRange', () => {
  it('parses an abbreviated end date (inherits year/month)', () => {
    assert.deepEqual(parseDateRange('2026. 06. 09. ~ 06. 21.'), { start: '2026-06-09', end: '2026-06-21' })
  })

  it('parses a full end date', () => {
    assert.deepEqual(parseDateRange('2026. 05. 12. ~ 2026. 06. 14.'), { start: '2026-05-12', end: '2026-06-14' })
  })

  it('rolls the end into the next year when it would precede the start', () => {
    assert.deepEqual(parseDateRange('2025. 12. 20. ~ 01. 10.'), { start: '2025-12-20', end: '2026-01-10' })
  })

  it('returns null when there is no date range', () => {
    assert.equal(parseDateRange('빛의 공간 속으로'), null)
  })
})

describe('extractExhibitions', () => {
  it('pairs title / artist / date blocks and skips section headers', () => {
    const text = [
      'CURRENT EXHIBITION',
      '빛의 공간 속으로',
      '이순행',
      '2026. 06. 09. ~ 06. 21.',
      '애도하는 궤',
      '김기린 선화',
      '2026. 06. 05. ~ 06. 18.',
    ].join('\n')

    const out = extractExhibitions(text)
    assert.equal(out.length, 2)
    assert.deepEqual(out[0], { title: '빛의 공간 속으로', artists: ['이순행'], startDate: '2026-06-09', endDate: '2026-06-21' })
    assert.equal(out[1].title, '애도하는 궤')
    assert.deepEqual(out[1].artists, ['김기린 선화'])
  })
})

describe('parseHouseCurrent', () => {
  it('extracts the bracketed title, trailing artist, and 📅 date', () => {
    const text = [
      '< Back',
      '2026 예술공간 집 기획展 정승원',
      '[우리가 사랑한 날들 The Days We Loved ]',
      '📅 2026.6.17. ~ 7.5. *월 휴관',
      '⏱️ 10:00~18:00',
    ].join('\n')

    assert.deepEqual(parseHouseCurrent(text), {
      title: '우리가 사랑한 날들 The Days We Loved',
      artists: ['정승원'],
      startDate: '2026-06-17',
      endDate: '2026-07-05',
    })
  })

  it('reads the artist before a bracketed title and the year after the date range', () => {
    const text = [
      '2026 광주미술상 올해의 청년작가',
      '이조흠 [리듬, 유령들]',
      '익숙한 것의 새로운 무대',
      '□ 12.16 - 12.30.2026, 예술공간 집 □',
    ].join('\n')

    assert.deepEqual(parseHouseCurrent(text), {
      title: '리듬, 유령들', artists: ['이조흠'], startDate: '2026-12-16', endDate: '2026-12-30',
    })
  })

  it('returns null when no exhibition is present', () => {
    assert.equal(parseHouseCurrent('Home\nABOUT US\nEXHIBITIONS'), null)
  })
})

describe('parseDmgjList', () => {
  it('extracts title, venue (before date), and date range from list items', () => {
    const html = `
      <li>
        <span class="list_cate">전시</span>
        <span class="list_label">D-DAY</span>
        <p class="info_tit">2026 명현철 7번째 개인전 &lt;나무, 부활&gt;</p>
        <span>관선재 갤러리</span>
        <span>2026.06.16~2026.06.22</span>
        <a href="/event.es?mid=a10302000000&seq=9187&act=view">view</a>
      </li>
      <li>
        <p class="info_tit">강지수: 보이지 않는 정원</p>
        <span>광주예술의전당 갤러리</span>
        <span>2026.06.12~2026.07.12</span>
        <a href="/event.es?mid=a10302000000&seq=9155&act=view">view</a>
      </li>`

    const out = parseDmgjList(html)
    assert.equal(out.length, 2)
    assert.deepEqual(out[0], {
      title: '2026 명현철 7번째 개인전 <나무, 부활>',
      venue: '관선재 갤러리',
      startDate: '2026-06-16',
      endDate: '2026-06-22',
      sourceUrl: 'https://dmgj.kr/event.es?mid=a10302000000&seq=9187&act=view',
    })
    assert.equal(out[1].venue, '광주예술의전당 갤러리')
  })
})

describe('parsePalbokList', () => {
  it('pairs the title (.list-junbox-d2) with its 일정 date range', () => {
    const html = '<a><div class="list-junbox-d2">전주문화재단 20주년 특별전 展</div>'
      + '<p>일정 : <span>2026-03-10</span> ~ <span>2026-06-21</span></p></a>'
    const out = parsePalbokList(html)
    assert.equal(out.length, 1)
    assert.deepEqual(out[0], { title: '전주문화재단 20주년 특별전 展', startDate: '2026-03-10', endDate: '2026-06-21' })
  })
})

describe('extractGmap', () => {
  it('ignores popup controls before exhibition titles and never publishes popup-only blocks', () => {
    assert.deepEqual(extractGmap([
      '팝업레이어 알림', '사이트 공지', '오늘 하루 이 창을 열지 않음', '닫기',
      'EXHIBITION', '완전한 것들의 틈', '2026 미디어아트 특별전', '2026-05-07~2026-07-15',
    ].join('\n')).map(item => item.title), ['완전한 것들의 틈'])
    assert.deepEqual(extractGmap('팝업레이어 알림\n닫기\n2026-09-05~2026-11-15'), [])
  })
  it('takes the title line above a YYYY-MM-DD~YYYY-MM-DD range, skipping nav', () => {
    const text = [
      'EXHIBITION',
      '광주미디어아트플랫폼 전시안내',
      '완전한 것들의 틈',
      '2026 5·18기념 미디어아트 특별전',
      '2026-05-07~2026-07-15',
    ].join('\n')
    const out = extractGmap(text)
    assert.equal(out.length, 1)
    assert.equal(out[0].title, '완전한 것들의 틈')
    assert.equal(out[0].startDate, '2026-05-07')
    assert.equal(out[0].endDate, '2026-07-15')
  })
})

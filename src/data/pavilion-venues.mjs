/**
 * Official 2026 pavilion venue snapshot, checked on 2026-09-06.
 * Names and Korean opening hours: each venue's sourceUrl.
 * Coordinates: public KML export of the Google My Maps embedded by
 * https://gwangjubiennalepavilion.org/2026/guide-maps/ .
 * coordinateSourceName preserves the exact official map placemark match.
 * Yangnim Artium is the FRANCE venue; the map calls it Youth Creation Center.
 * The shared Wilson/Art Polygon map coordinates are preserved and disclosed.
 * Only Jeonil Building 245 and Yangnim Artium street addresses were present in
 * the checked official venue descriptions; other addresses remain empty.
 * Hours describe official published schedules, not live opening status.
 */
export const PAVILION_VENUES_SOURCE_URL = 'https://gwangjubiennalepavilion.org/2026/venues/';
export const PAVILION_GUIDE_MAP_URL = 'https://www.google.com/maps/d/viewer?mid=1r5FKeuQ_wjT2auTZ_kJnTOdlsM3_ji4';
export const PAVILION_KML_SOURCE_URL = 'https://www.google.com/maps/d/kml?mid=1r5FKeuQ_wjT2auTZ_kJnTOdlsM3_ji4&forcekml=1';
export const PAVILION_CHECKED_AT = '2026-09-06';

export const pavilionVenues = [
  {
    "id": "pavilion-2026-chungjang-22",
    "slug": "chungjang-22",
    "venue": "충장22 복합문화센터",
    "nameKo": "충장22 복합문화센터",
    "nameEn": "ChungJang 22",
    "address": "",
    "lat": 35.1516151,
    "lng": 126.9108306,
    "hours": "10:00-18:00 (일요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/chungjang-22/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "AllArtNow@ChungJang 22",
    "pavilions": [
      {
        "name": "ALLARTNOW",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/allartnow/",
        "nameKo": "올아트나우"
      }
    ]
  },
  {
    "id": "pavilion-2026-cinema-gwangju",
    "slug": "cinema-gwangju",
    "venue": "광주극장",
    "nameKo": "광주극장",
    "nameEn": "Cinema Gwangju",
    "address": "",
    "lat": 35.1498937,
    "lng": 126.9122931,
    "hours": "11:00-19:00 (월요일 포함 개관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/cinema-gwangju/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "IVAE@Cinema Gwangju",
    "pavilions": [
      {
        "name": "IVAE",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/ivae/",
        "nameKo": "IVAE (영국)"
      }
    ]
  },
  {
    "id": "pavilion-2026-dong-gok-museum-of-art",
    "slug": "dong-gok-museum-of-art",
    "venue": "동곡뮤지엄",
    "nameKo": "동곡뮤지엄",
    "nameEn": "Dong-gok Museum",
    "address": "",
    "lat": 35.1540064,
    "lng": 126.7780522,
    "hours": "10:00-18:00 (월요일, 추석당일, 1월1일, 설 연휴 휴관) ※ 2027년 2월 14일까지 전시 운영",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/dong-gok-museum-of-art/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Italy@Dong-gok Museum of Art",
    "pavilions": [
      {
        "name": "ITALY",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/italy/",
        "nameKo": "이탈리아"
      }
    ]
  },
  {
    "id": "pavilion-2026-dong-gu-inmunhakdang",
    "slug": "dong-gu-inmunhakdang",
    "venue": "동구인문학당",
    "nameKo": "동구인문학당",
    "nameEn": "Dong-gu Inmunhakdang (House of Humanities)",
    "address": "",
    "lat": 35.1486788,
    "lng": 126.9276581,
    "hours": "10:00-18:00 (일요일 휴관, 공휴일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/dong-gu-inmunhakdang/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Koganecho II@Dong-gu Inmunhakdang (House of Humanities)",
    "pavilions": [
      {
        "name": "KOGANECHO II",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/koganecho-ii/",
        "nameKo": "코가네초 II (일본)"
      }
    ]
  },
  {
    "id": "pavilion-2026-eunam-museum-of-art",
    "slug": "eunam-museum-of-art",
    "venue": "은암미술관",
    "nameKo": "은암미술관",
    "nameEn": "Eunam Museum of Art",
    "address": "",
    "lat": 35.150025,
    "lng": 126.9206432,
    "hours": "10:00-18:00 (월요일, 공휴일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/eunam-museum-of-art/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Switzerland@Eunam Museum of Art (1F)",
    "pavilions": [
      {
        "name": "AUSTRIA",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/austria/",
        "nameKo": "오스트리아"
      },
      {
        "name": "SWITZERLAND",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/switzerland/",
        "nameKo": "스위스"
      }
    ]
  },
  {
    "id": "pavilion-2026-g-map",
    "slug": "g-map",
    "venue": "광주미디어아트플랫폼",
    "nameKo": "광주미디어아트플랫폼",
    "nameEn": "G.MAP",
    "address": "",
    "lat": 35.1483671,
    "lng": 126.9095364,
    "hours": "10:00-18:00 (월요일, 추석 당일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/g-map/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "UNESCO Creative Cities Network\n@G.MAP",
    "pavilions": [
      {
        "name": "UCCN",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/uccn/",
        "nameKo": "유네스코 창의도시 네트워크"
      }
    ]
  },
  {
    "id": "pavilion-2026-gwangju-citizen-hall",
    "slug": "gwangju-citizen-hall",
    "venue": "광주시민회관",
    "nameKo": "광주시민회관",
    "nameEn": "Gwangju Civic Center",
    "address": "",
    "lat": 35.1469842,
    "lng": 126.9091065,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/gwangju-citizen-hall/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Denmark@Gwangju Civic Center",
    "pavilions": [
      {
        "name": "DENMARK",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/denmark/",
        "nameKo": "덴마크"
      }
    ]
  },
  {
    "id": "pavilion-2026-gwangju-history-folk-museum",
    "slug": "gwangju-history-folk-museum",
    "venue": "광주역사민속박물관",
    "nameKo": "광주역사민속박물관",
    "nameEn": "Gwangju History & Folk Museum",
    "address": "",
    "lat": 35.1837944,
    "lng": 126.8881762,
    "hours": "09:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/gwangju-history-folk-museum/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Brazil@Gwangju History&Folk\nMuseum",
    "pavilions": [
      {
        "name": "BRAZIL",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/brazil/",
        "nameKo": "브라질"
      }
    ]
  },
  {
    "id": "pavilion-2026-gwangju-museum-of-art",
    "slug": "gwangju-museum-of-art",
    "venue": "광주미술관",
    "nameKo": "광주미술관",
    "nameEn": "Gwangju Museum of Art",
    "address": "",
    "lat": 35.1831512,
    "lng": 126.885704,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/gwangju-museum-of-art/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Mongolia@Gwangju Museum of Art\n(1F Lobby)",
    "pavilions": [
      {
        "name": "CASINO LUXEMBOURG",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/casino-luxembourg/",
        "nameKo": "카지노 룩셈부르크"
      },
      {
        "name": "MONGOLIA",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/mongolia/",
        "nameKo": "몽골"
      }
    ]
  },
  {
    "id": "pavilion-2026-ha-jung-woong-museum-of-art",
    "slug": "ha-jung-woong-museum-of-art",
    "venue": "하정웅미술관",
    "nameKo": "하정웅미술관",
    "nameEn": "Ha Jung-woong Museum of Art",
    "address": "",
    "lat": 35.1548452,
    "lng": 126.8885158,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/ha-jung-woong-museum-of-art/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "China@Ha Jung-woong Museum of\nArt 1F",
    "notice": "공식 안내 지도: 현재 해당 파빌리온은 전시를 운영하지 않습니다.",
    "exhibitionUnavailable": true,
    "pavilions": [
      {
        "name": "CHINA",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/china/",
        "nameKo": "중국"
      }
    ]
  },
  {
    "id": "pavilion-2026-heegyeongru",
    "slug": "heegyeongru",
    "venue": "희경루",
    "nameKo": "희경루",
    "nameEn": "Heekyungru",
    "address": "",
    "lat": 35.1470049,
    "lng": 126.9108103,
    "hours": "10:00-18:00 (월요일, 공휴일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/heegyeongru/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Kalaallit Illuutaat@Heekyungru",
    "pavilions": [
      {
        "name": "KALAALLIT ILLUUTAAT",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/kalaallit-illuutaat/",
        "nameKo": "그린란드하우스"
      }
    ]
  },
  {
    "id": "pavilion-2026-horanggasy-art-polygon",
    "slug": "horanggasy-art-polygon",
    "venue": "호랑가시나무 아트폴리곤",
    "nameKo": "호랑가시나무 아트폴리곤",
    "nameEn": "Horanggasy Art Polygon",
    "address": "",
    "lat": 35.1384336,
    "lng": 126.9118387,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/horanggasy-art-polygon/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Malta@Horanggasy Art Polygon",
    "coordinateNote": "공식 안내 지도는 우일선 선교사 사택과 호랑가시나무 아트폴리곤에 동일 좌표를 제공합니다. 현장 입구는 지도에서 다시 확인하세요.",
    "pavilions": [
      {
        "name": "MALTA",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/malta/",
        "nameKo": "몰타"
      }
    ]
  },
  {
    "id": "pavilion-2026-the-house-of-lee-jang-woo",
    "slug": "the-house-of-lee-jang-woo",
    "venue": "이장우가옥",
    "nameKo": "이장우가옥",
    "nameEn": "House of Lee Jang-Woo",
    "address": "",
    "lat": 35.1403724,
    "lng": 126.9143873,
    "hours": "10:00-18:00 (월요일 휴관, 공휴일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/the-house-of-lee-jang-woo/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Casa Wabi@House of Yi Jang-u",
    "pavilions": [
      {
        "name": "CASA WABI",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/casa-wabi/",
        "nameKo": "카사 와비"
      }
    ]
  },
  {
    "id": "pavilion-2026-house-of-missionary-wilson",
    "slug": "house-of-missionary-wilson",
    "venue": "우일선 선교사 사택",
    "nameKo": "우일선 선교사 사택",
    "nameEn": "House of Missionary Wilson",
    "address": "",
    "lat": 35.1384336,
    "lng": 126.9118387,
    "hours": "10:00-18:00 (월요일, 화요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/house-of-missionary-wilson/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Netherlands@House of Missionary Wilson",
    "coordinateNote": "공식 안내 지도는 우일선 선교사 사택과 호랑가시나무 아트폴리곤에 동일 좌표를 제공합니다. 현장 입구는 지도에서 다시 확인하세요.",
    "pavilions": [
      {
        "name": "NETHERLANDS",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/netherlands/",
        "nameKo": "네덜란드"
      }
    ]
  },
  {
    "id": "pavilion-2026-jeonil-building-245",
    "slug": "jeonil-building-245",
    "venue": "전일빌딩 245",
    "nameKo": "전일빌딩 245",
    "nameEn": "Jeonil Building 245",
    "address": "광주광역시 동구 금남로 245",
    "lat": 35.1483528,
    "lng": 126.9187576,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/jeonil-building-245/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Koganecho I@Jeonil building 245",
    "pavilions": [
      {
        "name": "KOGANECHO I",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/koganecho-i/",
        "nameKo": "코가네초 I (일본)"
      }
    ]
  },
  {
    "id": "pavilion-2026-leekangha-art-museum",
    "slug": "leekangha-art-museum",
    "venue": "이강하미술관",
    "nameKo": "이강하미술관",
    "nameEn": "LEEKANGHA Art Museum",
    "address": "",
    "lat": 35.1372945,
    "lng": 126.9159748,
    "hours": "10:00-18:00 (월요일, 추석 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/leekangha-art-museum/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Canada@LEEKANGHA Art Museum",
    "pavilions": [
      {
        "name": "CANADA",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/canada/",
        "nameKo": "캐나다"
      }
    ]
  },
  {
    "id": "pavilion-2026-leeleenam-studio",
    "slug": "leeleenam-studio",
    "venue": "이이남스튜디오",
    "nameKo": "이이남스튜디오",
    "nameEn": "Leeleenam Studio",
    "address": "",
    "lat": 35.139119,
    "lng": 126.9127792,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/leeleenam-studio/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Poland@Leeleenam Studio",
    "pavilions": [
      {
        "name": "POLAND",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/poland/",
        "nameKo": "폴란드"
      }
    ]
  },
  {
    "id": "pavilion-2026-may-18-archives",
    "slug": "may-18-archives",
    "venue": "5.18민주화운동기록관",
    "nameKo": "5.18민주화운동기록관",
    "nameEn": "May 18 Archives",
    "address": "",
    "lat": 35.1495885,
    "lng": 126.9167894,
    "hours": "09:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/may-18-archives/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Philippines@May 18 Archives",
    "pavilions": [
      {
        "name": "PHILIPPINES",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/philippines/",
        "nameKo": "필리핀"
      }
    ]
  },
  {
    "id": "pavilion-2026-mugaksa-lotus-art-space",
    "slug": "mugaksa-lotus-art-space",
    "venue": "무각사 로터스 아트스페이스",
    "nameKo": "무각사 로터스 아트스페이스",
    "nameEn": "Mugaksa Lotus Art Space",
    "address": "",
    "lat": 35.1536315,
    "lng": 126.8564309,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/mugaksa-lotus-art-space/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "1646@Mugaksa (1F)",
    "pavilions": [
      {
        "name": "1646",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/1646/",
        "nameKo": "1646 (네덜란드)"
      },
      {
        "name": "INDONESIA",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/indonesia/",
        "nameKo": "인도네시아"
      }
    ]
  },
  {
    "id": "pavilion-2026-national-asian-culture-center",
    "slug": "national-asian-culture-center",
    "venue": "국립아시아문화전당",
    "nameKo": "국립아시아문화전당",
    "nameEn": "National Asian Culture Center",
    "address": "",
    "lat": 35.1467193,
    "lng": 126.9202542,
    "hours": "화, 목, 금, 일: 10:00-18:00 수, 토 10:00-20:00 (연장운영) 매주 월요일, 10월 6일 휴관 ※ 단, 월요일이 공휴일인 경우 정상운영 후 익일 휴관",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/national-asian-culture-center/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Taiwan@National Asian Culture Center",
    "pavilions": [
      {
        "name": "TAIWAN",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/taiwan/",
        "nameKo": "대만"
      }
    ]
  },
  {
    "id": "pavilion-2026-seeum",
    "slug": "seeum",
    "venue": "씨움",
    "nameKo": "씨움",
    "nameEn": "SEEUM",
    "address": "",
    "lat": 35.1406899,
    "lng": 126.9148918,
    "hours": "9/5, 18:00–21:00 9/6–9/12, 12:00–18:00 9/14–9/19, 9/21–9/29 12:00–18:00",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/seeum/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Stateless Mind I@SEEUM",
    "pavilions": [
      {
        "name": "STATELESS MIND",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/stateless-mind/",
        "nameKo": "무국적 정신 (Stateless Mind)"
      }
    ]
  },
  {
    "id": "pavilion-2026-yangnim-artium",
    "slug": "yangnim-artium",
    "venue": "양림아티움",
    "nameKo": "양림아티움",
    "nameEn": "Yangnim Artium",
    "address": "광주광역시 남구 천변좌로450번길 9",
    "lat": 35.1397395,
    "lng": 126.9171815,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/yangnim-artium/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "France@Youth Creation Center",
    "coordinateNote": "공식 지도에는 프랑스 파빌리온 Youth Creation Center로 표기됩니다. 공식 장소 상세의 프랑스 파빌리온 연결과 대조했습니다.",
    "pavilions": [
      {
        "name": "FRANCE",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/france/",
        "nameKo": "프랑스"
      }
    ]
  },
  {
    "id": "pavilion-2026-yangnim-cultural-spring",
    "slug": "yangnim-cultural-spring",
    "venue": "양림문화샘터",
    "nameKo": "양림문화샘터",
    "nameEn": "Yangnim Cultural Spring",
    "address": "",
    "lat": 35.1403817,
    "lng": 126.9153688,
    "hours": "10:00-17:30 (월요일, 9월 24일, 25일, 26일, 10월 9일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/yangnim-cultural-spring/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Asakusa@Yangnim Cultural Spring",
    "pavilions": [
      {
        "name": "ASAKUSA",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/asakusa/",
        "nameKo": "아사쿠사 (일본)"
      }
    ]
  },
  {
    "id": "pavilion-2026-yangnim-museum-of-art",
    "slug": "yangnim-museum-of-art",
    "venue": "양림미술관",
    "nameKo": "양림미술관",
    "nameEn": "Yangnim Museum of Art",
    "address": "",
    "lat": 35.1405902,
    "lng": 126.9128732,
    "hours": "10:00-18:00 (월요일 휴관)",
    "sourceUrl": "https://gwangjubiennalepavilion.org/2026/venues/yangnim-museum-of-art/",
    "checkedAt": "2026-09-06",
    "coordinateSourceName": "Uruguay@Yangnim Museum of Art (1F) ",
    "pavilions": [
      {
        "name": "PERU",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/peru/",
        "nameKo": "페루"
      },
      {
        "name": "URUGUAY",
        "sourceUrl": "https://gwangjubiennalepavilion.org/2026/pavilions/uruguay/",
        "nameKo": "우루과이"
      }
    ]
  }
];

/* ==========================================================================
   원당공인중개사사무소 — 홈페이지 스크립트 (app.js)
   --------------------------------------------------------------------------
   ▶ 1단계: 아래 SITE_CONFIG 값만 바꾸면 사무소 정보가 사이트 전체에 반영됩니다.
   ▶ 2단계: 구글 시트로 매물을 관리하려면 googleSheetCsvUrl 에 '웹에 게시된 CSV'
            주소를 붙여넣으면 됩니다. (자세한 방법: SHEETS_GUIDE.md)
            주소가 비어 있으면 예시 매물 없이 "등록된 매물을 준비 중" 안내가 표시됩니다.
            (예시 매물 데이터는 sample-listings.csv 를 구글 시트에 가져와 쓰세요.)
   ========================================================================== */

/* ───────────────────────── 1. 사무소 정보 설정 ───────────────────────── */
const SITE_CONFIG = {
  // 사무소 정보 (실제 정보)
  agencyName: "원당공인중개사사무소",
  shortName: "원당공인중개사사무소",
  representative: "한석구", // 대표 공인중개사 성명
  registrationNumber: "다34-1104", // 개설등록번호
  registrationOffice: "고양시 덕양구청", // 등록관청
  businessNumber: "", // 사업자등록번호 (입력 전까지 화면에서 숨김)

  // 연락처 · 위치
  phone: "031-965-4999", // 대표 전화 (전화 링크에 자동 반영)
  smsNumber: "010-3262-0146", // 문자 수신 휴대폰 번호 (비워 두면 문자 상담 카드·문자 버튼이 숨겨집니다)
  kakaoId: "", // 카카오톡 채널/ID (비워 두면 카카오톡 상담 카드가 숨겨집니다)
  email: "", // 이메일 (비워 두면 이메일 항목이 숨겨집니다)
  address: "경기도 고양시 덕양구 성사동 500-23", // 한 줄 주소 (지도 검색어에 사용)
  addressDetail: "경기도 고양시 덕양구 성사동 500-23, 윤빌딩 101호", // 상세 주소
  addressRegion: "경기도",
  addressLocality: "고양시 덕양구",
  streetAddress: "성사동 500-23, 윤빌딩 101호",
  postalCode: "10463",
  // 윤빌딩(성사동 500-23 / 도로명 마상로154번길 2) 건물 좌표
  geo: { lat: 37.65858, lng: 126.83927 },

  // 지도 (외부 API 키 없이 무료로 사용합니다)
  // 네이버 지도 / 카카오맵 버튼 주소. 비워 두면 주소·상호 기반 검색 링크로 자동 연결됩니다.
  // "{query}" 를 넣으면 검색어가 자동으로 치환됩니다. 예) "https://map.naver.com/p/search/{query}"
  naverMapUrl: "",
  kakaoMapUrl: "",
  // OpenStreetMap 지도 중심 좌표 (사무소 건물)
  mapCenter: { lat: 37.65858, lng: 126.83927 },

  // 영업시간
  hours: {
    open: "월~토 09:30 – 18:30",            // 영업시간 (상단바·히어로 카드·상담·사무소 정보)
    closed: "2번째 주 토요일 · 매주 일요일",     // 휴무 (짧은 표기, 히어로 카드)
    closedDetail: "매월 2번째 주 토요일, 매주 일요일" // 휴무 (상세 표기, 상담 카드·사무소 정보)
  },

  // 실제 홈페이지 주소 (GitHub Pages 배포 주소 — canonical, OG, JSON-LD 에 사용)
  siteUrl: "https://wondangrealestate.github.io/",

  // 구글 시트 연동: 「원당공인중개사사무소 매물관리 (법정표시양식)」 시트의 매물목록 탭 CSV 주소.
  // (시트 공유: 링크가 있는 모든 사람 보기 전용 — 시트를 고치면 홈페이지에 바로 반영됩니다.)
  googleSheetCsvUrl: "https://docs.google.com/spreadsheets/d/1Exutqklug51PzJQA0RTFlYzXt-WHkQek2dR0IxtkWvw/gviz/tq?tqx=out:csv&headers=1&sheet=%EB%A7%A4%EB%AC%BC%EB%AA%A9%EB%A1%9D"
};

/* ───────────────────────── 2. 공통 상수 ───────────────────────── */
const CATEGORIES = ["아파트", "빌라", "재개발", "상가", "원룸", "다가구·투룸", "오피스텔", "입주권·분양권", "LH·GH 전세", "상가주택", "단독주택", "토지"];
/* 시트에 예전 표기('다가구' 등)가 남아 있어도 새 카테고리 '다가구·투룸'으로 묶어서 표시 */
const CATEGORY_ALIASES = { "다가구": "다가구·투룸", "다가구투룸": "다가구·투룸", "다가구 투룸": "다가구·투룸", "투룸": "다가구·투룸" };
function normalizeCategory(raw) {
  const c = String(raw == null ? "" : raw).trim();
  return CATEGORY_ALIASES[c] || c;
}
const TRANSACTIONS = ["매매", "전세", "월세"];
const REGION_ALL = "전체 지역";
const REGION_ETC = "그 외 지역";
const REGIONS = ["성사동", "주교동", "원당역세권", REGION_ETC];

/* 재개발 구역 (표시 순서 고정) — 사업 단계는 구역별 진행 단계 안내 문구 */
const REDEV_ZONES = [
  { id: "원당2구역", label: "원당2구역", status: "관리처분인가" },
  { id: "원당6구역", label: "원당6구역", status: "민간재개발추진 / 공공재개발후보지" },
  { id: "원당7구역", label: "원당7구역", status: "민간재개발추진 / 공공재개발후보지" },
  { id: "원당3구역", label: "원당3구역", status: "가로주택 · 미래타운후보지" }
];
/* 시트 특징(태그)에 구역명이 아직 없어도 확정 매물이 정확히 분류되도록 하는 안전망 (시트 텍스트에 구역명이 있으면 그 값이 우선) */
const REDEV_ZONE_FALLBACK = {
  "WD-041": "원당3구역",
  "WD-042": "원당6구역",
  "WD-048": "원당6구역",
  "WD-058": "원당6구역",
  "WD-053": "원당7구역"
};

/* 입주권·분양권 소카테고리(고정 칩) — 사업/구역 안내 */
const RIGHTS_COMPLEXES = [
  { id: "고양더샵포레나", label: "고양더샵포레나", zone: "원당1구역" }
];
function rightsComplexById(id) {
  for (var i = 0; i < RIGHTS_COMPLEXES.length; i++) {
    if (RIGHTS_COMPLEXES[i].id === id) return RIGHTS_COMPLEXES[i];
  }
  return null;
}

/* 아파트 단지 선택 목록 — 성사동 30 · 주교동 29 (고정 순서)
   시트 '단지·구역' 표기(예: 장미 바동, 미도5차(1,2동) 1동, 임창(3동), 우림 102동)는
   normalizeComplexText · aptComplexMatchScore 로 정규화 매칭한다. */
const APT_COMPLEXES = [
  // 성사동 (30)
  { name: "e편한세상시티원당(주상복합)", district: "성사동" },
  { name: "개나리", district: "성사동" },
  { name: "더포레(도시형)", district: "성사동" },
  { name: "래미안휴레스트", district: "성사동" },
  { name: "명지캐럿86(주상복합)", district: "성사동" },
  { name: "미도5차(1,2동)", district: "성사동" },
  { name: "미도5차(3,5동)", district: "성사동" },
  { name: "미도6차", district: "성사동" },
  { name: "미도7차", district: "성사동" },
  { name: "미미", district: "성사동" },
  { name: "삼화그린", district: "성사동" },
  { name: "상목", district: "성사동" },
  { name: "서안", district: "성사동" },
  { name: "성사루체하임(도시형)", district: "성사동" },
  { name: "성사세띠앙(주상복합)", district: "성사동" },
  { name: "세현", district: "성사동" },
  { name: "신원당1단지동문", district: "성사동" },
  { name: "신원당2단지태영", district: "성사동" },
  { name: "신원당3단지동신", district: "성사동" },
  { name: "신원당5단지대명", district: "성사동" },
  { name: "신원당6단지태영", district: "성사동" },
  { name: "신원당7단지동신", district: "성사동" },
  { name: "신원당8단지삼보", district: "성사동" },
  { name: "신원당9단지태영", district: "성사동" },
  { name: "원당e편한세상", district: "성사동" },
  { name: "원당역롯데캐슬스카이엘", district: "성사동" },
  { name: "임창(1,2동)", district: "성사동" },
  { name: "임창(3동)", district: "성사동" },
  { name: "장미", district: "성사동" },
  { name: "하림이벨리지타운(주상복합)", district: "성사동" },
  // 주교동 (29)
  { name: "BK팰리스", district: "주교동" },
  { name: "거보플러스", district: "주교동" },
  { name: "경원아인스타워(주상복합)", district: "주교동" },
  { name: "고양더샵포레나", district: "주교동", aliases: ["더샵포레나", "원당1구역"] },
  { name: "고양원당줌시티(도시형)", district: "주교동" },
  { name: "고양주교세창짜임(주상복합)", district: "주교동" },
  { name: "나라블루팰리스", district: "주교동" },
  { name: "대동피렌체(주상복합)", district: "주교동" },
  { name: "더포레", district: "주교동" },
  { name: "더포레(도시형)", district: "주교동" },
  { name: "동원6차", district: "주교동" },
  { name: "미광", district: "주교동" },
  { name: "벽산", district: "주교동" },
  { name: "삼림2차", district: "주교동" },
  { name: "삼혜그린뷰(주상복합)", district: "주교동" },
  { name: "서초", district: "주교동" },
  { name: "성진힐스(주상복합)", district: "주교동" },
  { name: "스카이팰리스(주상복합)", district: "주교동" },
  { name: "신정베스트빌(602-15,주상복합)", district: "주교동" },
  { name: "신정베스트빌(608-3,주상복합)", district: "주교동" },
  { name: "영신", district: "주교동" },
  { name: "예중파크뷰", district: "주교동" },
  { name: "오익", district: "주교동" },
  { name: "우림", district: "주교동" },
  { name: "우분투포레스트(도시형)", district: "주교동" },
  { name: "우인아크리움빌", district: "주교동" },
  { name: "우진", district: "주교동" },
  { name: "임창", district: "주교동" },
  { name: "장미2차", district: "주교동" }
];
/* 시트 표기 차이 보정 (예: 시트 'BK펠리스' ↔ 목록 'BK팰리스') */
const COMPLEX_ALIASES = [["BK펠리스", "BK팰리스"]];

function normalizeComplexText(s) {
  let t = String(s == null ? "" : s).replace(/\s+/g, "").replace(/샾/g, "샵");
  COMPLEX_ALIASES.forEach(function (p) { t = t.split(p[0]).join(p[1]); });
  return t.toLowerCase();
}

/* 단지명 정규화 메타데이터(기본명·동 묶음·지번 숫자·별칭) 준비 */
(function prepareAptComplexes() {
  APT_COMPLEXES.forEach(function (c) {
    c._norm = normalizeComplexText(c.name);
    const pm = c.name.match(/^(.*?)\(([^()]*)\)$/);
    c._base = pm ? normalizeComplexText(pm[1]) : c._norm;
    const inner = pm ? pm[2] : "";
    c._dongs = [];
    const dongMatch = inner.match(/([\d,\s]+)동/);
    if (dongMatch) {
      dongMatch[1].split(",").forEach(function (d) {
        const n = parseInt(d, 10);
        if (!isNaN(n)) c._dongs.push(n);
      });
    }
    const rest = inner.replace(/[\d,\s]+동/g, "");
    const am = rest.match(/(\d{2,})/);
    c._addrNums = am ? [am[1]] : [];
    c._aliases = (c.aliases || []).map(function (a) { return normalizeComplexText(a); });
  });
})();

const ICONS = {
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.4"/></svg>',
  "아파트": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V6l8-3 8 3v15M2 21h20M9 21v-4h6v4"/><path d="M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01"/></svg>',
  "빌라": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V10l5-3v3l4-2.5V10l4-2.5V21M2 21h20"/><path d="M7 21v-5h3v5M14 21v-5h3v5"/><path d="M14 9h3v3"/></svg>',
  "재개발": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M6 21V8h6v13M12 11V4l7-2v19"/><path d="M8 11h2M8 14.5h2M8 18h2M15 6.5h2M15 10h2M15 13.5h2"/></svg>',
  "상가": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9 4.5 4h15L21 9M3 9h18M3 9v2a3 3 0 0 0 6 0V9M9 11a3 3 0 0 0 6 0V9M15 11a3 3 0 0 0 6 0V9"/><path d="M5 13v8h14v-8M10 21v-5h4v5"/></svg>',
  "원룸": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 3v18M15 12h.01M18 21v-1.5H6V21"/></svg>',
  "오피스텔": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4h12v17M3 21h18"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M9 16h2M13 16h2"/><path d="M12 4V2"/></svg>',
  "입주권·분양권": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V9l7-4 7 4v12M2 21h20"/><path d="M9 21v-5h4v5"/><circle cx="17.5" cy="15" r="3.2"/><path d="M17.5 13.3V15l1.2.8"/></svg>',
  "LH·GH 전세": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M4 21V10l6-4 6 4v11"/><path d="M9 21v-4h3v4"/><circle cx="17.5" cy="14.5" r="3"/><path d="M19.8 16.8 22 19M20.6 18.4l1.6-1.6"/></svg>',
  "상가주택": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V9l7-4 7 4v12"/><path d="M3 12h18M5 12l1.2-3h11.6L19 12"/><path d="M8 21v-4h3v4M14 21v-4h3v4"/></svg>',
  "다가구·투룸": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M4 21V7h16v14M4 11h16"/><path d="M7 7V4h10v3"/><path d="M8 21v-4h2v4M14 21v-4h2v4M9 14h.01M12 14h.01M15 14h.01"/></svg>',
  "단독주택": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/><path d="M17.5 4v3M3 20h18"/></svg>',
  "토지": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18M5 20 9 9h6l4 11"/><path d="M9 20v-4h6v4"/><path d="M12 9V3"/><path d="M12 5c1.8 0 3-.8 3.2-2-1.9 0-3 .7-3.2 2ZM12 5c-1.8 0-3-.8-3.2-2 1.9 0 3 .7 3.2 2Z"/></svg>'
};

/* 카드 상단 일러스트 (외부 이미지 없이 SVG 로 그려 저작권·로딩 문제 없음) */
function artWrap(inner) {
  return '<svg class="art" viewBox="0 0 400 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' + inner + "</svg>";
}
function artWins(x, y, cols, rows, w, h, gx, gy, op) {
  op = op == null ? 0.34 : op;
  let s = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      s += '<rect x="' + (x + c * (w + gx)) + '" y="' + (y + r * (h + gy)) + '" width="' + w + '" height="' + h + '" rx="1.2" fill="rgba(255,255,255,' + op + ')"/>';
    }
  }
  return s;
}

const CATEGORY_META = {
  "아파트": {
    key: "apt",
    blurb: "매매·전세·월세 시세와 학군, 교통 여건을 함께 살펴드립니다.",
    art: artWrap(
      '<circle cx="322" cy="42" r="24" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="36" y="66" width="56" height="114" rx="4" fill="rgba(255,255,255,.20)"/>' +
      artWins(46, 78, 2, 5, 12, 10, 12, 14, .30) +
      '<rect x="104" y="26" width="74" height="154" rx="4" fill="rgba(255,255,255,.30)"/>' +
      artWins(114, 40, 3, 6, 12, 10, 10, 12, .40) +
      '<rect x="194" y="84" width="56" height="96" rx="4" fill="rgba(255,255,255,.18)"/>' +
      artWins(204, 96, 2, 4, 12, 10, 12, 14, .30) +
      '<rect x="262" y="50" width="66" height="130" rx="4" fill="rgba(255,255,255,.26)"/>' +
      artWins(272, 64, 3, 5, 10, 10, 12, 14, .36) +
      '<rect x="338" y="98" width="44" height="82" rx="4" fill="rgba(255,255,255,.16)"/>' +
      artWins(348, 108, 1, 4, 12, 9, 0, 12, .28) +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "빌라": {
    key: "villa",
    blurb: "신축·주차·엘리베이터·반려동물 가능 여부까지 꼼꼼히 확인합니다.",
    art: artWrap(
      '<circle cx="54" cy="44" r="20" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="36" y="98" width="88" height="82" rx="3" fill="rgba(255,255,255,.24)"/>' +
      '<path d="M28 98 80 62 132 98Z" fill="rgba(255,255,255,.34)"/>' +
      artWins(48, 110, 3, 2, 12, 12, 12, 14, .32) +
      '<rect x="72" y="152" width="16" height="28" fill="rgba(255,255,255,.34)"/>' +
      '<rect x="140" y="88" width="100" height="92" rx="3" fill="rgba(255,255,255,.20)"/>' +
      '<path d="M132 88 190 46 248 88Z" fill="rgba(255,255,255,.30)"/>' +
      artWins(152, 100, 4, 2, 12, 12, 12, 14, .32) +
      '<rect x="232" y="146" width="16" height="34" fill="rgba(255,255,255,.30)"/>' +
      '<rect x="256" y="108" width="76" height="72" rx="3" fill="rgba(255,255,255,.26)"/>' +
      '<path d="M248 108 294 74 340 108Z" fill="rgba(255,255,255,.36)"/>' +
      artWins(266, 120, 3, 2, 10, 10, 10, 14, .34) +
      '<circle cx="368" cy="112" r="14" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="365" y="124" width="6" height="56" fill="rgba(255,255,255,.18)"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "재개발": {
    key: "redev",
    blurb: "성사동·주교동 재개발 구역의 권리관계와 보상 조건을 상담합니다.",
    art: artWrap(
      '<circle cx="336" cy="42" r="22" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="54" y="96" width="66" height="84" rx="2" fill="rgba(255,255,255,.18)"/>' +
      artWins(64, 106, 2, 3, 12, 10, 10, 14, .26) +
      '<rect x="136" y="58" width="58" height="122" rx="2" fill="rgba(255,255,255,.24)"/>' +
      artWins(146, 70, 2, 5, 12, 10, 10, 12, .32) +
      '<rect x="210" y="112" width="50" height="68" rx="2" fill="rgba(255,255,255,.16)"/>' +
      '<rect x="286" y="34" width="8" height="146" fill="rgba(255,255,255,.38)"/>' +
      '<rect x="190" y="34" width="170" height="7" rx="2" fill="rgba(255,255,255,.38)"/>' +
      '<path d="M204 34 286 62" stroke="rgba(255,255,255,.30)" stroke-width="3" fill="none"/>' +
      '<path d="M344 41v44" stroke="rgba(255,255,255,.32)" stroke-width="2"/>' +
      '<rect x="334" y="85" width="20" height="12" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<path d="M196 44v38" stroke="rgba(255,255,255,.32)" stroke-width="2"/>' +
      '<rect x="188" y="82" width="16" height="10" rx="2" fill="rgba(255,255,255,.28)"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "상가": {
    key: "store",
    blurb: "로데오거리·역세권 상권 분석과 임대수익 시뮬레이션을 도와드립니다.",
    art: artWrap(
      '<circle cx="56" cy="44" r="20" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="60" y="84" width="280" height="96" rx="3" fill="rgba(255,255,255,.20)"/>' +
      '<rect x="60" y="108" width="280" height="16" fill="rgba(255,255,255,.10)"/>' +
      '<path d="M56 86h288l-14-30H70Z" fill="rgba(255,255,255,.32)"/>' +
      '<path d="M92 56h24l-6 30H78Z" fill="rgba(255,255,255,.42)"/>' +
      '<path d="M140 56h24l-6 30h-32Z" fill="rgba(255,255,255,.42)"/>' +
      '<path d="M188 56h24l-6 30h-32Z" fill="rgba(255,255,255,.42)"/>' +
      '<path d="M236 56h24l-6 30h-32Z" fill="rgba(255,255,255,.42)"/>' +
      '<path d="M284 56h24l-6 30h-32Z" fill="rgba(255,255,255,.42)"/>' +
      '<rect x="78" y="118" width="130" height="62" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<rect x="88" y="128" width="110" height="42" rx="1" fill="rgba(255,255,255,.22)"/>' +
      '<rect x="226" y="120" width="44" height="60" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<circle cx="262" cy="150" r="2.6" fill="rgba(255,255,255,.7)"/>' +
      '<rect x="286" y="118" width="40" height="34" rx="2" fill="rgba(255,255,255,.28)"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "원룸": {
    key: "oneroom",
    blurb: "원당역 도보권 원룸·투룸, 신축·풀옵션 매물을 안내합니다.",
    art: artWrap(
      '<circle cx="332" cy="46" r="22" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="96" y="88" width="176" height="92" rx="3" fill="rgba(255,255,255,.22)"/>' +
      '<path d="M84 88 184 42 284 88Z" fill="rgba(255,255,255,.30)"/>' +
      '<rect x="116" y="108" width="68" height="54" rx="2" fill="rgba(255,255,255,.38)"/>' +
      '<path d="M150 108v54M116 135h68" stroke="rgba(255,255,255,.20)" stroke-width="2"/>' +
      '<rect x="212" y="116" width="40" height="64" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<circle cx="244" cy="150" r="2.6" fill="rgba(255,255,255,.7)"/>' +
      '<rect x="286" y="108" width="66" height="72" rx="3" fill="rgba(255,255,255,.16)"/>' +
      artWins(296, 118, 2, 2, 14, 12, 10, 16, .26) +
      '<circle cx="62" cy="142" r="20" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="59" y="152" width="6" height="28" fill="rgba(255,255,255,.20)"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "오피스텔": {
    key: "officetel",
    blurb: "수익형 임대 매물과 1인 가구 전세·월세 상담을 도와드립니다.",
    art: artWrap(
      '<circle cx="326" cy="40" r="22" fill="rgba(255,255,255,.14)"/>' +
      '<path d="M202 30V14" stroke="rgba(255,255,255,.40)" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="154" y="30" width="96" height="150" rx="4" fill="rgba(255,255,255,.30)"/>' +
      artWins(166, 44, 3, 5, 14, 10, 10, 12, .38) +
      '<rect x="110" y="74" width="44" height="106" rx="3" fill="rgba(255,255,255,.18)"/>' +
      artWins(118, 86, 2, 5, 10, 10, 8, 12, .26) +
      '<rect x="250" y="92" width="48" height="88" rx="3" fill="rgba(255,255,255,.20)"/>' +
      artWins(258, 102, 2, 4, 10, 10, 10, 14, .28) +
      '<rect x="184" y="146" width="36" height="34" rx="2" fill="rgba(255,255,255,.42)"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "입주권·분양권": {
    key: "rights",
    blurb: "성사동·주교동 재개발 입주권과 신축 분양권 매물을 안내합니다.",
    art: artWrap(
      '<circle cx="334" cy="44" r="22" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="150" y="62" width="110" height="118" rx="3" fill="rgba(255,255,255,.24)"/>' +
      artWins(164, 76, 3, 4, 14, 12, 10, 12, .34) +
      '<rect x="116" y="104" width="42" height="76" rx="3" fill="rgba(255,255,255,.18)"/>' +
      artWins(122, 114, 2, 3, 10, 10, 8, 12, .26) +
      '<rect x="264" y="120" width="44" height="60" rx="3" fill="rgba(255,255,255,.18)"/>' +
      artWins(272, 130, 2, 2, 10, 10, 8, 12, .26) +
      '<rect x="92" y="40" width="7" height="140" fill="rgba(255,255,255,.38)"/>' +
      '<rect x="92" y="40" width="58" height="6" rx="2" fill="rgba(255,255,255,.38)"/>' +
      '<path d="M144 44v34" stroke="rgba(255,255,255,.32)" stroke-width="2"/>' +
      '<rect x="134" y="76" width="20" height="10" rx="2" fill="rgba(229,184,75,.9)"/>' +
      '<circle cx="322" cy="106" r="13" fill="none" stroke="rgba(229,184,75,.85)" stroke-width="4"/>' +
      '<path d="M334 114l20 20M348 124l8-8" stroke="rgba(229,184,75,.8)" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "LH·GH 전세": {
    key: "lhgh",
    blurb: "LH공사·GH공사 전세임대(청년·신혼부부·일반) 매물과 신청 조건을 안내합니다.",
    art: artWrap(
      '<circle cx="330" cy="42" r="24" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="140" y="88" width="118" height="86" rx="3" fill="rgba(255,255,255,.24)"/>' +
      '<path d="M128 88 199 42 270 88Z" fill="rgba(255,255,255,.34)"/>' +
      artWins(154, 102, 3, 2, 16, 14, 12, 14, .34) +
      '<rect x="184" y="142" width="30" height="32" rx="2" fill="rgba(255,255,255,.42)"/>' +
      '<rect x="64" y="112" width="52" height="62" rx="3" fill="rgba(255,255,255,.16)"/>' +
      artWins(74, 122, 2, 2, 12, 11, 10, 12, .28) +
      '<circle cx="306" cy="112" r="17" fill="none" stroke="rgba(229,184,75,.95)" stroke-width="6"/>' +
      '<path d="M318 124l26 26M332 138l10-10M340 146l10-10" stroke="rgba(229,184,75,.9)" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "상가주택": {
    key: "house",
    blurb: "1층 상가와 위층 주거를 함께 갖춘 상가주택 매매·임대를 안내합니다.",
    art: artWrap(
      '<circle cx="332" cy="42" r="22" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="120" y="38" width="160" height="134" rx="3" fill="rgba(255,255,255,.24)"/>' +
      artWins(138, 54, 3, 2, 22, 16, 12, 14, .34) +
      '<rect x="138" y="112" width="124" height="48" rx="2" fill="rgba(255,255,255,.14)"/>' +
      '<path d="M112 112h176l-12-20H124Z" fill="rgba(255,255,255,.34)"/>' +
      '<path d="M132 92h18l-4 20h-18ZM170 92h18l-4 20h-18ZM208 92h18l-4 20h-18ZM246 92h18l-4 20h-18Z" fill="rgba(255,255,255,.44)"/>' +
      '<rect x="144" y="120" width="44" height="40" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<rect x="212" y="120" width="30" height="40" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<rect x="56" y="112" width="46" height="60" rx="3" fill="rgba(255,255,255,.16)"/>' +
      artWins(64, 122, 2, 2, 10, 10, 8, 12, .26) +
      '<rect x="310" y="126" width="44" height="46" rx="3" fill="rgba(255,255,255,.16)"/>' +
      artWins(318, 134, 2, 1, 10, 10, 8, 12, .26) +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "다가구·투룸": {
    key: "daga",
    blurb: "원룸·투룸부터 온가족까지, 다가구·투룸 매매·전세·월세를 안내합니다.",
    art: artWrap(
      '<circle cx="330" cy="44" r="22" fill="rgba(255,255,255,.14)"/>' +
      '<rect x="44" y="76" width="104" height="96" rx="3" fill="rgba(255,255,255,.20)"/>' +
      artWins(56, 88, 3, 1, 18, 12, 12, 10, .28) +
      '<rect x="56" y="116" width="22" height="56" rx="2" fill="rgba(255,255,255,.36)"/>' +
      '<rect x="92" y="116" width="22" height="56" rx="2" fill="rgba(255,255,255,.36)"/>' +
      '<rect x="150" y="42" width="110" height="130" rx="3" fill="rgba(255,255,255,.30)"/>' +
      artWins(164, 56, 3, 2, 18, 12, 12, 10, .38) +
      '<rect x="164" y="96" width="24" height="76" rx="2" fill="rgba(255,255,255,.40)"/>' +
      '<rect x="202" y="96" width="24" height="76" rx="2" fill="rgba(255,255,255,.40)"/>' +
      '<rect x="262" y="88" width="94" height="84" rx="3" fill="rgba(255,255,255,.22)"/>' +
      artWins(274, 98, 3, 1, 16, 12, 12, 10, .30) +
      '<rect x="274" y="122" width="22" height="50" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<rect x="308" y="122" width="22" height="50" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  },
  "단독주택": {
    key: "detached",
    blurb: "단독주택 매매·전세·월세, 대지·주차·정원까지 함께 살펴드립니다.",
    art: artWrap(
      '<circle cx="326" cy="40" r="22" fill="rgba(255,255,255,.14)"/>' +
      '<path d="M40 172v-52l74-52 74 52v52Z" fill="rgba(255,255,255,.26)"/>' +
      '<path d="M30 124 114 60l84 64" stroke="rgba(255,255,255,.42)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<rect x="66" y="126" width="22" height="22" rx="2" fill="rgba(255,255,255,.42)"/>' +
      '<rect x="140" y="126" width="22" height="22" rx="2" fill="rgba(255,255,255,.42)"/>' +
      '<rect x="103" y="136" width="24" height="36" rx="2" fill="rgba(255,255,255,.5)"/>' +
      '<rect x="196" y="46" width="14" height="28" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<path d="M232 172v-44l44-30 44 30v44Z" fill="rgba(255,255,255,.20)"/>' +
      '<path d="M224 132 276 96l52 36" stroke="rgba(255,255,255,.34)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<rect x="264" y="142" width="22" height="30" rx="2" fill="rgba(255,255,255,.34)"/>' +
      '<path d="M16 172h368" stroke="rgba(255,255,255,.22)" stroke-width="6" stroke-linecap="round"/>'
    )
  },
  "토지": {
    key: "land",
    blurb: "성사동·주교동 대지·나대지, 개발 계획과 입지를 함께 살펴드립니다.",
    art: artWrap(
      '<circle cx="330" cy="46" r="24" fill="rgba(255,255,255,.14)"/>' +
      '<path d="M20 152 120 96h160l100 56Z" fill="rgba(255,255,255,.18)"/>' +
      '<path d="M120 96h160l100 56H20Z" fill="rgba(255,255,255,.10)"/>' +
      '<path d="M120 96 20 152M280 96l100 56M120 96v56M200 96v56M280 96v56" stroke="rgba(255,255,255,.26)" stroke-width="2" fill="none"/>' +
      '<path d="M200 96V28" stroke="rgba(255,255,255,.42)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M200 30h74l-14 18 14 18h-74Z" fill="rgba(229,184,75,.9)"/>' +
      '<path d="M60 152v20M340 152v20M140 152v20M260 152v20" stroke="rgba(255,255,255,.34)" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="0" y="172" width="400" height="8" fill="rgba(255,255,255,.16)"/>'
    )
  }
};

/* ───────────────────────── 3. 매물 데이터 ─────────────────────────
   ※ REAL_LISTINGS: 사무소에서 실제로 확인한 매물(실매물)입니다.
      구글 시트(googleSheetCsvUrl)를 연결하기 전에도 이 목록이 그대로 홈페이지에 표시됩니다.
      구글 시트를 연결하면 시트의 매물로 교체되고, 시트 연결에 실패하면 이 목록을 보여줍니다.
      (예시 데이터가 필요하면 sample-listings.csv 를 구글 시트에 가져와 쓰세요. 홈페이지에는 표시되지 않습니다.) */
const REAL_LISTINGS = [
  {
    id: "WD-001",
    category: "아파트",
    transaction: "전세",
    title: "임창(3동) 3동·3층",
    price: 25000,                 // 전세 2억 5,000만원 (보증금 25,000만원)
    deposit: 0,
    rent: 0,
    premium: 0,
    loan: "없음",                  // 근저당·융자금: 없음(사용자 확인)
    location: "성사동",
    address: "경기도 고양시 덕양구 성사동 488-81 (도로명: 경기도 고양시 덕양구 호국로834번길 69)",
    buildingUse: "공동주택",
    area: 83.5,                   // 전용면적(㎡)
    supplyArea: 99.18,            // 공급면적(㎡) — 전용률 84%
    floor: "3층",
    totalFloors: 5,
    rooms: 3,
    baths: 2,
    tags: ["남향", "방3", "욕실2", "역세권", "LH전세", "GH전세"],
    description: [
      "[원당역 역세권·초학세권] 채광 좋은 남향 중간층, 방 3·화장실 2 전세 (LH·GH 전세대출 가능)",
      "",
      "1. 안정적인 전세 조건",
      "· 합리적 전세가: 보증금 2억 5,000만 원으로 인근 시세 대비 경쟁력 있는 조건입니다.",
      "· 기금 대출 가능: LH 및 GH 공사 전세자금대출이 가능한 매물입니다.",
      "· 입주 시기: 2027년 4월경 협의 입주 가능합니다.",
      "",
      "2. 채광과 실용성을 갖춘 내부 구조",
      "· 선호도 높은 중간층 남향: 중간층 배치와 남향 설계로 일조량이 풍부합니다. 엘리베이터는 없으나 이동이 수월한 층수입니다.",
      "· 여유로운 3룸 2욕실: 방 3개, 화장실 2개, 독립된 거실과 주방, 베란다가 별도로 구성되어 있습니다.",
      "· 깔끔한 실내 컨디션: 내부 관리가 잘 되어 있어 입주 시 별도의 수리 없이 쾌적하게 거주할 수 있습니다.",
      "",
      "3. 교통·교육·상권을 두루 갖춘 입지",
      "· 역세권 교통망: 지하철 3호선 원당역 도보 7분 거리로 서울 및 수도권 출퇴근이 편리합니다.",
      "· 학군: 성사초등학교 도보 3분 거리이며, 성사중·고등학교는 도보 10분 내외로 통학 여건이 양호합니다.",
      "· 생활 인프라: 각종 프랜차이즈가 입점한 성사혁신지구 도보 5분, 원당시장 및 원당 중심상권 도보 10분 거리이며, 성사체육공원도 도보 10분 내에 있어 산책과 여가를 즐기기 좋습니다."
    ].join("\n"),
    featured: false,
    status: "게시중",
    createdAt: "",
    photos: [],                   // 실제 사진 등록 전 — 카테고리 일러스트로 표시(실사진으로 가장하지 않음)
    direction: "남향",
    directionBase: "거실 기준",
    maintenanceFee: "50,000원",
    maintenanceType: "실비부과(관리규약 등)",
    maintenanceDetail: "공용관리비 월 5만원 수준 (사용량에 따라 부과, 전기·수도·가스·난방 별도)",
    totalParking: 13,
    parkingPerHousehold: 0.68,
    parkingAvailable: "가능",
    parking: "",
    approvalDate: "1995-03-16",
    moveInDate: "2027-04-01 (협의 가능)",
    heating: "개별난방 / 도시가스",
    violation: "해당없음",        // 건축물대장 위반건축물 여부: 해당 없음(사용자 확인)
    options: "",
    confirmDate: "2026-12-14",    // 확인매물 26.12.14.
    brokerageType: "",
    mapUrl: "https://place.map.kakao.com/26911492", // 카카오맵 「임창아파트」(호국로834번길 69)
    complexOrZone: "임창(3동)",
    extraCategories: ["LH·GH 전세"], // LH전세·GH전세 가능 — 'LH·GH 전세' 카테고리 필터에도 함께 노출
    entranceType: "계단식",
    households: "19세대(총 1개동)",
    floorAreaRatio: 135,
    coverageRatio: 29,
    builder: "이래종합건설 주식회사",
    lat: 37.65792,
    lng: 126.84289,
    isSample: false
  }
];

const SAMPLE_LISTINGS = [];

/* ───────────────────────── 4. 상태 변수 ───────────────────────── */
const state = { category: "전체", transaction: "전체", region: REGION_ALL, complex: "전체", query: "", sort: "recommended", selectedId: null, showAll: false, aptOpen: false, aptRegion: "전체", aptQuery: "", aptSort: "name" };
let listings = [];            // 현재 사이트에 표시할 매물 목록
let dataSource = "local";     // "local" | "sample" | "sheet" | "sheet-error" | "loading"
let lastTrigger = null;       // 모달을 닫을 때 포커스 복원용
let sheetRowCounter = 0;

/* ───────────────────────── 5. 유틸 함수 ───────────────────────── */
function $(sel, root) { return (root || document).querySelector(sel); }
function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

function esc(v) {
  return String(v == null ? "" : v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getPath(obj, path) {
  return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
}

/* 78000 → "7억 8,000만원" */
function formatManwon(value) {
  const v = Math.round(Number(value) || 0);
  if (v <= 0) return "0만원";
  const eok = Math.floor(v / 10000);
  const man = v % 10000;
  if (eok && man) return eok + "억 " + man.toLocaleString("ko-KR") + "만원";
  if (eok) return eok + "억원";
  return man.toLocaleString("ko-KR") + "만원";
}

/* ── 면적 단위 ㎡ ↔ 평 전환 (법정 표시 기준은 ㎡, 평은 환산 참고값) ───────────
   기본값 ㎡ · 사용자가 고른 단위는 localStorage(wondang-area-unit)에 저장 */
const AREA_UNIT_KEY = "wondang-area-unit";
const SQM_PER_PYEONG = 3.3058;
let areaUnit = "sqm";
try {
  if (window.localStorage && localStorage.getItem(AREA_UNIT_KEY) === "pyeong") areaUnit = "pyeong";
} catch (e) { /* 저장소 접근 불가 시 기본값 ㎡ */ }
function markAreaUnit() {
  try {
    if (typeof document !== "undefined" && document.documentElement) document.documentElement.setAttribute("data-area-unit", areaUnit);
  } catch (e) { /* 무시 */ }
}
markAreaUnit();

function isPyeongUnit() { return areaUnit === "pyeong"; }

function unitToggleHTML(extraClass) {
  const cls = "unit-toggle" + (extraClass ? " " + extraClass : "");
  const py = isPyeongUnit();
  return '<span class="' + cls + '" data-unit-toggle role="group" aria-label="면적 단위 ㎡·평 전환">' +
    '<span class="unit-toggle-label">면적</span>' +
    '<button type="button" class="unit-btn' + (py ? "" : " is-active") + '" data-unit="sqm" aria-pressed="' + (py ? "false" : "true") + '">㎡</button>' +
    '<button type="button" class="unit-btn' + (py ? " is-active" : "") + '" data-unit="pyeong" aria-pressed="' + (py ? "true" : "false") + '">평</button>' +
    "</span>";
}

/* 단지 정보 카드의 면적타입(전용면적 ㎡ 배열) → 단위별 문자열 */
function areaTypesText(list) {
  const arr = (Array.isArray(list) ? list : []).map(Number).filter(function (v) { return v > 0; });
  if (!arr.length) return "";
  const uniq = [];
  const seen = {};
  arr.forEach(function (v) {
    const k = Math.round(v);
    if (seen[k]) return;
    seen[k] = true;
    uniq.push(v);
  });
  /* 숫자와 단위 사이에서 줄이 바뀌지 않도록 word joiner(U+2060) 삽입 */
  const W = "\u2060";
  const sqmText = uniq.map(function (v) { return Math.round(v) + W + "㎡"; }).join(" · ");
  if (isPyeongUnit()) {
    const pyeongText = uniq.map(function (v) { return Math.round(v / SQM_PER_PYEONG) + W + "평"; }).join(" · ");
    return "전용 " + pyeongText + " (" + sqmText + ")";
  }
  return "전용 " + sqmText;
}

function formatArea(area) {
  const n = Number(area) || 0;
  if (!n) return "-";
  const W = "\u2060"; /* 숫자·단위 사이 줄바꿈 방지 (예: 83.5㎡ 가 두 줄로 찢어지지 않게) */
  const num = Number(n.toFixed(2)).toLocaleString("ko-KR");
  if (isPyeongUnit()) {
    const py = Number((n / SQM_PER_PYEONG).toFixed(1)).toLocaleString("ko-KR");
    return py + W + "평 (" + num + W + "㎡)";
  }
  const pyeong = Math.round(n / SQM_PER_PYEONG);
  return num + W + "㎡ (" + pyeong + W + "평)";
}

/* ── 공급면적 · 대지면적 분리 표시 ───────────────────────────────────────────
   시트의 기존 한 칸 '공급·대지면적'은 카테고리에 따라 뜻이 다르다.
   · 토지·상가주택·다가구·투룸·단독주택·재개발 → 그 값이 '대지면적'
   · 아파트·빌라·오피스텔·원룸·상가(계약면적)·입주권·LH·GH 전세 등 → '공급면적'
   시트에 별도 '대지면적' 열이 추가되면 그 값(landArea)을 우선 사용하고,
   설명 글에 '대지면적 248㎡'처럼 숫자가 명확히 적힌 경우도 대지면적으로 읽는다. */
const LAND_NATIVE_CATEGORIES = ["토지", "상가주택", "다가구·투룸", "단독주택", "재개발"];

function landAreaFromText(l) {
  const m = String((l && l.description) || "").match(/대지\s*면적\s*[:：]?\s*([\d,]+(?:\.\d+)?)\s*(㎡|m²|제곱미터|평)/);
  if (!m) return 0;
  const n = parseFloat(m[1].replace(/,/g, ""));
  if (!isFinite(n) || n <= 0) return 0;
  return /평/.test(m[2]) ? Number((n * SQM_PER_PYEONG).toFixed(2)) : n;
}

function effectiveLandArea(l) {
  if (!l) return 0;
  const explicit = Number(l.landArea) || 0;
  if (explicit > 0) return explicit;
  if (LAND_NATIVE_CATEGORIES.indexOf(l.category) !== -1) {
    const v = Number(l.supplyArea) || 0;
    if (v > 0) return v;
  }
  return landAreaFromText(l);
}

function effectiveSupplyArea(l) {
  if (!l) return 0;
  const v = Number(l.supplyArea) || 0;
  if (v <= 0) return 0;
  const explicit = Number(l.landArea) || 0;
  /* 대지면적 성격 카테고리에서 별도 대지면적 값이 없으면 '공급·대지면적' 칸 값은 대지면적으로만 쓴다 */
  if (LAND_NATIVE_CATEGORIES.indexOf(l.category) !== -1 && !(explicit > 0)) return 0;
  return v;
}

function supplyAreaLabel(l) {
  return l && l.category === "상가" ? "계약면적" : "공급면적";
}

/* 감정가·권리가·프리미엄: 숫자(만원) 또는 "협의"·"확인필요" 같은 자유 텍스트 모두 표시 */
function formatRedevMoney(v) {
  if (v == null || v === "") return "";
  if (typeof v === "number") return v > 0 ? formatManwon(v) : "";
  const s = String(v).trim();
  if (!s) return "";
  const digits = s.replace(/[,\s]/g, "");
  if (/^\d+(\.\d+)?$/.test(digits)) return formatManwon(parseFloat(digits));
  return s;
}

function syncUnitToggles() {
  document.querySelectorAll("[data-unit-toggle]").forEach(function (box) {
    box.querySelectorAll("[data-unit]").forEach(function (btn) {
      const on = btn.dataset.unit === areaUnit;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  });
}

function refreshAreaUnitViews() {
  // 매물 카드: 현재 그려진 카드 순서를 그대로 두고 면적 표기만 다시 그린다 (지도 재정렬 없음)
  const grid = $("#listing-grid");
  if (grid) {
    const byId = {};
    listings.forEach(function (l) { byId[l.id] = l; });
    const ids = Array.prototype.map.call(grid.querySelectorAll("[data-listing-id]"), function (el) { return el.dataset.listingId; });
    grid.innerHTML = ids.map(function (id) { return byId[id] ? cardHTML(byId[id]) : ""; }).join("");
  }
  // 상세 모달이 열려 있으면 열린 채로 다시 그린다
  const modal = $("#listing-modal");
  const content = $("#modal-content");
  if (modal && content && modal.open) {
    const l = listings.find(function (x) { return x.id === content.dataset.listingId; });
    if (l) {
      const scrollTop = content.scrollTop;
      content.innerHTML = modalHTML(l);
      applyConfig(content);
      renderModalAptSection();
      content.scrollTop = scrollTop;
    }
  }
  // 단지 정보 카드
  renderAptInfoCard();
  syncUnitToggles();
}

function setAreaUnit(unit) {
  const next = unit === "pyeong" ? "pyeong" : "sqm";
  if (next === areaUnit) { syncUnitToggles(); return; }
  areaUnit = next;
  try {
    if (window.localStorage) localStorage.setItem(AREA_UNIT_KEY, areaUnit);
  } catch (e) { /* 저장 실패해도 이번 화면에서는 적용 */ }
  markAreaUnit();
  refreshAreaUnitViews();
}

function txKey(tx) {
  if (tx === "매매") return "mae";
  if (tx === "전세") return "jeon";
  return "wol";
}

/* 단기임대는 사이트의 거래유형 탭(매매·전세·월세)에서 월세로 분류합니다. */
function effectiveTransaction(l) {
  return l.transaction === "단기임대" ? "월세" : l.transaction;
}

function priceParts(l) {
  if (effectiveTransaction(l) === "월세") {
    return {
      label: l.transaction === "단기임대" ? "단기임대" : "월세",
      main: "월 " + formatManwon(l.rent),
      sub: l.deposit > 0 ? "보증금 " + formatManwon(l.deposit) : "보증금 없음"
    };
  }
  return {
    label: l.transaction === "전세" ? "전세가" : "매매가",
    main: formatManwon(l.price),
    sub: ""
  };
}

function withFloorUnit(v) {
  const s = String(v || "").trim();
  if (!s) return "";
  return /층|저|중|고/.test(s) ? s : s + "층";
}

/* 해당층 + 총층수 → "12층 / 총 24층" (기존 "12층 / 24층" 표기도 그대로 유지) */
function floorText(l) {
  const f = withFloorUnit(l.floor);
  const total = l.totalFloors ? "총 " + l.totalFloors + "층" : "";
  if (f && total) return f + " / " + total;
  return f || total;
}

function specItems(l) {
  const items = [];
  const supply = effectiveSupplyArea(l);
  const land = effectiveLandArea(l);
  if (l.area) {
    items.push({ label: l.category === "재개발" && !l.rooms ? "대지" : "면적", val: formatArea(l.area) });
  } else if (supply) {
    items.push({ label: l.category === "재개발" ? "대지" : supplyAreaLabel(l), val: formatArea(supply) });
  } else if (land) {
    items.push({ label: "대지면적", val: formatArea(land) });
  }
  const fl = floorText(l);
  if (fl) {
    const isFloorLike = l.totalFloors || /층|지상/.test(String(l.floor || ""));
    items.push({ label: l.category === "재개발" && !isFloorLike ? "형태" : "층수", val: fl });
  }
  const bathLabel = l.baths > 0 ? String(l.baths) : (l.bathsText || "");
  if (l.rooms > 0) {
    items.push({ label: "구조", val: "방 " + l.rooms + " · 욕실 " + (bathLabel || 1) });
  } else if (l.roomsText) {
    /* 상가 등 방이 없는 매물: 방수 칸에 적힌 "방없음" 같은 자유 표기를 그대로 표시 */
    items.push({ label: "구조", val: l.roomsText + (bathLabel ? " · 욕실 " + bathLabel : "") });
  } else if (l.baths > 0) {
    items.push({ label: "구조", val: "욕실 " + l.baths });
  } else if (l.bathsText) {
    items.push({ label: "구조", val: "욕실 " + l.bathsText });
  }
  const premium = formatPremiumText(l.premium);
  if (premium) items.push({ label: "권리금", val: premium });
  return items;
}

/* 상세 모달 전용 정보 — 공인중개사법 제18조의2·시행령 제17조의2의 법정 표시사항 포함 (값이 있는 항목만 표시) */
function parkingText(l) {
  const parts = [];
  if (l.parkingAvailable) parts.push(l.parkingAvailable);
  if (l.totalParking != null && l.totalParking !== "") parts.push("총 " + l.totalParking + "대");
  if (l.parkingPerHousehold != null && l.parkingPerHousehold !== "") parts.push("세대당 " + l.parkingPerHousehold + "대");
  if (parts.length) return parts.join(" · ");
  return l.parking || "";
}

function maintenanceText(l) {
  const parts = [];
  if (l.maintenanceFee) parts.push(l.maintenanceFee);
  if (l.maintenanceType) parts.push(l.maintenanceType);
  return parts.join(" · ");
}

function prettyDateText(v) {
  const s = String(v || "").trim();
  if (!s) return "";
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(.*)$/);
  if (m) return m[1] + "." + ("0" + m[2]).slice(-2) + "." + ("0" + m[3]).slice(-2) + (m[4] || "");
  return s;
}

function detailSpecItems(l) {
  const items = [];
  const add = function (label, val, note) {
    const s = val == null ? "" : String(val).trim();
    if (s) items.push({ label: label, val: s, note: note ? String(note).trim() : "" });
  };
  if (l.complexOrZone) {
    const label = l.category === "아파트" ? "단지명" : (l.category === "재개발" ? "구역" : (l.category === "LH·GH 전세" ? "임대유형" : "구역·단지"));
    add(label, l.complexOrZone);
  }
  const redevZoneInfo = redevZoneOf(l) ? redevZoneById(redevZoneOf(l)) : null;
  if (redevZoneInfo) {
    add("재개발 구역", redevZoneInfo.label);
    add("사업 단계", redevZoneInfo.status);
  }
  add("소재지", l.address);
  /* 고양더샵포레나(원당1구역) — 기존 주택 철거 후 토지 상태 (2026-12-26 H님 요청) */
  if (isTheSharpForenaListing(l)) add("현재 지목 · 용도지역", "대지 · 제2종일반주거지역", "기존 주택 철거로 토지 상태");
  /* 고양더샵포레나 입주권 — 초기투자금 · 예상 추가분담금 (설명문 금액에서 자동 계산, 2026-12-26 H님 요청) */
  if (isTheSharpForenaListing(l)) {
    const forenaInv = parseTheSharpInitialInvestment(l);
    if (forenaInv) add("입주권 초기투자금", forenaMoneyValue(forenaInv.total), forenaInv.breakdown + " · 실제 금액은 납부 확인서·비례율·사업 진행에 따라 달라질 수 있음");
    const forenaExtra = parseTheSharpExtraContribution(l);
    if (forenaExtra) add("예상 추가분담금", forenaMoneyValue(forenaExtra.total), "조합원 분양가 " + calcComma(forenaExtra.memberPrice) + "원 - 권리가액 " + calcComma(forenaExtra.rights) + "원 · 비례율·사업 진행에 따라 달라질 수 있음");
  }
  add("건축물 용도", l.buildingUse);
  add("전용면적", l.area ? formatArea(l.area) : "");
  const supplyAreaVal = effectiveSupplyArea(l);
  const landAreaVal = effectiveLandArea(l);
  if (supplyAreaVal) add(supplyAreaLabel(l), formatArea(supplyAreaVal));
  if (landAreaVal) add("대지면적", formatArea(landAreaVal));
  /* 재개발·입주권(또는 값이 입력된 매물)의 감정가 · 권리가 · 프리미엄 (추측값 없음 — 시트에 값이 있을 때만 노출)
     입주권 전용 4항목 블록(modal-rights)이 표시되는 매물은 같은 값이 겹치지 않게 아래 항목을 뺀다 */
  const rightsDedicated = rightsPriceItems(l).length > 0;
  add("감정가", formatRedevMoney(l.appraisalPrice));
  add("권리가", formatRedevMoney(l.rightValue));
  if (!rightsDedicated) add("프리미엄", formatRedevMoney(l.premiumPrice));
  add("층수", floorText(l));
  add("방 수", l.rooms > 0 ? l.rooms + "개" : l.roomsText);
  add("욕실 수", l.baths > 0 ? l.baths + "개" : l.bathsText);
  add("방향", l.direction ? l.direction + (l.directionBase ? " (" + l.directionBase + ")" : "") : l.directionBase);
  add("관리비", maintenanceText(l));
  add("관리비 세부내역", l.maintenanceDetail);
  add("주차", parkingText(l));
  add("사용승인일", prettyDateText(l.approvalDate));
  add("입주가능일", prettyDateText(l.moveInDate));
  add("난방방식", l.heating);
  add("권리금", formatPremiumText(l.premium));
  if (!rightsDedicated) add("융자금", l.loan);
  add("위반건축물 여부", l.violation);
  add("옵션", l.options);
  add("현관구조", l.entranceType);
  add("세대수", l.households);
  add("용적률", l.floorAreaRatio ? l.floorAreaRatio + "%" : "");
  add("건폐율", l.coverageRatio ? l.coverageRatio + "%" : "");
  add("건설사", l.builder);
  add("매물확인일", prettyDateText(l.confirmDate));
  add("중개구분", l.brokerageType);
  return items;
}

/* 상세 모달 스펙: 기본 정보 + 법정 표시사항 전체 */
function modalSpecItems(l) {
  return [
    { label: "카테고리", val: categoryLabel(l) },
    { label: "거래 유형", val: l.transaction === "단기임대" ? "단기임대(월세)" : l.transaction },
    { label: "지역", val: l.location }
  ].concat(detailSpecItems(l));
}

function formatDate(value) {
  const m = String(value || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return "";
  return m[1] + "." + ("0" + m[2]).slice(-2) + "." + ("0" + m[3]).slice(-2);
}

function digitsOnly(v) { return String(v || "").replace(/\D/g, ""); }

function toIntlPhone(phone) {
  const d = digitsOnly(phone);
  if (!d) return "";
  if (d.charAt(0) === "0") {
    const rest = d.slice(1);
    const m = rest.match(/^(\d{1,2})(\d{3,4})(\d{4})$/);
    return "+82-" + (m ? m[1] + "-" + m[2] + "-" + m[3] : rest);
  }
  return "+" + d;
}

let toastTimer = null;
function showToast(message) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 2600);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) { /* 아래 대체 방법 실행 */ }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "0";
  ta.style.left = "0";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

/* ───────────────────────── 6. 설정값 반영 · SEO 동기화 ───────────────────────── */
function applyConfig(root) {
  root = root || document;

  $all("[data-config]", root).forEach(function (el) {
    const value = getPath(SITE_CONFIG, el.dataset.config);
    if (value !== undefined && value !== null && value !== "") el.textContent = String(value);
  });

  // 값이 비어 있는 설정 항목은 해당 영역을 숨깁니다 (예: 카카오톡 ID·이메일·사업자등록번호·문자 번호 미입력 시)
  $all("[data-hide-if-empty]", root).forEach(function (el) {
    const v = getPath(SITE_CONFIG, el.dataset.hideIfEmpty);
    el.hidden = !(v !== undefined && v !== null && String(v).trim() !== "");
  });

  const telHref = "tel:" + String(SITE_CONFIG.phone || "").replace(/\s+/g, "");
  $all('[data-link="tel"]', root).forEach(function (a) { a.setAttribute("href", telHref); });
  const smsDigits = digitsOnly(SITE_CONFIG.smsNumber);
  $all('[data-link="sms"]', root).forEach(function (a) {
    if (smsDigits) a.setAttribute("href", "sms:" + smsDigits);
    else a.removeAttribute("href");
  });
  // 문자 번호가 없을 때는 결과 화면의 전화 버튼이 대표 버튼이 되도록 합니다.
  const resultTelBtn = $("#result-tel", root);
  if (resultTelBtn) {
    resultTelBtn.classList.toggle("btn-primary", !smsDigits);
    resultTelBtn.classList.toggle("btn-outline", !!smsDigits);
  }
  const mail = String(SITE_CONFIG.email || "").trim();
  $all('[data-link="mailto"]', root).forEach(function (a) {
    if (mail) a.setAttribute("href", "mailto:" + mail);
    else a.removeAttribute("href");
  });

  // 지도 링크 (SITE_CONFIG.naverMapUrl / kakaoMapUrl, 비어 있으면 검색 링크로 자동 연결)
  const officeLinks = officeMapLinks();
  $all('[data-link="naver-map"]', root).forEach(function (a) { a.setAttribute("href", officeLinks.naver); });
  $all('[data-link="kakao-map"]', root).forEach(function (a) { a.setAttribute("href", officeLinks.kakao); });
  $all('[data-link="osm-map"]', root).forEach(function (a) { a.setAttribute("href", osmViewUrl()); });
  const osmFrame = $("#osm-map", root);
  if (osmFrame) {
    const src = osmEmbedUrl();
    if (osmFrame.getAttribute("src") !== src) osmFrame.setAttribute("src", src);
  }
}

function setMeta(selector, attr, value) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

function buildStructuredData() {
  const c = SITE_CONFIG;
  const base = (c.siteUrl || "").replace(/\/+$/, "");
  const data = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": base + "/#agency",
    name: c.agencyName,
    description: c.addressRegion + " " + c.addressLocality + " " + c.streetAddress + "·원당역 일대 아파트, 빌라, 재개발, 입주권·분양권, 상가, 원룸, 오피스텔, 상가주택, 다가구·투룸, 단독주택, 토지, LH공사·GH공사 전세임대 매매·전세·월세 중개 전문 " + c.agencyName + "입니다.",
    url: c.siteUrl,
    telephone: toIntlPhone(c.phone),
    image: base + "/images/og-image.jpg",
    priceRange: "₩₩",
    currenciesAccepted: "KRW",
    address: {
      "@type": "PostalAddress",
      streetAddress: c.streetAddress,
      addressLocality: c.addressLocality,
      addressRegion: c.addressRegion,
      postalCode: c.postalCode,
      addressCountry: "KR"
    },
    geo: { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng },
    hasMap: officeMapLinks().naver,
    areaServed: [
      { "@type": "Place", name: "성사동" },
      { "@type": "Place", name: "주교동" },
      { "@type": "Place", name: "원당역 일대" }
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:30",
        closes: "18:30",
        description: "매월 2번째 주 토요일 · 매주 일요일 휴무"
      }
    ],
    employee: { "@type": "Person", name: c.representative, jobTitle: "대표 공인중개사" },
    founder: { "@type": "Person", name: c.representative, jobTitle: "대표 공인중개사" },
    knowsAbout: ["아파트 매매", "아파트 전세", "빌라 매매", "재개발 투자", "입주권·분양권", "상가 임대", "원룸 월세", "오피스텔 매매", "LH공사·GH공사 전세임대", "상가주택", "다가구·투룸 임대", "단독주택", "토지 매매"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "원당역 일대 부동산 매물",
      itemListElement: CATEGORIES.map(function (cat) {
        return { "@type": "Offer", itemOffered: { "@type": "Service", name: (cat === "LH·GH 전세" ? "LH공사·GH공사 전세임대 중개" : cat + " 매매·전세·월세 중개") } };
      })
    }
  };
  if (c.shortName && c.shortName !== c.agencyName) data.alternateName = c.shortName;
  if (String(c.email || "").trim()) data.email = c.email;
  return data;
}

/* SITE_CONFIG 를 바꾸면 <title>, 메타 태그, JSON-LD 도 함께 갱신됩니다. */
function syncSeo() {
  const c = SITE_CONFIG;
  const base = (c.siteUrl || "").replace(/\/+$/, "");
  const title = "원당역 부동산 | 성사동·주교동 아파트·빌라·재개발·입주권·분양권·상가·원룸·오피스텔·상가주택·다가구·투룸·단독주택·토지·LH·GH 전세 매물 - " + c.agencyName;
  const desc = c.addressRegion + " " + c.addressLocality + " " + c.streetAddress + "·원당역 일대 부동산. 아파트, 빌라, 재개발, 입주권·분양권, 상가, 원룸, 오피스텔, 상가주택, 다가구·투룸, 단독주택, 토지, LH공사·GH공사 전세임대 매물을 한눈에 확인하고 공인중개사에게 바로 상담하세요. 원당역 도보 약 13분, " + c.agencyName + ".";

  document.title = title;
  setMeta('meta[name="description"]', "content", desc);
  setMeta('meta[property="og:site_name"]', "content", c.agencyName);
  setMeta('meta[property="og:title"]', "content", "원당역 부동산 | 성사동·주교동 매물 전문 - " + c.agencyName);
  setMeta('meta[property="og:description"]', "content", "아파트·빌라·재개발·입주권·분양권·상가·원룸·오피스텔·상가주택·다가구·투룸·단독주택·토지·LH·GH 전세까지. LH공사·GH공사 전세임대를 포함한 성사동·주교동·원당역 일대 매매·전세·월세 매물을 한눈에 확인하고 공인중개사에게 바로 상담하세요.");
  setMeta('meta[name="twitter:description"]', "content", "성사동·주교동·원당역 일대 아파트·빌라·재개발·입주권·분양권·상가·원룸·오피스텔·상가주택·다가구·투룸·단독주택·토지·LH·GH 전세 매물 검색 및 상담.");
  setMeta('meta[property="og:url"]', "content", c.siteUrl);
  setMeta('meta[property="og:image"]', "content", base + "/images/og-image.jpg");
  setMeta('meta[name="twitter:title"]', "content", "원당역 부동산 | 성사동·주교동 매물 전문");
  setMeta('meta[name="twitter:image"]', "content", base + "/images/og-image.jpg");
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute("href", c.siteUrl);

  const ld = $("#structured-data");
  if (ld) ld.textContent = JSON.stringify(buildStructuredData(), null, 2);
}

/* ───────────────────────── 7. CSV 파싱 (Google Sheets 대응) ───────────────────────── */
function parseCSV(text) {
  text = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cur = "";
  let inQuote = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuote) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; }
        else { inQuote = false; }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuote = true;
    } else if (ch === ",") {
      row.push(cur); cur = "";
    } else if (ch === "\r") {
      if (text[i + 1] !== "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    } else if (ch === "\n") {
      row.push(cur); rows.push(row); row = []; cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ""; }); });
}

function normalizeKey(s) {
  return String(s == null ? "" : s).toLowerCase().replace(/\(.*?\)/g, "").replace(/[\s_\-]/g, "").trim();
}

const HEADER_ALIASES = {
  id: ["id", "번호", "매물번호", "no", "코드"],
  visible: ["노출여부", "노출", "게시여부", "visible", "show", "display"],
  featured: ["추천", "대표", "featured", "추천매물"],
  category: ["카테고리", "category", "종류", "매물종류", "유형"],
  transaction: ["거래유형", "거래", "transaction", "transactiontype", "거래종류"],
  title: ["제목", "title", "매물명", "매물제목"],
  status: ["매물상태", "상태", "status", "게시상태"],
  location: ["지역", "법정동", "지역법정동", "동네", "위치", "location", "지역동"],
  address: ["소재지", "소재지상세", "상세주소", "도로명주소", "address", "addressdetail"],
  complexOrZone: ["단지·구역", "단지구역", "단지/구역", "단지명", "단지", "구역", "구역명", "단지및구역", "임대유형", "complexorzone", "complex", "zone"],
  buildingUse: ["건축물용도", "용도", "buildinguse", "use"],
  area: ["면적", "전용면적", "area", "면적㎡", "평수"],
  supplyArea: ["공급·대지면적", "공급면적", "계약면적", "supplyarea"],
  /* 시트에 별도 열을 추가하면 자동 인식: 대지면적 / 감정가 / 권리가 / 프리미엄(재개발) */
  landArea: ["대지면적", "대지", "토지면적", "landarea"],
  appraisalPrice: ["감정가", "감정평가액", "종전자산감정가", "appraisalprice", "appraisal"],
  rightValue: ["권리가", "권리가액", "rightvalue"],
  premiumPrice: ["프리미엄", "피", "p", "premiumprice", "redevpremium"],
  /* 입주권·분양권 전용 금액: 조합원 분양가 · 중도금 · 융자(이주비대출 등) — 프리미엄은 premiumPrice 재사용 */
  memberPrice: ["조합원분양가", "조합원분양가격", "조합분양가", "memberprice", "membersaleprice"],
  midPay: ["중도금", "납부중도금", "기납부중도금", "승계중도금", "중도금대출", "midpay", "middlepayment"],
  rightsLoan: ["융자", "입주권융자", "승계융자", "rightsloan"],
  price: ["매매가", "가격", "price", "매매가격", "전세가"],
  deposit: ["보증금", "deposit"],
  rent: ["월세", "rent", "monthly", "monthlyrent", "월세금액"],
  premium: ["권리금", "premium", "keymoney"],
  loan: ["융자금", "대출", "근저당", "loan"],
  floor: ["해당층", "층수", "층", "floor"],
  totalFloors: ["총층수", "총층", "totalfloors", "totalfloor", "건물층수"],
  rooms: ["방수", "방", "rooms", "room"],
  baths: ["욕실수", "욕실", "baths", "bath", "bathrooms"],
  direction: ["방향", "향", "direction", "facing"],
  directionBase: ["방향기준", "기준방향", "directionbase", "directionbasis"],
  maintenanceFee: ["관리비", "관리비월", "관리비용", "관리비금액", "maintenancefee", "maintenance"],
  maintenanceType: ["관리비부과방식", "부과방식", "maintenancetype", "maintenancebasis"],
  maintenanceDetail: ["관리비세부내역", "세부내역", "maintenancedetail", "maintenancebreakdown"],
  totalParking: ["총주차대수", "총주차", "totalparking"],
  parkingPerHousehold: ["세대당주차", "세대당주차대수", "parkingperhousehold", "parkingperunit"],
  parkingAvailable: ["주차가능여부", "주차가능", "parkingavailable"],
  parking: ["주차", "주차대수", "주차여부", "parking"],
  approvalDate: ["사용승인일", "사용검사일", "준공인가일", "사용승인일자", "approvaldate", "permitdate"],
  moveInDate: ["입주가능일", "입주일", "입주가능", "입주시기", "moveindate", "movein", "입주"],
  heating: ["난방방식", "난방", "연료", "heating", "heatingtype"],
  violation: ["위반건축물여부", "위반건축물", "violation", "illegalbuilding"],
  options: ["옵션", "options", "option"],
  tags: ["특징", "태그", "tags", "특징태그"],
  description: ["상세설명", "설명", "description", "상세", "비고", "매물특징·설명", "매물특징설명", "특징설명"],
  confirmDate: ["매물확인일", "확인일", "confirmdate", "verifieddate"],
  brokerageType: ["중개구분", "중개유형", "brokerage", "brokeragetype", "단독공동중개"],
  createdAt: ["등록일", "날짜", "createdat", "date", "등록일자"],
  photos: ["사진", "사진들", "사진url", "사진링크", "매물사진", "photos", "photo", "이미지", "이미지url", "images", "image"],
  mapUrl: ["지도", "지도링크", "지도url", "지도보기", "위치링크", "mapurl", "map"],
  extraCategories: ["추가카테고리", "중복카테고리", "추가노출카테고리", "extracategories", "extracategory"],
  entranceType: ["현관구조", "entrancetype", "entrance"],
  households: ["세대수", "households", "householdcount"],
  floorAreaRatio: ["용적률", "floorarearatio", "far"],
  coverageRatio: ["건폐율", "coverageratio", "bcratio"],
  builder: ["건설사", "시공사", "builder", "constructor"],
  lat: ["위도", "lat", "latitude", "y좌표"],
  lng: ["경도", "lng", "lon", "longitude", "x좌표"]
};

const HEADER_LOOKUP = (function () {
  const map = {};
  Object.keys(HEADER_ALIASES).forEach(function (canon) {
    HEADER_ALIASES[canon].forEach(function (alias) { map[normalizeKey(alias)] = canon; });
  });
  return map;
})();

/* "78000", "78,000", "7억 8,000만원" → 78000 (단위: 만원) */
function parsePriceNumber(raw) {
  if (raw == null) return 0;
  const s = String(raw).replace(/[,\s원₩]/g, "");
  if (!s) return 0;
  if (/억|만/.test(s)) {
    let total = 0;
    const eok = s.match(/([\d.]+)억/);
    if (eok) total += Math.round(parseFloat(eok[1]) * 10000);
    const man = s.match(/([\d.]+)만/);
    if (man) total += Math.round(parseFloat(man[1]));
    return total;
  }
  const n = Number(s);
  return isFinite(n) ? Math.round(n) : 0;
}

function parseDate(raw) {
  const s = String(raw || "").trim().replace(/[./]/g, "-");
  const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!m) return "";
  return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
}

/* 날짜가 아니면 자유 표기(예: "즉시입주", "2027년 1월 초순")를 그대로 유지합니다. */
function normalizeLooseDate(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^\d{5}$/.test(s)) {
    const n = parseInt(s, 10);
    if (n > 20000 && n < 80000) {
      const d = new Date(Date.UTC(1899, 11, 30) + n * 86400000);
      return d.toISOString().slice(0, 10);
    }
  }
  const iso = parseDate(s);
  if (iso) return iso;
  const m = s.match(/^(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
  if (m) return m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2);
  return s;
}

function parseMaybeNumber(raw) {
  const s = String(raw == null ? "" : raw).replace(/,/g, "").trim();
  if (!s) return null;
  const n = parseFloat(s.replace(/[^\d.+-]/g, ""));
  return isFinite(n) ? n : null;
}

/* 감정가·권리가·프리미엄: "15,000"·"1억 5,000만원" → 15000(만원), "협의"·"확인필요" → 글자 그대로 */
function parsePriceOrText(raw) {
  const s = String(raw == null ? "" : raw).replace(/\s+/g, " ").trim();
  if (!s) return "";
  const compact = s.replace(/[\s,]/g, "");
  if (/^\d+(\.\d+)?(만원|만|원)?$/.test(compact)) return parsePriceNumber(compact);
  if (/^[\d.억만원]+$/.test(compact) && /억|만/.test(compact)) return parsePriceNumber(compact);
  return s;
}

/* 관리비: "210000" → "210,000원" (원 단위), "21만원" 같은 자유 표기는 그대로 */
function formatWonText(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  const plain = s.replace(/,/g, "");
  if (/^\d+(\.\d+)?$/.test(plain)) return Math.round(Number(plain)).toLocaleString("ko-KR") + "원";
  return s;
}

/* 융자금: "3000" → "3,000만원" (만원 단위), 자유 표기는 그대로 */
function formatLoanText(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  const plain = s.replace(/,/g, "");
  if (/^\d+(\.\d+)?$/.test(plain)) return formatManwon(Number(plain));
  return s;
}

/* 권리금: "1000" → "1,000만원" (만원 단위), "권리금 협의"·"무권리" 같은 자유 표기는 그대로 유지 */
function formatPremiumText(raw) {
  if (typeof raw === "number") return raw > 0 ? formatManwon(raw) : "";
  const s = String(raw == null ? "" : raw).trim();
  if (!s) return "";
  const plain = s.replace(/,/g, "");
  if (/^\d+(\.\d+)?$/.test(plain)) {
    const n = Number(plain);
    return n > 0 ? formatManwon(n) : "";
  }
  return s;
}

function splitTags(raw) {
  return String(raw || "")
    .split(/[,/·|]/)
    .map(function (t) { return t.trim().replace(/^#/, ""); })
    .filter(Boolean)
    .slice(0, 8);
}

/* ── 사진 · 상세 정보 · 지도 보조 함수 ── */
function normalizePhotoUrl(url) {
  const s = String(url || "").trim().replace(/^["']|["']$/g, "");
  if (!s) return "";
  if (/^(javascript|vbscript):/i.test(s)) return "";
  if (/^data:image\//i.test(s)) return s;
  if (/^\/\//.test(s)) return "https:" + s;
  // 구글 드라이브 공유 링크 → 이미지 썸네일 주소로 자동 변환
  const drive = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([A-Za-z0-9_-]{10,})/);
  if (drive) return "https://drive.google.com/thumbnail?id=" + drive[1] + "&sz=w1600";
  if (/^https?:\/\//i.test(s)) return s;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) return s; // 상대 경로 (images/wd-014-1.jpg 등)
  return "";
}

function splitPhotos(raw) {
  return String(raw || "")
    .split(/[|,\n\r]+/)
    .map(normalizePhotoUrl)
    .filter(Boolean)
    .slice(0, 12);
}

function normalizePhotos(value) {
  if (Array.isArray(value)) {
    return value.map(normalizePhotoUrl).filter(Boolean).slice(0, 12);
  }
  return splitPhotos(value);
}

function normalizeMapUrl(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (/^\/\//.test(s)) return "https:" + s;
  if (/^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(s)) return "https://" + s;
  return "";
}

function isValidCoord(lat, lng) {
  return typeof lat === "number" && typeof lng === "number" && isFinite(lat) && isFinite(lng) &&
    Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);
}

/* 위도·경도가 없는 매물은 지역명 기준 대략 좌표로 배치 (성사동 · 주교동 · 원당역) */
const AREA_COORDS = [
  { keys: ["원당역"], lat: 37.6531, lng: 126.8430 },
  { keys: ["성사동"], lat: 37.6516, lng: 126.8452 },
  { keys: ["주교동"], lat: 37.6554, lng: 126.8398 }
];

function hashString(s) {
  let h = 0;
  const str = String(s || "");
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function listingCoords(l) {
  if (isValidCoord(l.lat, l.lng)) return { lat: l.lat, lng: l.lng };
  const loc = String(l.location || "");
  const match = AREA_COORDS.find(function (a) {
    return a.keys.some(function (k) { return loc.indexOf(k) !== -1; });
  });
  if (!match) return { lat: 37.6531, lng: 126.8430 };
  const h = hashString(String(l.id || l.title || "") + String(l.location || ""));
  const dLat = ((h % 13) - 6) * 0.00027;
  const dLng = ((Math.floor(h / 13) % 13) - 6) * 0.00033;
  return { lat: Number((match.lat + dLat).toFixed(5)), lng: Number((match.lng + dLng).toFixed(5)) };
}

/* 지도 핀 · 요약용 짧은 가격 (78500 → 7.85억, 월세는 500/55) */
function shortEok(value) {
  const v = Math.round(Number(value) || 0);
  if (v <= 0) return "0";
  if (v >= 10000) {
    const eok = Math.round(v / 100) / 100;
    return String(eok).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "") + "억";
  }
  return v.toLocaleString("ko-KR") + "만";
}

function pinPriceLabel(l) {
  if (effectiveTransaction(l) === "월세") {
    return (Number(l.deposit) || 0) + "/" + (Number(l.rent) || 0);
  }
  return shortEok(l.price);
}

function buildMapLink(customUrl, provider, query) {
  const encoded = encodeURIComponent(String(query || "").trim());
  let custom = String(customUrl || "").trim();
  if (custom) {
    custom = custom.replace(/\{query\}/g, encoded);
    if (!/^[a-z][a-z0-9+.-]*:/i.test(custom)) custom = "https://" + custom.replace(/^\/+/, "");
    return custom;
  }
  return provider === "naver"
    ? "https://map.naver.com/p/search/" + encoded
    : "https://map.kakao.com/?q=" + encoded;
}

function officeMapQuery() {
  // 주소(지번) + 상호로 검색합니다. 예) "경기도 고양시 덕양구 성사동 500-23 원당공인중개사사무소"
  const addr = String(SITE_CONFIG.address || SITE_CONFIG.addressDetail || "")
    .replace(/\(.*?\)/g, " ").replace(/,/g, " ").replace(/\s+/g, " ").trim();
  const name = SITE_CONFIG.agencyName || SITE_CONFIG.shortName || "";
  return (addr + " " + name).trim() || "원당역";
}

function officeMapLinks() {
  const q = officeMapQuery();
  return {
    naver: buildMapLink(SITE_CONFIG.naverMapUrl, "naver", q),
    kakao: buildMapLink(SITE_CONFIG.kakaoMapUrl, "kakao", q),
    query: q
  };
}

function listingShortTitle(title) {
  return String(title || "").split("·")[0].trim();
}

function listingMapQuery(l) {
  const addr = String(l.address || "").trim();
  if (addr) {
    if (/경기도|고양시/.test(addr)) return addr;
    return [SITE_CONFIG.addressRegion || "", SITE_CONFIG.addressLocality || "", addr].filter(Boolean).join(" ");
  }
  const region = [SITE_CONFIG.addressLocality || "고양시 덕양구", l.location || ""].filter(Boolean).join(" ");
  return (region + " " + listingShortTitle(l.title)).trim();
}

/* 지도 링크용 지역 라벨 — 동네 수준만 사용합니다. (상가 지번·정확한 건물명 금지) */
function listingMapLabel(l) {
  const loc = String(l.location || "").trim() || "원당역";
  return /일대$/.test(loc) ? loc : loc + " 일대";
}

/* WGS84 위도·경도 → Web Mercator 좌표 (네이버 지도 좌표 URL용) */
function toWebMercator(lat, lng) {
  const x = Number(lng) * 20037508.34 / 180;
  const y = Math.log(Math.tan((90 + Number(lat)) * Math.PI / 360)) / (Math.PI / 180) * 20037508.34 / 180;
  return { x: x.toFixed(2), y: y.toFixed(2) };
}

function listingMapLinks(l) {
  let naver, kakao, query = "", note = "";
  if (isValidCoord(l.lat, l.lng)) {
    // 매물의 대략 좌표(lat·lng)로 주변 지도를 엽니다. 링크에는 지역 라벨과 좌표만 들어갑니다.
    const label = listingMapLabel(l);
    const xy = toWebMercator(l.lat, l.lng);
    const enc = encodeURIComponent(label);
    naver = "https://map.naver.com/p/entry/address/" + xy.x + "," + xy.y + "," + enc + "?c=16.00,0,0,0,dh";
    kakao = "https://map.kakao.com/link/map/" + enc + "," + l.lat + "," + l.lng;
    note = "기준 위치: " + label + " (대략 좌표 기준)";
  } else {
    query = listingMapQuery(l);
    naver = buildMapLink("", "naver", query);
    kakao = buildMapLink("", "kakao", query);
    note = "검색어: " + query;
  }
  const custom = normalizeMapUrl(l.mapUrl);
  if (custom) {
    const isKakao = /kakaomap:/i.test(custom) || /(^https?:\/\/)?([\w-]+\.)*kakao(map)?\.(com|net)/i.test(custom);
    const isNaver = /^(nmap):/i.test(custom) || /(^https?:\/\/)?([\w-]+\.)*(naver\.(com|me))/i.test(custom);
    if (isKakao) kakao = custom;
    else if (isNaver) naver = custom;
    else { naver = custom; kakao = custom; }
    note += " · 매물에 지정된 지도 링크";
  }
  return { naver: naver, kakao: kakao, query: query, note: note, label: listingMapLabel(l) };
}

function osmCenter() {
  const c = SITE_CONFIG.mapCenter || SITE_CONFIG.geo || {};
  const lat = Number(c.lat);
  const lng = Number(c.lng);
  if (!isValidCoord(lat, lng)) return { lat: 37.6531, lng: 126.8430 };
  return { lat: lat, lng: lng };
}

function osmEmbedUrl() {
  const c = osmCenter();
  const dLat = 0.0041;
  const dLng = 0.0070;
  return "https://www.openstreetmap.org/export/embed.html?bbox=" +
    (c.lng - dLng).toFixed(4) + "%2C" + (c.lat - dLat).toFixed(4) + "%2C" +
    (c.lng + dLng).toFixed(4) + "%2C" + (c.lat + dLat).toFixed(4) +
    "&layer=mapnik&marker=" + c.lat.toFixed(4) + "%2C" + c.lng.toFixed(4);
}

function osmViewUrl() {
  const c = osmCenter();
  return "https://www.openstreetmap.org/?mlat=" + c.lat.toFixed(4) + "&mlon=" + c.lng.toFixed(4) +
    "#map=16/" + c.lat.toFixed(4) + "/" + c.lng.toFixed(4);
}

function mapSheetRow(raw) {
  const row = {};
  Object.keys(raw).forEach(function (k) {
    const canon = HEADER_LOOKUP[k];
    if (canon && row[canon] === undefined) row[canon] = String(raw[k] == null ? "" : raw[k]).trim();
  });

  // 노출여부 = N / 비노출 / 숨김 → 홈페이지에 표시하지 않음
  const visibleRaw = (row.visible || "").trim().toLowerCase();
  if (["n", "no", "false", "0", "비노출", "숨김", "노출안함", "삭제", "x", "×"].indexOf(visibleRaw) !== -1) return null;

  const title = (row.title || "").trim();
  if (!title) return null;

  const category = normalizeCategory(row.category);
  if (CATEGORIES.indexOf(category) === -1) return null;

  // 매물상태: 거래완료·숨김·비공개 행은 표시하지 않음 (공인중개사법상 거래 완료 매물 광고 금지)
  const statusRaw = (row.status || "").trim();
  const sNorm = statusRaw.toLowerCase();
  if (["숨김", "비공개", "hidden", "삭제", "노출안함", "비노출", "거래완료", "완료", "계약완료", "sold", "done", "closed"].indexOf(sNorm) !== -1) return null;
  const status = ["계약진행", "계약중", "진행중", "reserved", "pending"].indexOf(sNorm) !== -1 ? "계약진행" : "게시중";

  let transaction = (row.transaction || "").trim();
  if (transaction !== "단기임대" && TRANSACTIONS.indexOf(transaction) === -1) {
    if (parsePriceNumber(row.deposit) || parsePriceNumber(row.rent)) transaction = "월세";
    else if (parsePriceNumber(row.price)) transaction = "매매";
    else return null;
  }

  const featuredRaw = (row.featured || "").trim().toLowerCase();
  const featured = ["y", "yes", "true", "1", "예", "추천", "o", "○"].indexOf(featuredRaw) !== -1;

  let price = parsePriceNumber(row.price);
  let deposit = parsePriceNumber(row.deposit);
  const rent = parsePriceNumber(row.rent);
  // 전세는 '매매가' 또는 '보증금' 중 한 곳에 입력해도 전세가로 인식
  if (transaction === "전세" && !price && deposit) { price = deposit; deposit = 0; }

  const areaNum = parseFloat(String(row.area || "").replace(/[^\d.]/g, ""));
  const supplyAreaNum = parseMaybeNumber(row.supplyArea);
  const landAreaNum = parseMaybeNumber(row.landArea);
  const roomsRaw = String(row.rooms || "").trim();
  const roomsNum = parseInt(roomsRaw.replace(/[^\d]/g, ""), 10);
  const bathsRaw = String(row.baths || "").trim();
  const bathsNum = parseInt(bathsRaw.replace(/[^\d]/g, ""), 10);
  const totalFloorsNum = parseMaybeNumber(row.totalFloors);
  const totalParkingNum = parseMaybeNumber(row.totalParking);
  const parkingPerNum = parseMaybeNumber(row.parkingPerHousehold);
  const latNum = parseFloat(String(row.lat || "").replace(/[^\d.+-]/g, ""));
  const lngNum = parseFloat(String(row.lng || "").replace(/[^\d.+-]/g, ""));
  const floorAreaRatioNum = parseMaybeNumber(row.floorAreaRatio);
  const coverageRatioNum = parseMaybeNumber(row.coverageRatio);

  const address = (row.address || "").trim();
  let location = (row.location || "").trim();
  if (!location && address) {
    if (address.indexOf("성사동") !== -1) location = "성사동";
    else if (address.indexOf("주교동") !== -1) location = "주교동";
    else if (address.indexOf("원당역") !== -1) location = "원당역";
  }
  location = location || "원당역";

  sheetRowCounter += 1;
  return {
    id: (row.id || "").trim() || "SH-" + ("00" + sheetRowCounter).slice(-3),
    category: category,
    transaction: transaction,
    title: title,
    price: price,
    deposit: deposit,
    rent: rent,
    premium: formatLoanText(row.premium),
    loan: formatLoanText(row.loan),
    location: location,
    address: address,
    buildingUse: (row.buildingUse || "").trim(),
    area: isFinite(areaNum) ? areaNum : 0,
    supplyArea: supplyAreaNum || 0,
    landArea: landAreaNum || 0,
    appraisalPrice: parsePriceOrText(row.appraisalPrice),
    rightValue: parsePriceOrText(row.rightValue),
    premiumPrice: parsePriceOrText(row.premiumPrice),
    memberPrice: parsePriceOrText(row.memberPrice),
    midPay: parsePriceOrText(row.midPay),
    rightsLoan: parsePriceOrText(row.rightsLoan),
    floor: (row.floor || "").trim(),
    totalFloors: totalFloorsNum,
    rooms: isFinite(roomsNum) ? roomsNum : 0,
    roomsText: /^\d[\d,]*$/.test(roomsRaw) ? "" : roomsRaw,
    baths: isFinite(bathsNum) ? bathsNum : 0,
    bathsText: /^\d[\d,]*$/.test(bathsRaw) ? "" : bathsRaw,
    tags: splitTags(row.tags),
    description: (row.description || "").trim(),
    featured: featured,
    status: status,
    createdAt: parseDate(row.createdAt),
    photos: splitPhotos(row.photos),
    direction: (row.direction || "").trim(),
    directionBase: (row.directionBase || "").trim(),
    maintenanceFee: formatWonText(row.maintenanceFee),
    maintenanceType: (row.maintenanceType || "").trim(),
    maintenanceDetail: (row.maintenanceDetail || "").trim(),
    totalParking: totalParkingNum,
    parkingPerHousehold: parkingPerNum,
    parkingAvailable: (row.parkingAvailable || "").trim(),
    parking: (row.parking || "").trim(),
    approvalDate: normalizeLooseDate(row.approvalDate),
    moveInDate: (row.moveInDate || "").trim(),
    heating: (row.heating || "").trim(),
    violation: (row.violation || "").trim(),
    options: (row.options || "").trim(),
    confirmDate: normalizeLooseDate(row.confirmDate),
    brokerageType: (row.brokerageType || "").trim(),
    mapUrl: normalizeMapUrl(row.mapUrl),
    complexOrZone: (row.complexOrZone || "").trim(),
    extraCategories: splitExtraCategories(row.extraCategories),
    entranceType: (row.entranceType || "").trim(),
    households: (row.households || "").trim(),
    floorAreaRatio: floorAreaRatioNum,
    coverageRatio: coverageRatioNum,
    builder: (row.builder || "").trim(),
    lat: isFinite(latNum) ? latNum : null,
    lng: isFinite(lngNum) ? lngNum : null,
    isSample: false
  };
}

/* 추가카테고리(중복노출): "LH·GH 전세" 처럼 쉼표로 구분 — 카테고리 이름 안의 가운데점(·)은 자르지 않음 */
function splitExtraCategories(raw) {
  return String(raw || "")
    .split(/[,/|]+/)
    .map(function (s) { return normalizeCategory(s); })
    .filter(function (c, i, arr) { return CATEGORIES.indexOf(c) !== -1 && arr.indexOf(c) === i; });
}

function sheetRowsToHeaderObjects(rows) {
  const headers = rows[0].map(function (h) {
    const canon = HEADER_LOOKUP[normalizeKey(h)];
    return canon ? normalizeKey(canon) : normalizeKey(h);
  });
  const hasTitle = headers.indexOf("title") !== -1;
  const hasCategory = headers.indexOf("category") !== -1;
  if (!hasTitle || !hasCategory) {
    throw new Error("CSV 헤더에서 '제목'(title)과 '카테고리'(category) 컬럼을 찾을 수 없습니다.");
  }
  return rows.slice(1).map(function (r) {
    const obj = {};
    headers.forEach(function (h, i) { if (obj[h] === undefined) obj[h] = r[i] == null ? "" : r[i]; });
    return mapSheetRow(obj);
  }).filter(Boolean);
}

/* ───────────────────────── 8. 데이터 불러오기 ───────────────────────── */
function cloneListings(list, isSample) {
  return (list || []).map(function (l) {
    const copy = Object.assign({}, l);
    copy.tags = (l.tags || []).slice();
    copy.photos = (l.photos || []).slice();
    copy.extraCategories = (l.extraCategories || []).slice();
    copy.isSample = !!isSample;
    return copy;
  });
}

function cloneSamples() {
  return cloneListings(SAMPLE_LISTINGS, true);
}

function cloneRealListings() {
  return cloneListings(REAL_LISTINGS, false);
}

async function loadListings() {
  const url = String(SITE_CONFIG.googleSheetCsvUrl || "").trim();

  if (!url) {
    listings = cloneRealListings();
    dataSource = listings.length ? "local" : "sample";
  } else {
    dataSource = "loading";
    updateSourceBadge();
    try {
      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, 8000);
      const res = await fetch(url, { cache: "no-store", signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const text = await res.text();
      const rows = parseCSV(text);
      if (!rows.length) throw new Error("CSV 응답이 비어 있습니다.");
      sheetRowCounter = 0;
      const sheetListings = sheetRowsToHeaderObjects(rows);
      // 시트에 노출 매물이 있으면 시트 목록으로 교체, 없으면 기본 실매물(REAL_LISTINGS)을 유지
      listings = sheetListings.length ? sheetListings : cloneRealListings();
      dataSource = "sheet";
    } catch (err) {
      console.warn("[원당역 부동산] 구글 시트를 불러오지 못했습니다:", err);
      listings = cloneRealListings();
      dataSource = "sheet-error";
    }
  }

  updateSourceBadge();
  renderListings();
}

function updateSourceBadge() {
  const badge = $("#data-source-badge");
  const text = $("#data-source-text");
  if (!badge || !text) return;
  badge.dataset.state = dataSource;
  let label = "";
  if (dataSource === "loading") label = "매물을 불러오는 중…";
  else if (dataSource === "sheet") label = "구글 시트 연동됨 · 매물 " + listings.length + "건";
  else if (dataSource === "sheet-error") label = "구글 시트 연결 실패 · 기본 등록 매물 표시 중";
  else if (dataSource === "local") label = "등록 매물 " + listings.length + "건";
  else if (listings.length > 0) label = "샘플 데이터 표시 중 · 실제 매물 아님";
  text.textContent = label;
  // 표시할 샘플 매물이 없으면 배지를 숨깁니다.
  badge.hidden = !label;
}

/* ───────────────────────── 9. 필터 · 검색 · 정렬 ───────────────────────── */
function haystack(l) {
  const p = priceParts(l);
  const specs = specItems(l).map(function (s) { return s.val; }).join(" ");
  return [l.title, l.category, l.transaction, l.location, l.address, l.buildingUse, l.floor, l.totalFloors,
    (l.tags || []).join(" "), l.description, p.label, p.main, p.sub, specs,
    l.direction, l.directionBase, l.maintenanceFee, l.maintenanceType, l.maintenanceDetail,
    l.parking, l.parkingAvailable, l.totalParking, l.parkingPerHousehold, l.moveInDate,
    l.complexOrZone, l.heating, l.options, l.loan, l.violation, l.confirmDate, l.brokerageType]
    .join(" ").toLowerCase();
}

function matchesQuery(l) {
  const q = state.query.trim().toLowerCase();
  if (!q) return true;
  const hay = haystack(l);
  return q.split(/\s+/).every(function (term) { return hay.indexOf(term) !== -1; });
}

function matchesTransaction(l) {
  return state.transaction === "전체" || effectiveTransaction(l) === state.transaction;
}

function matchesCategory(l) {
  return state.category === "전체" || listingInCategory(l, state.category);
}

/* 카테고리 + 추가카테고리(중복노출) — 예: 아파트이면서 LH·GH 전세 필터에도 함께 노출 */
function listingCategories(l) {
  const cats = [l.category];
  (l.extraCategories || []).forEach(function (c) {
    if (CATEGORIES.indexOf(c) !== -1 && cats.indexOf(c) === -1) cats.push(c);
  });
  return cats;
}

function listingInCategory(l, cat) {
  return listingCategories(l).indexOf(cat) !== -1;
}

/* 성사동·주교동 외 지역 판별 — 지역(법정동) 칸이 채워져 있고 성사동·주교동이 아니면 '그 외 지역'.
   지역 칸이 비어 기본값 '원당역'으로 채워진 매물은 원당역 일대(성사·주교)로 보므로 제외한다.
   (주소에 다른 동이 적혀 있으면 그 동을 기준으로 판단) */
function isOtherRegionListing(l) {
  const loc = String(l.location || "").trim();
  const addr = String(l.address || "").trim();
  if (loc.indexOf("성사동") !== -1 || loc.indexOf("주교동") !== -1) return false;
  if (addr.indexOf("성사동") !== -1 || addr.indexOf("주교동") !== -1) return false;
  if (!loc && !addr) return false;
  if (!loc || /^원당역(세권|\s*일대)?$/.test(loc)) {
    // 지역 칸이 없거나 역 이름만 있는 경우: 주소에 다른 동이 있으면 그 지역
    const m = addr.match(/([가-힣]{1,6}동)/);
    return !!(m && m[1] !== "성사동" && m[1] !== "주교동");
  }
  return true;
}

/* 동네 분류: 지역명 + 원당역세권(역세권 태그·제목·원당역 위치) + 그 외 지역(성사·주교 외) */
function listingRegionTags(l) {
  const tags = [];
  const loc = String(l.location || "");
  if (loc) tags.push(loc);
  const station = loc.indexOf("원당역") !== -1 ||
    (l.tags || []).some(function (t) { return String(t).indexOf("역세권") !== -1; }) ||
    /원당역/.test(String(l.title || ""));
  if (station && tags.indexOf("원당역세권") === -1) tags.push("원당역세권");
  if (isOtherRegionListing(l) && tags.indexOf(REGION_ETC) === -1) tags.push(REGION_ETC);
  return tags;
}

function matchesRegion(l) {
  return state.region === REGION_ALL || listingRegionTags(l).indexOf(state.region) !== -1;
}

function complexValue(l) {
  return String(l.complexOrZone || "").trim();
}

/* 재개발 구역 판별 — ① 시트 텍스트(단지·구역·태그·추가카테고리·제목·설명)에 구역명이 있으면 그 값 우선,
   ② 없으면 확정 매물 안전망(REDEV_ZONE_FALLBACK) 사용 */
function redevZoneById(zoneId) {
  for (var i = 0; i < REDEV_ZONES.length; i++) {
    if (REDEV_ZONES[i].id === zoneId) return REDEV_ZONES[i];
  }
  return null;
}

function redevZoneFromText(l) {
  const hay = [l.complexOrZone, (l.tags || []).join(" "), (l.extraCategories || []).join(" "), l.title, l.description].join(" ");
  if (!hay) return "";
  for (var i = 0; i < REDEV_ZONES.length; i++) {
    if (hay.indexOf(REDEV_ZONES[i].id) !== -1) return REDEV_ZONES[i].id;
  }
  return "";
}

function redevZoneOf(l) {
  return redevZoneFromText(l) || REDEV_ZONE_FALLBACK[l.id] || "";
}

function matchesRedevZone(l, zoneId) {
  return redevZoneOf(l) === zoneId;
}

/* 입주권·분양권 중 '조합원 입주권' 매물 표기:
   시트 카테고리 값(드롭다운 고정 목록 '입주권·분양권')은 그대로 두고,
   특징(태그)에 '입주권'이 있거나 입주권 전용 금액(조합원 분양가·중도금·융자)이 입력된 매물은
   화면에 '입주권'으로만 표시한다. (다른 카테고리 매물에는 적용하지 않는다) */
function isOccupancyRights(l) {
  if (!l || l.category !== "입주권·분양권") return false;
  const tags = l.tags || [];
  for (var i = 0; i < tags.length; i++) {
    if (String(tags[i]).trim() === "입주권") return true;
  }
  return !!(l.memberPrice || l.midPay || l.rightsLoan);
}
function categoryLabel(l) {
  return isOccupancyRights(l) ? "입주권" : String((l && l.category) || "");
}

/* 입주권 전용 4항목(조합원 분양가·프리미엄·중도금·융자) — 값이 있는 입주권 매물에만 표시 */
function rightsPriceItems(l) {
  if (!l || l.category !== "입주권·분양권") return [];
  const items = [];
  const add = function (label, val) {
    const s = String(val == null ? "" : val).trim();
    if (s) items.push({ label: label, val: s });
  };
  add("조합원 분양가", formatRedevMoney(l.memberPrice));
  add("프리미엄", formatRedevMoney(l.premiumPrice));
  add("중도금", formatRedevMoney(l.midPay));
  add("융자", formatRedevMoney(l.rightsLoan));
  return items;
}
function modalRightsHTML(l) {
  const items = rightsPriceItems(l);
  if (!items.length) return "";
  return '<section class="modal-rights" aria-label="입주권 분양 조건">' +
    '<div class="modal-rights-grid">' +
      items.map(function (it) {
        return '<div class="modal-rights-card"><span class="modal-rights-label">' + esc(it.label) + '</span><strong class="modal-rights-val">' + esc(it.val) + '</strong></div>';
      }).join("") +
    '</div>' +
    '<p class="modal-rights-note">※ 중도금은 승계되는 중도금 대출 금액, 융자는 이주비대출 기준입니다.</p>' +
  '</section>';
}

/* 재개발 구역명은 카드·상세 배지(pill-zone)로 따로 보여주므로 #태그 목록에서는 뺀다 */
function listingTagsForDisplay(l) {
  return (l.tags || []).filter(function (t) {
    const s = String(t).trim();
    return !REDEV_ZONES.some(function (z) { return z.id === s; });
  });
}

/* ── 아파트 단지 매칭 ─────────────────────────────────────────────
   시트 '단지·구역' 값(예: 장미 바동·미도5차(1,2동) 1동·임창(3동)·우림 102동)을
   59개 단지 목록에 정규화 매칭한다.
   ① 공백 제거 · 샾→샵 · BK펠리스→BK팰리스 보정
   ② 단지명(전체/괄호 제외 기본명) 접두 매칭 + 동 번호 접미사로 (1,2동)/(3,5동) 구분
   ③ 지번 숫자(602/608)와 지역(성사동/주교동) 일치를 가점으로 반영 */
function aptComplexMatchScore(c, z, hay, loc) {
  let score = 0;
  const full = c._norm;
  const base = c._base;
  if (c._aliases && c._aliases.length && c._aliases.some(function (a) { return z.indexOf(a) !== -1 || hay.indexOf(a) !== -1; })) {
    score = 80;
  }
  if (!score) {
    if (z === full) score = 100;
    else if (full.length >= 2 && z.indexOf(full) === 0) score = 90;
    else if (base.length >= 2 && z.indexOf(base) === 0) {
      // '장미'가 '장미2차'에 붙지 않도록 기본명 바로 뒤가 '숫자+차'면 다른 단지명으로 본다.
      const next = z.charAt(base.length);
      const notSibling = !( /\d/.test(next) && z.charAt(base.length + 1) === "차" );
      if (notSibling) score = 70;
    } else if (base.length >= 3 && hay.indexOf(base) !== -1) {
      score = 40;
    }
  }
  if (!score) return 0;
  // 동 번호 접미사 구분: 예) '미도5차 2동' → 미도5차(1,2동), '미도5차 5동' → 미도5차(3,5동)
  if (c._dongs && c._dongs.length && z.indexOf(base) !== -1) {
    const after = z.slice(z.indexOf(base) + base.length);
    const dm = after.match(/^(\d+)동/);
    if (dm) {
      const dongNum = parseInt(dm[1], 10);
      if (c._dongs.indexOf(dongNum) !== -1) score += 14;
      else if (score <= 70) score -= 26;
    }
  }
  // 지번 숫자 구분: 예) 신정베스트빌(602-15)/(608-3)
  if (c._addrNums && c._addrNums.length && c._addrNums.some(function (n) { return hay.indexOf(n) !== -1; })) score += 12;
  // 같은 동네 단지를 우선한다.
  if (loc === c.district) score += 20;
  return score;
}

function aptComplexOf(l) {
  const z = normalizeComplexText(complexValue(l) + " " + l.title);
  const hay = normalizeComplexText([complexValue(l), l.title, l.address, (l.tags || []).join(" ")].join(" "));
  const loc = String(l.location || "").trim();
  let best = null;
  let bestScore = 0;
  APT_COMPLEXES.forEach(function (c) {
    const s = aptComplexMatchScore(c, z, hay, loc);
    if (s > bestScore || (s === bestScore && s > 0 && best && c._norm.length > best._norm.length)) {
      bestScore = s;
      best = c;
    }
  });
  return best && bestScore >= 40 ? best : null;
}

/* 목록(59개)에 없는 단지도 누락 없이 보이도록 시트 표기를 그대로 이름으로 쓴다. */
function aptComplexNameOf(l) {
  const c = aptComplexOf(l);
  if (c) return c.name;
  return complexValue(l) || "단지명 없음";
}

/* 목록(59개) + 시트에만 있는 기타 단지(있으면 하단에 자동 포함) */
function aptComplexList() {
  const extras = [];
  const seen = {};
  listings.forEach(function (l) {
    if (!listingInCategory(l, "아파트")) return;
    if (aptComplexOf(l)) return;
    const raw = complexValue(l) || "단지명 없음";
    const key = normalizeComplexText(raw) || "단지명 없음";
    if (seen[key]) return;
    seen[key] = true;
    const loc = String(l.location || "").trim();
    extras.push({
      name: raw,
      district: (loc === "성사동" || loc === "주교동") ? loc : "기타",
      _norm: key, _base: key, _dongs: [], _addrNums: [], _aliases: [], _extra: true
    });
  });
  extras.sort(function (a, b) { return a.name.localeCompare(b.name, "ko"); });
  return APT_COMPLEXES.concat(extras);
}

/* 입주권·분양권 매칭 — 샾↔샵 정규화 후 '고양더샵포레나' / '원당1구역' 이 어느 필드에 있어도 매칭 */
function normalizeRightsText(s) {
  return String(s || "").replace(/\s+/g, "").replace(/샾/g, "샵");
}

function matchesRightsComplex(l, value) {
  if (value === "전체") return true;
  const rc = rightsComplexById(value);
  if (!rc) return complexValue(l) === value;
  const hay = normalizeRightsText([complexValue(l), (l.tags || []).join(" "), (l.extraCategories || []).join(" "), l.title, l.description].join(" "));
  const names = [normalizeRightsText(rc.label), normalizeRightsText(rc.zone)];
  if (rc.label === "고양더샵포레나") names.push("더샵포레나");
  return names.some(function (n) { return n && hay.indexOf(n) !== -1; });
}

function matchesComplex(l) {
  if (state.complex === "전체") return true;
  if (state.category === "재개발") return matchesRedevZone(l, state.complex);
  if (state.category === "아파트") return aptComplexNameOf(l) === state.complex;
  if (state.category === "입주권·분양권") return matchesRightsComplex(l, state.complex);
  return complexValue(l) === state.complex;
}

function hasSubfilter(category) {
  return category === "아파트" || category === "재개발" || category === "입주권·분양권" || category === "LH·GH 전세";
}

function sortValue(l) {
  if (effectiveTransaction(l) === "월세") return (l.deposit || 0) + (l.rent || 0) * 100;
  return l.price || 0;
}

function sortListings(arr) {
  const list = arr.slice();
  if (state.sort === "latest") {
    list.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  } else if (state.sort === "price-asc") {
    list.sort(function (a, b) { return sortValue(a) - sortValue(b); });
  } else if (state.sort === "price-desc") {
    list.sort(function (a, b) { return sortValue(b) - sortValue(a); });
  } else {
    list.sort(function (a, b) {
      if (!!b.featured !== !!a.featured) return b.featured ? 1 : -1;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
  }
  return list;
}

function cardHTML(l) {
  const meta = CATEGORY_META[l.category];
  const price = priceParts(l);
  const specs = specItems(l);
  const photos = normalizePhotos(l.photos);
  const zoneId = redevZoneOf(l);
  const tagsForDisplay = listingTagsForDisplay(l);
  const selected = state.selectedId === l.id;
  const cls = "listing-card cat-" + meta.key + (l.status === "거래완료" ? " is-done" : "") + (l.isSample ? " is-sample" : "") + (selected ? " is-selected" : "");

  return '' +
    '<article class="' + cls + '" data-listing-id="' + esc(l.id) + '">' +
      '<div class="card-media" data-media>' +
        meta.art +
        (photos.length
          ? '<img class="card-photo" data-photo src="' + esc(photos[0]) + '" alt="' + esc(l.title) + ' 사진" decoding="async" onerror="this.classList.add(\'is-broken\');this.closest(\'[data-media]\').classList.add(\'photo-fallback\')">'
          : "") +
        '<div class="card-flags">' +
          (l.featured ? '<span class="flag flag-featured">추천</span>' : "") +
          (l.status === "계약진행" ? '<span class="flag flag-ing">계약진행</span>' : "") +
          (l.status === "거래완료" ? '<span class="flag flag-done">거래완료</span>' : "") +
        "</div>" +
        (l.isSample ? '<span class="flag-sample">샘플</span>' : "") +
        (photos.length > 1 ? '<span class="photo-count" aria-label="사진 ' + photos.length + '장">' + ICONS.camera + "<span>" + photos.length + "</span></span>" : "") +
        '<span class="card-loc">' + ICONS.pin + "<span>" + esc(l.location) + "</span></span>" +
      "</div>" +
      '<div class="card-body">' +
        '<div class="badge-row">' +
          '<span class="pill pill-cat">' + esc(categoryLabel(l)) + "</span>" +
          '<span class="pill pill-tx pill-tx-' + txKey(l.transaction) + '">' + esc(l.transaction) + "</span>" +
          (zoneId ? '<span class="pill pill-zone">' + esc(zoneId) + "</span>" : "") +
        "</div>" +
        '<h3 class="card-title">' + esc(l.title) + "</h3>" +
        '<div class="card-price">' +
          '<span class="price-label">' + price.label + "</span>" +
          '<strong class="price-main">' + price.main + "</strong>" +
          (price.sub ? '<span class="price-sub">' + price.sub + "</span>" : "") +
        "</div>" +
        '<ul class="card-specs">' +
          specs.map(function (s) { return "<li><span>" + s.label + "</span><strong>" + esc(s.val) + "</strong></li>"; }).join("") +
        "</ul>" +
        (tagsForDisplay.length
          ? '<div class="card-tags">' + tagsForDisplay.slice(0, 4).map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("") + "</div>"
          : "") +
        '<div class="card-foot">' +
          '<span class="card-date">' + cardDateText(l) + "</span>" +
          '<span class="card-more">상세보기 <span aria-hidden="true">→</span></span>' +
        "</div>" +
        '<button type="button" class="card-hit" data-open="' + esc(l.id) + '" aria-label="' + esc(l.title) + ' 상세 보기"></button>' +
      "</div>" +
    "</article>";
}

function cardDateText(l) {
  const bits = [];
  if (l.createdAt) bits.push(formatDate(l.createdAt) + " 등록");
  if (l.confirmDate) {
    const d = formatDate(l.confirmDate);
    bits.push("확인매물 " + (d ? d.slice(2) : l.confirmDate));
  }
  return bits.length ? bits.join(" · ") : "&nbsp;";
}

function renderCategoryTabs(counts) {
  const wrap = $("#category-tabs");
  if (!wrap) return;
  const hadFocus = wrap.contains(document.activeElement);
  const defs = ["전체"].concat(CATEGORIES);
  const showCounts = (counts["전체"] || 0) > 0;
  const BREAK_AFTER = ["재개발", "입주권·분양권"];
  wrap.innerHTML = defs.map(function (cat) {
    const active = state.category === cat;
    return '<button type="button" class="cat-tab' + (active ? " is-active" : "") + '" data-cat="' + esc(cat) + '" aria-pressed="' + active + '">' +
      esc(cat) + (showCounts ? '<span class="cat-count">' + (counts[cat] == null ? 0 : counts[cat]) + "</span>" : "") + "</button>" +
      (BREAK_AFTER.indexOf(cat) !== -1 ? '<span class="cat-break" aria-hidden="true"></span>' : "");
  }).join("");
  if (hadFocus) {
    const activeEl = wrap.querySelector(".is-active");
    if (activeEl) activeEl.focus({ preventScroll: true });
  }
}

function renderTransactionTabs(counts) {
  const wrap = $("#transaction-tabs");
  if (!wrap) return;
  const hadFocus = wrap.contains(document.activeElement);
  const defs = ["전체"].concat(TRANSACTIONS);
  const showCounts = (counts["전체"] || 0) > 0;
  wrap.innerHTML = defs.map(function (tx) {
    const active = state.transaction === tx;
    return '<button type="button" class="seg-btn' + (active ? " is-active" : "") + '" data-tx="' + esc(tx) + '" aria-pressed="' + active + '">' +
      esc(tx) + (showCounts ? '<span class="seg-count">' + (counts[tx] == null ? 0 : counts[tx]) + "</span>" : "") + "</button>";
  }).join("");
  if (hadFocus) {
    const activeEl = wrap.querySelector(".is-active");
    if (activeEl) activeEl.focus({ preventScroll: true });
  }
}

function renderQuickCats(totalCounts) {
  const wrap = $("#quick-cats");
  if (!wrap) return;
  wrap.innerHTML = CATEGORIES.map(function (cat) {
    const meta = CATEGORY_META[cat];
    const n = totalCounts[cat] == null ? 0 : totalCounts[cat];
    const sub = n > 0 ? n + "건" : "상담 가능";
    return '<button type="button" class="quick-cat" data-quick-cat="' + esc(cat) + '">' +
      '<span class="quick-icon cat-' + meta.key + '">' + ICONS[cat] + "</span>" +
      '<span class="quick-text"><strong>' + esc(cat) + "</strong><small>" + sub + "</small></span>" +
      '<span class="quick-arrow" aria-hidden="true">→</span>' +
      "</button>";
  }).join("");
}

function renderServiceCounts(totalCounts) {
  $all("[data-service-count]").forEach(function (el) {
    const cat = el.dataset.serviceCount;
    const n = totalCounts[cat] == null ? 0 : totalCounts[cat];
    el.textContent = n > 0 ? "매물 " + n + "건" : "상담 가능";
  });
}

function renderRegionTabs(counts) {
  const wrap = $("#region-tabs");
  if (!wrap) return;
  const hadFocus = wrap.contains(document.activeElement);
  const defs = [REGION_ALL].concat(REGIONS);
  const showCounts = (counts[REGION_ALL] || 0) > 0;
  wrap.innerHTML = defs.map(function (region) {
    const active = state.region === region;
    return '<button type="button" class="chip-tab region-chip' + (active ? " is-active" : "") + '" data-region="' + esc(region) + '" aria-pressed="' + active + '">' +
      (region === REGION_ALL ? "" : ICONS.pin) + "<span>" + esc(region) + "</span>" +
      (showCounts ? '<span class="chip-count">' + (counts[region] == null ? 0 : counts[region]) + "</span>" : "") + "</button>";
  }).join("");
  if (hadFocus) {
    const activeEl = wrap.querySelector(".is-active");
    if (activeEl) activeEl.focus({ preventScroll: true });
  }
}

function renderSubfilterTabs(options, total, label, allLabel) {
  const row = $("#subfilter-row");
  const wrap = $("#subfilter-tabs");
  const labelEl = $("#subfilter-label");
  if (!row || !wrap) return;
  if (!options) {
    row.hidden = true;
    wrap.innerHTML = "";
    return;
  }
  row.hidden = false;
  if (labelEl) labelEl.textContent = label;
  const hadFocus = wrap.contains(document.activeElement);
  const defs = [{ value: "전체", label: allLabel || ("전체 " + label), count: total }].concat(options);
  wrap.innerHTML = defs.map(function (o) {
    const active = state.complex === o.value;
    return '<button type="button" class="chip-tab subfilter-chip' + (active ? " is-active" : "") + '" data-complex="' + esc(o.value) + '" aria-pressed="' + active + '">' +
      esc(o.label) + '<span class="chip-count">' + o.count + "</span></button>";
  }).join("");
  if (hadFocus) {
    const activeEl = wrap.querySelector(".is-active");
    if (activeEl) activeEl.focus({ preventScroll: true });
  }
}

/* 재개발 구역 · 입주권 고양더샵포레나 선택 시 칩 바로 아래 한 줄 안내 바 */
function renderRedevZoneBar() {
  const bar = $("#redev-zone-bar");
  if (!bar) return;
  const isRedev = state.category === "재개발" && listings.length > 0;
  const rights = state.category === "입주권·분양권" && listings.length > 0 ? rightsComplexById(state.complex) : null;
  if (!isRedev && !rights) {
    bar.hidden = true;
    bar.innerHTML = "";
    bar.className = "redev-zone-bar";
    return;
  }
  bar.hidden = false;
  if (rights) {
    bar.className = "redev-zone-bar is-zone";
    bar.innerHTML = '<span class="redev-zone-name">' + esc(rights.label) + "</span>" +
      '<span class="redev-zone-sep" aria-hidden="true">·</span>' +
      '<span class="redev-zone-status">' + esc(rights.zone) + "</span>";
    return;
  }
  const zone = redevZoneById(state.complex);
  if (zone) {
    bar.className = "redev-zone-bar is-zone";
    bar.innerHTML = '<span class="redev-zone-name">' + esc(zone.label) + "</span>" +
      '<span class="redev-zone-sep" aria-hidden="true">·</span>' +
      '<span class="redev-zone-status">' + esc(zone.status) + "</span>";
  } else {
    bar.className = "redev-zone-bar is-all";
    bar.innerHTML = '<span class="redev-zone-hint">구역을 선택하면 해당 구역의 사업 단계와 매물을 볼 수 있습니다.</span>';
  }
}

/* ── 아파트 '단지 선택' 패널 (네이버 부동산 스타일) ───────────────────────
   거래유형별 실시간 집계는 현재 불러온 시트의 아파트 매물 전체를 기준으로 한다. */
function aptTxCountsByComplex() {
  const map = {};
  listings.forEach(function (l) {
    if (!listingInCategory(l, "아파트")) return;
    const name = aptComplexNameOf(l);
    if (!map[name]) map[name] = { "매매": 0, "전세": 0, "월세": 0, total: 0 };
    const tx = effectiveTransaction(l);
    if (tx === "매매" || tx === "전세" || tx === "월세") map[name][tx] += 1;
    map[name].total += 1;
  });
  return map;
}

function aptRowHTML(c, cc, active, showBadge) {
  const isAll = !!c.isAll;
  const badge = !isAll && showBadge && c.district ? '<span class="apt-row-badge">' + esc(c.district) + "</span>" : "";
  const meta = isAll
    ? "매매 " + cc["매매"] + " · 전세 " + cc["전세"] + " · 월세 " + cc["월세"]
    : '아파트 · 매매 ' + cc["매매"] + ' <span class="apt-row-bar" aria-hidden="true">|</span> 전세 ' + cc["전세"] + ' <span class="apt-row-bar" aria-hidden="true">|</span> 월세 ' + cc["월세"];
  return '<button type="button" class="apt-row' + (active ? " is-active" : "") + (isAll ? " is-all" : "") + '" data-apt-pick="' + esc(c.name) + '" data-apt-district="' + esc(c.district || "") + '" role="option" aria-selected="' + (active ? "true" : "false") + '">' +
    '<span class="apt-row-text">' +
      '<span class="apt-row-name">' + esc(c.name) + badge + "</span>" +
      '<span class="apt-row-meta">' + meta + "</span>" +
    "</span>" +
    (active ? '<span class="apt-row-check" aria-hidden="true">✓</span>' : "") +
    "</button>";
}

function aptComplexByName(name) {
  const all = aptComplexList();
  for (var i = 0; i < all.length; i++) {
    if (all[i].name === name) return all[i];
  }
  return null;
}

function renderAptPicker(show) {
  const row = $("#apt-picker-row");
  const panel = $("#apt-picker-panel");
  const backdrop = $("#apt-picker-backdrop");
  const btn = $("#apt-picker-btn");
  if (!row || !panel || !btn) return;
  if (!show) {
    row.hidden = true;
    panel.hidden = true;
    if (backdrop) backdrop.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    state.aptOpen = false;
    return;
  }
  row.hidden = false;

  if (["전체", "성사동", "주교동"].indexOf(state.aptRegion) === -1) state.aptRegion = "전체";

  const all = aptComplexList();
  const counts = aptTxCountsByComplex();
  const zero = { "매매": 0, "전세": 0, "월세": 0, total: 0 };

  const btnLabel = $("#apt-picker-btn-label");
  if (btnLabel) btnLabel.textContent = state.complex === "전체" ? "단지 선택" : state.complex;
  btn.setAttribute("aria-expanded", state.aptOpen ? "true" : "false");
  const clearBtn = $("#apt-picker-clear");
  if (clearBtn) clearBtn.hidden = state.complex === "전체";

  // 1) 지역 탭: 전체 (59) · 성사동 (30) · 주교동 (29)
  const regionWrap = $("#apt-region-tabs");
  if (regionWrap) {
    regionWrap.innerHTML = ["전체", "성사동", "주교동"].map(function (r) {
      const n = r === "전체" ? all.length : all.filter(function (c) { return c.district === r; }).length;
      const active = state.aptRegion === r;
      return '<button type="button" class="apt-region-tab' + (active ? " is-active" : "") + '" data-apt-region="' + esc(r) + '" aria-pressed="' + active + '">' +
        esc(r) + ' <span class="apt-region-count">(' + n + ")</span></button>";
    }).join("");
  }

  // 2) 정렬 토글
  $all("[data-apt-sort]").forEach(function (b) {
    const active = b.dataset.aptSort === state.aptSort;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-pressed", active ? "true" : "false");
  });

  // 3) 목록 — 지역 탭 + 단지명 검색
  const regionRows = all.filter(function (c) {
    return state.aptRegion === "전체" || c.district === state.aptRegion;
  });
  const q = normalizeComplexText(state.aptQuery);
  const filtered = regionRows.filter(function (c) {
    return !q || normalizeComplexText(c.name).indexOf(q) !== -1;
  });
  const sorted = filtered.slice();
  if (state.aptSort === "count") {
    sorted.sort(function (a, b) {
      const ca = (counts[a.name] || zero).total;
      const cb = (counts[b.name] || zero).total;
      return cb - ca || a.name.localeCompare(b.name, "ko");
    });
  } else {
    sorted.sort(function (a, b) { return a.name.localeCompare(b.name, "ko"); });
  }

  const regionTotals = { "매매": 0, "전세": 0, "월세": 0 };
  regionRows.forEach(function (c) {
    const cc = counts[c.name];
    if (!cc) return;
    regionTotals["매매"] += cc["매매"];
    regionTotals["전세"] += cc["전세"];
    regionTotals["월세"] += cc["월세"];
  });

  const list = $("#apt-list");
  if (list) {
    const showBadge = state.aptRegion === "전체";
    let html = aptRowHTML({ name: "전체 단지", district: "", isAll: true }, regionTotals, state.complex === "전체", false);
    if (!sorted.length) {
      html += '<p class="apt-list-empty">검색된 단지가 없습니다.</p>';
    } else {
      sorted.forEach(function (c) {
        html += aptRowHTML(c, counts[c.name] || zero, state.complex === c.name, showBadge);
      });
    }
    list.innerHTML = html;
  }

  panel.hidden = !state.aptOpen;
  if (backdrop) backdrop.hidden = !state.aptOpen;
  row.classList.toggle("is-open", !!state.aptOpen);
}

function hasActiveFilter() {
  return state.category !== "전체" || state.transaction !== "전체" || state.region !== REGION_ALL ||
    state.complex !== "전체" || state.query.trim() !== "";
}

function renderListings() {
  const grid = $("#listing-grid");
  const emptyState = $("#empty-state");
  const summary = $("#result-summary");
  const resetBtn = $("#reset-filters");
  const searchClear = $("#search-clear");
  const sampleNotice = $("#sample-notice");
  if (!grid) return;
  const noListings = listings.length === 0;
  const filtered = hasActiveFilter();
  const showList = filtered || state.showAll || noListings;

  // 서브필터는 아파트·재개발·입주권·LH·GH 전세 카테고리에서만 활성
  if (!hasSubfilter(state.category)) state.complex = "전체";

  // 카테고리 탭 숫자: 거래유형 + 검색어 + 지역 기준
  const baseForCats = listings.filter(function (l) { return matchesTransaction(l) && matchesQuery(l) && matchesRegion(l); });
  const catCounts = { "전체": baseForCats.length };
  CATEGORIES.forEach(function (cat) {
    catCounts[cat] = baseForCats.filter(function (l) { return listingInCategory(l, cat); }).length;
  });
  renderCategoryTabs(catCounts);

  // 단지별(아파트) · 구역별(재개발) 서브필터 칩: 목록에서 동적으로 생성
  if (hasSubfilter(state.category) && !noListings) {
    const baseForSub = listings.filter(function (l) {
      return matchesTransaction(l) && matchesQuery(l) && matchesRegion(l) && listingInCategory(l, state.category);
    });
    if (state.category === "재개발") {
      // 재개발은 고정 순서(전체 구역 → 원당2 → 원당6 → 원당7 → 원당3)로 노출하고 0건 구역도 선택 가능
      const options = REDEV_ZONES.map(function (z) {
        return { value: z.id, label: z.label, count: baseForSub.filter(function (l) { return matchesRedevZone(l, z.id); }).length };
      });
      if (state.complex !== "전체" && !redevZoneById(state.complex)) state.complex = "전체";
      renderSubfilterTabs(options, baseForSub.length, "구역");
      renderAptPicker(false);
    } else if (state.category === "아파트") {
      // 아파트는 수십 개 칩 대신 네이버 부동산 스타일 '단지 선택' 패널로 노출
      renderSubfilterTabs(null);
      const aptNames = {};
      aptComplexList().forEach(function (c) { aptNames[c.name] = true; });
      if (state.complex !== "전체" && !aptNames[state.complex]) state.complex = "전체";
      renderAptPicker(true);
    } else if (state.category === "입주권·분양권") {
      // 고정 소카테고리: 전체 구역·단지 + 고양더샵포레나(원당1구역). 0건 구역도 선택 가능
      const options = RIGHTS_COMPLEXES.map(function (rc) {
        return { value: rc.id, label: rc.label, count: baseForSub.filter(function (l) { return matchesRightsComplex(l, rc.id); }).length };
      });
      // 목록 외 입주권 단지가 시트에 추가되면 누락 없이 뒤에 자동 포함
      const extras = {};
      baseForSub.forEach(function (l) {
        const v = complexValue(l);
        if (!v) return;
        if (RIGHTS_COMPLEXES.some(function (rc) { return matchesRightsComplex(l, rc.id); })) return;
        extras[v] = (extras[v] || 0) + 1;
      });
      Object.keys(extras).sort(function (a, b) { return a.localeCompare(b, "ko"); }).forEach(function (k) {
        options.push({ value: k, label: k, count: extras[k] });
      });
      if (state.complex !== "전체" && !options.some(function (o) { return o.value === state.complex; })) state.complex = "전체";
      renderSubfilterTabs(options, baseForSub.length, "구역·단지", "전체 구역·단지");
      renderAptPicker(false);
    } else {
      const groups = {};
      baseForSub.forEach(function (l) {
        const v = complexValue(l);
        if (!v) return;
        groups[v] = (groups[v] || 0) + 1;
      });
      const options = Object.keys(groups).map(function (k) {
        return { value: k, label: k, count: groups[k] };
      }).sort(function (a, b) {
        return b.count - a.count || a.label.localeCompare(b.label, "ko");
      });
      if (state.complex !== "전체" && !groups[state.complex]) state.complex = "전체";
      renderSubfilterTabs(options, baseForSub.length, state.category === "LH·GH 전세" ? "임대유형" : "구역·단지");
      renderAptPicker(false);
    }
  } else {
    renderSubfilterTabs(null);
    renderAptPicker(false);
  }
  renderRedevZoneBar();

  // 거래유형 탭 숫자: 카테고리 + 검색어 + 지역 + 단지·구역
  const baseForTx = listings.filter(function (l) {
    return matchesCategory(l) && matchesQuery(l) && matchesRegion(l) && matchesComplex(l);
  });
  const txCounts = { "전체": baseForTx.length };
  TRANSACTIONS.forEach(function (tx) {
    txCounts[tx] = baseForTx.filter(function (l) { return effectiveTransaction(l) === tx; }).length;
  });
  renderTransactionTabs(txCounts);

  // 동네 칩 숫자: 카테고리 + 거래유형 + 검색어 + 단지·구역
  const baseForRegions = listings.filter(function (l) {
    return matchesCategory(l) && matchesTransaction(l) && matchesQuery(l) && matchesComplex(l);
  });
  const regionCounts = {};
  regionCounts[REGION_ALL] = baseForRegions.length;
  REGIONS.forEach(function (region) {
    regionCounts[region] = baseForRegions.filter(function (l) { return listingRegionTags(l).indexOf(region) !== -1; }).length;
  });
  renderRegionTabs(regionCounts);

  // 카테고리 탭
  let visible = listings.filter(function (l) {
    return matchesTransaction(l) && matchesCategory(l) && matchesQuery(l) && matchesRegion(l) && matchesComplex(l);
  });
  visible = sortListings(visible);

  if (state.selectedId && !visible.some(function (l) { return l.id === state.selectedId; })) state.selectedId = null;

  grid.innerHTML = visible.map(cardHTML).join("");
  grid.hidden = !showList || visible.length === 0;
  if (emptyState) emptyState.hidden = !showList || visible.length !== 0;
  const emptyPrep = $("#empty-prep");
  const emptyFilter = $("#empty-filter");
  if (emptyPrep) emptyPrep.hidden = !(showList && visible.length === 0 && noListings);
  if (emptyFilter) emptyFilter.hidden = !(showList && visible.length === 0 && !noListings);

  // 재개발 구역 / 입주권 고양더샵포레나에 등록된 매물이 아예 없으면 맞춤 빈 상태 문구를 보여준다.
  const emptyTitle = $("#empty-filter-title");
  const emptyDesc = $("#empty-filter-desc");
  const activeZone = state.category === "재개발" ? redevZoneById(state.complex) : null;
  const activeRights = state.category === "입주권·분양권" ? rightsComplexById(state.complex) : null;
  if (emptyTitle && emptyDesc) {
    const zoneHasAny = activeZone ? listings.some(function (l) {
      return listingInCategory(l, "재개발") && matchesRedevZone(l, activeZone.id);
    }) : true;
    const rightsHasAny = activeRights ? listings.some(function (l) {
      return listingInCategory(l, "입주권·분양권") && matchesRightsComplex(l, activeRights.id);
    }) : true;
    const etcHasAny = listings.some(function (l) { return isOtherRegionListing(l); });
    if (state.region === REGION_ETC && !etcHasAny) {
      emptyTitle.textContent = "현재 등록된 그 외 지역 매물이 없습니다";
      emptyDesc.textContent = "성사동·주교동 외 지역 매물은 전화/문자로 상담 가능합니다.";
    } else if (activeRights && !rightsHasAny) {
      emptyTitle.textContent = "현재 등록된 고양더샵포레나(원당1구역) 매물은 준비 중입니다";
      emptyDesc.textContent = "전화/문자로 상담 가능합니다.";
    } else if (activeZone && !zoneHasAny) {
      emptyTitle.textContent = "현재 등록된 " + activeZone.label + " 매물은 준비 중입니다";
      emptyDesc.textContent = "전화/문자로 상담 가능합니다.";
    } else if (state.category === "단독주택" && !listings.some(function (l) { return listingInCategory(l, "단독주택"); })) {
      emptyTitle.textContent = "현재 등록된 단독주택 매물은 준비 중입니다";
      emptyDesc.textContent = "전화/문자로 상담 가능합니다.";
    } else {
      emptyTitle.textContent = "조건에 맞는 매물이 없습니다";
      emptyDesc.textContent = "검색어나 필터를 바꿔 다시 찾아보세요. 원하시는 조건을 남겨주시면 맞춤 매물을 찾아드립니다.";
    }
  }

  // 초기(검색 전)에는 매물 목록을 숨기고 필터·지도만 보여준다. 검색·필터 선택·"전체 매물 보기" 시 펼침.
  const layout = $("#explorer-layout");
  const wasCollapsed = layout ? layout.classList.contains("is-list-collapsed") : null;
  const collapsedNow = !showList;
  if (layout) layout.classList.toggle("is-list-collapsed", collapsedNow);
  const gate = $("#list-gate");
  if (gate) {
    const gateExpanded = state.showAll && !filtered && !noListings;
    gate.hidden = filtered || noListings;
    gate.dataset.mode = gateExpanded ? "expanded" : "collapsed";
    const gateText = $("#list-gate-text");
    const gateBtn = $("#list-gate-btn");
    if (gateText) gateText.textContent = gateExpanded
      ? "전체 매물 " + listings.length + "건을 모두 표시하고 있습니다."
      : "원하는 조건을 선택하거나 검색하면 매물 목록이 나타납니다.";
    if (gateBtn) gateBtn.textContent = gateExpanded ? "목록 접기" : "전체 매물 " + listings.length + "건 보기";
  }
  if (summary) {
    if (noListings) summary.innerHTML = "등록된 매물을 <strong>준비 중</strong>입니다";
    else summary.innerHTML = filtered
      ? "전체 <strong>" + listings.length + "</strong>건 중 <strong>" + visible.length + "</strong>건 표시"
      : "전체 매물 <strong>" + listings.length + "</strong>건";
  }
  if (resetBtn) resetBtn.hidden = !filtered || noListings;
  if (searchClear) searchClear.hidden = state.query === "";

  // 지도 핀도 동일한 필터 결과로 동기화 (지도도 필터 결과에 맞춰 범위를 다시 잡음)
  renderListingMap(visible, { fit: true });
  if (wasCollapsed !== null && wasCollapsed !== collapsedNow && leafletStatus === "ready" && listingMap) {
    // 접힘(지도 1열) ↔ 펼침(지도+목록 2열) 전환 시 지도 크기가 바뀌므로 핀 묶음·범위를 다시 계산
    requestAnimationFrame(function () {
      if (!listingMap) return;
      listingMap.invalidateSize();
      updateLeafletMarkers(lastMapLocs, { fit: true });
    });
  }
  const mapHint = $("#map-hint-text");
  if (mapHint) {
    mapHint.textContent = noListings
      ? "현재 등록된 매물이 없어 사무소 위치를 표시합니다. 실제 매물이 등록되면 지도에 함께 표시됩니다."
      : "핀을 누르면 매물 상세가 열리고, 필터를 바꾸면 지도와 목록이 함께 동기화됩니다.";
  }

  // 전체 기준 카운트 (히어로 통계 · 카테고리 바로가기 · 전문분야 카드)
  const totalCounts = {};
  CATEGORIES.forEach(function (cat) {
    totalCounts[cat] = listings.filter(function (l) { return listingInCategory(l, cat); }).length;
  });
  const statTotal = $("#stat-total");
  const statLabel = $("#stat-total-label");
  if (statTotal) statTotal.textContent = listings.length > 0 ? String(listings.length) : "성사·주교";
  if (statLabel) statLabel.textContent = listings.length > 0 ? "등록 매물" : "전문 지역";
  renderQuickCats(totalCounts);
  renderServiceCounts(totalCounts);

  // 샘플 매물이 실제로 표시될 때만 샘플 안내 문구를 보여줍니다.
  if (sampleNotice) sampleNotice.hidden = !(dataSource !== "sheet" && listings.some(function (l) { return l.isSample; }));

  // 아파트 단지 선택 시 '단지 정보 카드' 갱신
  renderAptInfoCard();
}

/* ── 재개발 구역 사업 정보 카드 (원당2구역) ──────────────────────────────────
   고양시 고시 제2026-138호(2026.5.12. 관리처분계획 인가)와 조합 안내 자료 기준.
   아파트 단지 정보 카드(#apt-info-card)의 도면 탭·확대 라이트박스를 그대로 쓴다. */
const REDEV2_COMPLEX = { name: "원당2구역", district: "재개발", redev: true };
const REDEV2_EST_NOTE = "조합원 분양가는 평균 평당 단가 1,850만원 기준 추정치이며, 실제 분양가·사업 일정은 조합 고지 및 실시설계 과정에서 변경될 수 있습니다. (단위세대 도면 세대수 표기는 건축심의안 기준, 본 표 세대수는 2026.05.12 관리처분계획인가 고시 기준)";
const REDEV2_INFO = {
  kind: "redev",
  name: "원당2구역 주택재개발정비사업",
  district: "주교동",
  address: "경기도 고양시 덕양구 주교동 596번지 일원",
  note: "고양시 고시 제2026-138호 · 2026.5.12 관리처분계획 인가 고시 기준 · 시공사 DL이앤씨(e편한세상)",
  chips: ["관리처분계획 인가", "DL이앤씨 e편한세상", "1,326세대"],
  overview: [
    ["사업명", "원당2구역 주택재개발정비사업"],
    ["시행자", "원당2구역 주택재개발정비사업조합 (조합장 김숙희)"],
    ["시행자 주소", "고양시 덕양구 고양대로 1304, 2층"],
    ["시공사", "DL이앤씨 (e편한세상)"],
    ["사업시행인가", "2023.03.28 (고양시 고시 제2023-125호)"],
    ["관리처분계획 인가", "2026.05.12 (고양시 고시 제2026-138호)"],
    ["이주 예정", "관리처분계획인가 후 이주비대출 실행일로부터 1년"],
    ["철거 예정", "이주 완료 후 6개월"],
    ["문의", "조합 031-968-1477 · 고양시청 도시정비과 031-8075-3442"]
  ],
  building: [
    ["구역면적", "65,051㎡"],
    ["대지면적", "42,962㎡ (공동주택 42,857.46 · 상가 104.54)"],
    ["건축면적", "7,030.0683㎡"],
    ["연면적", "187,566.2616㎡"],
    ["용적률", "278.65%"],
    ["건폐율", "16.36%"],
    ["규모", "아파트 10개동 · 지하 3층 / 지상 35층"],
    ["최고높이", "101.05m"],
    ["세대수", "1,326세대 (분양 1,191 · 임대 135)"],
    ["상가", "1동 · 지상 1층 · 9호 (조합원 4 · 일반 5)"]
  ],
  buildingNote: "토지이용계획: 택지 42,962㎡(공동주택 42,857.46 · 그 밖의 건축시설 104.54) / 공공시설 22,089㎡(도로 8,622.3 · 주차장 3,468 · 공원 8,568.7 · 미래공공용지 4,898). 신설 정비기반시설: 도로 8,622.3㎡ · 주차장 3,468㎡ · 공원 8,568.7㎡.",
  unitPlans: [
    { type: "36", pyeongType: "16평형", exclusiveM2: 36.9335, supplyM2: 52.9168, join: 0, hold: 0, general: 0, rent: 122, total: 122, estPrice: "-", url: "images/redev/wondang2/plan-36.jpg" },
    { type: "46", pyeongType: "20평형", exclusiveM2: 46.8284, supplyM2: 65.9992, join: 8, hold: 4, general: 38, rent: 0, total: 50, estPrice: "3억 5,942만원", url: "images/redev/wondang2/plan-46.jpg" },
    { type: "59A", pyeongType: "26평형", exclusiveM2: 59.9613, supplyM2: 84.9136, join: 299, hold: 4, general: 150, rent: 13, total: 466, estPrice: "4억 8,262만원", url: "images/redev/wondang2/plan-59a.jpg" },
    { type: "59B", pyeongType: "26평형", exclusiveM2: 59.9581, supplyM2: 87.3550, join: 183, hold: 0, general: 24, rent: 0, total: 207, estPrice: "4억 8,617만원", url: "images/redev/wondang2/plan-59b.jpg" },
    { type: "59C", pyeongType: "26평형", exclusiveM2: 59.9867, supplyM2: 85.1941, join: 10, hold: 0, general: 142, rent: 0, total: 152, estPrice: "4억 8,408만원", url: "images/redev/wondang2/plan-59c.jpg" },
    { type: "74", pyeongType: "32평형", exclusiveM2: 74.9763, supplyM2: 106.0165, join: 87, hold: 0, general: 0, rent: 0, total: 87, estPrice: "5억 9,301만원", url: "images/redev/wondang2/plan-74.jpg" },
    { type: "84A", pyeongType: "36평형", exclusiveM2: 84.9401, supplyM2: 117.4856, join: 166, hold: 0, general: 0, rent: 0, total: 166, estPrice: "6억 5,312만원", url: "images/redev/wondang2/plan-84a.jpg" },
    { type: "84B", pyeongType: "36평형", exclusiveM2: 84.9122, supplyM2: 118.2837, join: 76, hold: 0, general: 0, rent: 0, total: 76, estPrice: "6억 5,509만원", url: "images/redev/wondang2/plan-84b.jpg" }
  ],
  diagrams: [
    { type: "layout", label: "단지배치도", url: "images/redev/wondang2/layout.jpg" },
    { type: "unitplans", label: "면적별 평면도", url: "images/redev/wondang2/plan-36.jpg" },
    { type: "process", label: "추진절차", url: "images/redev/wondang2/process.jpg" },
    { type: "notice", label: "인가 고시문", url: "images/redev/wondang2/notice-2026-138.jpg" }
  ]
};
const REDEV2_TOTALS = { join: 829, hold: 8, general: 354, rent: 135, total: 1326 };
/* 공식 진행 · 이주 일정 — 2026년 12월 조합 소식지 · 제106차 이사회 회의록(2026.12.11) 기준 */
const REDEV2_SCHEDULE = [
  { when: "2026.05.12", title: "관리처분인가", desc: ["고양시 고시 제2026-138호"], done: true },
  { when: "2027년 1월", title: "이주안내책자 발송", desc: [] },
  { when: "2027.01.20(수) ~ 01.30(토)", title: "이주비 대출 접수", desc: [
    "총 11일 · 주말 포함 · 10:00~16:00 (점심 12~13시 제외)",
    "신한은행 원당지점 2층 · 조합원 번호별 1일 80명 지정일 방문"
  ] },
  { when: "2027.04.01 ~ 08.02", title: "이주 기간", desc: [
    "4개월간 · 대출 실행일 4/1 기준",
    "대출 이용 시 4월 1일부터 · 미이용 시 이전 이주 가능"
  ] }
];
const REDEV2_SCHEDULE_NOTE = "※ 사업 추진 과정에 따라 일정이 변경될 수 있습니다.";
/* 타입별 프리미엄(P) 시세 참고 — 2026-12-28 기준 공개 매물 등록 현황 집계 */
const REDEV2_PREMIUM = {
  basis: "2026-12-28 기준",
  summary: [
    ["전체 P", "무피 ~ 7천만원 중후반대", "중심 4천만원 초반대"],
    ["매매 호가", "1억 초중반대 ~ 5억 중후반대", "중심 2억 중반대"]
  ],
  rows: [
    ["46㎡", "3천만원 초중반대", "3천만원 초중반대"],
    ["59A", "무피 ~ 7천만원 중반대", "4천만원 초반대"],
    ["59B", "1천만원 후반 ~ 4천만원 중반대", "2천만원 중반대"],
    ["74㎡", "무피 ~ 4천만원대", "3천만원 초반대"],
    ["84A", "무피 ~ 5천만원 초반대", "4천만원 초반대"],
    ["84B", "3천만원 초반 ~ 7천만원 중후반대", "5천만원 중후반대"]
  ],
  guide: [
    ["무피 · 초기투자금", "감정가(권리가액)가 큰 매물은 총 매매가격 자체가 높아 프리미엄이 낮거나 무피로 형성되는 편입니다. 반대로 초기 투자금이 낮은 매물일수록 프리미엄이 상대적으로 높게 형성되는 경향이 있습니다."],
    ["비례율과 감정가", "향후 확정 비례율에 따라, 비례율이 낮아질 경우 감정가가 낮은 매물이 상대적으로 유리하고, 비례율이 높아질 경우 감정가가 높은 매물이 유리한 구조입니다."]
  ],
  notes: [
    "※ 단순 호가 참고 자료로, 권리가액·대지지분·임대차 조건·급매 여부에 따라 실제 거래가는 달라집니다. 정확한 매물·실투자금 상담은 원당공인중개사사무소(031-965-4999)로 문의해 주세요."
  ]
};
/* 교통여건 · 고양은평선 — 공개 자료 기준 */
const REDEV2_TRANSPORT = {
  rows: [
    ["기존 철도망", "수도권 전철 3호선 원당역 생활권 · 재개통 교외선 원릉역 인접"],
    ["고양은평선 광역철도(추진 중)", "고양시청역(예정)~화정~창릉지구~서울 6호선 새절역 연결 (총 15㎞, 8개 정거장 · 2024.12 대광위 기본계획 승인, 총사업비 약 1조 7,167억원)"],
    ["기대 효과", "2027년 착공 · 2031년 개통 목표 추진 (개통 시 고양시청역~새절역 버스 약 50분 → 20분대 단축 기대)"],
    ["주변 주거 환경", "원당1구역(고양더샵포레나 2,601세대, 2028.02 입주 예정) · 원당4구역 신축 주거벨트 인접"]
  ],
  note: "※ 노선·역 위치·착공 및 개통 시기는 사업 추진 과정과 행정절차에 따라 변경될 수 있습니다."
};

function redev2Pyeong(m2) { return Math.round((Number(m2) / SQM_PER_PYEONG) * 100) / 100; }
function redev2Ratio(p) { return Math.round((p.exclusiveM2 / p.supplyM2) * 100); }
function redev2MixText(p) {
  var parts = [];
  if (p.join) parts.push("조합원 " + p.join);
  if (p.hold) parts.push("보류 " + p.hold);
  if (p.general) parts.push("일반분양 " + p.general);
  if (p.rent) parts.push("임대 " + p.rent);
  return parts.join(" · ");
}
function redev2SectionHTML(title, rows, note) {
  return '<section class="redev2-sec"><h4 class="redev2-h">' + esc(title) + "</h4>" +
    '<dl class="apt-card-grid">' + rows.map(function (r) {
      return '<div class="apt-card-item"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
    }).join("") + "</dl>" +
    (note ? '<p class="redev2-note">' + esc(note) + "</p>" : "") + "</section>";
}
function redev2SupplyHTML() {
  var py = isPyeongUnit();
  var u = py ? "평" : "㎡";
  var rows = REDEV2_INFO.unitPlans.map(function (p) {
    var ex = py ? redev2Pyeong(p.exclusiveM2).toFixed(1) : p.exclusiveM2.toFixed(4);
    var sp = py ? redev2Pyeong(p.supplyM2).toFixed(1) : p.supplyM2.toFixed(4);
    return "<tr>" +
      '<th scope="row">' + esc(p.type) + '<span class="redev2-py">' + esc(p.pyeongType) + "</span></th>" +
      "<td>" + ex + "</td><td>" + sp + "</td>" +
      "<td>" + (p.join || "-") + "</td><td>" + (p.hold || "-") + "</td><td>" + (p.general || "-") + "</td><td>" + (p.rent || "-") + "</td>" +
      '<td class="redev2-strong">' + p.total + "</td>" +
      '<td class="redev2-price">' + esc(p.estPrice) + "</td></tr>";
  }).join("");
  var total = '<tr class="redev2-total"><th scope="row">합계</th><td></td><td></td><td>' + REDEV2_TOTALS.join + "</td><td>" + REDEV2_TOTALS.hold +
    "</td><td>" + REDEV2_TOTALS.general + "</td><td>" + REDEV2_TOTALS.rent + '</td><td class="redev2-strong">' + REDEV2_TOTALS.total + "</td><td>-</td></tr>";
  return '<section class="redev2-sec">' +
    '<h4 class="redev2-h">평형별 공급계획 · 조합원 추정 분양가</h4>' +
    '<p class="redev2-sub">전용·공급면적 단위: ' + u + " · 세대수는 관리처분계획 인가 고시(2026.5.12) 기준 · 표는 좌우로 밀어 전체를 볼 수 있어요</p>" +
    '<div class="redev2-table-wrap" tabindex="0" role="region" aria-label="평형별 공급계획 표">' +
      '<table class="redev2-table"><thead><tr>' +
        "<th>평형</th><th>전용(" + u + ")</th><th>공급(" + u + ")</th><th>조합원</th><th>보류</th><th>일반</th><th>임대</th><th>계</th><th>추정 분양가</th>" +
      "</tr></thead><tbody>" + rows + total + "</tbody></table></div>" +
    '<p class="redev2-note">' + esc(REDEV2_EST_NOTE) + "</p></section>";
}
function redev2ScheduleHTML() {
  var items = REDEV2_SCHEDULE.map(function (s) {
    return '<li class="redev2-tl-item' + (s.done ? " is-done" : "") + '">' +
      '<span class="redev2-tl-when">' + esc(s.when) + "</span>" +
      '<div class="redev2-tl-title">' + esc(s.title) + "</div>" +
      s.desc.map(function (d) { return '<p class="redev2-tl-desc">' + esc(d) + "</p>"; }).join("") +
      "</li>";
  }).join("");
  return '<section class="redev2-sec">' +
    '<h4 class="redev2-h">공식 진행 · 이주 일정</h4>' +
    '<p class="redev2-sub">2026년 12월 조합 소식지 · 제106차 이사회 회의록(2026.12.11) 기준</p>' +
    '<ol class="redev2-tl">' + items + "</ol>" +
    '<p class="redev2-note">' + esc(REDEV2_SCHEDULE_NOTE) + "</p></section>";
}
function redev2PremiumHTML() {
  var p = REDEV2_PREMIUM;
  var sum = p.summary.map(function (r) {
    return '<div class="redev2-sum-row"><span class="redev2-sum-k">' + esc(r[0]) + "</span>" +
      '<span class="redev2-sum-v">' + esc(r[1]) + "</span>" +
      '<span class="redev2-sum-m">' + esc(r[2]) + "</span></div>";
  }).join("");
  var rows = p.rows.map(function (r) {
    return '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + '</td><td class="redev2-price">' + esc(r[2]) + "</td></tr>";
  }).join("");
  var guide = p.guide.map(function (g) {
    return '<div class="redev2-box-item"><dt>' + esc(g[0]) + "</dt><dd>" + esc(g[1]) + "</dd></div>";
  }).join("");
  return '<section class="redev2-sec">' +
    '<h4 class="redev2-h">타입별 프리미엄(P) 시세 참고</h4>' +
    '<p class="redev2-sub">' + esc(p.basis) + "</p>" +
    '<div class="redev2-sum">' + sum + "</div>" +
    '<div class="redev2-table-wrap" tabindex="0" role="region" aria-label="타입별 프리미엄(P) 시세 표">' +
      '<table class="redev2-table redev2-table-premium"><thead><tr><th>타입</th><th>P 범위</th><th>중심대</th></tr></thead>' +
      "<tbody>" + rows + "</tbody></table></div>" +
    '<div class="redev2-box redev2-guide" role="group" aria-label="프리미엄 · 비례율 참고">' +
      '<p class="redev2-box-h">프리미엄 · 비례율 참고</p>' +
      '<dl class="redev2-box-list">' + guide + "</dl>" +
    "</div>" +
    p.notes.map(function (n) { return '<p class="redev2-note">' + esc(n) + "</p>"; }).join("") +
    "</section>";
}
function redev2TransportHTML() {
  var t = REDEV2_TRANSPORT;
  var items = t.rows.map(function (r) {
    return '<div class="redev2-box-item"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
  }).join("");
  return '<section class="redev2-sec">' +
    '<h4 class="redev2-h">교통여건 · 고양은평선</h4>' +
    '<div class="redev2-box redev2-transport" role="group" aria-label="교통여건 · 고양은평선">' +
      '<dl class="redev2-box-list">' + items + "</dl>" +
    "</div>" +
    '<p class="redev2-note">' + esc(t.note) + "</p></section>";
}
function redev2CardHTML(c) {
  var info = REDEV2_INFO;
  var html = '<article class="apt-card redev2-card" aria-label="원당2구역 사업 정보">' +
    '<div class="apt-card-head">' +
      '<div class="apt-card-title">' +
        '<h3 class="apt-card-name">' + esc(info.name) + "</h3>" +
        '<span class="apt-card-badge">' + esc(info.district) + "</span>" +
        info.chips.map(function (ch) { return '<span class="apt-card-chip">' + esc(ch) + "</span>"; }).join("") +
        '<span class="apt-card-tools">' + unitToggleHTML("is-sm") + "</span>" +
      "</div>" +
      '<p class="apt-card-addr">' + esc(info.address) + "</p>" +
      '<p class="apt-card-note">' + esc(info.note) + "</p>" +
    "</div>";
  html += redev2SectionHTML("사업 개요", info.overview);
  html += redev2ScheduleHTML();
  html += redev2PremiumHTML();
  html += redev2TransportHTML();
  html += redev2SectionHTML("건축계획", info.building, info.buildingNote);
  html += redev2SupplyHTML();
  html += aptDiagramsHTML(c, info);
  html += '<p class="apt-card-foot">공개 자료 기준 · 실제 계약 전 관리처분계획·감정평가 확인 권장 · 도면은 조합 안내 자료 참고용</p></article>';
  return html;
}
function redev2UnitPlanHTML(c, plans, planIndex, diagramIndex, opts) {
  var i = Math.min(Math.max(Number(planIndex) || 0, 0), plans.length - 1);
  var p = plans[i];
  var py = isPyeongUnit();
  var W = "\u2060";
  var areaText = py
    ? "공급 " + redev2Pyeong(p.supplyM2) + W + "평 / 전용 " + redev2Pyeong(p.exclusiveM2) + W + "평 (전용률 " + redev2Ratio(p) + "%)"
    : "공급 " + p.supplyM2 + W + "㎡ / 전용 " + p.exclusiveM2 + W + "㎡ (전용률 " + redev2Ratio(p) + "%)";
  var chips = plans.map(function (u, j) {
    var on = j === i;
    return '<button type="button" class="apt-unitplan-chip' + (on ? " is-active" : "") + '" data-unitplan-chip="' + j + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(u.type) + "</button>";
  }).join("");
  var mix = redev2MixText(p);
  var priceHtml = p.estPrice && p.estPrice !== "-"
    ? esc(p.estPrice) + " <small>(평균 평당 1,850만원 기준 추정)</small>"
    : "임대 전용 (조합원 분양 없음)";
  return '<div class="apt-unitplans" data-unitplans>' +
    '<div class="apt-unitplan-chips" role="group" aria-label="평형 선택">' + chips + "</div>" +
    '<button type="button" class="apt-diagram-open apt-unitplan-open" data-diagram-open="' + diagramIndex + '" aria-label="' + esc(c.name + " " + p.type + "타입 평면도 크게 보기") + '">' +
      '<img class="apt-diagram-img apt-unitplan-img" data-diagram-img src="' + esc(p.url) + '" alt="' + esc(c.name + " " + p.type + "타입 평면도") + '" loading="lazy" decoding="async" draggable="false">' +
      '<span class="apt-diagram-cta" aria-hidden="true">＋ 크게 보기 · 확대</span>' +
    "</button>" +
    '<p class="apt-diagram-notice apt-unitplan-notice" data-diagram-notice>' + esc(APT_DIAGRAM_NOTICE) + "</p>" +
    '<div class="apt-unitplan-info" data-unitplan-info>' +
      '<div class="apt-unitplan-head"><span class="apt-unitplan-type">' + esc(p.type) + " 타입 · " + esc(p.pyeongType) + '</span>' +
        ((opts && opts.auto) ? '<span class="apt-unitplan-badge is-auto">매물 면적과 가장 가까운 평형</span>' : "") +
        '<span class="apt-unitplan-badge">관리처분 인가 기준</span></div>' +
      '<dl class="apt-unitplan-grid">' +
        '<div class="apt-unitplan-item is-wide"><dt>면적</dt><dd data-unitplan-area>' + esc(areaText) + "</dd></div>" +
        '<div class="apt-unitplan-item"><dt>공급세대수</dt><dd>' + esc(p.total + "세대") + "</dd></div>" +
        '<div class="apt-unitplan-item"><dt>조합원 추정 분양가</dt><dd>' + priceHtml + "</dd></div>" +
        '<div class="apt-unitplan-item is-wide"><dt>세대 구성</dt><dd>' + esc(mix) + "</dd></div>" +
      "</dl>" +
      '<p class="apt-unitplan-note">' + esc(REDEV2_EST_NOTE) + "</p>" +
    "</div>" +
  "</div>";
}

/* ── 원당역 롯데캐슬 스카이엘 (원당4구역) 안내 ──────────────────────────────
   2026-12-25 기준 · 고양시 고시 제2026-339호(2026.12.11 이전고시) 등 공식 고시와
   일반 실무 기준 참고 안내. '아파트 → 원당역롯데캐슬스카이엘' 단지 정보 카드와
   해당 단지 매물 상세 모달의 단지 정보 섹션에 같은 내용을 붙인다. */
const SKY_COMPLEX_KEY = "성사동::원당역롯데캐슬스카이엘";
const SKY_GUIDE = {
  title: "원당역 롯데캐슬 스카이엘 (원당4구역) 안내",
  basis: "2026-12-25 기준",
  basics: [
    ["사업 진행 현황", "2026.08.28 준공인가 완료 · 2026.12.11 이전고시 완료(고양시 고시 제2026-339호) · 현재 소유권이전등기 대기 중(통상 이전고시 후 1~3개월, 2027년 1~3월 예상)"],
    ["단지 기본 개요", "총 1,236세대 · 지하 6층~지상 36층, 11개 동 · 세대당 주차 1.30대 · 전용 35·47·59㎡(일반분양 포함) / 74·84㎡(조합원 물량)"],
    ["교통 · 입지", "3호선 원당역 역세권 · 고양은평선(고양시청역 예정, 2027년 착공·2031년 개통 목표 — 변동 가능) 수혜 기대"]
  ],
  checks: [
    ["등기 전 · 후 거래 구분", "등기 전에는 조합원·일반분양 물건을 구분해 거래합니다. 등기 완료 후에는 조합 해산 전이라도 일반 아파트 매매로 거래되며, 조합원 지위는 자동 승계되지 않습니다.", "대법원 2024.4.25. 선고 2022두52874"],
    ["12·11 이전고시 이후 2회 등기 안내", "원칙상 매도인 명의 보존(이전)등기 후 매수인 이전등기(2회)로 진행되며, 별도 합의가 없으면 각자 자기 등기 비용을 부담합니다.", "12·11 이전 명의변경 완료 승계 건은 1회 등기 / 도시정비법 제86조 제2항·부동산등기선례 제202001-4호"],
    ["추가분담금 · 환급금 정산 특약", "조합원 물건은 청산 시 추가분담금·환급금 귀속 주체를 계약서 특약으로 명확히 기재합니다.", ""],
    ["대출 · 전세 참고", "입주 당시 협약은행 후취담보 잔금대출이 실행된 세대가 많으나, 등기 전 신규 일반 주담대·대환은 제한될 수 있습니다. 2025.6.28 시행 대출규제에 따라 수도권·규제지역은 '소유권 이전 조건부 전세대출'이 제한됩니다. 다만 기존 세입자 전세보증금 승계 매매는 가능하며, 집주인 후취담보 대출을 갚는 조건의 전세대출(상환 조건부)은 미등기 상태라 은행·보증기관 사전 확인이 필요합니다.", ""]
  ],
  prices: {
    label: "시세 · 실거래 참고",
    cols: ["타입", "매물 시세(구간)", "최근 실거래"],
    rows: [
      ["35㎡", "3억 후반 ~ 4억", "2억 4,400 (2023.08 · 분양권)"],
      ["47㎡", "매물 없음", "실거래 없음"],
      ["59A", "7억 중반 ~ 8억", "6억 9,000 (2026.12)"],
      ["59B", "7억 초중반 ~ 8억", "6억 6,000 (2024.11)"],
      ["74㎡", "8억 중반대", "7억 (2026.04 · 입주권)"],
      ["84A", "8억 후반 ~ 10억", "8억 후반 (2026.11)"],
      ["84B", "매물 없음", "실거래 없음"]
    ],
    note: "호가·실거래 참고용이며 동·층·향·옵션·계약 조건에 따라 다를 수 있습니다. 2026-12-11 이전고시 후 일반 아파트 매매 기준."
  },
  foot: "※ 위 내용은 공식 고시와 일반 실무 기준을 바탕으로 한 참고 안내이며, 확정 등기 일정·대출·세무·정산 조건은 계약 전 조합·법무사·은행·세무사 확인이 필요합니다."
};
function isSkyeelComplex(c) {
  return !!c && !c.redev && aptInfoKeyOf(c) === SKY_COMPLEX_KEY;
}
function skyGuideHTML() {
  var g = SKY_GUIDE;
  var basic = g.basics.map(function (r) {
    return '<div class="redev2-box-item"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
  }).join("");
  var checks = g.checks.map(function (r) {
    return '<div class="redev2-box-item"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1]) +
      (r[2] ? ' <span class="sky-guide-cite">(' + esc(r[2]) + ")</span>" : "") + "</dd></div>";
  }).join("");
  return '<section class="redev2-sec sky-guide" aria-label="' + esc(g.title) + '">' +
    '<div class="sky-guide-head">' +
      '<h4 class="redev2-h sky-guide-title">' + esc(g.title) + "</h4>" +
      '<span class="sky-guide-basis">' + esc(g.basis) + "</span>" +
    "</div>" +
    '<p class="redev2-sub sky-guide-sub">기본 현황</p>' +
    '<div class="redev2-box sky-guide-box" role="group" aria-label="기본 현황">' +
      '<dl class="redev2-box-list">' + basic + "</dl></div>" +
    '<p class="redev2-sub sky-guide-sub sky-guide-check-h">매매 · 전세 시 꼭 확인하세요</p>' +
    '<div class="redev2-box sky-guide-box sky-guide-check" role="group" aria-label="매매 · 전세 시 꼭 확인하세요">' +
      '<dl class="redev2-box-list">' + checks + "</dl></div>" +
    '<p class="redev2-sub sky-guide-sub">' + esc(g.prices.label) + "</p>" +
    '<div class="redev2-table-wrap" tabindex="0" role="region" aria-label="스카이엘 타입별 시세 · 실거래 참고 표">' +
      '<table class="redev2-table redev2-table-price"><thead><tr><th>' + esc(g.prices.cols[0]) + "</th><th>" + esc(g.prices.cols[1]) + "</th><th>" + esc(g.prices.cols[2]) + "</th></tr></thead><tbody>" +
      g.prices.rows.map(function (r) {
        return '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + '</td><td class="redev2-price">' + esc(r[2]) + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
    '<p class="redev2-note">' + esc(g.prices.note) + "</p>" +
    '<p class="redev2-note sky-guide-foot">' + esc(g.foot) + "</p>" +
    "</section>";
}

/* ── 고양더샵포레나 (원당1구역) 시세 · 프리미엄(P) · 실거래 참고 ─────────────
   2026-12-28 기준 · 공개 매물 호가(매물 설명문 표기 기준)와 공개 실거래 자료를
   구간 표기로 정리. '입주권·분양권 → 고양더샵포레나' 단지 정보 카드와 해당 매물
   상세 모달의 단지 정보 섹션에 같은 내용을 붙인다. */
const FORENA_COMPLEX_KEY = "주교동::고양더샵포레나";
const FORENA_PRICE = {
  title: "고양더샵포레나 (원당1구역) 시세 · 프리미엄(P) · 실거래 참고",
  basis: "2026-12-28 기준",
  member: {
    label: "조합원 입주권",
    cols: ["타입", "매물 시세(구간)", "P 범위(구간)"],
    rows: [
      ["46", "3억 후반대", "8,000만원"],
      ["59A", "4억 후반 ~ 5억 중반대", "6,000만원 ~ 1억 3,000만원 (중앙 9,000만원)"],
      ["59B", "5억 초반대", "9,000만원 ~ 1억원"],
      ["74A", "5억 후반 ~ 6억 중반대", "9,500만원 ~ 1억 3,000만원"],
      ["74B", "5억 중반 ~ 6억 후반대", "7,000만원 ~ 1억 6,200만원"],
      ["84A", "6억 후반 ~ 7억 후반대", "1억 2,000만원 ~ 1억 5,000만원"],
      ["84B", "6억 중반 ~ 7억 중반대", "1억 1,000만원 ~ 1억 4,000만원"]
    ],
    note: "청약홈 공급 유형(2025.04.29 공고): 74A·84A·84B는 전량 조합원 물량(일반분양 0세대), 39·46·59A·59B·74B(1세대)는 조합원·일반분양 혼재."
  },
  general: {
    label: "일반분양권",
    cols: ["타입", "분양가/호가(구간)", "P 범위(구간)"],
    rows: [
      ["39", "3억 초반 ~ 3억 중반대", "마이너스P ~ 500만원"],
      ["46", "3억 후반 ~ 4억 중반대", "무피 ~ 5,000만원"],
      ["59A", "6억 초중반 ~ 7억 초반대", "무피 ~ 3,000만원 (협의 포함)"],
      ["59B", "6억 초반대", "무피"]
    ],
    note: "일반분양 분양 최고가(공고): 39 3억 4,400 · 46 3억 8,200 · 59A 6억 4,700 · 59B 6억 2,500 · 74B 6억 3,900."
  },
  trade: {
    label: "실거래가 참고",
    sub: "국토부 입주권·분양권 신고 기준(최근 3년)",
    cols: ["타입", "최근 실거래", "2026년 평균"],
    rows: [
      ["46㎡", "4억 37 (2026.09 · 분양권)", "4억 37 (1건)"],
      ["59㎡", "4억 7,205 (2026.12 · 59A) / 5억 1,438 (2026.11 · 59B)", "5억 1,174 (20건)"],
      ["74㎡", "6억 1,233 (2026.11)", "6억 554 (9건)"],
      ["84㎡", "6억 8,138 (2026.11)", "6억 8,790 (8건)"]
    ],
    note: "3년 최고 7억 6,312(84㎡, 2025.11) · 평당 중앙 2,786만원."
  },
  foot: "2026-12-28 기준 · 참고용(호가는 중개사 기재값, 입주권/분양권 구분은 매물 설명문·공고 유형 기준). 실제 거래 시 조합·은행·현장 확인 필수."
};
function isForenaComplex(c) {
  return !!c && !c.redev && aptInfoKeyOf(c) === FORENA_COMPLEX_KEY;
}
function forenaPriceTableHTML(t) {
  var rows = t.rows.map(function (r) {
    var head = Array.isArray(r[0])
      ? '<th scope="row">' + esc(r[0][0]) + '<span class="redev2-py">' + esc(r[0][1]) + "</span></th>"
      : '<th scope="row">' + esc(r[0]) + "</th>";
    return "<tr>" + head + "<td>" + esc(r[1]) + '</td><td class="redev2-price">' + esc(r[2]) + "</td></tr>";
  }).join("");
  return '<p class="redev2-sub sky-guide-sub">' + esc(t.label) + "</p>" +
    (t.sub ? '<p class="redev2-sub sky-guide-subisin">' + esc(t.sub) + "</p>" : "") +
    '<div class="redev2-table-wrap" tabindex="0" role="region" aria-label="' + esc(t.label) + ' 시세 표">' +
      '<table class="redev2-table redev2-table-price"><thead><tr><th>' + esc(t.cols[0]) + "</th><th>" + esc(t.cols[1]) + "</th><th>" + esc(t.cols[2]) + "</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
    (t.note ? '<p class="redev2-note">' + esc(t.note) + "</p>" : "");
}
function forenaGuideHTML() {
  var g = FORENA_PRICE;
  return '<section class="redev2-sec sky-guide forena-guide" aria-label="' + esc(g.title) + '">' +
    '<div class="sky-guide-head">' +
      '<h4 class="redev2-h sky-guide-title">' + esc(g.title) + "</h4>" +
      '<span class="sky-guide-basis">' + esc(g.basis) + "</span>" +
    "</div>" +
    forenaPriceTableHTML(g.member) +
    forenaPriceTableHTML(g.general) +
    forenaPriceTableHTML(g.trade) +
    '<p class="redev2-note sky-guide-foot">' + esc(g.foot) + "</p>" +
    "</section>";
}

/* ── 아파트 '단지 정보 카드' (단지 선택 시 '단지 선택' 바 아래 표시) ──────────
   data/apt-complexes.json 을 한 번만 불러와 캐시한다.
   파일이 없거나 오류가 나도 사이트는 평소대로 정상 동작한다. */
let aptInfoMap = null;
let aptInfoState = "idle"; // idle | loading | ready | error
let aptInfoPromise = null;
let aptDiagramState = { key: "", index: 0 }; // 필터 단지 카드: 현재 선택한 도면 탭 (단지별로 기억)
let aptUnitPlanState = { key: "", index: 0 }; // 필터 단지 카드: 면적별 평면도에서 선택한 평형(타입)
let modalAptDiagramState = { key: "", index: 0 }; // 매물 상세 모달: 선택한 도면 탭
let modalAptPlanState = { key: "", index: 0 }; // 매물 상세 모달: 선택한 평형(타입)
let modalAptState = { listingId: "", key: "", autoPlanIndex: -1 }; // 매물 상세 모달 단지 섹션 상태 (자동 선택한 평형 포함)

/* 단지 도면 뷰어 상태는 '필터 단지 카드(card)'와 '매물 상세 모달(modal)'이 따로 기억한다 */
function aptViewStates(scope) {
  return scope === "modal"
    ? { diagram: modalAptDiagramState, plan: modalAptPlanState }
    : { diagram: aptDiagramState, plan: aptUnitPlanState };
}

function loadAptInfo() {
  if (aptInfoPromise) return aptInfoPromise;
  aptInfoState = "loading";
  aptInfoPromise = fetch("data/apt-complexes.json?v=20261227-1231", { cache: "force-cache" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      aptInfoMap = (data && data.complexes) ? data.complexes : {};
      aptInfoState = "ready";
      renderAptInfoCard();
      refreshModalAptAfterData();
    })
    .catch(function (err) {
      aptInfoState = "error";
      aptInfoMap = null;
      console.warn("[원당역 부동산] 단지 상세정보를 불러오지 못했습니다:", err);
      renderAptInfoCard();
      refreshModalAptAfterData();
    });
  return aptInfoPromise;
}

function aptInfoKeyOf(c) {
  if (!c || !c.district) return "";
  return c.district + "::" + c.name;
}

/* 단지 · 재개발 구역 상세정보 조회 (원당2구역은 apt-complexes.json 로딩과 무관하게 항상 표시) */
function aptInfoOf(c) {
  if (c && c.redev) return REDEV2_INFO;
  return (aptInfoMap && aptInfoMap[aptInfoKeyOf(c)]) || {};
}

function formatAptDate(s) {
  var t = String(s || "").trim();
  if (/^\d{4}$/.test(t)) return t + "년";
  if (/^\d{4}-\d{2}$/.test(t)) return t.replace("-", ".");
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t.replace(/-/g, ".");
  return t;
}

/* 단지 핵심 요약 항목 — 필터 단지 카드와 매물 상세 모달이 같은 데이터를 쓴다 */
function aptSummaryRows(info) {
  return [
    ["준공", formatAptDate(info.approvalDate)],
    ["세대수", info.households],
    ["층수", info.floors],
    ["면적타입", areaTypesText(info.areaTypes)],
    ["주차", info.parking],
    ["난방", info.heating],
    ["건설사", info.builder],
    ["용적률 · 건폐율", info.farBcr ? String(info.farBcr).replace(/^용적률\s*/, "").replace(" · 건폐율 ", " / ") : ""],
    ["원당역 거리", info.stationWalk]
  ].filter(function (r) { return r[1]; });
}

function aptInfoCardHTML(c, info) {
  var chips = [];
  if (c.district === "성사동" || c.district === "주교동") {
    chips.push('<span class="apt-card-badge">' + esc(c.district) + "</span>");
  }
  (info.chips || []).forEach(function (ch) {
    if (!ch) return;
    chips.push('<span class="apt-card-chip">' + esc(ch) + "</span>");
  });
  var rows = aptSummaryRows(info);

  var html = '<article class="apt-card" aria-label="단지 정보">' +
    '<div class="apt-card-head">' +
      '<div class="apt-card-title">' +
        '<h3 class="apt-card-name">' + esc(c.name) + "</h3>" +
        chips.join("") +
        '<span class="apt-card-tools">' + unitToggleHTML("is-sm") + "</span>" +
      "</div>" +
      (info.address ? '<p class="apt-card-addr">' + esc(info.address) + "</p>" : "") +
      (info.note ? '<p class="apt-card-note">' + esc(info.note) + "</p>" : "") +
    "</div>";
  if (rows.length) {
    html += '<dl class="apt-card-grid">' + rows.map(function (r) {
      return '<div class="apt-card-item"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
    }).join("") + "</dl>";
  } else {
    html += '<p class="apt-card-empty">상세정보 확인 중입니다. 전화/문자로 문의 주세요.</p>';
  }
  if (isSkyeelComplex(c)) html += skyGuideHTML();
  if (isForenaComplex(c)) html += forenaGuideHTML();
  html += aptDiagramsHTML(c, info);
  html += '<p class="apt-card-foot">공개 자료 기준 · 실제 계약 전 건축물대장 확인 권장 · 도면은 현장 브로마이드 참고용</p></article>';
  return html;
}

/* ── 면적별 평면도(평형 타입) ───────────────────────────────────────────────
   info.unitPlans 배열(타입별 도면·면적·구조·세대수·현관구조·평균 관리비)을
   평형 칩으로 골라 보여 주고, 면적은 ㎡↔평 토글에 맞춰 바꾼다. */
function aptUnitPlansOf(info) {
  /* 평면도 이미지가 없는 텍스트 정보 전용 평형(서초·예중파크뷰 등)도 포함한다 */
  return (info && Array.isArray(info.unitPlans) ? info.unitPlans : []).filter(function (p) { return p && (p.url || p.supplyM2 || p.exclusiveM2); });
}

function formatUnitPlanArea(p) {
  if (!p) return "";
  var W = "\u2060"; /* 숫자·단위 사이 줄바꿈 방지 */
  if (isPyeongUnit()) {
    return "공급 " + p.supplyPyeong + W + "평 / 전용 " + p.exclusivePyeong + W + "평 (전용률 " + p.ratioPct + "%)";
  }
  return "공급 " + p.supplyM2 + W + "㎡ / 전용 " + p.exclusiveM2 + W + "㎡ (전용률 " + p.ratioPct + "%)";
}

function aptUnitPlanHTML(c, plans, planIndex, diagramIndex, info, opts) {
  var i = Math.min(Math.max(Number(planIndex) || 0, 0), plans.length - 1);
  var p = plans[i];
  var planNote = (info && info.unitPlanNote) ? info.unitPlanNote : "※ 수도·전기·난방 등은 사용량에 따라 달라질 수 있습니다.";
  var chips = plans.map(function (u, j) {
    var on = j === i;
    return '<button type="button" class="apt-unitplan-chip' + (on ? " is-active" : "") + '" data-unitplan-chip="' + j + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(u.type || ("타입 " + (j + 1))) + "</button>";
  }).join("");
  var rows = [
    ["구조", p.layout],
    ["해당면적 세대수", p.households],
    ["현관구조", p.entrance],
    ["평균 관리비", p.avgMaintenanceFee]
  ].filter(function (r) { return r[1]; });
  var grid = '<div class="apt-unitplan-item is-wide"><dt>면적</dt><dd data-unitplan-area>' + esc(formatUnitPlanArea(p)) + "</dd></div>" +
    rows.map(function (r) {
      return '<div class="apt-unitplan-item"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
    }).join("");
  /* 평면도 이미지가 없는 텍스트 전용 평형은 빈 이미지 버튼 없이 정보 카드만 그린다 */
  var media = (p.url && diagramIndex >= 0) ?
    '<button type="button" class="apt-diagram-open apt-unitplan-open" data-diagram-open="' + diagramIndex + '" aria-label="' + esc(c.name + " " + (p.type || "") + "타입 평면도 크게 보기") + '">' +
      '<img class="apt-diagram-img apt-unitplan-img" data-diagram-img src="' + esc(p.url) + '" alt="' + esc(c.name + " " + (p.type || "") + "타입 평면도") + '" loading="lazy" decoding="async" draggable="false">' +
      '<span class="apt-diagram-cta" aria-hidden="true">＋ 크게 보기 · 확대</span>' +
    "</button>" : "";
  return '<div class="apt-unitplans" data-unitplans>' +
    '<div class="apt-unitplan-chips" role="group" aria-label="평형 선택">' + chips + "</div>" +
    media +
    (media ? '<p class="apt-diagram-notice apt-unitplan-notice" data-diagram-notice>' + esc(APT_DIAGRAM_NOTICE) + "</p>" : "") +
    '<div class="apt-unitplan-info" data-unitplan-info>' +
      '<div class="apt-unitplan-head"><span class="apt-unitplan-type">' + esc(p.type || "") + " 타입</span>" +
        ((opts && opts.auto) ? '<span class="apt-unitplan-badge is-auto">매물 면적과 가장 가까운 평형</span>' : "") +
        (p.note ? '<span class="apt-unitplan-badge">' + esc(p.note) + "</span>" : "") +
      "</div>" +
      '<dl class="apt-unitplan-grid">' + grid + "</dl>" +
      '<p class="apt-unitplan-note">' + esc(planNote) + "</p>" +
    "</div>" +
  "</div>";
}

/* ── 단지 도면 뷰어 (단지배치도 · 동·호수 배치도 · 면적별 평면도 · 조감도) ──
   data/apt-complexes.json 의 info.diagrams 에 있는 도면만 탭으로 노출한다.
   type 이 unitplans 인 탭은 info.unitPlans 의 평형 칩·정보 박스를 함께 그린다.
   도면 이미지가 없고 unitPlans 텍스트 정보만 있는 단지(서초·예중파크뷰)는
   탭·이미지 없이 '면적 · 구조 안내' 텍스트 카드만 그린다. */
/* 도면 이미지 아래에 항상 붙는 참고용 안내 문구 (이미지가 있는 도면 카드·확대 라이트박스 공통) */
var APT_DIAGRAM_NOTICE = "※ 본 평면도는 참고용 도면으로, 실제 구조와 다소 다를 수 있습니다.";

function aptDiagramsHTML(c, info, scope) {
  scope = scope === "modal" ? "modal" : "card";
  var st = aptViewStates(scope);
  var idp = scope === "modal" ? "mapt" : "apt";
  var dgs = (info && Array.isArray(info.diagrams) ? info.diagrams : []).filter(function (d) { return d && d.url; });
  var key = aptInfoKeyOf(c);
  if (st.diagram.key !== key) { st.diagram.key = key; st.diagram.index = 0; }
  if (st.plan.key !== key) { st.plan.key = key; st.plan.index = 0; }
  var plans = aptUnitPlansOf(info);
  /* 모달에서는 매물 면적과 가장 가까운 평형을 자동 선택하고 그 평형에 안내 배지를 붙인다 */
  var autoIdx = (scope === "modal" && modalAptState.key === key) ? modalAptState.autoPlanIndex : -1;
  if (!dgs.length) {
    /* 도면 이미지 없이 면적·구조 텍스트 정보만 있는 단지(서초·예중파크뷰): 텍스트 카드만 깔끔히 그린다 */
    if (!plans.length) return "";
    var textIdx = Math.min(Math.max(st.plan.index || 0, 0), plans.length - 1);
    st.plan.index = textIdx;
    return '<div class="apt-diagrams apt-diagrams-text" data-diagrams>' +
      '<div class="apt-diagrams-head">' +
        '<span class="apt-diagrams-title">면적 · 구조 안내</span>' +
        '<span class="apt-diagrams-hint">평형을 눌러 면적과 구조를 확인하세요</span>' +
      "</div>" +
      aptUnitPlanHTML(c, plans, textIdx, -1, info, { auto: textIdx === autoIdx }) +
    "</div>";
  }
  var idx = Math.min(Math.max(st.diagram.index || 0, 0), dgs.length - 1);
  st.diagram.index = idx;
  var cur = dgs[idx];
  var isUnitPlans = cur.type === "unitplans" && plans.length > 0;
  var planIdx = Math.min(Math.max(st.plan.index || 0, 0), Math.max(plans.length - 1, 0));
  st.plan.index = planIdx;
  var tabs = dgs.map(function (d, i) {
    var on = i === idx;
    return '<button type="button" class="apt-diagram-tab' + (on ? " is-active" : "") + '" role="tab" id="' + idp + '-dtab-' + i + '" aria-selected="' + on + '" aria-controls="' + idp + '-diagram-panel" tabindex="' + (on ? "0" : "-1") + '" data-diagram-tab="' + i + '">' + esc(d.label || "도면") + "</button>";
  }).join("");
  var panel, caption;
  if (isUnitPlans) {
    panel = '<div class="apt-diagram-panel" id="' + idp + '-diagram-panel" role="tabpanel" aria-labelledby="' + idp + '-dtab-' + idx + '" data-diagram-panel>' +
      (info.kind === "redev" ? redev2UnitPlanHTML(c, plans, planIdx, idx, { auto: planIdx === autoIdx }) : aptUnitPlanHTML(c, plans, planIdx, idx, info, { auto: planIdx === autoIdx })) + "</div>";
    caption = "면적별 평면도 · " + (plans[planIdx].type || "") + "타입 · 탭하면 확대";
  } else {
    panel = '<div class="apt-diagram-panel" id="' + idp + '-diagram-panel" role="tabpanel" aria-labelledby="' + idp + '-dtab-' + idx + '" data-diagram-panel>' +
      '<button type="button" class="apt-diagram-open" data-diagram-open="' + idx + '" aria-label="' + esc(c.name + " " + (cur.label || "도면") + " 크게 보기") + '">' +
        '<img class="apt-diagram-img" data-diagram-img src="' + esc(cur.url) + '" alt="' + esc(c.name + " " + (cur.label || "도면")) + '" loading="lazy" decoding="async" draggable="false">' +
        '<span class="apt-diagram-cta" aria-hidden="true">＋ 크게 보기 · 확대</span>' +
      "</button>" +
    "</div>";
    caption = (cur.label || "도면") + " · 탭하면 확대";
  }
  /* 도면 탭에 면적별 평면도가 없고 unitPlans 텍스트 정보만 있는 단지(외관 사진만 있는 단지):
     도면 아래에 '면적 · 구조 안내' 텍스트 카드를 이어서 보여 준다 */
  var areaTextBlock = "";
  if (plans.length && !dgs.some(function (d) { return d.type === "unitplans"; })) {
    var areaIdx = Math.min(Math.max(st.plan.index || 0, 0), plans.length - 1);
    st.plan.index = areaIdx;
    areaTextBlock = '<div class="apt-diagrams-text" data-diagrams-text>' +
      '<div class="apt-diagrams-head">' +
        '<span class="apt-diagrams-title">면적 · 구조 안내</span>' +
        '<span class="apt-diagrams-hint">평형을 눌러 면적과 구조를 확인하세요</span>' +
      "</div>" +
      aptUnitPlanHTML(c, plans, areaIdx, -1, info, { auto: areaIdx === autoIdx }) +
    "</div>";
  }
  return '<div class="apt-diagrams" data-diagrams>' +
    '<div class="apt-diagrams-head">' +
      '<span class="apt-diagrams-title">' + (info.kind === "redev" ? "사업 자료 · 도면" : "단지 도면") + "</span>" +
      '<span class="apt-diagrams-hint">탭을 눌러 도면을 바꾸고, 도면을 누르면 전체 화면으로 크게 볼 수 있어요</span>' +
    "</div>" +
    '<div class="apt-diagram-tabs" role="tablist" aria-label="단지 도면 종류">' + tabs + "</div>" +
    panel +
    '<p class="apt-diagram-caption" data-diagram-caption>' + esc(caption) + "</p>" +
    (isUnitPlans ? "" : '<p class="apt-diagram-notice" data-diagram-notice>' + esc(APT_DIAGRAM_NOTICE) + "</p>") +
    areaTextBlock +
  "</div>";
}

function currentAptInfoComplex() {
  if (state.complex === "전체") return null;
  /* 재개발 → 원당2구역: 매물 유무와 상관없이 사업 정보 카드 표시 */
  if (state.category === "재개발" && state.complex === "원당2구역" && redevZoneById("원당2구역")) return REDEV2_COMPLEX;
  if (state.category === "아파트") return aptComplexByName(state.complex);
  if (state.category === "입주권·분양권") {
    /* 입주권·분양권 → 고양더샵포레나(원당1구역) 선택 시에도 같은 단지 정보·도면 카드를 보여준다 */
    var rc = rightsComplexById(state.complex);
    if (rc) return aptComplexByName(rc.label) || aptComplexByName(rc.id);
  }
  return null;
}

function currentAptDiagrams() {
  var c = currentAptInfoComplex();
  if (!c || (!c.redev && !aptInfoMap)) return { c: null, list: [] };
  var info = aptInfoOf(c);
  var list = (Array.isArray(info.diagrams) ? info.diagrams : []).filter(function (d) { return d && d.url; });
  return { c: c, list: list };
}

function aptDiagramRoot(scope) {
  return scope === "modal" ? $("#modal-content [data-modal-apt] .apt-diagrams") : $("#apt-info-card .apt-diagrams");
}

function selectAptDiagram(index, scope) {
  scope = scope === "modal" ? "modal" : "card";
  var cur = scope === "modal" ? modalAptDiagrams() : currentAptDiagrams();
  if (!cur.c || !cur.list.length) return;
  index = Math.min(Math.max(Number(index) || 0, 0), cur.list.length - 1);
  var st = aptViewStates(scope);
  var prev = cur.list[st.diagram.index];
  var next = cur.list[index];
  var info = aptInfoOf(cur.c);
  var usesPlans = !!((next && next.type === "unitplans" && aptUnitPlansOf(info).length) || (prev && prev.type === "unitplans" && aptUnitPlansOf(info).length));
  st.diagram.key = aptInfoKeyOf(cur.c);
  st.diagram.index = index;
  if (usesPlans) {
    /* 면적별 평면도 탭은 평형 칩·정보 박스까지 함께 바뀌므로 카드를 다시 그린다 */
    if (scope === "modal") renderModalAptSection(); else renderAptInfoCard();
    var reWrap = aptDiagramRoot(scope);
    var tabBtn = reWrap ? reWrap.querySelector('[data-diagram-tab="' + index + '"]') : null;
    if (tabBtn) tabBtn.focus();
    return;
  }
  var wrap = aptDiagramRoot(scope);
  if (!wrap) return;
  var d = cur.list[index];
  $all("[data-diagram-tab]", wrap).forEach(function (t, i) {
    var on = i === index;
    t.classList.toggle("is-active", on);
    t.setAttribute("aria-selected", on ? "true" : "false");
    t.setAttribute("tabindex", on ? "0" : "-1");
  });
  var panel = $("[data-diagram-panel]", wrap);
  if (panel) panel.setAttribute("aria-labelledby", (scope === "modal" ? "mapt" : "apt") + "-dtab-" + index);
  var openBtn = $("[data-diagram-open]", wrap);
  if (openBtn) {
    openBtn.dataset.diagramOpen = String(index);
    openBtn.setAttribute("aria-label", cur.c.name + " " + (d.label || "도면") + " 크게 보기");
  }
  var img = $("[data-diagram-img]", wrap);
  if (img) { img.src = d.url; img.alt = cur.c.name + " " + (d.label || "도면"); }
  var cap = $("[data-diagram-caption]", wrap);
  if (cap) cap.textContent = (d.label || "도면") + " · 탭하면 확대";
}

function selectUnitPlan(index, scope) {
  scope = scope === "modal" ? "modal" : "card";
  var c = scope === "modal" ? modalAptComplexForCurrent() : currentAptInfoComplex();
  if (!c) return;
  var info = aptInfoOf(c);
  var plans = aptUnitPlansOf(info);
  if (!plans.length) return;
  var next = Math.min(Math.max(Number(index) || 0, 0), plans.length - 1);
  var st = aptViewStates(scope);
  st.plan.key = aptInfoKeyOf(c);
  st.plan.index = next;
  if (scope === "modal") renderModalAptSection(); else renderAptInfoCard();
  var wrap = aptDiagramRoot(scope);
  var chip = wrap ? wrap.querySelector('[data-unitplan-chip="' + next + '"]') : null;
  if (chip) chip.focus();
}

/* 도면 확대 라이트박스 상태: scale 은 원본 픽셀 대비 배율 */
let diagramZoom = { scale: 1, fit: 1, nw: 0, nh: 0 };

function diagramEls() {
  return {
    modal: $("#diagram-modal"),
    vp: $("#diagram-viewport"),
    img: $("#diagram-img"),
    label: $("[data-diagram-zoom-label]"),
    title: $("#diagram-modal-title"),
    sub: $("#diagram-modal-sub")
  };
}

function fitDiagram() {
  var e = diagramEls();
  if (!e.modal || !e.modal.open || !e.img || !e.vp) return;
  var nw = e.img.naturalWidth, nh = e.img.naturalHeight;
  if (!nw || !nh) return;
  diagramZoom.nw = nw;
  diagramZoom.nh = nh;
  var vw = Math.max(e.vp.clientWidth - 16, 80);
  var vh = Math.max(e.vp.clientHeight - 16, 80);
  var fit = Math.min(vw / nw, vh / nh);
  diagramZoom.fit = fit;
  diagramZoom.scale = fit;
  e.img.style.width = Math.max(1, Math.round(nw * fit)) + "px";
  e.img.style.height = "auto";
  if (e.label) e.label.textContent = Math.round(fit * 100) + "%";
  e.vp.scrollLeft = 0;
  e.vp.scrollTop = 0;
}

function applyDiagramScale(next) {
  var e = diagramEls();
  if (!e.modal || !e.modal.open || !e.img || !e.vp) return;
  if (!diagramZoom.nw) { fitDiagram(); return; }
  var minScale = Math.min(diagramZoom.fit, 1) * 0.9;
  var s = Math.max(minScale, Math.min(4, next));
  var img = e.img, vp = e.vp;
  var ow = img.offsetWidth || Math.round(diagramZoom.nw * diagramZoom.scale);
  var oh = img.offsetHeight || Math.round(diagramZoom.nh * diagramZoom.scale);
  var cx = ow ? (vp.scrollLeft + vp.clientWidth / 2) / ow : 0.5;
  var cy = oh ? (vp.scrollTop + vp.clientHeight / 2) / oh : 0.5;
  diagramZoom.scale = s;
  img.style.width = Math.max(1, Math.round(diagramZoom.nw * s)) + "px";
  img.style.height = "auto";
  if (e.label) e.label.textContent = Math.round(s * 100) + "%";
  /* 확대·축소 전에 보던 지점이 화면 가운데에 유지되도록 스크롤 보정 */
  vp.scrollLeft = Math.max(0, cx * img.offsetWidth - vp.clientWidth / 2);
  vp.scrollTop = Math.max(0, cy * img.offsetHeight - vp.clientHeight / 2);
}

function openDiagramLightbox(index, scope) {
  scope = scope === "modal" ? "modal" : "card";
  var cur = scope === "modal" ? modalAptDiagrams() : currentAptDiagrams();
  var e = diagramEls();
  if (!cur.c || !cur.list.length || !e.modal || !e.img) return;
  var i = Math.min(Math.max(Number(index) || 0, 0), cur.list.length - 1);
  var d = cur.list[i];
  var url = d.url, label = d.label || "단지 도면";
  var st = aptViewStates(scope);
  if (d.type === "unitplans") {
    /* 면적별 평면도는 현재 선택한 평형의 도면을 크게 연다 */
    var info = aptInfoOf(cur.c);
    var plans = aptUnitPlansOf(info);
    if (plans.length) {
      var pi = Math.min(Math.max(st.plan.index || 0, 0), plans.length - 1);
      if (plans[pi] && plans[pi].url) {
        url = plans[pi].url;
        label = (d.label || "면적별 평면도") + " · " + (plans[pi].type || "") + "타입";
      }
    }
  }
  st.diagram.key = aptInfoKeyOf(cur.c);
  st.diagram.index = i;
  diagramZoom = { scale: 1, fit: 1, nw: 0, nh: 0 };
  if (e.title) e.title.textContent = label;
  if (e.sub) e.sub.textContent = cur.c.redev ? "원당2구역 주택재개발정비사업" : cur.c.name + (cur.c.district ? " · " + cur.c.district : "");
  if (e.label) e.label.textContent = "100%";
  e.img.style.width = "";
  e.img.style.height = "";
  e.img.alt = cur.c.name + " " + label;
  e.img.src = url;
  if (e.vp) { e.vp.scrollLeft = 0; e.vp.scrollTop = 0; }
  if (typeof e.modal.showModal === "function") { if (!e.modal.open) e.modal.showModal(); }
  else e.modal.setAttribute("open", "");
  document.body.classList.add("modal-open");
  /* 이미지가 캐시에 있어 load 이벤트가 이미 지나갔을 수 있으므로 두 번에 걸쳐 맞춤 배율 계산 */
  requestAnimationFrame(function () { fitDiagram(); });
  setTimeout(function () { if (e.modal.open) fitDiagram(); }, 60);
}

function renderAptInfoCard() {
  var wrap = $("#apt-info-card");
  if (!wrap) return;
  var c = currentAptInfoComplex();
  if (c && c.redev) {
    /* 원당2구역: 매물이 없어도 사업 정보 카드를 항상 보여준다 */
    wrap.innerHTML = redev2CardHTML(c);
    wrap.hidden = false;
    return;
  }
  if (!c || aptInfoState !== "ready" || !aptInfoMap) {
    wrap.hidden = true;
    wrap.innerHTML = "";
    return;
  }
  var info = aptInfoMap[aptInfoKeyOf(c)] || { name: c.name, district: c.district, chips: [] };
  wrap.innerHTML = aptInfoCardHTML(c, info);
  wrap.hidden = false;
}

/* ── 매물 상세 모달: 단지 정보 · 면적별 구조 · 평면도 자동 연결 ──────────────
   매물의 카테고리·단지·구역으로 data/apt-complexes.json 의 단지(또는 원당2구역
   재개발 사업 정보)를 찾아 모달 안에 핵심 요약·해당 평형 평면도를 붙인다.
   상가·토지·일반 빌라처럼 매칭되는 단지 정보가 없으면 아예 표시하지 않는다. */
function currentModalListing() {
  var content = $("#modal-content");
  if (!content) return null;
  var id = content.dataset.listingId || "";
  if (!id) return null;
  return listings.find(function (x) { return x.id === id; }) || null;
}

function modalAptComplexOf(l) {
  if (!l) return null;
  /* ① 재개발 구역 사업 정보가 있는 구역(현재 원당2구역) — 카테고리와 무관하게 매칭 */
  if (redevZoneOf(l) === "원당2구역") return REDEV2_COMPLEX;
  /* ② 입주권·분양권 → 고양더샵포레나(원당1구역) 등 권리 매칭 단지 */
  if (l.category === "입주권·분양권") {
    for (var i = 0; i < RIGHTS_COMPLEXES.length; i++) {
      var rc = RIGHTS_COMPLEXES[i];
      if (matchesRightsComplex(l, rc.id)) {
        var rApt = aptComplexByName(rc.label) || aptComplexByName(rc.id);
        if (rApt) return rApt;
      }
    }
    return null;
  }
  /* ③ 아파트만 단지 목록과 매칭한다. 상가·토지·빌라 등은 설명·태그에 단지명이 섞여도 연결하지 않는다 */
  if (l.category === "아파트") return aptComplexOf(l);
  return null;
}

function modalAptComplexForCurrent() {
  var l = currentModalListing();
  return l ? modalAptComplexOf(l) : null;
}

function modalAptDiagrams() {
  var c = modalAptComplexForCurrent();
  if (!c || (!c.redev && !aptInfoMap)) return { c: null, list: [] };
  var info = aptInfoOf(c);
  var list = (Array.isArray(info.diagrams) ? info.diagrams : []).filter(function (d) { return d && d.url; });
  return { c: c, list: list };
}

function aptDefaultDiagramIndex(dgs) {
  for (var i = 0; i < dgs.length; i++) {
    if (dgs[i] && dgs[i].type === "unitplans") return i;
  }
  return 0;
}

/* 매물의 전용·공급면적과 가장 가까운 평형(타입) 인덱스 — 없으면 -1 */
function autoUnitPlanIndexFor(l, plans) {
  if (!l || !plans || !plans.length) return -1;
  var ex = Number(l.area) || 0;
  var sp = Number(l.supplyArea) || 0;
  if (!(ex > 0) && !(sp > 0)) return -1;
  var best = -1, bestScore = Infinity;
  plans.forEach(function (p, i) {
    var pex = Number(p.exclusiveM2) || 0;
    var psp = Number(p.supplyM2) || 0;
    var score = 0, used = false;
    if (ex > 0 && pex > 0) { score += Math.abs(ex - pex); used = true; }
    if (sp > 0 && psp > 0) { score += Math.abs(sp - psp); used = true; }
    if (!used) return;
    if (score < bestScore - 1e-9) { bestScore = score; best = i; }
  });
  return best;
}

function initModalAptState(l) {
  var c = modalAptComplexOf(l);
  modalAptState = { listingId: l ? l.id : "", key: c ? aptInfoKeyOf(c) : "", autoPlanIndex: -1 };
  modalAptDiagramState.key = "";
  modalAptDiagramState.index = 0;
  modalAptPlanState.key = "";
  modalAptPlanState.index = 0;
  if (!c) return;
  var info = aptInfoOf(c);
  var plans = aptUnitPlansOf(info);
  var autoIdx = autoUnitPlanIndexFor(l, plans);
  var dgs = (Array.isArray(info.diagrams) ? info.diagrams : []).filter(function (d) { return d && d.url; });
  modalAptState.autoPlanIndex = autoIdx;
  modalAptDiagramState.key = modalAptState.key;
  modalAptDiagramState.index = aptDefaultDiagramIndex(dgs);
  modalAptPlanState.key = modalAptState.key;
  modalAptPlanState.index = autoIdx >= 0 ? autoIdx : 0;
}

function modalAptAreaText(l) {
  if (!l) return "";
  var parts = [];
  if (Number(l.area) > 0) parts.push("전용 " + formatArea(l.area));
  if (Number(l.supplyArea) > 0) parts.push("공급 " + formatArea(l.supplyArea));
  return parts.join(" / ");
}

function redev2ModalRows(info) {
  var ov = {}, bd = {};
  (info.overview || []).forEach(function (r) { ov[r[0]] = r[1]; });
  (info.building || []).forEach(function (r) { bd[r[0]] = r[1]; });
  var farBcr = (bd["용적률"] || bd["건폐율"])
    ? (bd["용적률"] || "") + (bd["건폐율"] ? " / 건폐율 " + bd["건폐율"] : "")
    : "";
  return [
    ["시공사", ov["시공사"]],
    ["사업시행인가", ov["사업시행인가"]],
    ["관리처분계획 인가", ov["관리처분계획 인가"]],
    ["규모", bd["규모"]],
    ["세대수", bd["세대수"]],
    ["용적률 · 건폐율", farBcr],
    ["이주 예정", ov["이주 예정"]]
  ].filter(function (r) { return r[1]; });
}

function modalAptCardShellHTML(c, info, rows, plans, kindLabel) {
  var chips = [];
  if (c.district === "성사동" || c.district === "주교동") {
    chips.push('<span class="apt-card-badge">' + esc(c.district) + "</span>");
  }
  (info.chips || []).forEach(function (ch) {
    if (ch) chips.push('<span class="apt-card-chip">' + esc(ch) + "</span>");
  });
  var name = c.redev ? (info.name || c.name) : c.name;
  var autoIdx = modalAptState.key === aptInfoKeyOf(c) ? modalAptState.autoPlanIndex : -1;
  var hint = "";
  if (plans.length) {
    if (autoIdx >= 0 && plans[autoIdx]) {
      var areaText = modalAptAreaText(currentModalListing());
      hint = '<p class="modal-apt-auto">' + (areaText ? "매물 면적(" + esc(areaText) + ")과 " : "") +
        "가장 가까운 <strong>" + esc(plans[autoIdx].type || ("타입 " + (autoIdx + 1))) + " 타입</strong>을 먼저 보여 드려요. 다른 평형은 아래 칩을 눌러 바꿀 수 있어요.</p>";
    } else {
      hint = '<p class="modal-apt-auto">아래 칩을 눌러 평형별 면적과 구조를 확인할 수 있어요.</p>';
    }
  }
  return '<div class="modal-apt-head">' +
      '<h3 class="modal-h3">단지 정보 · 면적별 구조 · 평면도</h3>' +
      '<span class="modal-apt-sub">' + (c.redev ? "재개발 사업 정보" : "공개 자료 기준") + "</span>" +
    "</div>" +
    '<article class="apt-card modal-apt-card" aria-label="' + esc(kindLabel) + '">' +
      '<div class="apt-card-head">' +
        '<div class="apt-card-title">' +
          '<h4 class="apt-card-name">' + esc(name) + "</h4>" +
          chips.join("") +
          '<span class="apt-card-tools">' + unitToggleHTML("is-sm") + "</span>" +
        "</div>" +
        (info.address ? '<p class="apt-card-addr">' + esc(info.address) + "</p>" : "") +
        (info.note ? '<p class="apt-card-note">' + esc(info.note) + "</p>" : "") +
      "</div>" +
      (rows.length ? '<dl class="apt-card-grid">' + rows.map(function (r) {
        return '<div class="apt-card-item"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
      }).join("") + "</dl>" : "") +
      (isSkyeelComplex(c) ? skyGuideHTML() : "") +
      (isForenaComplex(c) ? forenaGuideHTML() : "") +
      hint +
      aptDiagramsHTML(c, info, "modal") +
      '<p class="apt-card-foot">' + esc(c.redev
        ? "공개 자료 기준 · 실제 계약 전 관리처분계획·감정평가 확인 권장 · 도면은 조합 안내 자료 참고용"
        : "공개 자료 기준 · 실제 계약 전 건축물대장 확인 권장 · 도면은 현장 브로마이드 참고용") + "</p>" +
    "</article>";
}

function modalAptSectionInnerHTML(l) {
  var c = modalAptComplexOf(l);
  if (!c) return "";
  if (c.redev) {
    var rInfo = REDEV2_INFO;
    var rRows = redev2ModalRows(rInfo);
    var rPlans = aptUnitPlansOf(rInfo);
    var rDgs = (Array.isArray(rInfo.diagrams) ? rInfo.diagrams : []).filter(function (d) { return d && d.url; });
    if (!rRows.length && !rPlans.length && !rDgs.length) return "";
    return modalAptCardShellHTML(c, rInfo, rRows, rPlans, rInfo.name + " 사업 정보");
  }
  if (aptInfoState !== "ready" || !aptInfoMap) return "";
  var info = aptInfoMap[aptInfoKeyOf(c)];
  if (!info) return "";
  var rows = aptSummaryRows(info);
  var plans = aptUnitPlansOf(info);
  var dgs = (Array.isArray(info.diagrams) ? info.diagrams : []).filter(function (d) { return d && d.url; });
  if (!rows.length && !plans.length && !dgs.length) return "";
  return modalAptCardShellHTML(c, info, rows, plans, c.name + " 단지 정보");
}

function renderModalAptSection() {
  var content = $("#modal-content");
  var anchor = content ? content.querySelector("[data-modal-apt]") : null;
  if (!anchor) return;
  var l = currentModalListing();
  if (!l) { anchor.hidden = true; anchor.innerHTML = ""; return; }
  if (modalAptState.listingId !== l.id) initModalAptState(l);
  var html = modalAptSectionInnerHTML(l);
  if (!html) { anchor.hidden = true; anchor.innerHTML = ""; return; }
  anchor.innerHTML = html;
  anchor.hidden = false;
}

/* 단지 데이터(apt-complexes.json)가 늦게 도착하면 열린 매물 모달의 단지 섹션도 다시 그린다 */
function refreshModalAptAfterData() {
  var modal = $("#listing-modal");
  if (!modal || !modal.open) return;
  modalAptState.listingId = "";
  renderModalAptSection();
}

function resetFilters() {
  state.category = "전체";
  state.transaction = "전체";
  state.region = REGION_ALL;
  state.complex = "전체";
  state.query = "";
  state.sort = "recommended";
  state.showAll = false;
  state.aptOpen = false;
  state.aptRegion = "전체";
  state.aptQuery = "";
  state.aptSort = "name";
  const search = $("#search-input");
  if (search) search.value = "";
  const aptSearch = $("#apt-search-input");
  if (aptSearch) aptSearch.value = "";
  const sortSel = $("#sort-select");
  if (sortSel) sortSel.value = "recommended";
  renderListings();
}

function applyCategoryShortcut(category) {
  state.category = category;
  state.transaction = "전체";
  state.region = REGION_ALL;
  state.complex = "전체";
  state.query = "";
  state.showAll = false;
  state.aptOpen = false;
  state.aptRegion = "전체";
  state.aptQuery = "";
  state.aptSort = "name";
  const search = $("#search-input");
  if (search) search.value = "";
  const aptSearch = $("#apt-search-input");
  if (aptSearch) aptSearch.value = "";
  renderListings();
  const target = $("#listings");
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ───────────────────────── 9-1. 예상 중개보수 · 취득세 계산기 ─────────────────────────
   근거 법령·조례 (2026-12-23 공식 원문·공고 확인)
   - 중개보수(주택): 「공인중개사법 시행규칙」 별표 1(시행 2021.10.19) ·
     「경기도 주택 중개보수 등에 관한 조례」 별표 1(시행 2025.9.26.) — 매매·교환 0.6/0.5/0.4/0.5/0.6/0.7%,
     임대차 등 0.5/0.4/0.3/0.4/0.5/0.6% (5천만원 미만 25만·20만원, 5천만~2억 80만원, 5천만~1억 30만원 한도)
   - 중개보수(오피스텔): 같은 규칙 제20조 제4항·별표 2 — 전용 85㎡ 이하 + 전용 입식 부엌·전용 수세식 화장실·목욕시설:
     매매·교환 0.5%, 임대차 0.4% / 그 외 0.9% 이내 협의
   - 중개보수(그 외 토지·상가): 같은 규칙 제20조 제4항 제2호 — 0.9% 이내 협의
   - 월세 거래금액: 같은 규칙 제20조 제5항 — 보증금 + (월세×100), 합산 5천만원 미만이면 보증금 + (월세×70)
   - 취득세(주택 유상취득): 「지방세법」 제11조 제1항 제8호 — 6억 이하 1%, 6억 초과 9억 이하 (취득가액×2/3억−3)%,
     9억 초과 3% (소수점 다섯째 자리 반올림)
   - 취득세 중과: 같은 법 제13조의2 — 조정대상지역 2주택 8%·3주택 이상 12%,
     비조정대상지역 3주택 8%·4주택 이상 12% (비조정 2주택은 일반세율)
   - 지방교육세: 같은 법 제151조 제1항 제1호 — 주택 유상취득 취득세율의 10%(×50%×20%), 중과 0.4%,
     그 외 (세율−2%)×20% (4% → 0.4%, 농지 3% → 0.2%)
   - 농어촌특별세: 「농어촌특별세법」 제5조 — 전용 85㎡ 초과 주택만: 일반 0.2%, 8% 중과 0.6%, 12% 중과 1.0%
     (85㎡ 이하 주택 비과세) / 상가·토지·오피스텔 0.2%
   - 비주택·오피스텔 취득세: 취득세 4.0% + 지방교육세 0.4% + 농어촌특별세 0.2% = 4.6%
     (오피스텔은 주거용·업무용 구분 없이 4.6%, 농지는 3.0% + 0.2% + 0.2% = 3.4%)
   - 조정대상지역: 고양시 덕양구는 2022.11.14 해제 이후 미지정 (국토교통부 2026.12.18 보도자료·공고 2026-882호 기준)
*/
const BROKERAGE_HOUSING_SALE_TIERS = [
  { below: 5000, label: "5천만원 미만", ratePct: 0.6, capWon: 250000 },
  { below: 20000, label: "5천만원 이상 2억원 미만", ratePct: 0.5, capWon: 800000 },
  { below: 90000, label: "2억원 이상 9억원 미만", ratePct: 0.4, capWon: 0 },
  { below: 120000, label: "9억원 이상 12억원 미만", ratePct: 0.5, capWon: 0 },
  { below: 150000, label: "12억원 이상 15억원 미만", ratePct: 0.6, capWon: 0 },
  { below: Infinity, label: "15억원 이상", ratePct: 0.7, capWon: 0 }
];
const BROKERAGE_HOUSING_LEASE_TIERS = [
  { below: 5000, label: "5천만원 미만", ratePct: 0.5, capWon: 200000 },
  { below: 10000, label: "5천만원 이상 1억원 미만", ratePct: 0.4, capWon: 300000 },
  { below: 60000, label: "1억원 이상 6억원 미만", ratePct: 0.3, capWon: 0 },
  { below: 120000, label: "6억원 이상 12억원 미만", ratePct: 0.4, capWon: 0 },
  { below: 150000, label: "12억원 이상 15억원 미만", ratePct: 0.5, capWon: 0 },
  { below: Infinity, label: "15억원 이상", ratePct: 0.6, capWon: 0 }
];

/* 매물 카테고리 → 계산 구분: housing(주택: 아파트·빌라·다가구·투룸·단독주택·원룸 등) · officetel(오피스텔) · nonhousing(상가·토지·상가주택) · rights(입주권·분양권) */
function calcListingKind(l) {
  const cat = String(l && l.category || "");
  if (cat === "오피스텔") return "officetel";
  if (cat === "입주권·분양권") return "rights";
  if (cat === "상가" || cat === "상가주택" || cat === "토지") return "nonhousing";
  if (cat === "재개발") {
    return /대지|토지|나대지|임야/.test(String(l.buildingUse || "")) ? "nonhousing" : "housing";
  }
  return "housing";
}

/* 월세 거래금액(환산보증금, 만원): 보증금 + 월세×100, 합산 5천만원 미만이면 보증금 + 월세×70 */
function calcMonthlyRentDeposit(depositManwon, rentManwon) {
  const dep = Number(depositManwon) || 0;
  const rent = Number(rentManwon) || 0;
  const firstPass = dep + rent * 100;
  if (firstPass < 5000) return { amount: dep + rent * 70, multiplier: 70, firstPass: firstPass };
  return { amount: firstPass, multiplier: 100, firstPass: firstPass };
}

/* 중개보수 상한 계산 (금액 단위: 만원 → 결과: 원) */
function calcBrokerageQuote(l) {
  const tx = effectiveTransaction(l);
  let amountManwon = 0;
  let conv = null;
  if (tx === "월세") {
    const dep = Number(l.deposit) || 0;
    const rent = Number(l.rent) || 0;
    if (dep <= 0 && rent <= 0) return null;
    conv = calcMonthlyRentDeposit(dep, rent);
    amountManwon = conv.amount;
    if (amountManwon <= 0) return null;
  } else {
    amountManwon = Number(l.price) || 0;
    if (amountManwon <= 0) return null;
  }

  const kind = calcListingKind(l);
  const isSale = tx === "매매";
  const area = Number(l.area) || 0;
  let tiers = null;
  let ratePct = 0;
  let label = "";
  let tierLabel = "";
  let capWon = 0;
  let officetelResidential = false;
  let basis = "";

  if (kind === "officetel") {
    if (area > 0 && area <= 85) {
      officetelResidential = true;
      ratePct = isSale ? 0.5 : 0.4;
      label = isSale ? "오피스텔 매매·교환" : "오피스텔 임대차";
      tierLabel = "전용 85㎡ 이하(주거용 요건 충족 시)";
    } else {
      ratePct = 0.9;
      label = "오피스텔(주택 외)";
      tierLabel = area > 85 ? "전용 85㎡ 초과 · 0.9% 이내 협의" : "전용면적 확인 필요 · 0.9% 이내 협의";
      basis = tierLabel;
    }
  } else if (kind === "nonhousing") {
    ratePct = 0.9;
    label = "주택 외(상가·토지 등)";
    tierLabel = "0.9% 이내 협의";
    basis = tierLabel;
  } else if (kind === "rights") {
    tiers = isSale ? BROKERAGE_HOUSING_SALE_TIERS : BROKERAGE_HOUSING_LEASE_TIERS;
    label = isSale ? "입주권·분양권 · 주택 매매 기준" : "입주권·분양권 · 주택 임대차 기준";
  } else {
    tiers = isSale ? BROKERAGE_HOUSING_SALE_TIERS : BROKERAGE_HOUSING_LEASE_TIERS;
    label = isSale ? "주택 매매·교환" : "주택 임대차";
  }

  let feeWon = 0;
  if (tiers) {
    let tier = tiers[tiers.length - 1];
    for (let i = 0; i < tiers.length; i++) {
      if (amountManwon < tiers[i].below) { tier = tiers[i]; break; }
    }
    ratePct = tier.ratePct;
    capWon = kind === "rights" ? 0 : (tier.capWon || 0);
    tierLabel = tier.label;
    if (kind === "rights") {
      feeWon = null; /* 입주권·분양권은 중개보수 금액을 계산·표시하지 않고 법정 상한요율만 안내 */
    } else {
      feeWon = Math.floor(amountManwon * 10000 * ratePct / 100 + 1e-6);
      if (capWon && feeWon > capWon) feeWon = capWon;
    }
  } else {
    feeWon = Math.floor(amountManwon * 10000 * ratePct / 100 + 1e-6);
  }

  return {
    tx: tx, isSale: isSale, amountManwon: amountManwon, conv: conv,
    kind: kind, area: area, ratePct: ratePct, label: label, tierLabel: tierLabel,
    capWon: capWon, feeWon: feeWon, officetelResidential: officetelResidential
  };
}

/* 주택 유상취득 기본세율(%) — 6억 이하 1%, 6~9억 누진, 9억 초과 3% */
function calcHousingGeneralRatePct(priceManwon) {
  if (priceManwon <= 60000) return 1;
  if (priceManwon <= 90000) {
    const pct = (priceManwon / 10000) * (2 / 3) - 3;
    return Math.round(pct * 10000) / 10000;
  }
  return 3;
}

/* 예상 취득세 계산 (금액 단위: 만원 → 결과: 원)
   opts = { kind, priceManwon, houseCount(1|2|3), adjusted(bool), over85(bool), farm(bool) } */
function calcAcquisitionTax(opts) {
  const priceManwon = Number(opts.priceManwon) || 0;
  if (priceManwon <= 0) return null;
  const kind = opts.kind;
  const priceWon = priceManwon * 10000;

  if (kind === "rights") return { applicable: false, reason: "rights" };

  if (kind === "nonhousing" || kind === "officetel") {
    const farm = !!opts.farm && kind === "nonhousing";
    const acqRatePct = farm ? 3 : 4;
    const eduRatePct = farm ? 0.2 : 0.4;
    const ruralRatePct = 0.2;
    const acqWon = Math.floor(priceWon * acqRatePct / 100 + 1e-6);
    const eduWon = Math.floor(priceWon * eduRatePct / 100 + 1e-6);
    const ruralWon = Math.floor(priceWon * ruralRatePct / 100 + 1e-6);
    return {
      applicable: true, kind: kind, tier: "flat", farm: farm,
      acqRatePct: acqRatePct, eduRatePct: eduRatePct, ruralRatePct: ruralRatePct,
      acqWon: acqWon, eduWon: eduWon, ruralWon: ruralWon,
      totalWon: acqWon + eduWon + ruralWon
    };
  }

  const generalPct = calcHousingGeneralRatePct(priceManwon);
  const houseCount = Number(opts.houseCount) || 1;
  const adjusted = !!opts.adjusted;
  let tier = "general";
  let acqRatePct = generalPct;
  if (houseCount === 2 && adjusted) { tier = "mid8"; acqRatePct = 8; }
  else if (houseCount >= 3) { tier = adjusted ? "heavy12" : "mid8"; acqRatePct = adjusted ? 12 : 8; }

  const acqWon = Math.floor(priceWon * acqRatePct / 100 + 1e-6);
  let eduRatePct, eduWon;
  if (tier === "general") {
    eduRatePct = Math.round(acqRatePct * 0.1 * 10000) / 10000;
    eduWon = Math.floor(priceWon * acqRatePct * 0.5 * 0.2 / 100 + 1e-6);
  } else {
    eduRatePct = 0.4;
    eduWon = Math.floor(priceWon * 0.4 / 100 + 1e-6);
  }
  let ruralRatePct = 0;
  let ruralWon = 0;
  if (opts.over85) {
    ruralRatePct = tier === "general" ? 0.2 : (tier === "mid8" ? 0.6 : 1.0);
    ruralWon = Math.floor(priceWon * ruralRatePct / 100 + 1e-6);
  }
  return {
    applicable: true, kind: "housing", tier: tier, houseCount: houseCount, adjusted: adjusted,
    over85: !!opts.over85, acqRatePct: acqRatePct, generalRatePct: generalPct,
    eduRatePct: eduRatePct, ruralRatePct: ruralRatePct,
    acqWon: acqWon, eduWon: eduWon, ruralWon: ruralWon,
    totalWon: acqWon + eduWon + ruralWon
  };
}

function formatCalcRate(pct) {
  const n = Math.round(Number(pct) * 10000) / 10000;
  return String(n) + "%";
}

function calcComma(value) {
  return String(Math.round(Number(value) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/* 계산기 전용 만원 표기 — 기기·브라우저 로케일에 관계없이 동일하게 표시 (78000 → 7억 8,000만원) */
function calcManwonText(value) {
  const v = Math.round(Number(value) || 0);
  if (v <= 0) return "0만원";
  const eok = Math.floor(v / 10000);
  const man = v % 10000;
  if (eok && man) return eok + "억 " + calcComma(man) + "만원";
  if (eok) return eok + "억원";
  return calcComma(man) + "만원";
}

/* 원 → { main: "약 OO만원", exact: "O,OOO,OOO원" } */
function formatCalcMoney(won) {
  const w = Math.max(0, Math.round(Number(won) || 0));
  if (w < 10000) return { main: calcComma(w) + "원", exact: "" };
  const man = Math.round(w / 10000);
  return { main: "약 " + calcManwonText(man), exact: calcComma(w) + "원" };
}

function calcMoneyInnerHTML(won) {
  const m = formatCalcMoney(won);
  return '<strong class="calc-amt-main">' + esc(m.main) + '</strong>' +
    (m.exact ? '<span class="calc-amt-exact">' + esc(m.exact) + '</span>' : '');
}

function calcChipHTML(field, value, label, active) {
  return '<button type="button" class="calc-chip' + (active ? " is-active" : "") + '"' +
    ' data-calc-chip="' + esc(field) + '" data-value="' + esc(value) + '"' +
    ' aria-pressed="' + (active ? "true" : "false") + '">' + esc(label) + '</button>';
}

function calcReceiptRowHTML(label, rateText, amountHTML) {
  return '<div class="calc-receipt-row"><dt>' + esc(label) +
    (rateText ? '<span class="calc-rate">' + esc(rateText) + '</span>' : "") +
    '</dt><dd>' + amountHTML + '</dd></div>';
}

function calcFeeFormulaHTML(quote, l) {
  const amountText = calcManwonText(quote.amountManwon);
  if (quote.tx === "월세") {
    const dep = Number(l.deposit) || 0;
    const rent = Number(l.rent) || 0;
    const mulNote = quote.conv.multiplier === 70 ? " (×100 합산액 5,000만원 미만 → 70배 적용)" : "";
    return '<p class="calc-formula">환산보증금 <strong>' + esc(amountText) + '</strong> = 보증금 ' +
      esc(calcManwonText(dep)) + " + 월세 " + esc(calcManwonText(rent)) + " × " + quote.conv.multiplier + esc(mulNote) + '</p>' +
      '<p class="calc-formula calc-formula-sub">' + esc(amountText) + " × " + esc(formatCalcRate(quote.ratePct)) +
      (quote.tierLabel ? " · " + esc(quote.tierLabel) : "") +
      (quote.capWon ? " · 한도액 " + esc(calcManwonText(quote.capWon / 10000)) : "") + '</p>';
  }
  const priceWord = quote.tx === "전세" ? "전세금" : "매매가";
  const txLabel = quote.tx === "전세" ? "주택 임대차" : quote.label;
  return '<p class="calc-formula">' + esc(priceWord) + " " + esc(amountText) + " × " + esc(formatCalcRate(quote.ratePct)) +
    " · " + esc(txLabel) + " · " + esc(quote.tierLabel) +
    (quote.capWon ? " · 한도액 " + esc(calcManwonText(quote.capWon / 10000)) : "") + '</p>';
}

function calcHousingTaxHTML(l, quote, tax, state) {
  const houseChips = calcChipHTML("house", "1", "1주택", state.houseCount === 1) +
    calcChipHTML("house", "2", "2주택", state.houseCount === 2) +
    calcChipHTML("house", "3", "3주택 이상", state.houseCount >= 3);
  const adjustedChips = calcChipHTML("adjusted", "0", "비조정", !state.adjusted) +
    calcChipHTML("adjusted", "1", "조정대상", state.adjusted);
  const overChips = calcChipHTML("over85", "0", "아니오", !state.over85) +
    calcChipHTML("over85", "1", "예 (85㎡ 초과)", state.over85);

  let pill = "";
  if (tax.tier === "general") {
    pill = (tax.houseCount === 1 ? "1주택" : "2주택 · 비조정 일반세율") + " · " + formatCalcRate(tax.acqRatePct);
  } else if (tax.tier === "mid8") {
    pill = (state.adjusted ? "조정대상 2주택" : "비조정 3주택") + " · 8%";
  } else {
    pill = "조정대상 3주택 이상 · 12%";
  }

  const hints = [];
  hints.push("고양시 덕양구는 현행 조정대상지역이 아닙니다(2022.11.14 해제 · 2026.12 기준).");
  if (tax.tier === "general" && state.houseCount === 2 && !state.adjusted) {
    hints.push("비조정지역 2주택은 1주택과 같은 일반세율입니다(조정대상지역 2주택부터 8% 중과).");
  }
  if (tax.tier === "general" && quote.amountManwon > 60000 && quote.amountManwon <= 90000) {
    hints.push("6억 초과 9억 이하 세율 = (취득가액 × 2/3억 − 3)% (소수점 다섯째 자리 반올림).");
  }
  if (tax.tier === "mid8" && !state.adjusted && state.houseCount >= 3) {
    hints.push("비조정지역 4주택 이상은 12%가 적용됩니다.");
  }
  if (tax.tier !== "general") {
    hints.push("다주택 중과는 일시적 2주택 등 예외가 있으며, 조정대상지역 여부는 취득일 기준입니다.");
  }
  hints.push("전용 85㎡ 초과 주택만 농어촌특별세가 부과되며, 85㎡ 이하는 비과세입니다.");

  const ruralHTML = tax.over85
    ? calcMoneyInnerHTML(tax.ruralWon)
    : '<strong class="calc-amt-main">0원</strong><span class="calc-amt-note">전용 85㎡ 이하 비과세</span>';

  return '<div class="calc-block calc-tax">' +
    '<div class="calc-block-head"><h4 class="calc-block-title">예상 취득세</h4>' +
      '<span class="calc-pill calc-pill-tax">' + esc(pill) + '</span></div>' +
    '<div class="calc-chip-group"><span class="calc-chip-label">주택 수</span>' +
      '<div class="calc-chip-row" role="group" aria-label="주택 수">' + houseChips + '</div></div>' +
    '<div class="calc-chip-group"><span class="calc-chip-label">조정대상지역</span>' +
      '<div class="calc-chip-row" role="group" aria-label="조정대상지역">' + adjustedChips + '</div></div>' +
    '<div class="calc-chip-group"><span class="calc-chip-label">전용 85㎡ 초과</span>' +
      '<div class="calc-chip-row" role="group" aria-label="전용면적 85제곱미터 초과 여부">' + overChips + '</div></div>' +
    '<dl class="calc-receipt">' +
      calcReceiptRowHTML("취득세", formatCalcRate(tax.acqRatePct), calcMoneyInnerHTML(tax.acqWon)) +
      calcReceiptRowHTML("지방교육세", tax.tier === "general" ? "취득세율의 10%" : formatCalcRate(tax.eduRatePct), calcMoneyInnerHTML(tax.eduWon)) +
      calcReceiptRowHTML("농어촌특별세", tax.over85 ? formatCalcRate(tax.ruralRatePct) : "비과세", ruralHTML) +
      '<div class="calc-receipt-row calc-receipt-total"><dt>취득세 합계</dt><dd>' + calcMoneyInnerHTML(tax.totalWon) + '</dd></div>' +
    '</dl>' +
    hints.map(function (t) { return '<p class="calc-hint">※ ' + esc(t) + '</p>'; }).join("") +
  '</div>';
}

function calcFlatTaxHTML(l, quote, tax) {
  const kind = quote.kind;
  let pill = tax.farm ? "농지 유상취득 3.4%" : "비주택 유상취득 4.6%";
  let note = "";
  if (kind === "officetel") {
    pill = "오피스텔 유상취득 4.6%";
    note = "오피스텔은 건축물대장상 업무시설로 취득세 4.6%(주거용·업무용 동일, 다주택 중과 없음)가 적용됩니다. 주거용으로 주택분 재산세를 내는 오피스텔은 이후 다른 주택 취득 시 주택 수에 가산됩니다.";
  } else if (l.category === "상가주택") {
    note = "주택 면적이 건물 면적의 1/2 이상인 상가주택은 주택 요율·주택 취득세율이 적용됩니다.";
  } else if (l.category === "토지") {
    note = "토지가 농지인 경우 취득세 3.0% + 지방교육세 0.2% + 농어촌특별세 0.2% = 3.4%가 적용됩니다.";
  }
  return '<div class="calc-block calc-tax">' +
    '<div class="calc-block-head"><h4 class="calc-block-title">예상 취득세</h4>' +
      '<span class="calc-pill calc-pill-tax">' + esc(pill) + '</span></div>' +
    '<dl class="calc-receipt">' +
      calcReceiptRowHTML("취득세", formatCalcRate(tax.acqRatePct), calcMoneyInnerHTML(tax.acqWon)) +
      calcReceiptRowHTML("지방교육세", formatCalcRate(tax.eduRatePct), calcMoneyInnerHTML(tax.eduWon)) +
      calcReceiptRowHTML("농어촌특별세", formatCalcRate(tax.ruralRatePct), calcMoneyInnerHTML(tax.ruralWon)) +
      '<div class="calc-receipt-row calc-receipt-total"><dt>취득세 합계</dt><dd>' + calcMoneyInnerHTML(tax.totalWon) + '</dd></div>' +
    '</dl>' +
    (note ? '<p class="calc-hint">※ ' + esc(note) + '</p>' : "") +
  '</div>';
}

/* 입주권·분양권 전용: 중개보수 금액(숫자) 없이 법정 상한요율만 안내.
   분양권·입주권은 거래 시점 기납부 금액 + 프리미엄 등을 기준으로 주택 상한요율을 적용하므로 금액은 상담 안내. */
function calcRightsBodyHTML(l, quote) {
  const tiers = quote.isSale ? BROKERAGE_HOUSING_SALE_TIERS : BROKERAGE_HOUSING_LEASE_TIERS;
  const tierWord = quote.isSale ? "매매·교환" : "임대차";
  const amountText = calcManwonText(quote.amountManwon);
  let minRate = tiers[0].ratePct;
  let maxRate = tiers[0].ratePct;
  const rows = tiers.map(function (t) {
    if (t.ratePct < minRate) minRate = t.ratePct;
    if (t.ratePct > maxRate) maxRate = t.ratePct;
    const cur = t.label === quote.tierLabel;
    return '<div class="calc-tier-row' + (cur ? " is-current" : "") + '">' +
      '<span>' + esc(t.label) + (cur ? " · 현재 표시 금액 구간" : "") + '</span>' +
      '<strong class="calc-tier-rate">' + esc(formatCalcRate(t.ratePct)) + '</strong></div>';
  }).join("");
  return '<div class="calc-block calc-fee calc-fee-rights">' +
      '<div class="calc-block-head"><h4 class="calc-block-title">중개보수 법정 상한요율</h4>' +
        '<span class="calc-pill">입주권·분양권 · 주택 ' + esc(tierWord) + ' 상한요율</span></div>' +
      '<div class="calc-figure"><strong class="calc-figure-main">' + esc(formatCalcRate(quote.ratePct)) + '</strong>' +
        '<span class="calc-figure-exact">상한요율 · ' + esc(quote.tierLabel) + ' 구간 (표시 금액 ' + esc(amountText) + ' 기준)</span></div>' +
      '<p class="calc-formula">분양권·입주권은 거래 시점의 <strong>기납부 금액 + 프리미엄</strong> 등을 기준으로 법정 상한요율(' +
        esc(formatCalcRate(minRate)) + ' ~ ' + esc(formatCalcRate(maxRate)) + ')을 적용합니다. 정확한 중개보수 금액은 상담 시 안내드립니다.</p>' +
      '<div class="calc-tier-list" aria-label="주택 ' + esc(tierWord) + ' 상한요율 구간">' + rows + '</div>' +
      '<p class="calc-hint">※ 위 요율은 「경기도 주택 중개보수 등에 관한 조례」상 법정 상한요율이며 실제 보수는 상한 내에서 협의합니다. 표시 금액 구간과 실제 적용 구간(기납부 금액 + 프리미엄 등)이 다를 수 있습니다.</p>' +
    '</div>' +
    '<ul class="calc-notes">' +
      '<li>법정 상한요율 기준 · 실제 보수는 한도 내 협의 · 부가세(VAT 10%) 별도(간이과세자는 별도 안내)</li>' +
      '<li>※ 분양권·입주권의 중개보수는 실제 거래금액(기납부 금액 + 프리미엄 등)에 따라 달라지므로 계약 전 중개사무소에 확인하시기 바랍니다.</li>' +
    '</ul>';
}

/* ───────── 입주권·분양권 모달 아코디언 (기본 접힘) ─────────
   1) 중개보수 계산 기준 · 참고 예시 — 매물특징·설명의 수치를 파싱해 참고 거래금액·상한액 예시를 보여 준다.
   2) 고양더샵포레나 중도금 납부 일정 — 고양더샵포레나 매물에만 표시.
   ※ 금액 안내는 중개보수 기준만 담는다(H님 지시). */
const RIGHTS_GUIDE_NOTE = "※ 실제 중개보수는 계약 시점 납부 확인서 기준(유상옵션 기납부금 등 포함)으로 최종 산정합니다.";
const RIGHTS_RATE_TABLE = [
  { label: "2억원 이상 9억원 미만", ratePct: 0.4 },
  { label: "9억원 이상 12억원 미만", ratePct: 0.5 }
];
const THESHARP_MIDPAY_SCHEDULE = {
  member: {
    title: "조합원 입주권", sub: "계약금 5% 별도",
    rows: [
      ["1차", "2025-01-17", "5%"],
      ["2차", "2025-05-08", "10%"],
      ["3차", "2025-11-05", "10%"],
      ["4차", "2026-05-07", "10%"],
      ["5차", "2026-12-08", "10%"],
      ["6차", "2027-07-06", "10%"],
      ["잔금", "입주 시", "추가분담금의 40% 자납"]
    ]
  },
  general: {
    title: "일반분양권", sub: "계약금 5% · 중도금 60% 6회 · 잔금 35%",
    rows: [
      ["1차", "2025-08-20", "10%"],
      ["2차", "2025-12-22", "10%"],
      ["3차", "2026-04-20", "10%"],
      ["4차", "2026-12-21", "10%"],
      ["5차", "2027-04-20", "10%"],
      ["6차", "2027-09-20", "10%"],
      ["잔금", "입주지정일", "35%"]
    ]
  }
};
const THESHARP_SCHEDULE_NOTE = "※ 조합원 일정은 사업 진행 상황에 따라 변동될 수 있으며, 일반분양권 일정은 2025.04.29 입주자모집공고 기준입니다.";

/* 설명문 금액 표기 파서: "110,000,000원" · "1억" · "1억 1,000만원" · "1,849만원" → 원(정수), 실패 시 NaN */
function parseWonText(raw) {
  const s = String(raw == null ? "" : raw).replace(/\s+/g, " ").trim();
  if (!s) return NaN;
  let m = s.match(/(\d[\d,]*(?:\.\d+)?)\s*원/);
  if (m) return Math.round(parseFloat(m[1].replace(/,/g, "")));
  let total = 0, hit = false;
  m = s.match(/(\d+(?:\.\d+)?)\s*억/);
  if (m) { total += parseFloat(m[1]) * 100000000; hit = true; }
  m = s.match(/(\d[\d,]*(?:\.\d+)?)\s*만원?/);
  if (m) { total += parseFloat(m[1].replace(/,/g, "")) * 10000; hit = true; }
  return hit ? Math.round(total) : NaN;
}

/* 입주권·분양권 참고 예시 계산 — 설명문에서 권리가액·프리미엄·분양계약금(5%)·옵션계약금(10%)·중도금 1~5회차를 읽는다.
   하나라도 못 읽으면 null을 돌려 오계산하지 않는다. */
function parseRightsDealExample(l) {
  const desc = String((l && l.description) || "");
  if (!desc) return null;
  const grab = function (re) {
    const m = desc.match(re);
    return m ? parseWonText(m[1].slice(0, 40)) : NaN;
  };
  const rightsValue = grab(/권리가액\s*[:：]\s*([^\n]+)/);
  const premium = grab(/프리미엄\s*[:：]\s*([^\n]+)/);
  const contractPay = grab(/분양계약금\s*\(5%\)\s*[:：]\s*([^\n]+)/);
  if (!isFinite(rightsValue) || rightsValue <= 0) return null;
  if (!isFinite(premium) || premium < 0) return null;
  if (!isFinite(contractPay) || contractPay <= 0) return null;
  let optionPay = grab(/옵션계약금\s*\(10%\)\s*[:：]\s*([^\n]+)/);
  const optionListed = isFinite(optionPay) && optionPay > 0;
  if (!optionListed) optionPay = 0;
  let midPay = 0;
  for (let n = 1; n <= 5; n++) {
    const v = grab(new RegExp("중도금\\s*" + n + "회차\\s*[:：]\\s*([^\\n]+)"));
    if (!isFinite(v) || v <= 0) return null;
    midPay += v;
  }
  const dealWon = rightsValue + contractPay + midPay + optionPay + premium;
  const dealManwon = dealWon / 10000;
  let tier = null;
  for (let i = 0; i < BROKERAGE_HOUSING_SALE_TIERS.length; i++) {
    if (dealManwon < BROKERAGE_HOUSING_SALE_TIERS[i].below) { tier = BROKERAGE_HOUSING_SALE_TIERS[i]; break; }
  }
  if (!tier) return null;
  let capWon = dealWon * tier.ratePct / 100;
  if (tier.capWon) capWon = Math.min(capWon, tier.capWon);
  return {
    rightsValue: rightsValue, premium: premium, contractPay: contractPay,
    midPay: midPay, optionPay: optionPay, optionListed: optionListed,
    dealWon: dealWon, tier: tier, capWon: Math.round(capWon)
  };
}

function isTheSharpForenaListing(l) {
  return !!(l && l.category === "입주권·분양권" && matchesRightsComplex(l, "고양더샵포레나"));
}

/* 금액 표기: 만원 단위로 떨어지면 "1억 1,000만원"·"1,649만원", 아니면 "51,486,884원" (입주권 초기투자금 계산식용) */
function forenaMoneyText(won) {
  const n = Math.round(Number(won));
  if (!isFinite(n) || n < 0) return "";
  if (n % 10000 !== 0) return calcComma(n) + "원";
  const man = n / 10000;
  const eok = Math.floor(man / 10000);
  const rest = man % 10000;
  let s = "";
  if (eok) s += calcComma(eok) + "억";
  if (rest) s += (s ? " " : "") + calcComma(rest) + "만";
  return (s || "0") + "원";
}

function forenaMoneyValue(won) {
  const m = formatCalcMoney(won);
  return m.exact ? m.main + " (" + m.exact + ")" : m.main;
}

/* 고양더샵포레나 입주권 — 설명문의 '■ 입주권 초기 투자금' 블록을 읽어 계산.
   권리가액 + 프리미엄 + 분양계약금 + 옵션계약금(있으면) - 이주비대출(기본·추가 또는 한 줄).
   설명문에 합계가 적혀 있으면 계산값과 같을 때만 사용하고, 다르거나 못 읽으면 null(오계산 금지). */
function parseTheSharpInitialInvestment(l) {
  if (!isTheSharpForenaListing(l)) return null;
  const desc = String((l && l.description) || "");
  const secM = desc.match(/■[^\n]*초기\s*투자금[^\n]*\n([\s\S]*?)(?=\n\s*■|\n\s*▣|$)/);
  if (!secM) return null;
  const sec = secM[1];
  const grab = function (re) {
    const mm = sec.match(re);
    if (!mm) return NaN;
    return parseWonText(mm[1].slice(0, 60));
  };
  const rights = grab(/^[ \t]*[+\-]?\s*권리가액\s*[:：]\s*([^\n]+)/m);
  const premium = grab(/^[ \t]*[+\-]?\s*프리미엄\s*[:：]\s*([^\n]+)/m);
  const contractPay = grab(/^[ \t]*[+\-]?\s*분양\s*계약금(?:\s*\([^)]*\))?\s*[:：]\s*([^\n]+)/m);
  if (!isFinite(rights) || rights <= 0) return null;
  if (!isFinite(premium) || premium < 0) return null;
  if (!isFinite(contractPay) || contractPay <= 0) return null;
  let optionPay = 0, optionLabel = "";
  const optM = sec.match(/^[ \t]*[+\-]?\s*옵션\s*(?:계약금|가|비)?\s*(?:\(([^)]*)\))?\s*[:：]\s*([^\n]+)/m);
  if (optM) {
    optionPay = parseWonText(optM[2].slice(0, 60));
    if (!isFinite(optionPay) || optionPay < 0) return null;
    const inner = String(optM[1] || "").replace(/\s+/g, " ").trim();
    if (inner) optionLabel = /계약금/.test(inner) ? "옵션(" + inner + ")" : "옵션(계약금 " + inner + ")";
    else optionLabel = "옵션계약금";
  }
  let basicLoan = NaN, extraLoan = NaN, oneLoan = NaN;
  const loanVal = function (v) {
    const s = String(v || "").replace(/^\s*[:：]\s*/, "").trim().slice(0, 40);
    let n = parseWonText(s);
    if (!isFinite(n) && /^[\d,.]+$/.test(s)) n = Math.round(parseFloat(s.replace(/,/g, "")) * 10000);
    return (isFinite(n) && n >= 0) ? n : NaN;
  };
  /* 한 줄에 "이주비대출(기본 4,450만원 + 추가 4,400만원)" 처럼 적힌 경우 */
  const splitM = sec.match(/이주비\s*(?:대출)?[^\n]*?\(\s*기본\s*([^+)\n]+?)\s*(?:\+|,)?\s*추가\s*([^)\n]+?)\s*\)/);
  if (splitM) {
    basicLoan = loanVal(splitM[1]);
    extraLoan = loanVal(splitM[2]);
    if (!isFinite(basicLoan) || !isFinite(extraLoan)) return null;
  }
  const loanLines = sec.match(/^[ \t]*[+\-]?\s*(?:기본\s*이주비|추가\s*이주비|이주비\s*대출|이주비)[^\n]*$/gm) || [];
  for (let i = 0; i < loanLines.length; i++) {
    const rawLine = loanLines[i].trim().replace(/^[+\-]\s*/, "");
    if (/^기본\s*이주비/.test(rawLine)) {
      const v = loanVal(rawLine.replace(/^기본\s*이주비\s*/, ""));
      if (!isFinite(v)) return null;
      basicLoan = v;
    } else if (/^추가\s*이주비/.test(rawLine)) {
      const v = loanVal(rawLine.replace(/^추가\s*이주비\s*/, ""));
      if (!isFinite(v)) return null;
      extraLoan = v;
    } else if (!splitM) {
      const v = loanVal(rawLine.replace(/^이주비\s*대출\s*|^이주비\s*/, ""));
      if (!isFinite(v)) return null;
      oneLoan = v;
    }
  }
  let loanTotal = 0, baseLoan = 0, addLoan = 0, loanSplit = false;
  if (isFinite(basicLoan) || isFinite(extraLoan)) {
    baseLoan = isFinite(basicLoan) ? basicLoan : 0;
    addLoan = isFinite(extraLoan) ? extraLoan : 0;
    loanTotal = baseLoan + addLoan;
    loanSplit = true;
  } else if (isFinite(oneLoan)) {
    loanTotal = oneLoan;
  }
  let stated = NaN;
  const sumM = sec.match(/^[ \t]*(?:합계|총액|총\s*합계)\s*[:：]\s*([^\n]+)/m);
  if (sumM) stated = parseWonText(sumM[1].slice(0, 60));
  else {
    const firstM = sec.match(/^[ \t]*(\d[\d,]*\s*원[^\n]*)/m);
    if (firstM) stated = parseWonText(firstM[1]);
  }
  const total = rights + premium + contractPay + optionPay - loanTotal;
  if (!(total > 0)) return null;
  if (isFinite(stated) && Math.abs(stated - total) > 1) return null;
  const steps = ["권리가액 " + forenaMoneyText(rights), "프리미엄 " + forenaMoneyText(premium), "분양계약금 " + forenaMoneyText(contractPay)];
  if (optionPay > 0) steps.push((optionLabel || "옵션계약금") + " " + forenaMoneyText(optionPay));
  let breakdown = steps.join(" + ");
  if (loanTotal > 0) {
    breakdown += " - 이주비대출 " + forenaMoneyText(loanTotal);
    if (loanSplit) {
      breakdown += " (기본 " + forenaMoneyText(baseLoan);
      if (addLoan > 0) breakdown += " + 추가 " + forenaMoneyText(addLoan);
      breakdown += ")";
    }
  }
  return { total: total, breakdown: breakdown };
}

/* 고양더샵포레나 입주권 — 예상 추가분담금 = 조합원 분양가 - 권리가액 */
function parseTheSharpExtraContribution(l) {
  if (!isTheSharpForenaListing(l)) return null;
  const desc = String((l && l.description) || "");
  const grab = function (re) {
    const mm = desc.match(re);
    if (!mm) return NaN;
    return parseWonText(mm[1].slice(0, 60));
  };
  const rights = grab(/권리가액\s*[:：]\s*([^\n]+)/);
  if (!isFinite(rights) || rights <= 0) return null;
  let memberPrice = grab(/조합원\s*분양가\s*[:：]\s*([^\n]+)/);
  if (!isFinite(memberPrice) || memberPrice <= 0) {
    const mp = Number(l.memberPrice);
    memberPrice = isFinite(mp) && mp > 0 ? mp * 10000 : NaN;
  }
  if (!isFinite(memberPrice) || memberPrice <= rights) return null;
  const total = memberPrice - rights;
  const estM = desc.match(/추가\s*분담금[^\n]*\n[ \t]*([\d,]+\s*원)/);
  if (estM) {
    const stated = parseWonText(estM[1]);
    if (isFinite(stated) && Math.abs(stated - total) > 1) return null;
  }
  return { memberPrice: memberPrice, rights: rights, total: total };
}

function accWonText(won) {
  return calcComma(won) + "원";
}

function modalRightsFeeGuideHTML(l) {
  const ex = parseRightsDealExample(l);
  const tierRows = RIGHTS_RATE_TABLE.map(function (t) {
    const cur = ex && ex.tier && ex.tier.label === t.label;
    return '<div class="acc-tier' + (cur ? " is-current" : "") + '"><span>' + esc(t.label) + (cur ? " · 이 매물 참고 구간" : "") + '</span><strong>' + esc(formatCalcRate(t.ratePct)) + '</strong></div>';
  }).join("");
  let exHTML = '<p class="acc-note">※ 이 매물은 매물특징·설명에서 금액을 자동으로 읽지 못해 참고 예시 없이 계산 기준만 안내합니다.</p>';
  if (ex) {
    const rows = [
      ["권리가액", accWonText(ex.rightsValue)],
      ["분양계약금(5%)", accWonText(ex.contractPay)],
      ["기납부 중도금(1~5회차)", accWonText(ex.midPay)],
      ["유상옵션 기납부금", ex.optionListed ? accWonText(ex.optionPay) : "0원 (설명문 미기재)"],
      ["프리미엄(P)", accWonText(ex.premium)]
    ];
    exHTML = '<h5 class="acc-sub">이 매물 참고 예시 <span class="acc-sub-note">설명문 수치 기준</span></h5>' +
      '<dl class="acc-table">' +
        rows.map(function (r) {
          return '<div class="acc-row"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
        }).join("") +
        '<div class="acc-row is-total"><dt>참고 거래금액</dt><dd>' + esc(accWonText(Math.round(ex.dealWon))) + ' <span class="acc-approx">' + esc(calcManwonText(Math.round(ex.dealWon / 10000))) + '</span></dd></div>' +
        '<div class="acc-row"><dt>적용 상한요율</dt><dd>' + esc(formatCalcRate(ex.tier.ratePct)) + ' <span class="acc-approx">' + esc(ex.tier.label) + '</span></dd></div>' +
        '<div class="acc-row is-cap"><dt>상한액 예시</dt><dd>' + esc(accWonText(ex.capWon)) + ' <span class="acc-approx">부가세 별도</span></dd></div>' +
      '</dl>' +
      '<p class="acc-note acc-note-gold">' + esc(RIGHTS_GUIDE_NOTE) + '</p>' +
      '<p class="acc-note">※ 참고 예시는 매물특징·설명에 적힌 권리가액·프리미엄·분양계약금(5%)·옵션계약금(10%)·중도금 1~5회차 납부액을 그대로 더해 계산한 값입니다. 상한액 = 거래금액 × 상한요율(부가세 별도, 한도 없음, 상한 이내 협의)입니다.</p>';
  } else {
    exHTML += '<p class="acc-note acc-note-gold">' + esc(RIGHTS_GUIDE_NOTE) + '</p>';
  }
  return '<details class="modal-acc" data-acc="rights-fee">' +
    '<summary class="modal-acc-sum"><span class="modal-acc-dot" aria-hidden="true"></span><span class="modal-acc-title">입주권·분양권 중개보수 계산 기준 · 참고 예시</span></summary>' +
    '<div class="modal-acc-body">' +
      '<h5 class="acc-sub">조합원 입주권 거래금액 산정식</h5>' +
      '<p class="acc-formula">권리가액 + 기납부 분담금(계약금 · 기납부 중도금) + 유상옵션 기납부금 + 프리미엄(P)</p>' +
      '<p class="acc-note">※ 미납 중도금·잔금은 제외. 이주비대출은 권리가액과 이중 합산하지 않음.</p>' +
      '<h5 class="acc-sub">일반분양권 거래금액 산정식</h5>' +
      '<p class="acc-formula">기납부 금액(계약금 + 기납부 중도금 + 유상옵션 기납부금) + 프리미엄(P)</p>' +
      '<p class="acc-note">※ 미납분 제외.</p>' +
      '<h5 class="acc-sub">적용 상한요율</h5>' +
      tierRows +
      '<p class="acc-note">※ 부가세 별도 · 한도 없음 · 상한 이내 협의</p>' +
      exHTML +
    '</div>' +
  '</details>';
}

function thesharpScheduleGroupHTML(g, current) {
  return '<div class="sched-group">' +
    '<div class="sched-head"><strong>' + esc(g.title) + '</strong>' + (current ? '<span class="sched-now">이 매물 유형</span>' : '') + '<span class="sched-sub">' + esc(g.sub) + '</span></div>' +
    '<div class="sched-table">' +
      g.rows.map(function (r) {
        const isBal = r[0] === "잔금";
        return '<div class="sched-row' + (isBal ? " is-balance" : "") + '"><span class="sched-round">' + esc(r[0]) + '</span><span class="sched-date">' + esc(r[1]) + '</span><span class="sched-rate">' + esc(r[2]) + '</span></div>';
      }).join("") +
    '</div>' +
  '</div>';
}

function modalTheSharpScheduleHTML(l) {
  if (!isTheSharpForenaListing(l)) return "";
  const occ = isOccupancyRights(l);
  return '<details class="modal-acc" data-acc="thesharp-schedule">' +
    '<summary class="modal-acc-sum"><span class="modal-acc-dot" aria-hidden="true"></span><span class="modal-acc-title">고양더샵포레나 중도금 납부 일정</span></summary>' +
    '<div class="modal-acc-body">' +
      thesharpScheduleGroupHTML(THESHARP_MIDPAY_SCHEDULE.member, occ) +
      thesharpScheduleGroupHTML(THESHARP_MIDPAY_SCHEDULE.general, !occ) +
      '<p class="acc-note">' + esc(THESHARP_SCHEDULE_NOTE) + '</p>' +
    '</div>' +
  '</details>';
}

/* 입주권·분양권 모달에서만: 중개보수 상한요율 안내 바로 아래에 아코디언 2개(기본 접힘) */
function modalRightsGuideHTML(l) {
  if (!l || l.category !== "입주권·분양권") return "";
  return '<div class="modal-guides">' + modalRightsFeeGuideHTML(l) + modalTheSharpScheduleHTML(l) + '</div>';
}

function calcBodyHTML(l, quote, state) {
  if (!quote) {
    return '<p class="calc-empty">가격 협의 매물은 상담 시 안내해 드립니다.</p>';
  }
  if (quote.kind === "rights") return calcRightsBodyHTML(l, quote);

  const feeMain = formatCalcMoney(quote.feeWon);
  let h = "";

  /* 1) 중개보수 상한 */
  h += '<div class="calc-block calc-fee">' +
    '<div class="calc-block-head"><h4 class="calc-block-title">예상 중개보수 상한</h4>' +
      '<span class="calc-pill">' + esc(quote.label) + ' ' + esc(formatCalcRate(quote.ratePct)) + '</span></div>' +
    '<div class="calc-figure"><strong class="calc-figure-main">' + esc(feeMain.main) + '</strong>' +
      (feeMain.exact ? '<span class="calc-figure-exact">' + esc(feeMain.exact) + '</span>' : "") + '</div>' +
    calcFeeFormulaHTML(quote, l) +
    (quote.kind === "officetel"
      ? '<p class="calc-hint">※ 전용 85㎡ 이하이면서 전용입식 부엌·전용수세식 화장실·목욕시설을 갖춘 오피스텔은 매매 0.5%·임대차 0.4%, 그 외(업무용 등)는 0.9% 이내 협의입니다.</p>'
      : "") +
    (l.transaction === "단기임대" ? '<p class="calc-hint">※ 단기임대는 월세로 계산했습니다.</p>' : "") +
  '</div>';

  /* 2) 취득세 (매매만) */
  let tax = null;
  if (quote.isSale) {
    const farm = quote.kind === "nonhousing" && /농지/.test(String(l.buildingUse || "") + " " + String(l.title || ""));
    tax = calcAcquisitionTax({
      kind: quote.kind, priceManwon: quote.amountManwon,
      houseCount: state.houseCount, adjusted: state.adjusted, over85: state.over85, farm: farm
    });
    if (tax && tax.applicable && tax.kind === "housing") h += calcHousingTaxHTML(l, quote, tax, state);
    else if (tax && tax.applicable) h += calcFlatTaxHTML(l, quote, tax);
    else if (tax && tax.reason === "rights") {
      h += '<p class="calc-hint calc-hint-box">※ 입주권·분양권 자체는 취득세 과세대상이 아니며, 주택 완공·취득 시점에 취득세가 부과됩니다.</p>';
    }
  }

  /* 3) 총 예상 부대비용 / 임대차 안내 */
  if (quote.isSale && tax && tax.applicable) {
    const grand = formatCalcMoney(quote.feeWon + tax.totalWon);
    h += '<div class="calc-grand">' +
      '<div class="calc-grand-row"><span>중개보수 상한</span><span>' + esc(feeMain.main) + '</span></div>' +
      '<div class="calc-grand-row"><span>취득세 합계</span><span>' + esc(formatCalcMoney(tax.totalWon).main) + '</span></div>' +
      '<div class="calc-grand-total"><span>총 예상 부대비용(참고)</span><strong>' + esc(grand.main) + '</strong></div>' +
      '<p class="calc-grand-note">중개보수는 매도인·매수인 각각 부담(한쪽 기준 상한)이며, 합계는 매수인 부담 기준 참고 금액입니다.</p>' +
    '</div>';
  } else if (!quote.isSale) {
    h += '<p class="calc-hint calc-hint-box">※ 전세·월세(임대차)는 취득세가 발생하지 않습니다. (취득세는 매매 시 발생)</p>';
  }

  /* 4) 공통 안내 */
  const isHousingSale = quote.isSale && tax && tax.applicable && tax.kind === "housing";
  h += '<ul class="calc-notes">' +
    '<li>법정 상한 기준 · 실제 보수는 한도 내 협의 · 부가세(VAT 10%) 별도(간이과세자는 별도 안내)</li>' +
    (isHousingSale
      ? '<li>※ 생애최초 주택구입 취득세 감면: 본인·배우자 무주택, 취득가액 12억원 이하 주택은 최대 200만원(전용 60㎡ 이하 공동주택 등 일부 300만원) 감면 가능 — 조건 충족 시에만 적용되므로 위 금액에는 반영하지 않았습니다.</li>'
      : "") +
    '<li>※ 소유권 이전등기 ‘등록세’는 현재 취득세에 통합되어 별도 부과되지 않으며, 국민주택채권·인지세·법무사 보수 등 등기 부대비용은 별도입니다.</li>' +
    '<li>예상 참고 금액입니다. 실제 세액·보수는 계약 조건·감면 여부 등에 따라 달라지므로 위택스·세무사·중개사무소 확인을 권장합니다.</li>' +
  '</ul>';

  return h;
}

function modalCalcHTML(l) {
  const quote = calcBrokerageQuote(l);
  const state = { houseCount: 1, adjusted: false, over85: (Number(l.area) || 0) > 85 };
  const isRights = !!(quote && quote.kind === "rights");
  const calcTitle = isRights ? "중개보수 상한요율 안내" : "예상 중개보수 · 취득세 안내";
  return '<section class="modal-calc" data-calc data-listing-id="' + esc(l.id) + '"' +
      ' data-house="' + state.houseCount + '" data-adjusted="' + (state.adjusted ? "1" : "0") + '"' +
      ' data-over85="' + (state.over85 ? "1" : "0") + '" aria-label="' + esc(calcTitle) + '">' +
    '<div class="calc-head">' +
      '<h3 class="modal-h3"><span class="calc-ico" aria-hidden="true">🧮</span>' + esc(calcTitle) + '</h3>' +
      '<span class="calc-law">' + (isRights ? "경기도 법정 상한요율" : "경기도 법정 상한 기준") + '</span>' +
    '</div>' +
    '<div class="calc-body" data-calc-body>' + calcBodyHTML(l, quote, state) + '</div>' +
  '</section>';
}

function refreshCalcSection(calcEl, l) {
  const body = $("[data-calc-body]", calcEl);
  if (!body || !l) return;
  const state = {
    houseCount: Number(calcEl.dataset.house) || 1,
    adjusted: calcEl.dataset.adjusted === "1",
    over85: calcEl.dataset.over85 === "1"
  };
  body.innerHTML = calcBodyHTML(l, calcBrokerageQuote(l), state);
}

/* ───────────────────────── 10. 상세 모달 ───────────────────────── */
function modalMediaHTML(l, meta) {
  const photos = normalizePhotos(l.photos);
  const flags = '<div class="modal-media-flags">' +
      (l.featured ? '<span class="flag flag-featured">추천 매물</span>' : "") +
      (l.status === "계약진행" ? '<span class="flag flag-ing">계약진행</span>' : "") +
      (l.status === "거래완료" ? '<span class="flag flag-done">거래완료</span>' : "") +
    "</div>" +
    (l.isSample ? '<span class="flag-sample">샘플</span>' : "") +
    '<span class="card-loc">' + ICONS.pin + "<span>" + esc(l.location) + "</span></span>";

  if (!photos.length) {
    return '<div class="modal-media cat-' + meta.key + '" data-media>' + meta.art + flags + "</div>";
  }

  const total = photos.length;
  return '' +
    '<div class="modal-gallery cat-' + meta.key + '" data-gallery data-index="0" data-count="' + total + '">' +
      '<div class="modal-media" data-media>' +
        '<div class="gallery-stage">' +
          meta.art +
          photos.map(function (p, i) {
            return '<img class="gallery-img' + (i === 0 ? ' is-active' : '') + '" data-gallery-img src="' + esc(p) +
              '" alt="' + esc(l.title) + ' 사진 ' + (i + 1) + ' / ' + total + '" loading="' + (i === 0 ? 'eager' : 'lazy') + '"' +
              (i === 0 ? '' : ' hidden') +
              ' onerror="this.classList.add(\'is-broken\');this.closest(\'[data-media]\').classList.add(\'photo-fallback\')">';
          }).join("") +
        "</div>" +
        flags +
        (total > 1
          ? '<button type="button" class="gallery-nav gallery-prev" data-gallery-prev aria-label="이전 사진"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5-7 6.5 7 6.5"/></svg></button>' +
            '<button type="button" class="gallery-nav gallery-next" data-gallery-next aria-label="다음 사진"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5.5 7 6.5-7 6.5"/></svg></button>'
          : "") +
        '<span class="gallery-counter" data-gallery-counter aria-live="polite">1 / ' + total + "</span>" +
      "</div>" +
      (total > 1
        ? '<div class="gallery-bar"><div class="gallery-thumbs" role="group" aria-label="사진 목록">' +
          photos.map(function (p, i) {
            return '<button type="button" class="gallery-thumb' + (i === 0 ? ' is-active' : '') + '" data-gallery-go="' + i +
              '" aria-label="사진 ' + (i + 1) + ' 보기" aria-pressed="' + (i === 0) + '"><img src="' + esc(p) + '" alt="" loading="lazy" onerror="this.closest(\'button\').hidden=true"></button>';
          }).join("") +
          "</div></div>"
        : "") +
    "</div>";
}

function setGalleryIndex(gallery, index) {
  if (!gallery) return;
  const imgs = $all("[data-gallery-img]", gallery);
  const total = imgs.length;
  if (!total) return;
  const next = ((index % total) + total) % total;
  gallery.dataset.index = String(next);
  imgs.forEach(function (img, i) {
    const active = i === next;
    img.classList.toggle("is-active", active);
    if (active) img.removeAttribute("hidden");
    else img.setAttribute("hidden", "");
  });
  $all("[data-gallery-go]", gallery).forEach(function (btn, i) {
    const active = i === next;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  const counter = $("[data-gallery-counter]", gallery);
  if (counter) counter.textContent = (next + 1) + " / " + total;
}

function stepGallery(delta) {
  const gallery = $("#modal-content [data-gallery]");
  if (!gallery) return false;
  const idx = parseInt(gallery.dataset.index || "0", 10) || 0;
  setGalleryIndex(gallery, idx + delta);
  return true;
}

/* 매물 상세 모달 하단: 공인중개사법 제18조의2·시행령 제17조의2 법정 중개사무소 정보 */
function modalAgencyHTML() {
  const c = SITE_CONFIG;
  const tel = String(c.phone || "").replace(/\s+/g, "");
  return '' +
    '<section class="modal-agency" aria-label="법정 중개사무소 정보">' +
      '<h3 class="modal-h3">법정 중개사무소 정보</h3>' +
      '<dl class="modal-agency-list">' +
        '<div><dt>명칭</dt><dd data-config="agencyName">' + esc(c.agencyName) + '</dd></div>' +
        '<div><dt>소재지</dt><dd data-config="addressDetail">' + esc(c.addressDetail) + '</dd></div>' +
        '<div><dt>연락처</dt><dd><a href="tel:' + esc(tel) + '" data-link="tel" data-config="phone">' + esc(c.phone) + '</a></dd></div>' +
        '<div><dt>개설등록번호</dt><dd data-config="registrationNumber">' + esc(c.registrationNumber) + '</dd></div>' +
        '<div><dt>대표 공인중개사</dt><dd data-config="representative">' + esc(c.representative) + '</dd></div>' +
      '</dl>' +
      '<p class="modal-agency-note">「공인중개사법」 제18조의2 및 같은 법 시행령 제17조의2에 따라 표시하는 중개사무소·개업공인중개사 정보입니다.</p>' +
    '</section>';
}

function modalHTML(l) {
  const meta = CATEGORY_META[l.category];
  const price = priceParts(l);
  const specs = modalSpecItems(l);
  const mapLinks = listingMapLinks(l);
  const pending = [l.loan, l.violation, l.maintenanceType, l.maintenanceDetail].some(function (v) {
    return /확인필요|확인 필요/.test(String(v || ""));
  });

  return '' +
    modalMediaHTML(l, meta) +
    '<div class="modal-body">' +
      '<div class="badge-row">' +
        '<span class="pill pill-cat">' + esc(categoryLabel(l)) + "</span>" +
        '<span class="pill pill-tx pill-tx-' + txKey(l.transaction) + '">' + esc(l.transaction) + "</span>" +
        (redevZoneOf(l) ? '<span class="pill pill-zone">' + esc(redevZoneOf(l)) + "</span>" : "") +
        '<span class="modal-id">매물번호 ' + esc(l.id) + "</span>" +
      "</div>" +
      '<h2 class="modal-title" id="modal-title">' + esc(l.title) + "</h2>" +
      '<div class="modal-price">' +
        '<span class="price-label">' + price.label + "</span>" +
        "<strong>" + price.main + "</strong>" +
        (price.sub ? '<span class="price-sub">' + price.sub + "</span>" : "") +
      "</div>" +
      '<div class="modal-unit-row">' + unitToggleHTML("is-sm") + "</div>" +
      modalRightsHTML(l) +
      '<dl class="modal-specs">' +
        specs.map(function (s) { return "<div><dt>" + esc(s.label) + "</dt><dd>" + esc(s.val) + (s.note ? '<span class="spec-note">' + esc(s.note) + "</span>" : "") + "</dd></div>"; }).join("") +
      "</dl>" +
      '<section class="modal-apt" data-modal-apt hidden aria-label="단지 정보 및 평면도"></section>' +
      modalCalcHTML(l) +
      modalRightsGuideHTML(l) +
      '<h3 class="modal-h3">매물 소개</h3>' +
      '<p class="modal-desc">' + esc(l.description || "자세한 매물 설명은 상담 시 안내해 드립니다.").replace(/\n/g, "<br>") + "</p>" +
      (listingTagsForDisplay(l).length
        ? '<h3 class="modal-h3">특징</h3><div class="card-tags">' + listingTagsForDisplay(l).map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("") + "</div>"
        : "") +
      '<div class="modal-map">' +
        '<h3 class="modal-h3">주변 지도 · 길찾기</h3>' +
        '<div class="modal-map-actions">' +
          '<a class="btn btn-map" href="' + esc(mapLinks.naver) + '" target="_blank" rel="noopener noreferrer"><span class="map-brand map-brand-naver" aria-hidden="true">N</span>네이버 지도에서 주변 보기</a>' +
          '<a class="btn btn-map" href="' + esc(mapLinks.kakao) + '" target="_blank" rel="noopener noreferrer"><span class="map-brand map-brand-kakao" aria-hidden="true">K</span>카카오맵 보기</a>' +
        "</div>" +
        '<p class="modal-map-note">' + esc(mapLinks.note) + "</p>" +
      "</div>" +
      (l.createdAt ? '<p class="modal-date">등록일 ' + esc(formatDate(l.createdAt)) + "</p>" : "") +
      '<div class="modal-note' + (l.isSample ? " is-sample" : "") + '">' +
        (l.isSample
          ? "※ 이 매물은 홈페이지 시안용 <strong>샘플 데이터</strong>이며 실제 매물이 아닙니다."
          : "※ 매물 정보는 소유자·시장 상황에 따라 변동될 수 있으니, 계약 전 등기사항증명서 등 권리관계와 실제 물건 상태를 반드시 확인하시기 바랍니다.") +
        (pending ? "<br>※ ‘확인필요’로 표시된 항목은 사무소에서 확인 후 안내드립니다." : "") +
      "</div>" +
      '<div class="modal-actions">' +
        '<a class="btn btn-primary btn-lg" href="tel:031-965-4999" data-link="tel">전화 문의 <span data-config="phone">' + esc(SITE_CONFIG.phone) + "</span></a>" +
        '<button type="button" class="btn btn-outline btn-lg" id="modal-inquire">이 매물 문의 남기기</button>' +
      "</div>" +
      modalAgencyHTML() +
    "</div>";
}

function openListing(id) {
  const l = listings.find(function (x) { return x.id === id; });
  const modal = $("#listing-modal");
  const content = $("#modal-content");
  if (!l || !modal || !content) return;
  lastTrigger = document.activeElement;
  content.dataset.listingId = l.id;
  content.innerHTML = modalHTML(l);
  applyConfig(content);
  initModalAptState(l);
  renderModalAptSection();
  setSelectedListing(l.id, { pan: true });
  if (typeof modal.showModal === "function") modal.showModal();
  else modal.setAttribute("open", "");
  document.body.classList.add("modal-open");
  content.scrollTop = 0;
}

function closeModal(modal) {
  if (!modal) return;
  if (typeof modal.close === "function" && modal.open) modal.close();
  else { modal.removeAttribute("open"); document.body.classList.remove("modal-open"); }
}

/* ───────────────────────── 11. 문의 폼 ───────────────────────── */
function getInquiryFields() {
  return {
    nameEl: $("#inq-name"),
    phoneEl: $("#inq-phone"),
    categoryEl: $("#inq-category"),
    transactionEl: $("#inq-transaction"),
    messageEl: $("#inq-message"),
    consentEl: $("#inq-consent")
  };
}

function validateInquiry() {
  const f = getInquiryFields();
  const errors = [];
  [f.nameEl, f.phoneEl, f.messageEl].forEach(function (el) { el.classList.remove("is-invalid"); });

  if (!f.nameEl.value.trim()) { f.nameEl.classList.add("is-invalid"); errors.push({ el: f.nameEl, msg: "성함을 입력해 주세요." }); }
  const digits = digitsOnly(f.phoneEl.value);
  if (digits.length < 9 || digits.length > 11) { f.phoneEl.classList.add("is-invalid"); errors.push({ el: f.phoneEl, msg: "연락처를 정확히 입력해 주세요. (예: 010-1234-5678)" }); }
  if (f.messageEl.value.trim().length < 5) { f.messageEl.classList.add("is-invalid"); errors.push({ el: f.messageEl, msg: "문의 내용을 5자 이상 입력해 주세요." }); }
  if (!f.consentEl.checked) { errors.push({ el: f.consentEl, msg: "개인정보 수집·이용에 동의해 주세요." }); }

  const errBox = $("#form-error");
  if (errors.length) {
    errBox.textContent = errors[0].msg;
    errBox.hidden = false;
    errors[0].el.focus();
    return false;
  }
  errBox.hidden = true;
  errBox.textContent = "";
  return true;
}

function buildInquiryText() {
  const f = getInquiryFields();
  return [
    "[원당공인중개사사무소 매물 문의]",
    "성함: " + f.nameEl.value.trim(),
    "연락처: " + f.phoneEl.value.trim(),
    "관심 카테고리: " + (f.categoryEl.value || "-"),
    "거래 유형: " + (f.transactionEl.value || "-"),
    "",
    "문의 내용:",
    f.messageEl.value.trim()
  ].join("\n");
}

/* 문자 앱(sms:) 링크 — 본문이 있으면 ?body= 로 URL 인코딩해 붙입니다 (Android·iOS 공통) */
function buildSmsHref(text) {
  const digits = digitsOnly(SITE_CONFIG.smsNumber);
  if (!digits) return "";
  return "sms:" + digits + (text ? "?body=" + encodeURIComponent(text) : "");
}

/* ───────────────────────── 11-1. 매물 지도 (Leaflet + OpenStreetMap) ─────────────────────────
   네이버 부동산 스타일: 지도 핀·카드 목록을 같은 필터로 동기화합니다.
   무료 CDN(Leaflet) + OpenStreetMap 타일을 쓰며, 오프라인이면 약도 핀으로 자동 대체됩니다. */
const LEAFLET_JS_URL = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
const LEAFLET_CSS_URL = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const OSM_TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const MAP_DEFAULT_CENTER = [SITE_CONFIG.mapCenter.lat, SITE_CONFIG.mapCenter.lng];
const MAP_DEFAULT_ZOOM = 15;

let leafletStatus = "idle";   // idle | loading | ready | failed
let leafletLoader = null;
let listingMap = null;
let listingMarkerLayer = null;
let listingMarkers = {};
let lastVisibleListings = [];
let lastMapLocs = [];
let activeMapClusters = [];

function loadLeaflet() {
  if (window.L && window.L.map) {
    leafletStatus = "ready";
    if (!listingMap) initLeafletMap();
    return Promise.resolve(true);
  }
  if (leafletLoader) return leafletLoader;
  leafletStatus = "loading";
  leafletLoader = new Promise(function (resolve) {
    let settled = false;
    const finish = function (ok) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      leafletStatus = ok && window.L && window.L.map ? "ready" : "failed";
      resolve(leafletStatus === "ready");
    };
    const timer = setTimeout(function () { finish(false); }, 7000);
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = LEAFLET_CSS_URL;
      document.head.appendChild(link);
    }
    const script = document.createElement("script");
    script.src = LEAFLET_JS_URL;
    script.async = true;
    script.onload = function () { finish(true); };
    script.onerror = function () { finish(false); };
    document.head.appendChild(script);
  }).then(function (ok) {
    if (ok && !listingMap) initLeafletMap();
    renderListingMap(lastVisibleListings, { fit: true });
    return leafletStatus === "ready";
  });
  return leafletLoader;
}

function initLeafletMap() {
  const el = $("#listing-map");
  if (!el || !window.L || !window.L.map) return false;
  try {
    listingMap = window.L.map(el, {
      center: MAP_DEFAULT_CENTER,
      zoom: MAP_DEFAULT_ZOOM,
      minZoom: 12,
      maxZoom: 18,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true
    });
    window.L.tileLayer(OSM_TILE_URL, {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
    }).addTo(listingMap);
    listingMarkerLayer = window.L.layerGroup().addTo(listingMap);
    listingMarkers = {};
    // 확대/축소 시 화면상 겹치는 핀을 다시 묶는다 (네이버 부동산 스타일 묶음 핀)
    listingMap.on("zoomend", function () {
      if (leafletStatus === "ready") updateLeafletMarkers(lastMapLocs, { fit: false });
    });
    setTimeout(function () { if (listingMap) listingMap.invalidateSize(); }, 0);
    return true;
  } catch (err) {
    console.warn("[원당역 부동산] 지도를 초기화하지 못했습니다:", err);
    listingMap = null;
    leafletStatus = "failed";
    return false;
  }
}

function pinIconHTML(l, active) {
  const meta = CATEGORY_META[l.category] || { key: "apt" };
  const label = pinPriceLabel(l);
  return '<button type="button" class="map-pin pin-' + meta.key + (active ? " is-active" : "") + '" data-map-open="' + esc(l.id) + '" aria-label="' + esc(l.title + " · " + categoryLabel(l) + " " + label + " · 상세 보기") + '">' +
    '<span class="map-pin-cat">' + esc(categoryLabel(l)) + '</span><span class="map-pin-price">' + esc(label) + "</span></button>";
}

function makePinIcon(l, active) {
  return window.L.divIcon({
    className: "listing-pin",
    html: pinIconHTML(l, active),
    iconSize: [1, 1],
    iconAnchor: [0, 0]
  });
}

function officePinIcon() {
  const c = SITE_CONFIG;
  const html = '<div class="map-pin office-pin" aria-hidden="true">' +
    '<span class="map-pin-cat">공인중개사사무소</span>' +
    '<span class="map-pin-price">' + esc(c.agencyName) + '</span></div>';
  return window.L.divIcon({
    className: "listing-pin office-listing-pin",
    html: html,
    iconSize: [1, 1],
    iconAnchor: [0, 0]
  });
}

function fitListingMap(latlngs) {
  if (!listingMap || !window.L) return;
  const panelBody = $("#map-body");
  if (panelBody && panelBody.hasAttribute("hidden")) return;
  if (!latlngs.length) {
    listingMap.setView(MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM, { animate: false });
    return;
  }
  if (latlngs.length === 1) {
    listingMap.setView(latlngs[0], 16, { animate: true });
    return;
  }
  const bounds = window.L.latLngBounds(latlngs).pad(0.03);
  listingMap.fitBounds(bounds, { padding: [20, 20], maxZoom: 17, animate: true });
}

function estimatePinWidth(l) {
  const cat = categoryLabel(l);
  const price = pinPriceLabel(l);
  const w = Math.max(cat.length * 8.8, price.length * 7.0) + 18;
  return Math.max(44, Math.min(86, w));
}

/* 화면 픽셀 기준으로 겹치는 핀을 묶어 클러스터 생성 (선택된 매물은 항상 단독 핀) */
function clusterLocations(locs) {
  const clusters = [];
  const mapWidth = listingMap && listingMap.getSize ? listingMap.getSize().x : 460;
  const nearX = mapWidth < 420 ? 26 : 40;
  const nearY = mapWidth < 420 ? 20 : 28;
  const pts = locs.map(function (x) {
    const p = listingMap.latLngToContainerPoint([x.c.lat, x.c.lng]);
    return { l: x.l, c: x.c, x: p.x, y: p.y };
  }).sort(function (a, b) { return a.y - b.y || a.x - b.x; });

  pts.forEach(function (pt) {
    const w = estimatePinWidth(pt.l);
    const rect = { l: pt.x - w / 2 - 2, r: pt.x + w / 2 + 2, t: pt.y - 52, b: pt.y - 6 };
    if (pt.l.id !== state.selectedId) {
      for (let i = 0; i < clusters.length; i++) {
        const c = clusters[i];
        if (c.forcedSingle) continue;
        if (c.members.length >= 4) continue;
        // 화면에서 매우 가까운 매물만 묶는다 (좁은 화면에서는 더 좁게)
        if (Math.abs(pt.x - c.x) <= nearX && Math.abs(pt.y - c.y) <= nearY) {
          c.members.push(pt);
          c.sumX += pt.x;
          c.sumY += pt.y;
          c.sumLat += pt.c.lat;
          c.sumLng += pt.c.lng;
          c.x = c.sumX / c.members.length;
          c.y = c.sumY / c.members.length;
          c.lat = c.sumLat / c.members.length;
          c.lng = c.sumLng / c.members.length;
          return;
        }
      }
    }
    clusters.push({
      members: [pt], x: pt.x, y: pt.y, sumX: pt.x, sumY: pt.y,
      sumLat: pt.c.lat, sumLng: pt.c.lng, lat: pt.c.lat, lng: pt.c.lng,
      rect: rect, forcedSingle: pt.l.id === state.selectedId
    });
  });
  return clusters;
}

function makeClusterIcon(count, index) {
  return window.L.divIcon({
    className: "listing-pin cluster-pin",
    html: '<button type="button" class="map-cluster' + (count >= 5 ? " is-large" : "") + '" data-map-cluster="' + index + '" aria-label="이 위치 매물 ' + count + '건 · 확대해서 보기"><strong>' + count + '</strong><span>건</span></button>',
    iconSize: [1, 1],
    iconAnchor: [0, 0]
  });
}

function zoomToMapCluster(index) {
  const cluster = activeMapClusters[index];
  if (!cluster || !listingMap || !window.L) return;
  if (cluster.members.length === 1) {
    openListing(cluster.members[0].l.id);
    return;
  }
  const latlngs = cluster.members.map(function (m) { return [m.c.lat, m.c.lng]; });
  const bounds = window.L.latLngBounds(latlngs).pad(0.35);
  const before = listingMap.getZoom();
  let target = listingMap.getBoundsZoom(bounds, true, [60, 60]);
  target = Math.min(18, Math.max(before + 1, target));
  listingMap.setView(bounds.getCenter(), target, { animate: true });
}

function updateLeafletMarkers(locs, opts) {
  if (!listingMap || !listingMarkerLayer || !window.L) return;
  lastMapLocs = locs || [];
  listingMarkerLayer.clearLayers();
  listingMarkers = {};
  activeMapClusters = clusterLocations(lastMapLocs);
  // 표시할 매물 핀이 없으면 사무소 위치 핀만 보여줍니다.
  if (!lastMapLocs.length && listingMap) {
    window.L.marker(MAP_DEFAULT_CENTER, {
      icon: officePinIcon(),
      keyboard: false,
      interactive: false,
      zIndexOffset: 200
    }).addTo(listingMarkerLayer);
  }
  const latlngs = [];
  activeMapClusters.forEach(function (cluster, index) {
    const first = cluster.members[0];
    if (cluster.members.length > 1) {
      const marker = window.L.marker([cluster.lat, cluster.lng], {
        icon: makeClusterIcon(cluster.members.length, index),
        keyboard: false,
        bubblingMouseEvents: false,
        riseOnHover: true,
        zIndexOffset: 100
      });
      marker.addTo(listingMarkerLayer);
      return;
    }
    const l = first.l;
    const c = first.c;
    const active = state.selectedId === l.id;
    const marker = window.L.marker([c.lat, c.lng], {
      icon: makePinIcon(l, active),
      keyboard: false,
      bubblingMouseEvents: false,
      riseOnHover: true,
      zIndexOffset: active ? 1000 : 300,
      title: l.title + " · " + categoryLabel(l) + " " + pinPriceLabel(l)
    });
    marker.addTo(listingMarkerLayer);
    listingMarkers[l.id] = marker;
  });
  lastMapLocs.forEach(function (x) { latlngs.push([x.c.lat, x.c.lng]); });
  if (opts && opts.fit) fitListingMap(latlngs);
}

function renderFallbackMap(locs) {
  const pins = $("#mini-map-pins");
  if (!pins) return;
  if (!locs.length) {
    pins.innerHTML = '<div class="map-pin office-pin mini-pin" style="left:50%;top:52%" aria-hidden="true">' +
      '<span class="map-pin-cat">공인중개사사무소</span>' +
      '<span class="map-pin-price">' + esc(SITE_CONFIG.agencyName) + '</span></div>';
    return;
  }
  let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
  locs.forEach(function (x) {
    if (x.c.lat < minLat) minLat = x.c.lat;
    if (x.c.lat > maxLat) maxLat = x.c.lat;
    if (x.c.lng < minLng) minLng = x.c.lng;
    if (x.c.lng > maxLng) maxLng = x.c.lng;
  });
  if (maxLat - minLat < 0.004) { const mid = (minLat + maxLat) / 2; minLat = mid - 0.002; maxLat = mid + 0.002; }
  if (maxLng - minLng < 0.006) { const mid = (minLng + maxLng) / 2; minLng = mid - 0.003; maxLng = mid + 0.003; }
  pins.innerHTML = locs.map(function (x) {
    const l = x.l;
    const c = x.c;
    const left = 8 + ((c.lng - minLng) / (maxLng - minLng)) * 84;
    const top = 12 + ((maxLat - c.lat) / (maxLat - minLat)) * 78;
    return '<button type="button" class="map-pin mini-pin pin-' + ((CATEGORY_META[l.category] || {}).key || "apt") + (state.selectedId === l.id ? " is-active" : "") + '" style="left:' + left.toFixed(1) + '%;top:' + top.toFixed(1) + '%" data-map-open="' + esc(l.id) + '" aria-label="' + esc(l.title + " · " + categoryLabel(l) + " " + pinPriceLabel(l) + " · 상세 보기") + '">' +
      '<span class="map-pin-cat">' + esc(categoryLabel(l)) + '</span><span class="map-pin-price">' + esc(pinPriceLabel(l)) + "</span></button>";
  }).join("");
}

function showMapState(status) {
  const mapEl = $("#listing-map");
  const fallback = $("#map-fallback");
  const loading = $("#map-loading");
  const empty = $("#map-empty");
  const countEl = $("#map-count");
  if (mapEl) mapEl.hidden = status === "fallback";
  if (fallback) fallback.hidden = status !== "fallback";
  if (loading) loading.hidden = status !== "loading";
  if (empty) empty.hidden = !(status !== "loading" && lastVisibleListings.length === 0 && listings.length > 0);
  if (countEl) countEl.textContent = listings.length === 0 ? "사무소 위치" : lastVisibleListings.length + "건";
  const panel = $("#map-panel");
  if (panel) panel.dataset.mapState = status;
}

function renderListingMap(visible, opts) {
  lastVisibleListings = Array.isArray(visible) ? visible : [];
  const locs = lastVisibleListings.map(function (l) {
    return { l: l, c: listingCoords(l) };
  });
  if (leafletStatus === "ready" && listingMap) {
    updateLeafletMarkers(locs, opts);
    showMapState("ready");
  } else if (leafletStatus === "failed") {
    renderFallbackMap(locs);
    showMapState("fallback");
  } else {
    showMapState("loading");
  }
}

/* 지도 핀 · 카드 선택 하이라이트 동기화 */
function setSelectedListing(id, opts) {
  state.selectedId = id || null;
  $all(".listing-card").forEach(function (card) {
    const active = !!id && card.dataset.listingId === id;
    card.classList.toggle("is-selected", active);
  });
  if (leafletStatus === "ready" && listingMap) {
    if (id) updateLeafletMarkers(lastMapLocs, { fit: false });
    if (id && opts && opts.pan) {
      const target = lastVisibleListings.find(function (l) { return l.id === id; });
      if (target) {
        const c = listingCoords(target);
        const ll = [c.lat, c.lng];
        const marker = listingMarkers[id];
        if (marker) {
          if (!listingMap.getBounds().contains(ll)) listingMap.panTo(ll, { animate: true });
        } else {
          // 묶음 핀 안에 있으면 선택 매물이 드러나도록 확대
          listingMap.setView(ll, Math.max(listingMap.getZoom(), 17), { animate: true });
        }
      }
    }
  } else if (leafletStatus === "failed") {
    $all("#mini-map-pins [data-map-open]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.mapOpen === id);
    });
  }
}

/* ───────────────────────── 12. 이벤트 연결 ───────────────────────── */
function bindEvents() {
  // 카테고리 탭
  const categoryTabs = $("#category-tabs");
  if (categoryTabs) {
    categoryTabs.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.category = btn.dataset.cat;
      state.complex = "전체";
      state.aptOpen = false;
      state.aptRegion = (state.region === "성사동" || state.region === "주교동") ? state.region : "전체";
      state.aptQuery = "";
      const aptSearch = $("#apt-search-input");
      if (aptSearch) aptSearch.value = "";
      renderListings();
    });
  }

  // 동네(지역) 필터 칩
  const regionTabs = $("#region-tabs");
  if (regionTabs) {
    regionTabs.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-region]");
      if (!btn) return;
      state.region = btn.dataset.region;
      // 재개발 구역을 선택한 뒤 동네를 바꿔도 구역 선택은 유지한다.
      if (state.category !== "재개발") state.complex = "전체";
      // 아파트 단지 선택 패널의 지역 탭도 메인 지역 필터와 연결한다.
      state.aptRegion = (state.region === "성사동" || state.region === "주교동") ? state.region : "전체";
      renderListings();
    });
  }

  // 단지별(아파트) · 구역별(재개발·입주권) 서브필터 칩
  const subfilterTabs = $("#subfilter-tabs");
  if (subfilterTabs) {
    subfilterTabs.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-complex]");
      if (!btn) return;
      state.complex = btn.dataset.complex;
      renderListings();
    });
  }

  // 아파트 '단지 선택' 패널 (네이버 부동산 스타일)
  const aptBtn = $("#apt-picker-btn");
  if (aptBtn) {
    aptBtn.addEventListener("click", function () {
      state.aptOpen = !state.aptOpen;
      if (state.aptOpen) {
        state.aptQuery = "";
        const aptSearch = $("#apt-search-input");
        if (aptSearch) aptSearch.value = "";
        if (state.complex !== "전체") {
          const selC = aptComplexByName(state.complex);
          state.aptRegion = selC && (selC.district === "성사동" || selC.district === "주교동") ? selC.district : "전체";
        } else {
          state.aptRegion = (state.region === "성사동" || state.region === "주교동") ? state.region : "전체";
        }
      }
      renderAptPicker(true);
    });
  }
  const aptClear = $("#apt-picker-clear");
  if (aptClear) {
    aptClear.addEventListener("click", function () {
      state.complex = "전체";
      state.aptOpen = false;
      renderListings();
    });
  }
  const aptClose = $("#apt-picker-close");
  if (aptClose) {
    aptClose.addEventListener("click", function () {
      state.aptOpen = false;
      renderAptPicker(true);
      const b = $("#apt-picker-btn");
      if (b) b.focus({ preventScroll: true });
    });
  }
  const aptBackdrop = $("#apt-picker-backdrop");
  if (aptBackdrop) {
    aptBackdrop.addEventListener("click", function () {
      state.aptOpen = false;
      renderAptPicker(true);
    });
  }
  const aptRegionTabs = $("#apt-region-tabs");
  if (aptRegionTabs) {
    aptRegionTabs.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-apt-region]");
      if (!btn) return;
      const r = btn.dataset.aptRegion;
      state.aptRegion = r;
      state.region = r === "전체" ? REGION_ALL : r;
      if (state.complex !== "전체") {
        const selC = aptComplexByName(state.complex);
        if (!selC || (r !== "전체" && selC.district !== r)) state.complex = "전체";
      }
      renderListings();
    });
  }
  const aptSortWrap = $(".apt-sort");
  if (aptSortWrap) {
    aptSortWrap.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-apt-sort]");
      if (!btn) return;
      state.aptSort = btn.dataset.aptSort;
      renderAptPicker(true);
    });
  }
  const aptSearchInput = $("#apt-search-input");
  if (aptSearchInput) {
    aptSearchInput.addEventListener("input", function () {
      state.aptQuery = aptSearchInput.value;
      const clear = $("#apt-search-clear");
      if (clear) clear.hidden = aptSearchInput.value === "";
      renderAptPicker(true);
    });
    aptSearchInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") e.stopPropagation();
    });
  }
  const aptSearchClear = $("#apt-search-clear");
  if (aptSearchClear && aptSearchInput) {
    aptSearchClear.addEventListener("click", function () {
      aptSearchInput.value = "";
      state.aptQuery = "";
      aptSearchClear.hidden = true;
      renderAptPicker(true);
      aptSearchInput.focus();
    });
  }
  const aptList = $("#apt-list");
  if (aptList) {
    aptList.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-apt-pick]");
      if (!btn) return;
      const name = btn.dataset.aptPick;
      const district = btn.dataset.aptDistrict;
      if (name === "전체 단지") {
        state.complex = "전체";
        if (state.aptRegion === "성사동" || state.aptRegion === "주교동") state.region = state.aptRegion;
      } else {
        state.complex = name;
        if (district === "성사동" || district === "주교동") {
          state.region = district;
          state.aptRegion = district;
        }
      }
      state.aptOpen = false;
      renderListings();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state.aptOpen) {
      state.aptOpen = false;
      renderAptPicker(true);
    }
  });

  // 거래 유형 탭
  const transactionTabs = $("#transaction-tabs");
  if (transactionTabs) {
    transactionTabs.addEventListener("click", function (e) {
      const btn = e.target.closest("[data-tx]");
      if (!btn) return;
      state.transaction = btn.dataset.tx;
      renderListings();
    });
  }

  // 검색
  const searchInput = $("#search-input");
  let searchTimer = null;
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.query = searchInput.value;
        renderListings();
      }, 120);
    });
  }
  const searchClear = $("#search-clear");
  if (searchClear && searchInput) {
    searchClear.addEventListener("click", function () {
      searchInput.value = "";
      state.query = "";
      renderListings();
      searchInput.focus();
    });
  }

  // 정렬
  const sortSelect = $("#sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      state.sort = sortSelect.value;
      // 정렬만 바꿨을 때 목록이 숨겨진 채로 남지 않도록 펼쳐 보여줍니다.
      state.showAll = true;
      renderListings();
    });
  }

  // 매물 목록 펼치기(전체 매물 보기) / 접기
  const gateBtn = $("#list-gate-btn");
  if (gateBtn) {
    gateBtn.addEventListener("click", function () {
      const gate = $("#list-gate");
      const expanded = !!gate && gate.dataset.mode === "expanded";
      state.showAll = !expanded;
      renderListings();
      if (expanded) {
        requestAnimationFrame(function () {
          const g = $("#list-gate");
          if (g && !g.hidden) g.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
    });
  }

  // 필터 초기화
  const resetBtn = $("#reset-filters");
  if (resetBtn) resetBtn.addEventListener("click", resetFilters);
  const emptyReset = $("#empty-reset");
  if (emptyReset) emptyReset.addEventListener("click", resetFilters);

  // 빠른 카테고리 · 전문분야 · 푸터 카테고리 · 카드 열기 · 지도 핀 (문서 전체 위임)
  document.addEventListener("click", function (e) {
    // 단지 선택 패널 바깥을 누르면 닫는다 (패널 내부 클릭은 각자 처리).
    // 지역 탭처럼 클릭한 버튼이 재렌더링으로 DOM에서 떨어져도 판별할 수 있도록
    // 이벤트 전파 경로(composedPath)로 패널 내부 여부를 확인한다.
    const path = e.composedPath ? e.composedPath() : [];
    const inPicker = (e.target.closest && e.target.closest("#apt-picker")) ||
      path.some(function (n) { return n && n.id === "apt-picker"; });
    if (state.aptOpen && state.category === "아파트" && !inPicker) {
      state.aptOpen = false;
      renderAptPicker(true);
    }
    const unitBtn = e.target.closest && e.target.closest("[data-unit-toggle] [data-unit]");
    if (unitBtn) { e.preventDefault(); setAreaUnit(unitBtn.dataset.unit); return; }

    const clusterBtn = e.target.closest("[data-map-cluster]");
    if (clusterBtn) { e.preventDefault(); zoomToMapCluster(parseInt(clusterBtn.dataset.mapCluster, 10)); return; }

    const mapOpen = e.target.closest("[data-map-open]");
    if (mapOpen) { e.preventDefault(); openListing(mapOpen.dataset.mapOpen); return; }

    const openBtn = e.target.closest("[data-open]");
    if (openBtn) { e.preventDefault(); openListing(openBtn.dataset.open); return; }

    const quick = e.target.closest("[data-quick-cat]");
    if (quick) { applyCategoryShortcut(quick.dataset.quickCat); return; }

    const svc = e.target.closest("[data-service-cat]");
    if (svc) { applyCategoryShortcut(svc.dataset.serviceCat); return; }

    const fcat = e.target.closest("[data-footer-cat]");
    if (fcat) { e.preventDefault(); applyCategoryShortcut(fcat.dataset.footerCat); return; }
  });

  // 사무소 지도: 지도(OpenStreetMap) ↔ 약도 토글
  $all("[data-map-view]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const view = btn.dataset.mapView;
      $all("[data-map-view]").forEach(function (b) {
        const active = b.dataset.mapView === view;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      $all("[data-map-panel]").forEach(function (panel) {
        panel.hidden = panel.dataset.mapPanel !== view;
      });
    });
  });

  // 매물 지도 접기/펼치기 (모바일 등)
  const mapCollapse = $("#map-collapse-btn");
  const mapBody = $("#map-body");
  if (mapCollapse && mapBody) {
    mapCollapse.addEventListener("click", function () {
      const expand = mapBody.hasAttribute("hidden");
      if (expand) mapBody.removeAttribute("hidden");
      else mapBody.setAttribute("hidden", "");
      mapCollapse.setAttribute("aria-expanded", expand ? "true" : "false");
      mapCollapse.textContent = expand ? "지도 접기" : "지도 펼치기";
      if (expand && listingMap) {
        setTimeout(function () {
          listingMap.invalidateSize();
          const latlngs = lastVisibleListings.map(function (l) {
            const c = listingCoords(l);
            return [c.lat, c.lng];
          });
          fitListingMap(latlngs);
        }, 60);
      }
    });
  }

  // 매물 모달
  const modal = $("#listing-modal");
  const modalClose = $("#modal-close");
  const modalContent = $("#modal-content");
  if (modalClose) modalClose.addEventListener("click", function () { closeModal(modal); });
  if (modal) {
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(modal); });
    modal.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
      else if (state.selectedId) {
        const selectedCard = document.querySelector('.listing-card.is-selected .card-hit');
        if (selectedCard) selectedCard.focus({ preventScroll: true });
      }
    });
    modal.addEventListener("cancel", function () { document.body.classList.remove("modal-open"); });
  }
  if (modalContent) {
    modalContent.addEventListener("click", function (e) {
      /* 매물 상세 모달 안 '단지 정보 · 면적별 평면도' 탭·평형 칩·도면 확대 */
      const aptTab = e.target.closest && e.target.closest("[data-modal-apt] [data-diagram-tab]");
      if (aptTab) { e.preventDefault(); selectAptDiagram(parseInt(aptTab.dataset.diagramTab, 10), "modal"); return; }
      const aptChip = e.target.closest && e.target.closest("[data-modal-apt] [data-unitplan-chip]");
      if (aptChip) { e.preventDefault(); selectUnitPlan(parseInt(aptChip.dataset.unitplanChip, 10), "modal"); return; }
      const aptDiagramOpen = e.target.closest && e.target.closest("[data-modal-apt] [data-diagram-open]");
      if (aptDiagramOpen) { e.preventDefault(); openDiagramLightbox(parseInt(aptDiagramOpen.dataset.diagramOpen, 10), "modal"); return; }
      const calcChip = e.target.closest("[data-calc-chip]");
      if (calcChip) {
        const calcEl = calcChip.closest("[data-calc]");
        if (calcEl) {
          const field = calcChip.dataset.calcChip;
          const value = calcChip.dataset.value;
          if (field === "house") calcEl.dataset.house = value;
          else if (field === "adjusted") calcEl.dataset.adjusted = value;
          else if (field === "over85") calcEl.dataset.over85 = value;
          const calcListing = listings.find(function (x) { return x.id === calcEl.dataset.listingId; });
          refreshCalcSection(calcEl, calcListing);
          const restored = calcEl.querySelector('[data-calc-chip="' + field + '"][data-value="' + value + '"]');
          if (restored) restored.focus({ preventScroll: true });
        }
        return;
      }
      const prevBtn = e.target.closest("[data-gallery-prev]");
      if (prevBtn) { stepGallery(-1); return; }
      const nextBtn = e.target.closest("[data-gallery-next]");
      if (nextBtn) { stepGallery(1); return; }
      const goBtn = e.target.closest("[data-gallery-go]");
      if (goBtn) {
        setGalleryIndex(goBtn.closest("[data-gallery]"), parseInt(goBtn.dataset.galleryGo, 10));
        return;
      }
      const inquireBtn = e.target.closest("#modal-inquire");
      if (!inquireBtn) return;
      const idText = modalContent.dataset.listingId || "";
      const selected = listings.find(function (x) { return x.id === idText; });
      closeModal(modal);
      prefillInquiry(selected);
    });

    // 단지 도면 탭 키보드 이동 (모달 안) + 갤러리 스와이프 (모바일)
    modalContent.addEventListener("keydown", function (e) {
      const tab = e.target.closest && e.target.closest("[data-modal-apt] [data-diagram-tab]");
      if (!tab) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const cur = modalAptDiagrams();
      if (!cur.list.length) return;
      e.preventDefault();
      let i = parseInt(tab.dataset.diagramTab, 10) + (e.key === "ArrowRight" ? 1 : -1);
      i = (i + cur.list.length) % cur.list.length;
      selectAptDiagram(i, "modal");
      const next = modalContent.querySelector('[data-modal-apt] [data-diagram-tab="' + i + '"]');
      if (next) next.focus();
    });
    let galleryTouchX = null;
    let galleryTouchY = null;
    modalContent.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) return;
      galleryTouchX = e.touches[0].clientX;
      galleryTouchY = e.touches[0].clientY;
    }, { passive: true });
    modalContent.addEventListener("touchend", function (e) {
      if (galleryTouchX == null || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - galleryTouchX;
      const dy = e.changedTouches[0].clientY - galleryTouchY;
      galleryTouchX = null;
      galleryTouchY = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) stepGallery(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  // 상세 모달 갤러리 키보드 이동 (← →) — 도면 확대 라이트박스가 열려 있으면 동작하지 않는다
  document.addEventListener("keydown", function (e) {
    if (!listingModalIsOpen()) return;
    const dm = $("#diagram-modal");
    if (dm && dm.open) return;
    if (e.key === "ArrowLeft") { if (stepGallery(-1)) e.preventDefault(); }
    else if (e.key === "ArrowRight") { if (stepGallery(1)) e.preventDefault(); }
  });

  // 단지 도면: 탭 전환 + 확대 라이트박스
  const aptInfoCardEl = $("#apt-info-card");
  if (aptInfoCardEl) {
    aptInfoCardEl.addEventListener("click", function (e) {
      const tab = e.target.closest("[data-diagram-tab]");
      if (tab) { e.preventDefault(); selectAptDiagram(parseInt(tab.dataset.diagramTab, 10)); return; }
      const chip = e.target.closest("[data-unitplan-chip]");
      if (chip) { e.preventDefault(); selectUnitPlan(parseInt(chip.dataset.unitplanChip, 10)); return; }
      const openBtn = e.target.closest("[data-diagram-open]");
      if (openBtn) { e.preventDefault(); openDiagramLightbox(parseInt(openBtn.dataset.diagramOpen, 10)); return; }
    });
    aptInfoCardEl.addEventListener("keydown", function (e) {
      const tab = e.target.closest && e.target.closest("[data-diagram-tab]");
      if (!tab) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const cur = currentAptDiagrams();
      if (!cur.list.length) return;
      e.preventDefault();
      let i = parseInt(tab.dataset.diagramTab, 10) + (e.key === "ArrowRight" ? 1 : -1);
      i = (i + cur.list.length) % cur.list.length;
      selectAptDiagram(i);
      const next = aptInfoCardEl.querySelector('[data-diagram-tab="' + i + '"]');
      if (next) next.focus();
    });
  }

  const dModal = $("#diagram-modal");
  const dImg = $("#diagram-img");
  const dVp = $("#diagram-viewport");
  if (dModal) {
    dModal.addEventListener("click", function (e) { if (e.target === dModal) closeModal(dModal); });
    dModal.addEventListener("close", function () {
      if (!listingModalIsOpen()) document.body.classList.remove("modal-open");
    });
    dModal.addEventListener("cancel", function () {
      if (!listingModalIsOpen()) document.body.classList.remove("modal-open");
    });
  }
  if (dImg) dImg.addEventListener("load", function () { if (dModal && dModal.open) fitDiagram(); });
  const dClose = $("#diagram-close");
  if (dClose) dClose.addEventListener("click", function () { closeModal(dModal); });
  $all("[data-diagram-zoom]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const act = btn.dataset.diagramZoom;
      if (act === "in") applyDiagramScale(diagramZoom.scale * 1.45);
      else if (act === "out") applyDiagramScale(diagramZoom.scale / 1.45);
      else if (act === "actual") applyDiagramScale(1);
      else if (act === "fit") fitDiagram();
    });
  });
  if (dVp && dImg) {
    /* 마우스로 드래그해 이동 (터치는 브라우저 기본 스크롤 사용) */
    let drag = null;
    dVp.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, sl: dVp.scrollLeft, st: dVp.scrollTop };
      dVp.classList.add("is-dragging");
      try { dVp.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    });
    dVp.addEventListener("pointermove", function (e) {
      if (!drag) return;
      dVp.scrollLeft = drag.sl - (e.clientX - drag.x);
      dVp.scrollTop = drag.st - (e.clientY - drag.y);
    });
    const endDrag = function (e) {
      if (!drag) return;
      drag = null;
      dVp.classList.remove("is-dragging");
      try { if (e && e.pointerId != null) dVp.releasePointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
    };
    dVp.addEventListener("pointerup", endDrag);
    dVp.addEventListener("pointercancel", endDrag);
    dVp.addEventListener("wheel", function (e) {
      if (!e.ctrlKey && !e.metaKey) return; /* 일반 휠은 스크롤 이동 */
      e.preventDefault();
      applyDiagramScale(diagramZoom.scale * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
    }, { passive: false });
  }
  document.addEventListener("keydown", function (e) {
    if (!dModal || !dModal.open) return;
    if (e.key === "+" || e.key === "=") { e.preventDefault(); applyDiagramScale(diagramZoom.scale * 1.25); }
    else if (e.key === "-" || e.key === "_") { e.preventDefault(); applyDiagramScale(diagramZoom.scale / 1.25); }
    else if (e.key === "0") { e.preventDefault(); applyDiagramScale(1); }
  });

  // 개인정보 처리방침 모달
  const privacyModal = $("#privacy-modal");
  const openPrivacy = function () {
    if (!privacyModal) return;
    if (typeof privacyModal.showModal === "function") privacyModal.showModal();
    else privacyModal.setAttribute("open", "");
    document.body.classList.add("modal-open");
  };
  ["#privacy-open", "#privacy-open-2"].forEach(function (sel) {
    const b = $(sel);
    if (b) b.addEventListener("click", function (e) { e.preventDefault(); openPrivacy(); });
  });
  const privacyClose = $("#privacy-close");
  if (privacyClose) privacyClose.addEventListener("click", function () { closeModal(privacyModal); });
  if (privacyModal) {
    privacyModal.addEventListener("click", function (e) { if (e.target === privacyModal) closeModal(privacyModal); });
    privacyModal.addEventListener("close", function () {
      if (!listingModalIsOpen()) document.body.classList.remove("modal-open");
    });
  }

  // 문의 폼
  const form = $("#inquiry-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateInquiry()) return;
      const text = buildInquiryText();
      const result = $("#form-result");
      const resultText = $("#result-text");
      const resultSms = $("#result-sms");
      const smsHref = buildSmsHref(text);
      if (resultText) resultText.textContent = text;
      if (resultSms && smsHref) resultSms.setAttribute("href", smsHref);
      form.hidden = true;
      if (result) {
        result.hidden = false;
        result.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      // 전송 버튼 클릭(사용자 동작) 안에서 바로 문자 앱을 엽니다.
      // OS·브라우저가 자동 열기를 막아도 결과 화면의 ‘문자 보내기’ 버튼으로 한 번 더 누를 수 있습니다.
      if (resultSms && smsHref) {
        try { resultSms.click(); } catch (err) { /* 자동 열기 실패 시 버튼으로 직접 연결 */ }
      }
    });
    $all("input, textarea, select", form).forEach(function (el) {
      el.addEventListener("input", function () {
        el.classList.remove("is-invalid");
        const errBox = $("#form-error");
        if (errBox) errBox.hidden = true;
      });
    });
  }
  const resultCopy = $("#result-copy");
  if (resultCopy) {
    resultCopy.addEventListener("click", async function () {
      const text = $("#result-text") ? $("#result-text").textContent : "";
      const ok = await copyText(text);
      showToast(ok ? "문의 내용이 복사되었습니다." : "복사에 실패했습니다. 내용을 길게 눌러 복사해 주세요.");
    });
  }
  const resultAgain = $("#result-again");
  if (resultAgain) {
    resultAgain.addEventListener("click", function () {
      const result = $("#form-result");
      const f = $("#inquiry-form");
      if (result) result.hidden = true;
      if (f) { f.hidden = false; }
      const nameEl = $("#inq-name");
      if (nameEl) nameEl.focus();
    });
  }

  // 복사 버튼
  const copyKakao = $("#copy-kakao");
  if (copyKakao) {
    copyKakao.addEventListener("click", async function () {
      const kakao = String(SITE_CONFIG.kakaoId || "").trim();
      if (!kakao) return;
      const ok = await copyText(kakao);
      showToast(ok ? "카카오톡 ID가 복사되었습니다: " + kakao : "복사에 실패했습니다: " + kakao);
    });
  }
  const copyAddress = $("#copy-address");
  if (copyAddress) {
    copyAddress.addEventListener("click", async function () {
      const ok = await copyText(SITE_CONFIG.addressDetail);
      showToast(ok ? "주소가 복사되었습니다." : "복사에 실패했습니다: " + SITE_CONFIG.addressDetail);
    });
  }

  // 모바일 메뉴
  const menuToggle = $("#menu-toggle");
  const mobileNav = $("#mobile-nav");
  const header = $("#site-header");
  if (menuToggle && mobileNav) {
    const setMenu = function (open) {
      mobileNav.hidden = !open;
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      menuToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
      if (header) header.classList.toggle("menu-open", open);
    };
    menuToggle.addEventListener("click", function () { setMenu(mobileNav.hidden); });
    mobileNav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mobileNav.hidden) setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 900 && !mobileNav.hidden) setMenu(false); });
  }

  // 헤더 스크롤 그림자
  if (header) {
    const onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
}

function listingModalIsOpen() {
  const m = $("#listing-modal");
  return !!(m && m.open);
}

/* 매물 상세 모달에서 '이 매물 문의 남기기' 클릭 시 문의 폼에 자동 입력 */
function prefillInquiry(listing) {
  const f = getInquiryFields();
  const cat = f.categoryEl && listing ? listing.category : "";
  if (f.categoryEl && cat) f.categoryEl.value = cat;
  if (f.transactionEl && listing) f.transactionEl.value = listing.transaction;
  if (f.messageEl && listing) {
    const line = "[매물 문의] " + listing.title + " (" + listing.category + " · " + listing.transaction + ", " + listing.location + ", 매물번호 " + listing.id + ")";
    const current = f.messageEl.value.trim();
    if (current.indexOf(line) === -1) f.messageEl.value = current ? line + "\n" + current : line + "\n";
  }
  const result = $("#form-result");
  const form = $("#inquiry-form");
  if (result) result.hidden = true;
  if (form) form.hidden = false;

  const contact = $("#contact");
  if (contact) contact.scrollIntoView({ behavior: "smooth", block: "start" });
  if (f.nameEl) setTimeout(function () { f.nameEl.focus({ preventScroll: true }); }, 450);
}

/* 스크롤 등장 애니메이션 */
function initReveal() {
  const els = $all(".reveal");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("in-view"); });
    return;
  }
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  els.forEach(function (el) { io.observe(el); });
}

/* ───────────────────────── 13. 초기화 ───────────────────────── */
document.addEventListener("DOMContentLoaded", function () {
  applyConfig();
  syncSeo();
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  bindEvents();
  initReveal();
  syncUnitToggles();
  renderQuickCats({});
  loadLeaflet();
  loadListings();
  loadAptInfo();
});

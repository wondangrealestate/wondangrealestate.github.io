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

  // 구글 시트 연동: 파일 > 공유 > 웹에 게시 > CSV 로 발행한 주소를 붙여넣으세요.
  // 예) "https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?output=csv"
  googleSheetCsvUrl: ""
};

/* ───────────────────────── 2. 공통 상수 ───────────────────────── */
const CATEGORIES = ["아파트", "빌라", "재개발", "상가", "원룸", "오피스텔", "입주권·분양권", "LH·GH 전세"];
const TRANSACTIONS = ["매매", "전세", "월세"];
const REGION_ALL = "전체 지역";
const REGIONS = ["성사동", "주교동", "원당역세권"];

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
  "LH·GH 전세": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M4 21V10l6-4 6 4v11"/><path d="M9 21v-4h3v4"/><circle cx="17.5" cy="14.5" r="3"/><path d="M19.8 16.8 22 19M20.6 18.4l1.6-1.6"/></svg>'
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
  }
};

/* ───────────────────────── 3. 샘플 매물 데이터 ─────────────────────────
   ※ 실제 운영 홈페이지에는 예시 매물을 표시하지 않습니다.
      구글 시트(googleSheetCsvUrl)를 연결하면 시트의 실제 매물이 표시되고,
      연결 전에는 "등록된 매물을 준비 중" 안내와 사무소 정보 카드가 표시됩니다.
      예시 데이터가 필요하면 sample-listings.csv 를 구글 시트에 가져와 쓰세요. */
const SAMPLE_LISTINGS = [];

/* ───────────────────────── 4. 상태 변수 ───────────────────────── */
const state = { category: "전체", transaction: "전체", region: REGION_ALL, complex: "전체", query: "", sort: "recommended", selectedId: null };
let listings = [];            // 현재 사이트에 표시할 매물 목록
let dataSource = "sample";    // "sample" | "sheet" | "sheet-error" | "loading"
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

function formatArea(area) {
  const n = Number(area) || 0;
  if (!n) return "-";
  const num = Number(n.toFixed(2)).toLocaleString("ko-KR");
  const pyeong = Math.round(n / 3.3058);
  return num + "㎡ (" + pyeong + "평)";
}

function txKey(tx) {
  if (tx === "매매") return "mae";
  if (tx === "전세") return "jeon";
  return "wol";
}

function priceParts(l) {
  if (l.transaction === "월세") {
    return {
      label: "월세",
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

function specItems(l) {
  const items = [];
  if (l.area) {
    items.push({ label: l.category === "재개발" && !l.rooms ? "대지" : "면적", val: formatArea(l.area) });
  }
  if (l.floor) {
    items.push({ label: l.category === "재개발" ? "형태" : "층수", val: l.floor });
  }
  if (l.rooms > 0) {
    items.push({ label: "구조", val: "방 " + l.rooms + " · 욕실 " + (l.baths || 1) });
  } else if (l.baths > 0) {
    items.push({ label: "구조", val: "욕실 " + l.baths });
  }
  return items;
}

/* 상세 모달 전용 확장 정보 (값이 있는 항목만 표시) */
function detailSpecItems(l) {
  const items = [];
  if (l.direction) items.push({ label: "방향", val: l.direction });
  if (l.maintenanceFee) items.push({ label: "관리비", val: l.maintenanceFee });
  if (l.parking) items.push({ label: "주차", val: l.parking });
  if (l.moveInDate) items.push({ label: "입주가능일", val: l.moveInDate });
  if (l.complexOrZone && (l.category === "아파트" || l.category === "재개발" || l.category === "입주권·분양권" || l.category === "LH·GH 전세")) {
    const label = l.category === "아파트" ? "단지명" : (l.category === "재개발" ? "구역" : (l.category === "LH·GH 전세" ? "임대유형" : "구역·단지"));
    items.push({ label: label, val: l.complexOrZone });
  }
  return items;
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
    description: c.addressRegion + " " + c.addressLocality + " " + c.streetAddress + "·원당역 일대 아파트, 빌라, 재개발, 입주권·분양권, 상가, 원룸, 오피스텔, LH공사·GH공사 전세임대 매매·전세·월세 중개 전문 " + c.agencyName + "입니다.",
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
    knowsAbout: ["아파트 매매", "아파트 전세", "빌라 매매", "재개발 투자", "입주권·분양권", "상가 임대", "원룸 월세", "오피스텔 매매", "LH공사·GH공사 전세임대"],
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
  const title = "원당역 부동산 | 성사동·주교동 아파트·빌라·재개발·입주권·분양권·상가·원룸·오피스텔·LH·GH 전세 매물 - " + c.agencyName;
  const desc = c.addressRegion + " " + c.addressLocality + " " + c.streetAddress + "·원당역 일대 부동산. 아파트, 빌라, 재개발, 입주권·분양권, 상가, 원룸, 오피스텔, LH공사·GH공사 전세임대 매물을 한눈에 확인하고 공인중개사에게 바로 상담하세요. 원당역 도보 약 13분, " + c.agencyName + ".";

  document.title = title;
  setMeta('meta[name="description"]', "content", desc);
  setMeta('meta[property="og:site_name"]', "content", c.agencyName);
  setMeta('meta[property="og:title"]', "content", "원당역 부동산 | 성사동·주교동 매물 전문 - " + c.agencyName);
  setMeta('meta[property="og:description"]', "content", "아파트·빌라·재개발·입주권·분양권·상가·원룸·오피스텔·LH·GH 전세까지. LH공사·GH공사 전세임대를 포함한 성사동·주교동·원당역 일대 매매·전세·월세 매물을 한눈에 확인하고 공인중개사에게 바로 상담하세요.");
  setMeta('meta[name="twitter:description"]', "content", "성사동·주교동·원당역 일대 아파트·빌라·재개발·입주권·분양권·상가·원룸·오피스텔·LH·GH 전세 매물 검색 및 상담.");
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
  category: ["카테고리", "category", "종류", "매물종류", "유형"],
  transaction: ["거래유형", "거래", "transaction", "transactiontype", "거래종류"],
  title: ["제목", "title", "매물명", "단지명", "매물제목"],
  price: ["매매가", "가격", "price", "매매가격", "전세가"],
  deposit: ["보증금", "deposit"],
  rent: ["월세", "rent", "monthly", "monthlyrent", "월세금액"],
  location: ["지역", "동네", "위치", "location", "지역동", "소재지"],
  area: ["면적", "전용면적", "area", "면적㎡", "평수"],
  floor: ["층수", "층", "floor"],
  rooms: ["방수", "방", "rooms", "room"],
  baths: ["욕실수", "욕실", "baths", "bath", "bathrooms"],
  tags: ["특징", "태그", "tags", "특징태그", "옵션"],
  description: ["상세설명", "설명", "description", "상세", "비고"],
  featured: ["추천", "대표", "featured", "추천매물"],
  status: ["상태", "게시여부", "status", "노출", "노출여부"],
  createdAt: ["등록일", "날짜", "createdat", "date", "등록일자"],
  photos: ["사진", "사진들", "사진url", "사진링크", "매물사진", "photos", "photo", "이미지", "이미지url", "images", "image"],
  direction: ["방향", "향", "direction", "facing"],
  maintenanceFee: ["관리비", "관리비용", "관리비금액", "maintenancefee", "maintenance"],
  parking: ["주차", "주차가능", "주차대수", "주차여부", "parking"],
  moveInDate: ["입주가능일", "입주일", "입주가능", "입주시기", "moveindate", "movein", "입주"],
  mapUrl: ["지도", "지도링크", "지도url", "지도보기", "위치링크", "mapurl", "map"],
  complexOrZone: ["단지·구역", "단지구역", "단지/구역", "단지명", "단지", "구역", "구역명", "단지및구역", "complexorzone", "complex", "zone"],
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
  if (l.transaction === "월세") {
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
  const region = [SITE_CONFIG.addressLocality || "고양시 덕양구", l.location || ""].filter(Boolean).join(" ");
  return (region + " " + listingShortTitle(l.title)).trim();
}

function listingMapLinks(l) {
  const q = listingMapQuery(l);
  let naver = buildMapLink("", "naver", q);
  let kakao = buildMapLink("", "kakao", q);
  const custom = normalizeMapUrl(l.mapUrl);
  if (custom) {
    const isKakao = /kakaomap:/i.test(custom) || /(^https?:\/\/)?([\w-]+\.)*kakao(map)?\.(com|net)/i.test(custom);
    const isNaver = /^(nmap):/i.test(custom) || /(^https?:\/\/)?([\w-]+\.)*(naver\.(com|me))/i.test(custom);
    if (isKakao) kakao = custom;
    else if (isNaver) naver = custom;
    else { naver = custom; kakao = custom; }
  }
  return { naver: naver, kakao: kakao, query: q };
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

  const title = (row.title || "").trim();
  if (!title) return null;

  const category = (row.category || "").trim();
  if (CATEGORIES.indexOf(category) === -1) return null;

  let transaction = (row.transaction || "").trim();
  if (TRANSACTIONS.indexOf(transaction) === -1) {
    if (parsePriceNumber(row.deposit) || parsePriceNumber(row.rent)) transaction = "월세";
    else if (parsePriceNumber(row.price)) transaction = "매매";
    else return null;
  }

  const statusRaw = (row.status || "게시중").trim();
  const sNorm = statusRaw.toLowerCase();
  if (["숨김", "비공개", "hidden", "n", "삭제", "노출안함", "비노출"].indexOf(sNorm) !== -1) return null;
  const status = ["거래완료", "완료", "계약완료", "sold", "done"].indexOf(sNorm) !== -1 ? "거래완료" : "게시중";

  const featuredRaw = (row.featured || "").trim().toLowerCase();
  const featured = ["y", "yes", "true", "1", "예", "추천", "o", "○"].indexOf(featuredRaw) !== -1;

  const areaNum = parseFloat(String(row.area || "").replace(/[^\d.]/g, ""));
  const roomsNum = parseInt(String(row.rooms || "").replace(/[^\d]/g, ""), 10);
  const bathsNum = parseInt(String(row.baths || "").replace(/[^\d]/g, ""), 10);
  const latNum = parseFloat(String(row.lat || "").replace(/[^\d.+-]/g, ""));
  const lngNum = parseFloat(String(row.lng || "").replace(/[^\d.+-]/g, ""));

  sheetRowCounter += 1;
  return {
    id: (row.id || "").trim() || "SH-" + ("00" + sheetRowCounter).slice(-3),
    category: category,
    transaction: transaction,
    title: title,
    price: parsePriceNumber(row.price),
    deposit: parsePriceNumber(row.deposit),
    rent: parsePriceNumber(row.rent),
    location: (row.location || "").trim() || "원당역",
    area: isFinite(areaNum) ? areaNum : 0,
    floor: (row.floor || "").trim(),
    rooms: isFinite(roomsNum) ? roomsNum : 0,
    baths: isFinite(bathsNum) ? bathsNum : 0,
    tags: splitTags(row.tags),
    description: (row.description || "").trim(),
    featured: featured,
    status: status,
    createdAt: parseDate(row.createdAt),
    photos: splitPhotos(row.photos),
    direction: (row.direction || "").trim(),
    maintenanceFee: (row.maintenanceFee || "").trim(),
    parking: (row.parking || "").trim(),
    moveInDate: (row.moveInDate || "").trim(),
    mapUrl: normalizeMapUrl(row.mapUrl),
    complexOrZone: (row.complexOrZone || "").trim(),
    lat: isFinite(latNum) ? latNum : null,
    lng: isFinite(lngNum) ? lngNum : null,
    isSample: false
  };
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
function cloneSamples() {
  return SAMPLE_LISTINGS.map(function (l) {
    const copy = Object.assign({}, l);
    copy.tags = (l.tags || []).slice();
    copy.photos = (l.photos || []).slice();
    copy.isSample = true;
    return copy;
  });
}

async function loadListings() {
  const url = String(SITE_CONFIG.googleSheetCsvUrl || "").trim();

  if (!url) {
    listings = cloneSamples();
    dataSource = "sample";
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
      listings = sheetRowsToHeaderObjects(rows);
      dataSource = "sheet";
    } catch (err) {
      console.warn("[원당역 부동산] 구글 시트를 불러오지 못했습니다:", err);
      listings = cloneSamples();
      dataSource = "sheet-error";
    }
  }

  updateSourceBadge();
  renderHeroFeatured();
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
  else if (dataSource === "sheet-error") label = "구글 시트 연결 실패 · 매물을 불러오지 못했습니다";
  else if (listings.length > 0) label = "샘플 데이터 표시 중 · 실제 매물 아님";
  text.textContent = label;
  // 표시할 샘플 매물이 없으면 배지를 숨깁니다.
  badge.hidden = !label;
}

/* ───────────────────────── 9. 필터 · 검색 · 정렬 ───────────────────────── */
function haystack(l) {
  const p = priceParts(l);
  const specs = specItems(l).map(function (s) { return s.val; }).join(" ");
  return [l.title, l.category, l.transaction, l.location, l.floor, (l.tags || []).join(" "), l.description, p.label, p.main, p.sub, specs,
    l.direction, l.maintenanceFee, l.parking, l.moveInDate, l.complexOrZone]
    .join(" ").toLowerCase();
}

function matchesQuery(l) {
  const q = state.query.trim().toLowerCase();
  if (!q) return true;
  const hay = haystack(l);
  return q.split(/\s+/).every(function (term) { return hay.indexOf(term) !== -1; });
}

function matchesTransaction(l) {
  return state.transaction === "전체" || l.transaction === state.transaction;
}

function matchesCategory(l) {
  return state.category === "전체" || l.category === state.category;
}

/* 동네 분류: 지역명 + 원당역세권(역세권 태그·제목·원당역 위치) */
function listingRegionTags(l) {
  const tags = [];
  const loc = String(l.location || "");
  if (loc) tags.push(loc);
  const station = loc.indexOf("원당역") !== -1 ||
    (l.tags || []).some(function (t) { return String(t).indexOf("역세권") !== -1; }) ||
    /원당역/.test(String(l.title || ""));
  if (station && tags.indexOf("원당역세권") === -1) tags.push("원당역세권");
  return tags;
}

function matchesRegion(l) {
  return state.region === REGION_ALL || listingRegionTags(l).indexOf(state.region) !== -1;
}

function complexValue(l) {
  return String(l.complexOrZone || "").trim();
}

function matchesComplex(l) {
  return state.complex === "전체" || complexValue(l) === state.complex;
}

function hasSubfilter(category) {
  return category === "아파트" || category === "재개발" || category === "입주권·분양권" || category === "LH·GH 전세";
}

function sortValue(l) {
  if (l.transaction === "월세") return (l.deposit || 0) + (l.rent || 0) * 100;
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
          (l.status === "거래완료" ? '<span class="flag flag-done">거래완료</span>' : "") +
        "</div>" +
        (l.isSample ? '<span class="flag-sample">샘플</span>' : "") +
        (photos.length > 1 ? '<span class="photo-count" aria-label="사진 ' + photos.length + '장">' + ICONS.camera + "<span>" + photos.length + "</span></span>" : "") +
        '<span class="card-loc">' + ICONS.pin + "<span>" + esc(l.location) + "</span></span>" +
      "</div>" +
      '<div class="card-body">' +
        '<div class="badge-row">' +
          '<span class="pill pill-cat">' + esc(l.category) + "</span>" +
          '<span class="pill pill-tx pill-tx-' + txKey(l.transaction) + '">' + esc(l.transaction) + "</span>" +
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
        (l.tags && l.tags.length
          ? '<div class="card-tags">' + l.tags.slice(0, 4).map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("") + "</div>"
          : "") +
        '<div class="card-foot">' +
          '<span class="card-date">' + (l.createdAt ? formatDate(l.createdAt) + " 등록" : "&nbsp;") + "</span>" +
          '<span class="card-more">상세보기 <span aria-hidden="true">→</span></span>' +
        "</div>" +
        '<button type="button" class="card-hit" data-open="' + esc(l.id) + '" aria-label="' + esc(l.title) + ' 상세 보기"></button>' +
      "</div>" +
    "</article>";
}

function renderCategoryTabs(counts) {
  const wrap = $("#category-tabs");
  if (!wrap) return;
  const hadFocus = wrap.contains(document.activeElement);
  const defs = ["전체"].concat(CATEGORIES);
  const showCounts = (counts["전체"] || 0) > 0;
  wrap.innerHTML = defs.map(function (cat) {
    const active = state.category === cat;
    return '<button type="button" class="cat-tab' + (active ? " is-active" : "") + '" data-cat="' + esc(cat) + '" aria-pressed="' + active + '">' +
      esc(cat) + (showCounts ? '<span class="cat-count">' + (counts[cat] == null ? 0 : counts[cat]) + "</span>" : "") + "</button>";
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

function renderSubfilterTabs(options, total, label) {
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
  const defs = [{ value: "전체", label: "전체 " + label, count: total }].concat(options);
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

function renderListings() {
  const grid = $("#listing-grid");
  const emptyState = $("#empty-state");
  const summary = $("#result-summary");
  const resetBtn = $("#reset-filters");
  const searchClear = $("#search-clear");
  const sampleNotice = $("#sample-notice");
  if (!grid) return;
  const noListings = listings.length === 0;

  // 서브필터는 아파트·재개발·입주권·LH·GH 전세 카테고리에서만 활성
  if (!hasSubfilter(state.category)) state.complex = "전체";

  // 카테고리 탭 숫자: 거래유형 + 검색어 + 지역 기준
  const baseForCats = listings.filter(function (l) { return matchesTransaction(l) && matchesQuery(l) && matchesRegion(l); });
  const catCounts = { "전체": baseForCats.length };
  CATEGORIES.forEach(function (cat) {
    catCounts[cat] = baseForCats.filter(function (l) { return l.category === cat; }).length;
  });
  renderCategoryTabs(catCounts);

  // 단지별(아파트) · 구역별(재개발) 서브필터 칩: 목록에서 동적으로 생성
  if (hasSubfilter(state.category) && !noListings) {
    const baseForSub = listings.filter(function (l) {
      return matchesTransaction(l) && matchesQuery(l) && matchesRegion(l) && l.category === state.category;
    });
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
    renderSubfilterTabs(options, baseForSub.length, state.category === "아파트" ? "단지" : (state.category === "재개발" ? "구역" : (state.category === "LH·GH 전세" ? "임대유형" : "구역·단지")));
  } else {
    renderSubfilterTabs(null);
  }

  // 거래유형 탭 숫자: 카테고리 + 검색어 + 지역 + 단지·구역
  const baseForTx = listings.filter(function (l) {
    return matchesCategory(l) && matchesQuery(l) && matchesRegion(l) && matchesComplex(l);
  });
  const txCounts = { "전체": baseForTx.length };
  TRANSACTIONS.forEach(function (tx) {
    txCounts[tx] = baseForTx.filter(function (l) { return l.transaction === tx; }).length;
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
  grid.hidden = visible.length === 0;
  if (emptyState) emptyState.hidden = visible.length !== 0;
  const emptyPrep = $("#empty-prep");
  const emptyFilter = $("#empty-filter");
  if (emptyPrep) emptyPrep.hidden = !(visible.length === 0 && noListings);
  if (emptyFilter) emptyFilter.hidden = !(visible.length === 0 && !noListings);

  const filtered = state.category !== "전체" || state.transaction !== "전체" || state.region !== REGION_ALL ||
    state.complex !== "전체" || state.query.trim() !== "";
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
  const mapHint = $("#map-hint-text");
  if (mapHint) {
    mapHint.textContent = noListings
      ? "현재 등록된 매물이 없어 사무소 위치를 표시합니다. 실제 매물이 등록되면 지도에 함께 표시됩니다."
      : "핀을 누르면 매물 상세가 열리고, 필터를 바꾸면 지도와 목록이 함께 동기화됩니다.";
  }

  // 전체 기준 카운트 (히어로 통계 · 카테고리 바로가기 · 전문분야 카드)
  const totalCounts = {};
  CATEGORIES.forEach(function (cat) {
    totalCounts[cat] = listings.filter(function (l) { return l.category === cat; }).length;
  });
  const statTotal = $("#stat-total");
  const statLabel = $("#stat-total-label");
  if (statTotal) statTotal.textContent = listings.length > 0 ? String(listings.length) : "성사·주교";
  if (statLabel) statLabel.textContent = listings.length > 0 ? "등록 매물" : "전문 지역";
  renderQuickCats(totalCounts);
  renderServiceCounts(totalCounts);

  // 샘플 매물이 실제로 표시될 때만 샘플 안내 문구를 보여줍니다.
  if (sampleNotice) sampleNotice.hidden = !(dataSource !== "sheet" && listings.some(function (l) { return l.isSample; }));
}

/* 히어로 우측 카드: 표시할 매물이 없을 때는 사무소 요약 카드를 보여줍니다. */
function heroOfficeCardHTML() {
  const c = SITE_CONFIG;
  const tel = String(c.phone || "").replace(/\s+/g, "");
  return '' +
    '<article class="hero-card hero-card-office">' +
      '<div class="hero-office-head">' +
        '<span class="hero-office-flag">공인중개사사무소</span>' +
        '<h3 data-config="agencyName">' + esc(c.agencyName) + '</h3>' +
        '<p class="hero-office-rep">대표 공인중개사 <strong data-config="representative">' + esc(c.representative) + '</strong>' +
          ' · 개설등록번호 <span data-config="registrationNumber">' + esc(c.registrationNumber) + '</span></p>' +
      '</div>' +
      '<ul class="hero-office-list">' +
        '<li>' + ICONS.pin + '<span data-config="addressDetail">' + esc(c.addressDetail) + '</span></li>' +
        '<li><span class="hero-office-key">영업시간</span><strong data-config="hours.open">' + esc(c.hours.open) + '</strong></li>' +
        '<li><span class="hero-office-key">휴무</span><strong data-config="hours.closed">' + esc(c.hours.closed) + '</strong></li>' +
        '<li><span class="hero-office-key">원당역에서</span><strong>도보 약 13분 (약 860m)</strong></li>' +
      '</ul>' +
      '<a class="hero-card-btn hero-office-btn" href="tel:' + esc(tel) + '" data-link="tel">전화 상담 <span data-config="phone">' + esc(c.phone) + '</span> <span aria-hidden="true">→</span></a>' +
    '</article>';
}

function renderHeroFeatured() {
  const el = $("#hero-featured");
  if (!el) return;

  const active = listings.filter(function (l) { return l.status !== "거래완료"; });
  const pick = active.find(function (l) { return l.featured; }) || active[0] || listings[0];
  if (!pick) {
    el.innerHTML = heroOfficeCardHTML();
    applyConfig(el);
    return;
  }

  const meta = CATEGORY_META[pick.category];
  const price = priceParts(pick);
  const specs = specItems(pick);
  const photos = normalizePhotos(pick.photos);

  el.innerHTML = '' +
    '<article class="hero-card">' +
      '<div class="hero-card-media cat-' + meta.key + '" data-media>' +
        meta.art +
        (photos.length
          ? '<img class="card-photo" data-photo src="' + esc(photos[0]) + '" alt="' + esc(pick.title) + ' 사진" decoding="async" onerror="this.classList.add(\'is-broken\');this.closest(\'[data-media]\').classList.add(\'photo-fallback\')">'
          : "") +
        '<span class="hero-card-flag">추천 매물</span>' +
        (pick.isSample ? '<span class="flag-sample">샘플</span>' : "") +
        (photos.length > 1 ? '<span class="photo-count" aria-label="사진 ' + photos.length + '장">' + ICONS.camera + "<span>" + photos.length + "</span></span>" : "") +
      "</div>" +
      '<div class="hero-card-body">' +
        '<div class="badge-row">' +
          '<span class="pill pill-cat">' + esc(pick.category) + "</span>" +
          '<span class="pill pill-tx pill-tx-' + txKey(pick.transaction) + '">' + esc(pick.transaction) + "</span>" +
        "</div>" +
        '<h3>' + esc(pick.title) + "</h3>" +
        '<p class="hero-card-price"><strong>' + price.main + '</strong><span>' + price.label + (price.sub ? " · " + price.sub : "") + "</span></p>" +
        '<ul class="hero-card-meta">' +
          "<li>" + ICONS.pin + "<span>" + esc(pick.location) + "</span></li>" +
          specs.slice(0, 2).map(function (s) { return "<li>" + esc(s.val) + "</li>"; }).join("") +
        "</ul>" +
        '<button type="button" class="hero-card-btn" data-open="' + esc(pick.id) + '">매물 자세히 보기 <span aria-hidden="true">→</span></button>' +
      "</div>" +
    "</article>";
}

function resetFilters() {
  state.category = "전체";
  state.transaction = "전체";
  state.region = REGION_ALL;
  state.complex = "전체";
  state.query = "";
  state.sort = "recommended";
  const search = $("#search-input");
  if (search) search.value = "";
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
  const search = $("#search-input");
  if (search) search.value = "";
  renderListings();
  const target = $("#listings");
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ───────────────────────── 10. 상세 모달 ───────────────────────── */
function modalMediaHTML(l, meta) {
  const photos = normalizePhotos(l.photos);
  const flags = '<div class="modal-media-flags">' +
      (l.featured ? '<span class="flag flag-featured">추천 매물</span>' : "") +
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

function modalHTML(l) {
  const meta = CATEGORY_META[l.category];
  const price = priceParts(l);
  const specs = [
    { label: "카테고리", val: l.category },
    { label: "거래 유형", val: l.transaction },
    { label: "지역", val: l.location }
  ].concat(specItems(l), detailSpecItems(l));
  const mapLinks = listingMapLinks(l);

  return '' +
    modalMediaHTML(l, meta) +
    '<div class="modal-body">' +
      '<div class="badge-row">' +
        '<span class="pill pill-cat">' + esc(l.category) + "</span>" +
        '<span class="pill pill-tx pill-tx-' + txKey(l.transaction) + '">' + esc(l.transaction) + "</span>" +
        '<span class="modal-id">매물번호 ' + esc(l.id) + "</span>" +
      "</div>" +
      '<h2 class="modal-title" id="modal-title">' + esc(l.title) + "</h2>" +
      '<div class="modal-price">' +
        '<span class="price-label">' + price.label + "</span>" +
        "<strong>" + price.main + "</strong>" +
        (price.sub ? '<span class="price-sub">' + price.sub + "</span>" : "") +
      "</div>" +
      '<dl class="modal-specs">' +
        specs.map(function (s) { return "<div><dt>" + esc(s.label) + "</dt><dd>" + esc(s.val) + "</dd></div>"; }).join("") +
      "</dl>" +
      '<h3 class="modal-h3">매물 소개</h3>' +
      '<p class="modal-desc">' + esc(l.description || "자세한 매물 설명은 상담 시 안내해 드립니다.").replace(/\n/g, "<br>") + "</p>" +
      (l.tags && l.tags.length
        ? '<h3 class="modal-h3">특징</h3><div class="card-tags">' + l.tags.map(function (t) { return '<span class="tag">#' + esc(t) + "</span>"; }).join("") + "</div>"
        : "") +
      '<div class="modal-map">' +
        '<h3 class="modal-h3">주변 지도 · 길찾기</h3>' +
        '<div class="modal-map-actions">' +
          '<a class="btn btn-map" href="' + esc(mapLinks.naver) + '" target="_blank" rel="noopener noreferrer"><span class="map-brand map-brand-naver" aria-hidden="true">N</span>네이버 지도에서 주변 보기</a>' +
          '<a class="btn btn-map" href="' + esc(mapLinks.kakao) + '" target="_blank" rel="noopener noreferrer"><span class="map-brand map-brand-kakao" aria-hidden="true">K</span>카카오맵 보기</a>' +
        "</div>" +
        '<p class="modal-map-note">검색어: ' + esc(mapLinks.query) + (l.mapUrl ? " · 매물에 지정된 지도 링크" : "") + "</p>" +
      "</div>" +
      (l.createdAt ? '<p class="modal-date">등록일 ' + esc(formatDate(l.createdAt)) + "</p>" : "") +
      '<div class="modal-note' + (l.isSample ? " is-sample" : "") + '">' +
        (l.isSample
          ? "※ 이 매물은 홈페이지 시안용 <strong>샘플 데이터</strong>이며 실제 매물이 아닙니다."
          : "※ 매물 정보는 소유자·시장 상황에 따라 변동될 수 있으니, 계약 전 등기사항증명서 등 권리관계와 실제 물건 상태를 반드시 확인하시기 바랍니다.") +
      "</div>" +
      '<div class="modal-actions">' +
        '<a class="btn btn-primary btn-lg" href="tel:031-965-4999" data-link="tel">전화 문의 <span data-config="phone">' + esc(SITE_CONFIG.phone) + "</span></a>" +
        '<button type="button" class="btn btn-outline btn-lg" id="modal-inquire">이 매물 문의 남기기</button>' +
      "</div>" +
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
  return '<button type="button" class="map-pin pin-' + meta.key + (active ? " is-active" : "") + '" data-map-open="' + esc(l.id) + '" aria-label="' + esc(l.title + " · " + l.category + " " + label + " · 상세 보기") + '">' +
    '<span class="map-pin-cat">' + esc(l.category) + '</span><span class="map-pin-price">' + esc(label) + "</span></button>";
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
  const cat = String(l.category || "");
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
      title: l.title + " · " + l.category + " " + pinPriceLabel(l)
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
    return '<button type="button" class="map-pin mini-pin pin-' + ((CATEGORY_META[l.category] || {}).key || "apt") + (state.selectedId === l.id ? " is-active" : "") + '" style="left:' + left.toFixed(1) + '%;top:' + top.toFixed(1) + '%" data-map-open="' + esc(l.id) + '" aria-label="' + esc(l.title + " · " + l.category + " " + pinPriceLabel(l) + " · 상세 보기") + '">' +
      '<span class="map-pin-cat">' + esc(l.category) + '</span><span class="map-pin-price">' + esc(pinPriceLabel(l)) + "</span></button>";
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
      state.complex = "전체";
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
      renderListings();
    });
  }

  // 필터 초기화
  const resetBtn = $("#reset-filters");
  if (resetBtn) resetBtn.addEventListener("click", resetFilters);
  const emptyReset = $("#empty-reset");
  if (emptyReset) emptyReset.addEventListener("click", resetFilters);

  // 빠른 카테고리 · 전문분야 · 푸터 카테고리 · 카드 열기 · 지도 핀 (문서 전체 위임)
  document.addEventListener("click", function (e) {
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

    // 갤러리 스와이프 (모바일)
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

  // 상세 모달 갤러리 키보드 이동 (← →)
  document.addEventListener("keydown", function (e) {
    if (!listingModalIsOpen()) return;
    if (e.key === "ArrowLeft") { if (stepGallery(-1)) e.preventDefault(); }
    else if (e.key === "ArrowRight") { if (stepGallery(1)) e.preventDefault(); }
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
  renderQuickCats({});
  loadLeaflet();
  loadListings();
});

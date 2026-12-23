/* ==========================================================================
   원당공인중개사사무소 — Service Worker (PWA: 홈 화면에 추가)
   --------------------------------------------------------------------------
   설계 원칙
   1) 항상 최신 내용 우선: 같은 출처의 정적 파일은 네트워크 우선(network-first).
      네트워크에 연결되지 않을 때(오프라인)만 마지막으로 받은 캐시를 사용한다.
   2) 매물 데이터는 절대 캐시하지 않는다: 구글 시트(docs.google.com 등)
      다른 출처(origin) 요청은 이 핸들러를 거치지 않고 그대로 네트워크로 보낸다.
      (app.js 의 fetch 도 cache: "no-store" 로 요청한다.)
   3) 업데이트: 새 버전 설치 시 skipWaiting(), 활성화 시 이전 캐시 자동 삭제 +
      clients.claim().
   ========================================================================== */

const SW_VERSION = 'v1-20261223-1855';
const CACHE_PREFIX = 'wondang-static-';
const CACHE_NAME = CACHE_PREFIX + SW_VERSION;

/* 첫 설치 시 미리 받아둘 핵심 파일 (오프라인에서도 껍데기 화면이 열리도록) */
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/data/apt-complexes.json',
  '/manifest.webmanifest',
  '/images/icons/icon-192.png',
  '/images/icons/icon-512.png',
  '/images/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // 개별 파일 실패가 전체 설치를 막지 않도록 하나씩 저장
    await Promise.all(PRECACHE_URLS.map(async (url) => {
      try {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (res && res.ok) await cache.put(url, res);
      } catch (e) { /* 오프라인 설치 등 — 무시하고 진행 */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // 이전 버전 캐시 자동 정리
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => {
      if (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME) return caches.delete(key);
      return undefined;
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // GET 요청만 다룬다
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (e) { return; }

  // 다른 출처(구글 시트 docs.google.com, 폰트 CDN, 지도 등)는 절대 캐시하지 않고 그대로 통과
  if (url.origin !== self.location.origin) return;

  // Range 요청(부분 다운로드)은 그대로 통과
  if (request.headers.has('range')) return;

  event.respondWith(networkFirst(request));
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    // cache: 'no-cache' → 브라우저 HTTP 캐시를 쓰더라도 서버에 갱신 여부를 확인 (항상 최신)
    const response = await fetch(request, { cache: 'no-cache' });
    if (response && response.ok && response.type === 'basic') {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch (e) {
    // 오프라인(또는 네트워크 실패)일 때만 캐시 사용
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;

    if (request.mode === 'navigate') {
      const shell = (await cache.match('/index.html')) || (await cache.match('/'));
      if (shell) return shell;
    }

    return new Response('오프라인 상태입니다. 인터넷에 연결된 뒤 다시 시도해 주세요.', {
      status: 503,
      statusText: 'Offline',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

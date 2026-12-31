/* 강진투어 서비스 워커 — Network-first.
   페이지를 고친 뒤 예전 캐시에 갇히지 않도록, 인터넷이 되면 언제나 새로 받아
   보여 주고 받은 것을 캐시에 덮어쓴다. 인터넷이 끊겼을 때만 캐시를 쓴다.
   2026-12-20 v9: 앱 안 ↻ 새로고침 단추에서 캐시를 비우고 새 워커로 넘어갈 수 있게
   message(skipWaiting)를 받고, ?v= 값 같은 쿼리는 빼고 캐시에 저장한다.
   2026-12-20 v10: 카페 목록 맨 앞 '커피타임' 고정과 함께 캐시 이름을 올린다.
   2026-12-20 v11: 강진읍 카페 56곳 보강·데이터 순서에서도 '커피타임' 맨 앞 고정.
  2026-12-20 v12: 맛집 90→203곳·관광지 29→113곳 전수 보강(총 430곳)에 맞춰 캐시를 올린다.
  2026-12-21 v13: 맛집 누락분 288곳 보강(맛집 203→491곳, 총 718곳)에 맞춰 캐시를 올린다.
  2026-12-22 v14: 숙박 19→216곳 전수 보강(전체 915곳)과 분류 표시 이름 맛집→음식점 변경에 맞춰 캐시를 올린다.
  2026-12-22 v15: 생활·편의 5대 카테고리(관공서·제과·시장·병원·약국·교통·주유·금융·마트) 299곳 추가(전체 1,214곳)에 맞춰 캐시를 올린다.
  2026-12-22 v16: 메인 음성 안내(tour_guide.mp3)를 1,214곳·음식점 기준으로 새로 녹음(39초)해 바꾸면서 캐시를 올린다.
  2026-12-22 v17: 방문자 기기 설정과 상관없이 다크 디자인 고정(라이트 모드에서도 어둡게)으로 바꾸면서 캐시를 올린다.
  2026-12-22 v18: 실제로 확인한 예약 버튼(푸소 39·숙박 10·음식점 4·카페 3 = 56곳)·전화 예약 표시·메인 안내 문구 개편에 맞춰 캐시를 올린다.
  2026-12-22 v19: 메인 히어로 슬림 디자인(한 줄 캐치프레이즈 + 숫자 배지 3개)과 예약 안내를 넣은 새 음성 안내(44초)에 맞춰 캐시를 올린다.
  2026-12-22 v20: 히어로 숫자 배지 3개를 누르면 바로 그 화면(전체 1,214곳 목록 · 293개 마을 · 온라인 예약 56곳)으로 가도록 연결하고 배지 정렬을 다듬으면서 캐시를 올린다.
  2026-12-22 v21: 금융·마트에 11개 읍·면 동네 슈퍼·마트·편의점 87곳을 보강(전체 1,214 → 1,301곳, 금융·마트 47 → 134곳)하면서 캐시를 올린다.
  2026-12-23 v22: 메인 음성 안내(tour_guide.mp3)를 1,301곳·금융·마트 134곳·동네 슈퍼·마트·편의점 기준으로 새로 녹음(51초)해 바꾸면서 캐시를 올린다.
  2026-12-23 v23: 생활·편의 '금융·마트' 134곳을 '금융' 21곳·'마트·슈퍼' 113곳 두 카테고리로 나누고 3×2 6칸 격자로 바꾸면서 캐시를 올린다.
  2026-12-23 v24: 메인 위·아래를 3×2 6:6 대칭으로 바꾸고(관공서 위로 이동, '마트·슈퍼' 113곳을 '마트' 32곳·'슈퍼·편의점' 81곳으로 분리) 캐시를 올린다.
  2026-12-23 v25: 생활·편의 6칸 바로 아래 '동네 생활가게' 가로 바(미용실·세탁소·철물·농자재·휴대폰 206곳, 전체 1,507곳)를 추가하면서 캐시를 올린다.
  2026-12-26 v26: 강진 소개 영상에 빠진 2편(내고향 감나무골 악보·80세 작곡가의 강진의 크리스마스 쇼츠)을 더해 60→62편이 되면서 캐시를 올린다.
  2026-12-26 v28: 삭제된 옛 「내고향 감나무골 악보」 영상을 새로 올린 검은 악보 영상(19XPsUFZ59A)으로 바꿔 62편 그대로 썸네일·링크를 새것으로 갈아 끼우면서 캐시를 올린다.
  2026-12-26 v29: histBoot 추가 — 다시 열었을 때(새로고침·탭 복원·↻) 밀려 있던 히스토리 칸을 0층까지 되돌려 심고, ?v=를 지워도 history.state 를 보존하면서 캐시를 올린다.
  2026-12-27 v31: 테마를 깊은 숲 그린(#336600)으로 바꾸고(바탕 #336600→#264D00·카드 #244700·금빛 #FFD84D) theme-color·manifest 색을 맞추면서 캐시를 올린다.
  2026-12-27 v32: 테마를 코발트 블루(#1E56C5)로 바꾸고(바탕 #1E56C5→#1847AB→#133A8F·카드 #143B91·금빛 #FFD84D) theme-color·manifest 색을 맞추면서 캐시를 올린다.
  2026-12-27 v33: manifest 에 앱마다 겹치지 않는 절대경로 id(…/tour/)를 넣고, 아이콘의 "any maskable" 을 "any"·"maskable" 두 줄로 나누며, 설명의 곳 수를 1,507곳으로 맞추면서 캐시를 올린다.
  2026-12-27 v34: 교통·주유 화면 맨 위에 택시콜·버스예약·열차예매 바로가기와 안내 카드(장소 1,507곳 목록·곳 수는 그대로)를 더하면서 캐시를 올린다.
  2026-12-27 v35: 메인 음성 안내(tour_guide.mp3)를 1,507곳·동네 생활가게 206곳·마을 293 유래·택시콜·버스예약·열차예매(강진 관광택시·목포보성선 강진역)·온라인 예약 56곳·유튜브 영상 63편 기준으로 새로 녹음(50초)해 바꾸면서 캐시를 올린다.
  2026-12-30 v36: 유튜브 영상 「'내 마음의 강진' 악보」(4DcpACHeeTs)를 맨 앞에 더해 63→64편이 되면서 캐시를 올린다.
  2026-12-30 v37: 삭제된 「'내 마음의 강진' 악보」 영상(4DcpACHeeTs)을 새로 올린 수정본(USyfH6hMdX0)으로 바꿔 64편 그대로 썸네일·링크를 새것으로 갈아 끼우면서 캐시를 올린다.
  2026-12-30 v38: 인앱 유튜브 영상 팝업에 ⛶ 크게 보기(전체화면·가로 방향 잠금 시도) 버튼과 fs=1, 휴대폰 세로 여백 0·가로 슬림 배치를 더하면서 캐시를 올린다.
  2026-12-30 v39: 인앱 유튜브 팝업에서 쇼츠(9:16)를 자동으로 구분해 세로 프레임·화면에 맞춘 크기·전체화면에서 세로 방향 잠금으로 보여 주면서 캐시를 올린다.
  2026-12-30 v40: 홈 화면 아이콘을 새 디자인(따뜻한 오렌지 그라디언트 #C2410C→#F59E0B 바탕 · 크림색 #FFF7ED 이중 둥근 테두리 · 두 줄로 크게 쓴 흰 「강진 / 투어」)으로 바꾸고 manifest·head 아이콘 주소에 ?v=20261230 을 붙이면서 캐시를 올린다.
  2026-12-30 v41: 홈 화면 아이콘 아래 줄 글자를 「투어」에서 「여행」으로 바꿔 두 줄 「강진 / 여행」으로 다시 뽑고 manifest·head 아이콘 주소에 ?v=20261230b 를 붙이면서 캐시를 올린다.
   2026-12-31 v42: 홈 화면 아이콘 짧은 이름(manifest short_name)을 「강진투어」에서 「강진여행」으로 바꾸면서 캐시를 올린다. */
const CACHE = "gangjin-tour-v42";
const CORE = ["./index.html", "./manifest.json", "./tour-icon-192.png", "./tour-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    /* 하나가 없어도 나머지는 담는다 */
    await Promise.all(CORE.map((url) => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    /* 이 앱의 예전 캐시만 지운다(같은 주소를 쓰는 다른 페이지의 캐시는 건드리지 않는다) */
    await Promise.all(keys.filter((k) => k.indexOf("gangjin-tour-") === 0 && k !== CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

/* 새로고침 단추가 기다리는 새 워커에게 바로 넘어가라고 알려 온다 */
self.addEventListener("message", (event) => {
  const data = event && event.data;
  if (data && data.type === "skipWaiting") {
    try { self.skipWaiting(); } catch (e) {}
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const fresh = await fetch(req, { cache: "no-store" });
      if (fresh && fresh.ok && fresh.type === "basic") {
        const cache = await caches.open(CACHE);
        /* ?v= 같은 쿼리는 빼고 같은 파일 하나로 저장한다 */
        const key = url.origin + url.pathname;
        cache.put(new Request(key), fresh.clone()).catch(() => {});
      }
      return fresh;
    } catch (err) {
      const cached = await caches.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === "navigate") {
        const shell = await caches.match("./index.html");
        if (shell) return shell;
      }
      throw err;
    }
  })());
});

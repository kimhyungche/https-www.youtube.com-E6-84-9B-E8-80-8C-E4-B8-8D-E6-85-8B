/* 경주 김씨 두계공파 선원세계도 — Network-first 서비스 워커.
   인터넷이 되면 새로 받아 보여 주고, 끊겼을 때만 캐시를 쓴다.
   2026-12-22 v18: 방문자 기기 설정과 상관없이 다크 디자인 고정(라이트 모드에서도 어둡게).
   2026-12-22 v19: 인물 데이터 정리(사용자 요청).
   2026-12-23 v20: 안내·출처 원본 세계도 소장품 액자 리디자인.
   2026-12-23 v21: 제사·지방 3종(부모·조부모·증조부모, 큰아들 훈 기준) 추가.
   2026-12-24 v22: 제작자의 IT 발자취 탭(1998~2001 옛 홈페이지 다섯 갈래 캡처 7장 · IT 경력 네 묶음) 추가.
   2026-12-24 v23: 첫 화면 맨 아래 「🎬 가족 이야기 영상」 선반(소설 「엄니」·어머님·뿌리찾기·가족·부부·자매·고향 27편 · 갈래 칩 · 인앱 팝업 재생) 추가 · 제작자의 IT 발자취는 머리말과 IT 경력 네 묶음만 간결하게(옛 홈페이지 캡처 7장 덜어 냄).
   2026-12-24 v24: 가족 영상 갈래 칩 6개를 3칸×2줄 반듯한 격자로(360·390px · 가/가+/가++) · 칩을 누르면 거른 목록(#fvGrid)으로 부드럽게 이동 + 「엄니·어머님 · 7편」 안내 줄.
   2026-12-24 v25: 「제작자의 IT 발자취」 버튼을 2×2 격자 바로 아래·「🎬 가족 이야기 영상」 바로 위로 옮기고, 이름을 「제작자의 IT 발자취」로 통일.
   2026-12-24 v26: 「제작자의 IT 발자취」 탭 아래 「📰 강진일보 기고문」 카드 2편(마타도어의 알고리즘 · 강진의 봄은 속지 않는다) 추가.
   2026-12-24 v27: 「📰 강진일보 기고문」에 세 번째 글(AI시대의 세대별 자화상 · 2026.07.02)을 맨 위에 더해 3편(최신순).
   2026-12-24 v28: 「🎬 가족 이야기 영상」에서 옛 읽어주는소설/엄니1(-qihU8bpx7s)·엄니2(K2XtIWtfkRo)를 뺀다 — 리메이크 「엄니, 우리들의 이름1·2」와 중복. 27편 → 25편 · 엄니·어머님 7편 → 5편.
   2026-12-24 v30: v29에서 첫 화면 맨 아래에 더했던 가족 앱 카드(3대 가족사진 · 비공개 피클 앱으로 여는 버튼)를 사용자 요청으로 완전히 덜어 냄 — 「🎬 가족 이야기 영상」 바로 아래 footer.
   2026-12-26 v31: 「🎬 가족 이야기 영상」 고향 갈래에 「내고향 감나무골 악보」(2026-12-26) 추가 — 25편 → 26편 · 고향 6편 → 7편.
   2026-12-26 v32: 「내고향 감나무골 악보」를 「🎬 가족 이야기 영상」 맨 첫 자리(idx 0)로 옮김 — 전체 #1 · 고향 #1 (나머지 25편 순서 그대로, 26편).
   2026-12-26 v34: ↻ 새로고침 단추 추가(캐시 jokbo-* 비우기 · 새 sw.js 확인 · skipWaiting 메시지 · ?v=시각으로 location.replace) · 다시 열었을 때 밀려 있던 앱 히스토리 칸을 0층(맨 첫 칸)까지 되돌려 심기(Navigation API/state.d) · 빈 칸 popstate 가로채기 제거 · 새 워커 활성 시 첫 화면에서 한 번 다시 열기 · 캐시 이름 jokbo-v34.
   2026-12-26 v35: 「🎬 가족 이야기 영상」 맨 첫 자리(idx 0 · 고향 갈래)의 삭제된 옛 「내고향 감나무골 악보」를 새로 올린 검은 악보 영상(19XPsUFZ59A)으로 교체 — 26편 · 고향 7편 그대로 · 캐시 이름 jokbo-v35.
   2026-12-26 v36: histBoot 보강 — Navigation API 가 있을 때는 state.d 로 되돌리지 않고(이중 되돌림 방지) traverseTo 거부를 잡아 두며, 강진투어·유튜브에도 같은 histBoot 를 이식 · 캐시 이름 jokbo-v36.
   2026-12-27 v37: 테마를 클래식 블루(#2563EB)로 — 초록·갈색 기 없는 맑고 선명한 청색 바탕(#2563EB→#1D4ED8)·카드 #1A44B8·흰 글씨·금빛 강조(#FFD84D) · theme-color/manifest #2563EB · 캐시 이름 jokbo-v37.
   2026-12-27 v38: manifest 에 절대경로 id(…/jokbo/)를 넣고 아이콘의 "any maskable" 을 "any"·"maskable" 두 줄로 나누면서 캐시 이름 jokbo-v38.
   2026-12-30 v39: 인앱 유튜브 팝업 플레이어에 ⛶ 크게 보기(전체화면·가로 방향 잠금 시도) 버튼과 fs=1, 휴대폰 세로 여백 0·가로 슬림 배치를 더하면서 캐시 이름 jokbo-v39.
   2026-12-30 v40: 인앱 유튜브 팝업에서 쇼츠(9:16)를 자동으로 구분해 세로 프레임·화면에 맞춘 크기·전체화면에서 세로 방향 잠금으로 보여 주면서 캐시 이름 jokbo-v40.
   2026-12-30 v41: 홈 화면 아이콘을 새 디자인(클래식 블루 #2563EB→#1D4ED8 바탕 · 금빛 #FDE047 이중 테두리 · 흰 金 · 작은 금빛 점 · 밝은 금빛 #FEF08A 굵은 「뿌리찾기」를 크게)으로 바꾸고 manifest·head 아이콘 주소에 ?v=20261230 을 붙이면서 캐시 이름 jokbo-v41.
   2026-12-30 v42: 홈 화면 아이콘 글자를 「경주김씨 / 뿌리찾기」 두 줄(金·점 뺌)로 바꾸고 manifest·head 아이콘 주소에 ?v=20261230b 를 붙이면서 캐시 이름 jokbo-v42.
   2026-12-31 v43: 홈 화면 아이콘을 딥블루 바탕(#1D4ED8→#12318C) + 진한 남색(#061433) 글씨 테두리 3안으로 바꾸고 manifest·head 아이콘 주소에 ?v=20261231 을 붙이면서 캐시 이름 jokbo-v43.
   2026-12-31 v44: 홈 화면 아이콘 짧은 이름(manifest short_name)을 「두계공파 세계도」에서 「뿌리찾기」로 바꾸면서 캐시 이름 jokbo-v44.
   2027-01-02 v45: 「🎬 가족 이야기 영상」의 쇼츠(9:16 · 부부(ST) daGk4sSTcgk) 썸네일을 좌우 기둥이 구워진 hqdefault 대신 세로 원본(oar2)을 16:9 칸에 꽉 차게 잘라 보여 주면서 캐시 이름 jokbo-v45. */
const CACHE = "jokbo-v45";
const CORE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./intro_roots.mp3"];
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map((u) => cache.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.indexOf("jokbo-") === 0 && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});
/* ↻ 새로고침 단추가 기다리는 새 워커에게 바로 넘어가라고 알려 온다 (강진투어 sw 와 같은 규약) */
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
      /* 항상 네트워크에서 새로 받는다(HTTP 캐시도 쓰지 않는다) — 화면을 고치면 바로 반영된다 */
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

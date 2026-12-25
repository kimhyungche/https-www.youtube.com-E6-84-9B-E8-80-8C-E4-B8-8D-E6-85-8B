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
   2026-12-26 v31: 「🎬 가족 이야기 영상」 고향 갈래에 「내고향 감나무골 악보」(bt_dcMKU0T8 · 2026-12-26) 추가 — 25편 → 26편 · 고향 6편 → 7편.
   2026-12-26 v32: 「내고향 감나무골 악보」를 「🎬 가족 이야기 영상」 맨 첫 자리(idx 0)로 옮김 — 전체 #1 · 고향 #1 (나머지 25편 순서 그대로, 26편).
   2026-12-26 v33: 메인(첫 화면)에서 뒤로가기 한 번이면 앱 종료 — 히스토리 칸을 0·1·2층 세 층으로만 쌓고(탭·검색은 1층 갈아 끼움 · 시트·확대·영상 팝업은 한 층 위), '← 전체 보기'는 0층까지 go(-층)으로 되돌림. */
const CACHE = "jokbo-v33";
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
        cache.put(req, fresh.clone()).catch(() => {});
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

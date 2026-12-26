/* 256색 색상표 — 캐시 우선(cache-first) 서비스 워커. colors-256-v2
   화면·매니페스트·아이콘을 처음 한 번 받아 두고, 그다음부터는 캐시에서 바로 보여 준다.
   (인터넷이 끊겨도 홈 화면 앱이 그대로 열린다.)
   화면을 고쳐 새로 낼 때는 아래 CACHE 이름의 v2 를 v3, v4 … 로 올린다.
   2026-12-27 v2: manifest 에 절대경로 id(…/colors/)를 넣고 아이콘의 "any maskable" 을 "any"·"maskable" 두 줄로 나눠 캐시를 올린다. */
const CACHE = "colors-256-v2";
const CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./colors-icon-192.png",
  "./colors-icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(CORE.map((u) => cache.add(new Request(u, { cache: "reload" })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k.indexOf("colors-256-") === 0 && k !== CACHE).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

/* 새 워커에게 바로 넘어가라고 알려 오면(다른 앱들의 sw 와 같은 규약) */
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
    const cache = await caches.open(CACHE);
    /* 캐시 우선 — ?v= 같은 쿼리와 상관없이 같은 파일 하나로 찾는다 */
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok && fresh.type === "basic") {
        cache.put(req, fresh.clone()).catch(() => {});
      }
      return fresh;
    } catch (err) {
      if (req.mode === "navigate") {
        const shell = (await cache.match("./index.html")) || (await cache.match("./"));
        if (shell) return shell;
      }
      throw err;
    }
  })());
});

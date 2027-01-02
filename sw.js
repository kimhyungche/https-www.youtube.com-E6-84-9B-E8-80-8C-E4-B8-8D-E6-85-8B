/* 김형채 유튜브 채널 — 서비스 워커
 *   · 새 영상 Web Push 알림 표시 (제목·본문·아이콘·진동)
 *   · 아이폰 홈 화면 웹앱: navigator.setAppBadge(1) → 아이콘 숫자 '1'
 *   · 알림을 누르면 앱을 열고(또는 포커스) 숫자 배지를 지운다
 *   · 페이지가 열릴 때의 배지 지우기는 페이지 스크립트가 한다
 *   페이지 캐시는 하지 않는다(항상 최신 목록).
 *   2026-12-30 v44: 인앱 유튜브 팝업에 ⛶ 크게 보기(전체화면)·fs=1·휴대폰 꽉찬 화면 배치 — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-30 v45: 쇼츠(9:16)는 세로 프레임·화면에 맞춘 크기·전체화면에서 세로 방향 잠금으로 자동 구분 — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-30 v46: 앱에 들어올 때 새 영상을 자동으로 상냥하게 안내하는 팝업(새 영상마다 최대 3번 방문까지) 추가 — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-30 v47: 그 안내를 모든 영상 목록 맨 위 '새 영상 히어로 액자'(16:9/9:16 금빛 이중 액자 · 3회 노출 · 썸네일 클릭 재생)로 올림 — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-30 v48: 바로 보기를 눌러도 3회 방문까지 히어로 액자를 유지 — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-30 v49: 히어로 인사 문구를 썸네일 위로 올리고 ▶ 버튼을 오른쪽 아래로 옮김(가운데 글자를 가리지 않게) · 피클 인앱 브라우저의 github.io 맨 화면에서도 인앱 팝업 재생 — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-30 v50: 머리 명판의 「🔔 새 영상 알림」 단추를 숨기고 그 자리에 크게 깜빡이는 「🔊 새 영상 멘트 듣기」 단추를 옮김 · 히어로 액자의 ▶ 바로 보기 위에도 「🔊 멘트 듣기」 단추를 넣어 멘트를 먼저 듣고 영상으로 가게 함(khc_seen_hero_count_v6 · heard_vid_5 · 푸시 등록·배지 로직은 그대로) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-30 v51: 멘트 단추를 히어로 액자 안 하나로 모으고(인사 문구 아래·썸네일 위, 머리 명판 단추 없앰) 옛 greeting.mp3 대신 오늘 영상 제목을 실시간으로 읽어 줌(khc_seen_hero_count_v7 · heard_vid_6) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-30 v52: 멘트를 미리 녹음한 상냥한 여성 목소리(ment_latest.mp3 · "어서 오세요! 오늘 영상 제작자께서 …")로 바꾸고 인사 문구도 같은 말투로 · 히어로에서 영상을 보고 팝업을 닫으면 액자가 내려가 최신 영상이 목록 맨 위에 안착(khc_seen_hero_count_v8 · heard_vid_7) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-31 v53: 새 영상 「전라도 사투리-엥?」(ZdoJuWGa0uY) 멘트를 새로 녹음해 ment_latest.mp3 로 올리고, 오늘 영상 안내를 다시 띄우려고 기억 키를 올림(khc_seen_hero_count_v9 · heard_vid_8) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2026-12-31 v54: 홈 화면 아이콘을 1안(기존 로고 + 레드 테두리)·짧은 이름 「유튜브」로 바꿈(manifest short_name · 아이콘 ?v=20261231) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2027-01-01 v55: 새 영상 「새로운 길, 새로운 희망」(Miq9jnIeQxg) 멘트를 새로 녹음해 ment_latest.mp3 로 올리고, 오늘 영상 안내를 다시 띄우려고 기억 키를 올림(khc_seen_hero_count_v10 · heard_vid_9) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2027-01-01 v56: 히어로 액자를 오늘 올라온 새 영상 3편의 좌우 슬라이드(1/3·2/3·3/3 · ◀ ▶ · 터치 스와이프 · 하단 점)로 바꿈 · 상단 배지는 '오늘 새 영상 N편 중 k번째' · 1번은 ment_latest.mp3, 2·3번은 제목을 말로 읽음(khc_seen_hero_count_v11) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2027-01-01 v57: 1/3 본편 「새해에는 웃음꽃 피어요」(JHO5w4XuBiw) · 2/3 쇼츠(e2rFdcinMHM) · 3/3 쇼츠 「새로운 길, 새로운 희망」(Miq9jnIeQxg) 차례로 바꾸고, 어느 슬라이드에서나 오늘 3편을 차례로 소개하는 통합 녹음 멘트(ment_latest.mp3)를 들려줌 · 「🔊 멘트 듣기」 단추(#nhMent)는 어느 슬라이드에서나 늘 보임(khc_seen_hero_count_v12 · heard_vid_10) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2027-01-01 v58: 「강진·남도」 분류에 GANGJIN_EXTRA_IDS 추가 — 제목에 '강진'이 없어 빠졌던 「새로운 길, 새로운 희망」(Miq9jnIeQxg · 강진↔광주 고속도로 개통 기념곡)이 「강진·남도」와 「쇼츠」 두 칸에 함께 든다(v57 기능 그대로) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2027-01-02 v59: 새 영상 「새로운 길, 새로운 희망」 본편 멘트를 새로 녹음(ko-kr-storyteller-9 · 8.37초)해 ment_latest.mp3 로 올리고, 이 본편을 「강진·남도」에 함께 세움 · 오늘 영상 안내를 다시 띄우려고 기억 키를 올림(khc_seen_hero_count_v13 · heard_vid_11) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2027-01-02 v60: 잘못 올려 지운 본편을 같은 제목으로 다시 올린 영상(NNox3yd9QLE)으로 ID 만 갈아 끼움 · 녹음 멘트(ment_latest.mp3)는 제목이 같아 그대로 다시 씀 · 오늘 영상 안내를 다시 띄우려고 기억 키를 올림(khc_seen_hero_count_v14 · heard_vid_12) — 페이지를 캐시하지 않으므로 표식만 올린다.
 *   2027-01-02 v61: 쇼츠 썸네일을 좌우 검은/흐린 기둥이 구워진 mqdefault 대신 세로 원본(oar2)을 16:9 칸에 꽉 차게 잘라 일반 영상과 통일(목록) · 히어로 9:16 액자도 oar2 로 선명하게 — 페이지를 캐시하지 않으므로 표식만 올린다.
 */
const SW_VERSION = "v61";
const PUSH_WORKER = "https://kimhyungche-push.kimhyungche-push.workers.dev";
const DEFAULT_TITLE = "김형채 유튜브 채널 · 새 영상";
const DEFAULT_BODY = "새 영상이 올라왔어요. 눌러서 바로 보세요.";

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});
/* 설치 요건(서비스 워커) 충족용 — 캐시 없이 네트워크 그대로 */
self.addEventListener("fetch", function () { /* no-op */ });

self.addEventListener("push", function (event) {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || DEFAULT_TITLE;
  const options = {
    body: data.body || DEFAULT_BODY,
    icon: data.icon || "icon-192.png",
    badge: data.badge || "badge-96.png",
    tag: data.tag || "new-video",
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: data.url || "./", ts: data.ts || Date.now() },
  };
  event.waitUntil((async function () {
    try {
      if (self.navigator && typeof self.navigator.setAppBadge === "function") {
        await self.navigator.setAppBadge(1);
      }
    } catch (e) {}
    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  try {
    if (self.navigator && typeof self.navigator.clearAppBadge === "function") {
      self.navigator.clearAppBadge();
    }
  } catch (e) {}
  const target = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil((async function () {
    const scope = self.registration.scope;
    const inScope = target.indexOf(scope) === 0;
    if (inScope) {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of all) {
        if (c.url.indexOf(scope) === 0) {
          try { await c.focus(); } catch (e) {}
          try { if ("navigate" in c) { await c.navigate(target); return; } } catch (e) {}
          return;
        }
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});

/* 브라우저가 구독을 갱신해 달라고 할 때: 새 구독을 만들어 Worker 에 다시 등록 */
self.addEventListener("pushsubscriptionchange", function (event) {
  event.waitUntil((async function () {
    try {
      const keyRes = await fetch(PUSH_WORKER + "/vapid-public-key", { cache: "no-store" });
      const keyData = await keyRes.json();
      const pad = "=".repeat((4 - keyData.key.length % 4) % 4);
      const raw = atob((keyData.key + pad).replace(/-/g, "+").replace(/_/g, "/"));
      const arr = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
      const fresh = event.newSubscription || await self.registration.pushManager.subscribe(
        { userVisibleOnly: true, applicationServerKey: arr });
      const j = fresh.toJSON();
      await fetch(PUSH_WORKER + "/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: j.endpoint, keys: j.keys }),
      });
    } catch (e) {}
  })());
});

#!/usr/bin/env python3
"""김형채 유튜브 채널 아카이브(index.html) — 새 영상 자동 갱신 (표준 라이브러리만 사용).

  GitHub Actions(.github/workflows/update-youtube.yml)가 한 시간마다 이 스크립트를 돌린다.
  유튜브 공개 RSS(최신 15편)에서 **아직 index.html 에 없는 새 영상 ID**만 찾아, 맨 위에
  같은 모양의 줄(a.row)을 더하고 총 편수·새 영상 소식 띠를 고친 뒤 저장한다.
  새 영상이 없으면 파일을 건드리지 않는다(빈 diff).

쓰는 법
  python3 scripts/update_youtube.py                  # 확인만 (파일 그대로)
  python3 scripts/update_youtube.py --dry-run        # 바뀔 내용만 출력 (파일 안 씀)
  python3 scripts/update_youtube.py --write          # 새 영상이 있으면 index.html 에 반영
  python3 scripts/update_youtube.py --write --github-output   # $GITHUB_OUTPUT 에 요약 기록
  python3 scripts/update_youtube.py --notify         # NEW_VIDEOS_JSON 환경변수의 새 영상을 웹 푸시로 알림
  python3 scripts/update_youtube.py --feed saved.xml # 저장해 둔 RSS XML 로 시험

환경변수
  GITHUB_OUTPUT        (Actions 가 준다) new_count · new_ids · new_title · new_videos_json · total 기록
  PUSH_WORKER_URL      Cloudflare Worker 주소 (GitHub Actions Secret)
  PUSH_ADMIN_SECRET    Worker /notify 관리자 비밀키 (GitHub Actions Secret — 저장소에 절대 넣지 않는다)
  NEW_VIDEOS_JSON      --notify 가 읽는 새 영상 목록(JSON 배열)

주의
  · 이 스크립트에는 비밀값이 없다. 비밀키는 Actions Secret 으로만 받는다.
  · index.html 루트 한 파일만 고친다(tour/ · jokbo/ 등 하위 폴더는 손대지 않는다).
  · 줄 모양·분류 규칙은 work/build_gh_pages.py · work/build.py 와 같게 맞췄다.
"""

import argparse
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

CHANNEL_ID = "UCDJb-s_gTdb4Ym1R3G_Zvmg"
FEED_URL = "https://www.youtube.com/feeds/videos.xml?channel_id=" + CHANNEL_ID
WATCH_URL = "https://www.youtube.com/watch?v="
THUMB_URL = "https://i.ytimg.com/vi/%s/mqdefault.jpg"
SITE_URL = ("https://kimhyungche.github.io/"
            "https-www.youtube.com-E6-84-9B-E8-80-8C-E4-B8-8D-E6-85-8B/")
UA = "Mozilla/5.0 (compatible; kimhyungche-youtube-updater/1.0)"

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_INDEX = ROOT / "index.html"

CATNAME = {"jb": "징비록", "law": "법의 그림자", "st": "이야기·연재",
           "wk": "노래·작품", "sh": "쇼츠"}
GLYPH = {"jb": "징", "law": "법", "st": "연", "wk": "♪", "sh": "▶"}
SERIES = ("jb", "law", "st")

# work/build.py 의 STORY 와 같은 목록 — 이야기 연재물(회차가 있는 소설·동화 낭독)
STORY = ['침묵하는 목격자', 'AI에 맞선', '당신을 기다린', '내일의 나에게', '그 너머',
         '아직, 걸어가는', '에세이', '엄니', '읽어주는소설', '가마솥 눈물', '법과 양심',
         '태백산맥', '소설', '울지마라']

KST = timezone(timedelta(hours=9))
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}

LIST_OPEN = '  <main class="list" id="list">\n'


# ── 작은 도우미 (work/build.py · work/build_gh_pages.py 와 같은 규칙) ─────────

def esc(s):
    return html.escape(str(s or ""), quote=True)


def clean(t):
    t = re.sub(r"<[^>]+>", "", t or "")
    t = html.unescape(t).replace("\u200b", "")
    t = t.replace("▶", " ")
    t = re.sub(r"\s*/?\s*Creator☕김형채\s*$", "", t)
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"\s*/?\s*$", "", t).strip()
    return t


def category(title, is_short=False):
    if is_short or "(shorts)" in title.lower():
        return "sh"
    if "징비록" in title:
        return "jb"
    if "법의 그림자" in title:
        return "law"
    for key in STORY:
        if key in title:
            return "st"
    return "wk"


def ep_num(t):
    """제목 끝의 회차 숫자. '몰아보기' 는 0, 숫자가 없으면 9999."""
    if "몰아보기" in t:
        return 0
    nums = re.findall(r"\d+", t)
    return int(nums[-1]) if nums else 9999


def kst_day(published):
    try:
        s = (published or "").strip().replace("Z", "+00:00")
        if not s:
            return ""
        return datetime.fromisoformat(s).astimezone(KST).strftime("%Y-%m-%d")
    except Exception:
        return (published or "")[:10]


def when_text(d):
    """'2026.12.22 · 오늘 올라왔어요' — build_gh_pages.when_text 와 같은 꼴."""
    if not d:
        return "가장 최근 영상"
    try:
        day = datetime.strptime(d, "%Y-%m-%d").date()
        diff = (datetime.now(KST).date() - day).days
    except Exception:
        diff = None
    if diff is None:
        txt = "가장 최근 영상"
    elif diff <= 0:
        txt = "오늘 올라왔어요"
    elif diff == 1:
        txt = "어제 올라왔어요"
    else:
        txt = "%d일 전에 올라왔어요" % diff
    if len(d) >= 10:
        return "%s.%s.%s · %s" % (d[0:4], d[5:7], d[8:10], txt)
    return txt


def row_html(v):
    """영상 한 줄 — work/build_gh_pages.py 의 row_html 과 바이트까지 같은 모양."""
    vid = v["i"]
    title = v.get("t") or ""
    cat = v.get("c") or "wk"
    date = v.get("d") or ""
    new = 1 if v.get("n") else 0
    series = cat in SERIES
    num = ep_num(title)

    if series and num not in (0, 9999) and num > 0:
        g, gcls = str(num), "g num"
    elif series and num == 0:
        g, gcls = "全", "g"
    else:
        g, gcls = GLYPH.get(cat, "♪"), "g"

    spine = '<span class="spine" hidden><span class="%s">%s</span>' % (gcls, esc(g))
    if series:
        spine += '<span class="e">%s</span>' % esc(GLYPH.get(cat, ""))
    spine += "</span>"

    thumb = ('<span class="thumb-box"><img src="%s" alt="" loading="lazy" '
             'decoding="async" onerror="ytThumbFail(this)"></span>' % (THUMB_URL % vid))

    meta = '<span class="cat">%s</span>' % esc(CATNAME.get(cat, "영상"))
    if date:
        meta += '<span class="dt">%s</span>' % (date[5:7].lstrip("0") + "." + date[8:10])
    if new:
        meta += '<span class="new">새 영상</span>'

    return ('      <a class="row has-thumb" href="%s" data-id="%s" data-c="%s" data-d="%s" '
            'data-n="%d" data-v="1">' % (WATCH_URL + vid, esc(vid), esc(cat), esc(date), new)
            + thumb + spine
            + '<span class="body"><span class="t">%s</span><span class="m">%s</span></span>'
            % (esc(title), meta)
            + '<span class="go">›</span></a>')


# ── RSS 읽기 ────────────────────────────────────────────────────────────────

def fetch_feed(url=FEED_URL, raw_path=None, attempts=3):
    """유튜브 RSS → [{"i","t","d","s"(쇼츠 여부), "pub"}] (최신순)."""
    if raw_path:
        raw = Path(raw_path).read_bytes()
    else:
        raw = None
        last_err = None
        for k in range(attempts):
            try:
                req = urllib.request.Request(url, headers={
                    "User-Agent": UA,
                    "Accept": "application/xml, application/atom+xml, text/xml",
                    "Accept-Encoding": "identity",
                })
                with urllib.request.urlopen(req, timeout=20) as r:
                    if r.status != 200:
                        raise RuntimeError("HTTP %s" % r.status)
                    raw = r.read()
                break
            except (urllib.error.URLError, OSError, RuntimeError) as ex:
                last_err = ex
                if k + 1 < attempts:
                    time.sleep(5 * (k + 1))
        if raw is None:
            raise RuntimeError("유튜브 RSS 를 읽지 못했습니다: %s" % last_err)

    root = ET.fromstring(raw)
    out = []
    for e in root.findall("a:entry", NS):
        vid = (e.findtext("yt:videoId", "", NS) or "").strip()
        title = clean(e.findtext("a:title", "", NS))
        pub = (e.findtext("a:published", "", NS) or "").strip()
        link = e.find('a:link[@rel="alternate"]', NS)
        href = link.attrib.get("href", "") if link is not None else ""
        is_short = "/shorts/" in href
        if vid and title:
            out.append({"i": vid, "t": title, "d": kst_day(pub), "s": is_short, "pub": pub})
    if not out:
        raise RuntimeError("유튜브 RSS 에 영상이 없습니다")
    return out


# ── index.html 읽기 · 고치기 ─────────────────────────────────────────────────

def existing_ids(text):
    return re.findall(r'<a class="row[^"]*"[^>]*\bdata-id="([^"]+)"', text)


def new_from_feed(feed, ids):
    """RSS 에 있으나 index.html 에 없는 영상만 (RSS 순서 = 최신순)."""
    known = set(ids)
    out, seen = [], set()
    for f in feed:
        if f["i"] in known or f["i"] in seen:
            continue
        seen.add(f["i"])
        out.append({
            "i": f["i"],
            "t": f["t"],
            "c": category(f["t"], bool(f.get("s"))),
            "d": f.get("d") or "",
            "n": 1,
        })
    return out


def apply_update(text, new_items, today=None):
    """새 영상을 맨 위에 더하고, 총 편수·새 영상 소식 띠를 새 영상으로 맞춘다."""
    if not new_items:
        return text
    if text.count(LIST_OPEN) != 1:
        raise RuntimeError("index.html 에서 영상 목록 자리(<main id=\"list\">)를 한 곳에서 찾지 못했습니다")

    old_n = len(existing_ids(text))
    total = old_n + len(new_items)

    # 1) 새 줄을 목록 맨 위에 붙인다
    block = "\n".join(row_html(v) for v in new_items) + "\n"
    text = text.replace(LIST_OPEN, LIST_OPEN + block, 1)

    # 2) 새 영상 소식 띠(news)를 가장 새 영상으로 바꾼다
    v = new_items[0]
    text, n1 = re.subn(r'(<section class="news" id="news" data-vid=")[^"]*(" data-d=")[^"]*(")',
                       lambda m: m.group(1) + esc(v["i"]) + m.group(2) + esc(v["d"]) + m.group(3),
                       text, count=1)
    text, n2 = re.subn(r'(<a class="news-title" href=")[^"]*(">)[^<]*(</a>)',
                       lambda m: m.group(1) + WATCH_URL + esc(v["i"]) + m.group(2)
                       + esc(v["t"]) + m.group(3),
                       text, count=1)
    text, n3 = re.subn(r'(<p class="news-when" id="newsWhen">)[^<]*(</p>)',
                       lambda m: m.group(1) + esc(when_text(v["d"])) + m.group(2),
                       text, count=1)
    if (n1, n2, n3) != (1, 1, 1):
        raise RuntimeError("index.html 의 새 영상 소식 띠(news)를 찾지 못했습니다: %s" % ((n1, n2, n3),))

    # 3) 총 편수를 모든 자리에서 맞춘다
    text, c1 = re.subn(r"\(총 \d+편\)", "(총 %d편)" % total, text)
    text, c2 = re.subn(r"쌓아 온 \d+편의", "쌓아 온 %d편의" % total, text)
    text, c3 = re.subn(r'(<b id="totalTop">)\d+(</b>)',
                       lambda m: m.group(1) + str(total) + m.group(2), text)
    text, c4 = re.subn(r"(전체 <b>)\d+(</b>편)",
                       lambda m: m.group(1) + str(total) + m.group(2), text)
    if (c1, c2, c3, c4) != (3, 4, 1, 1):
        raise RuntimeError("index.html 의 편수 표기를 예상대로 찾지 못했습니다 "
                           "(총 N편 %d/3, 쌓아 온 N편의 %d/4, totalTop %d/1, 전체 N편 %d/1)"
                           % (c1, c2, c3, c4))

    # 4) 검사 — 줄 수와 ID 가 맞는지
    ids = existing_ids(text)
    if len(ids) != total or len(set(ids)) != total:
        raise RuntimeError("갱신 뒤 영상 줄이 %d편(고유 %d)으로, 기대한 %d편과 다릅니다"
                           % (len(ids), len(set(ids)), total))
    return text


def write_outputs(new_items, total, updated):
    """Actions 에 넘길 요약 — 표준출력 NEW_VIDEOS_JSON + $GITHUB_OUTPUT."""
    payload = [{"i": v["i"], "t": v["t"], "c": v["c"], "d": v["d"]} for v in new_items]
    line = "NEW_VIDEOS_JSON=" + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    print(line)
    if new_items:
        print("새 영상 %d편: %s" % (len(new_items), ", ".join(
            "%s(%s) %s" % (v["i"], v["c"], v["t"]) for v in new_items)))
    else:
        print("새 영상이 없습니다 (총 %d편 그대로)." % total)

    out_path = os.environ.get("GITHUB_OUTPUT")
    if out_path:
        def flat(s):
            return re.sub(r"[\r\n]+", " ", str(s))
        lines = [
            "new_count=%d" % len(new_items),
            "new_ids=%s" % flat(",".join(v["i"] for v in new_items)),
            "new_title=%s" % flat(new_items[0]["t"] if new_items else ""),
            "newest_vid=%s" % (new_items[0]["i"] if new_items else ""),
            "new_videos_json=%s" % flat(json.dumps(payload, ensure_ascii=False, separators=(",", ":"))),
            "total=%d" % total,
            "updated=%s" % ("true" if updated else "false"),
        ]
        with open(out_path, "a", encoding="utf-8") as fh:
            fh.write("\n".join(lines) + "\n")
    return 0


# ── 웹 푸시 알림 (선택) ──────────────────────────────────────────────────────

def notify(new_items):
    """POST <PUSH_WORKER_URL>/notify — 비밀값이 없으면 조용히 건너뛴다."""
    url = (os.environ.get("PUSH_WORKER_URL") or "").strip().rstrip("/")
    secret = (os.environ.get("PUSH_ADMIN_SECRET") or "").strip()
    if not new_items:
        print("새 영상이 없어 알림을 보내지 않습니다.")
        return 0
    if not url or not secret:
        print("PUSH_WORKER_URL · PUSH_ADMIN_SECRET Secret 이 설정되지 않아 웹 푸시 알림을 건너뜁니다.")
        return 0
    v = new_items[0]
    body = {"title": "새 영상: " + v["t"],
            "body": "새 영상이 올라왔어요. 눌러서 바로 보세요.",
            "url": SITE_URL}
    req = urllib.request.Request(
        url + "/notify",
        data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "kimhyungche-youtube-updater/1.0",
            "Authorization": "Bearer " + secret,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.loads(r.read().decode("utf-8", "replace"))
            status = r.status
    except Exception as ex:  # 알림 실패가 아카이브 갱신을 막지는 않게
        print("웹 푸시 알림 실패(무시):", ex)
        return 0
    if status == 200 and data.get("ok"):
        print("웹 푸시 알림 보냄 — 구독자 %s명 중 %s명, 만료 정리 %s명"
              % (data.get("total", 0), data.get("sent", 0), data.get("removed", 0)))
    else:
        print("웹 푸시 알림 응답:", status, str(data)[:300])
    return 0


# ── 실행 ───────────────────────────────────────────────────────────────────

def main(argv=None):
    ap = argparse.ArgumentParser(description="김형채 유튜브 아카이브 index.html 자동 갱신")
    ap.add_argument("--index", default=str(DEFAULT_INDEX), help="index.html 경로")
    ap.add_argument("--feed", default=None, help="저장해 둔 RSS XML 파일 (시험용)")
    ap.add_argument("--write", action="store_true", help="새 영상이 있으면 index.html 에 저장")
    ap.add_argument("--dry-run", action="store_true", help="바뀔 내용만 보여 주고 저장하지 않음")
    ap.add_argument("--github-output", action="store_true",
                    help="$GITHUB_OUTPUT 에 요약 기록 (환경변수가 있으면 자동으로 기록)")
    ap.add_argument("--notify", action="store_true",
                    help="NEW_VIDEOS_JSON 새 영상을 웹 푸시로 알림 (비밀값 없으면 건너뜀)")
    args = ap.parse_args(argv)

    if args.notify:
        raw = os.environ.get("NEW_VIDEOS_JSON") or ""
        try:
            items = json.loads(raw) if raw.strip() else []
        except Exception:
            items = []
        if not items:
            # workflow_dispatch 로 직접 돌렸을 때: 저장소의 맨 위 줄을 새 영상으로 본다
            print("NEW_VIDEOS_JSON 이 비어 있습니다.")
            return 0
        return notify(items)

    index_path = Path(args.index)
    text = index_path.read_text(encoding="utf-8")
    ids = existing_ids(text)
    if len(ids) != len(set(ids)):
        print("! index.html 에 중복된 영상 ID 가 있습니다", file=sys.stderr)
        return 1

    feed = fetch_feed(raw_path=args.feed)
    new_items = new_from_feed(feed, ids)
    total = len(ids) + len(new_items)

    if not new_items:
        return write_outputs([], len(ids), False)

    new_text = apply_update(text, new_items)
    if args.dry_run or not args.write:
        print("[%s] 새 영상 %d편 — %s" % ("dry-run" if args.dry_run else "확인만",
                                          len(new_items),
                                          ", ".join("%s(%s) %s" % (v["i"], v["c"], v["t"]) for v in new_items)))
        print("총 편수: %d → %d" % (len(ids), total))
        if args.dry_run:
            # 무엇이 달라지는지 첫 부분만 보여 준다
            old_lines = text.splitlines()
            new_lines = new_text.splitlines()
            added = [ln for ln in new_lines if ln not in set(old_lines)]
            print("추가될 줄 %d개:" % len(added))
            for ln in added[:len(new_items) + 8]:
                print("  + " + ln[:180])
        return write_outputs(new_items, total, False)

    tmp = index_path.with_name(index_path.name + ".tmp")
    tmp.write_text(new_text, encoding="utf-8")
    os.replace(tmp, index_path)
    print("index.html 저장 — 총 %d편 (%d → %d, 새 영상 %d편)"
          % (total, len(ids), total, len(new_items)))
    return write_outputs(new_items, total, True)


if __name__ == "__main__":
    sys.exit(main())

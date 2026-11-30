#!/usr/bin/env python3
"""YouTube research maths for the niche-validate and outlier-finder skills.

Two backends:
  * Official YouTube Data API v3 (free quota, 10,000 units/day). The key is never in code: the
    session proxy injects it for www.googleapis.com as header X-Goog-Api-Key (network secret on the
    cloud environment). Locally, export YT_API_KEY instead.
  * Offline: numbers already fetched with TubeAlfred, saved as JSON (credits are scarce, so the maths
    runs here, never in the model's head).

Commands (all print a markdown table; --out writes JSON):
  search   "query" [--shorts|--long] [--days 90] [--pages 1]   channels behind recent hits (100 units/page)
  channels @handle|UC... ...                                    age, views/day of life, subs (1 unit/50)
  outliers @handle|UC... ... [--n 30] [--min 5] [--max-subs N]  video views / channel median (≈3 units/channel)
  ratios   FILE.json [--n 30] [--min 5]     offline: [{id,title,views,published?}] newest first
  age      FILE.json                        offline: list of TubeAlfred channel_about `data` objects
"""
import argparse, datetime as dt, json, os, re, statistics, sys, urllib.error, urllib.parse, urllib.request

API = "https://www.googleapis.com/youtube/v3"
TODAY = dt.datetime.now(dt.timezone.utc)
SHORT_MAX_S = 180     # Shorts can run to 3 min (since Oct 2024); duration is the only public signal
FRESH_DAYS = 7        # videos younger than this are still climbing: excluded from the baseline


# ---------- Data API ----------
def get(endpoint, **params):
    params = {k: v for k, v in params.items() if v is not None}
    key = os.environ.get("YT_API_KEY")
    url = f"{API}/{endpoint}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"X-Goog-Api-Key": key or "proxy-injected"})
    try:
        return json.load(urllib.request.urlopen(req, timeout=60))
    except urllib.error.HTTPError as e:
        body = e.read()[:500].decode(errors="replace")
        hint = " (no key: add a YouTube Data API key, see .claude/skills/niche-validate/SKILL.md)" if e.code in (400, 401, 403) else ""
        raise SystemExit(f"YouTube API {endpoint}: HTTP {e.code}{hint}\n{body}")


def iso_dur(s):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", s or "")
    if not m:
        return 0
    d, h, mi, se = (int(x or 0) for x in m.groups())
    return d * 86400 + h * 3600 + mi * 60 + se


def days_since(iso):
    t = dt.datetime.fromisoformat(iso.replace("Z", "+00:00"))
    return max((TODAY - t).total_seconds() / 86400, 0.5)


def resolve(ids):
    """@handles and UC ids -> channel resources (snippet, statistics, contentDetails)."""
    out, ucs = [], [i for i in ids if i.startswith("UC")]
    for i in range(0, len(ucs), 50):
        out += get("channels", part="snippet,statistics,contentDetails", id=",".join(ucs[i:i + 50]), maxResults=50).get("items", [])
    for h in [i for i in ids if not i.startswith("UC")]:
        h = h.split("youtube.com/")[-1].strip("/")
        items = get("channels", part="snippet,statistics,contentDetails", forHandle=h if h.startswith("@") else "@" + h).get("items", [])
        out += items or [{"id": h, "_missing": True}]
    return out


def chan_row(c):
    if c.get("_missing"):
        return {"id": c["id"], "title": "(not found)"}
    s, sn = c["statistics"], c["snippet"]
    age = days_since(sn["publishedAt"])
    views = int(s.get("viewCount", 0))
    return {"id": c["id"], "handle": sn.get("customUrl", ""), "title": sn["title"],
            "created": sn["publishedAt"][:10], "age_days": round(age), "subs": int(s.get("subscriberCount", 0)),
            "views": views, "videos": int(s.get("videoCount", 0)), "views_per_day": round(views / age),
            "country": sn.get("country", ""), "uploads": c["contentDetails"]["relatedPlaylists"]["uploads"]}


def uploads(playlist, limit):
    vids, tok = [], None
    while len(vids) < limit:
        r = get("playlistItems", part="contentDetails", playlistId=playlist, maxResults=50, pageToken=tok)
        vids += [i["contentDetails"]["videoId"] for i in r.get("items", [])]
        tok = r.get("nextPageToken")
        if not tok:
            break
    rows = []
    for i in range(0, len(vids[:limit]), 50):
        for v in get("videos", part="snippet,statistics,contentDetails", id=",".join(vids[i:i + 50])).get("items", []):
            rows.append({"id": v["id"], "title": v["snippet"]["title"], "published": v["snippet"]["publishedAt"],
                         "views": int(v["statistics"].get("viewCount", 0)), "secs": iso_dur(v["contentDetails"]["duration"])})
    rows.sort(key=lambda r: r["published"], reverse=True)
    return rows


# ---------- shared maths ----------
def score(rows, n, min_ratio):
    """rows newest first. Baseline = median views of the latest n videos older than FRESH_DAYS."""
    for r in rows:
        r["age_days"] = round(days_since(r["published"]), 1) if r.get("published") else None
    settled = [r for r in rows if r["age_days"] is None or r["age_days"] >= FRESH_DAYS][:n]
    base = statistics.median([r["views"] for r in settled]) if settled else 0
    for r in rows:
        r["ratio"] = round(r["views"] / base, 1) if base else None
        r["views_per_day"] = round(r["views"] / r["age_days"]) if r.get("age_days") else None
        r["outlier"] = bool(base and r["views"] >= min_ratio * base)
    return base, len(settled)


def table(rows, cols):
    print("| " + " | ".join(cols) + " |\n|" + "---|" * len(cols))
    for r in rows:
        print("| " + " | ".join(str(r.get(c, "")).replace("|", "/") for c in cols) + " |")


def save(obj, path):
    if path:
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        json.dump(obj, open(path, "w"), indent=1, ensure_ascii=False)
        print(f"\nsaved {path}", file=sys.stderr)


# ---------- commands ----------
def cmd_search(a):
    after = (TODAY - dt.timedelta(days=a.days)).strftime("%Y-%m-%dT%H:%M:%SZ")
    dur = "short" if a.shorts else ("medium" if a.long else None)   # API "short" = under 4 min
    hits, tok = [], None
    for _ in range(a.pages):
        r = get("search", part="snippet", q=a.query, type="video", order="viewCount", publishedAfter=after,
                videoDuration=dur, maxResults=50, pageToken=tok, relevanceLanguage=a.lang, regionCode=a.region)
        hits += r.get("items", [])
        tok = r.get("nextPageToken")
        if not tok:
            break
    by = {}
    for h in hits:
        cid = h["snippet"]["channelId"]
        by.setdefault(cid, []).append(h["snippet"]["title"])
    chans = [chan_row(c) for c in resolve(list(by))]
    for c in chans:
        c["hits"] = len(by.get(c["id"], []))
        c["top_hit"] = (by.get(c["id"]) or [""])[0][:60]
    chans.sort(key=lambda c: c.get("views_per_day", 0), reverse=True)
    table(chans, ["title", "handle", "age_days", "subs", "videos", "views_per_day", "hits", "top_hit"])
    save({"query": a.query, "days": a.days, "channels": chans}, a.out)


def cmd_channels(a):
    chans = sorted((chan_row(c) for c in resolve(a.ids)), key=lambda c: c.get("views_per_day", 0), reverse=True)
    table(chans, ["title", "handle", "created", "age_days", "subs", "views", "videos", "views_per_day"])
    save(chans, a.out)


def cmd_outliers(a):
    allout = []
    for c in map(chan_row, resolve(a.ids)):
        if "uploads" not in c:
            print(f"\n## {c['id']}: not found"); continue
        if a.max_subs and c["subs"] > a.max_subs:
            print(f"\n## {c['title']}: skipped ({c['subs']:,} subs > {a.max_subs:,})"); continue
        rows = uploads(c["uploads"], a.scan)
        print(f"\n## {c['title']} ({c['handle']}) · {c['subs']:,} subs · age {c['age_days']} d · {c['views_per_day']:,} views/day")
        for fmt, sel in (("Shorts", lambda r: r["secs"] <= SHORT_MAX_S), ("Long-form", lambda r: r["secs"] > SHORT_MAX_S)):
            part = [r for r in rows if sel(r)]
            if not part:
                continue
            base, k = score(part, a.n, a.min)
            hits = sorted((r for r in part if r["outlier"]), key=lambda r: r["ratio"], reverse=True)
            print(f"\n{fmt}: median of last {k} settled = {base:,.0f} views · {len(hits)} at ≥{a.min}×")
            if hits:
                table(hits, ["ratio", "views", "age_days", "secs", "title", "id"])
            for r in hits:
                allout.append({**r, "channel": c["title"], "handle": c["handle"], "subs": c["subs"],
                               "format": fmt, "baseline": base, "url": f"https://youtu.be/{r['id']}"})
    allout.sort(key=lambda r: r["ratio"], reverse=True)
    save(allout, a.out)


def cmd_ratios(a):
    rows = json.load(open(a.file))
    for r in rows:   # TubeAlfred field names
        r.setdefault("views", r.get("view_count_int", 0))
        if "publish_date" in r and "published" not in r:
            r["published"] = r["publish_date"]
    base, k = score(rows, a.n, a.min)
    no_dates = not any(r.get("published") for r in rows)
    print(f"median of last {k} = {base:,.0f} views" + (" (no dates: listing order used, fresh uploads not excluded)" if no_dates else ""))
    table(sorted((r for r in rows if r["outlier"]), key=lambda r: r["ratio"], reverse=True), ["ratio", "views", "age_days", "title", "id"])
    save(rows, a.out)


def cmd_age(a):
    out = []
    for d in json.load(open(a.file)):
        joined = dt.datetime.strptime(d["joined_date"].replace("Joined ", ""), "%b %d, %Y").replace(tzinfo=dt.timezone.utc)
        age = max((TODAY - joined).days, 1)
        out.append({"title": d.get("name"), "id": d.get("channel_id"), "created": joined.date().isoformat(), "age_days": age,
                    "subs": d.get("subscriber_count_int"), "views": d.get("total_views_int"), "videos": d.get("video_count_int"),
                    "views_per_day": round((d.get("total_views_int") or 0) / age), "country": d.get("country", "")})
    out.sort(key=lambda c: c["views_per_day"], reverse=True)
    table(out, ["title", "created", "age_days", "subs", "views", "videos", "views_per_day"])
    save(out, a.out)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("search"); s.add_argument("query"); s.add_argument("--days", type=int, default=90)
    s.add_argument("--shorts", action="store_true"); s.add_argument("--long", action="store_true")
    s.add_argument("--pages", type=int, default=1); s.add_argument("--lang", default="en"); s.add_argument("--region")
    c = sub.add_parser("channels"); c.add_argument("ids", nargs="+")
    o = sub.add_parser("outliers"); o.add_argument("ids", nargs="+"); o.add_argument("--n", type=int, default=30)
    o.add_argument("--min", type=float, default=5); o.add_argument("--max-subs", type=int); o.add_argument("--scan", type=int, default=100)
    r = sub.add_parser("ratios"); r.add_argument("file"); r.add_argument("--n", type=int, default=30); r.add_argument("--min", type=float, default=5)
    g = sub.add_parser("age"); g.add_argument("file")
    for sp in (s, c, o, r, g):
        sp.add_argument("--out")
    a = p.parse_args()
    {"search": cmd_search, "channels": cmd_channels, "outliers": cmd_outliers, "ratios": cmd_ratios, "age": cmd_age}[a.cmd](a)


if __name__ == "__main__":
    main()

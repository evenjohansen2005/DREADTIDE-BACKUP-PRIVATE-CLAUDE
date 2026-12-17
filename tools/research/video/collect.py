#!/usr/bin/env python3
"""collect.py (brief 319-R, wave 2): metadata at scale for TikTok creators, no downloads of videos.

  collect.py list <handles.txt> <outdir> [N=35] [pause_s=6]
      for each @handle (one per line, '#' comments ok): yt-dlp --flat-playlist -J on the creator page
      -> <outdir>/<handle>.json (views, likes, comments, shares, saves, duration, timestamp, description,
      track, cover URLs). Skips handles already fetched. Stops after 3 consecutive empty/blocked answers.
  collect.py csv <outdir> <videos.csv>
      one row per video, with within-creator rank, views / creator median, like rate.
  collect.py covers <videos.csv> <coverdir> [pause_s=1.5]
      downloads ONLY the cover image (small jpg) for each row -> <coverdir>/<creator>_<id>.jpg
No logins, no cookies. Run with python3 -I.
"""
import csv, json, os, statistics, subprocess, sys, time, urllib.request

YTDLP = os.path.expanduser("~/.local/bin/yt-dlp")
if not os.path.exists(YTDLP):
    YTDLP = "yt-dlp"

def do_list(handles, outdir, n=35, pause=6):
    os.makedirs(outdir, exist_ok=True)
    empty = 0
    for h in [l.strip().lstrip("@") for l in open(handles) if l.strip() and not l.startswith("#")]:
        path = os.path.join(outdir, h + ".json")
        if os.path.exists(path):
            continue
        p = subprocess.run([YTDLP, "--flat-playlist", "--playlist-end", str(n), "-J",
                            "https://www.tiktok.com/@" + h], capture_output=True, text=True, timeout=300)
        try:
            d = json.loads(p.stdout); k = len(d.get("entries") or [])
        except Exception:
            d, k = None, 0
        if k:
            json.dump(d, open(path, "w")); empty = 0
            print("OK   %-28s %d videos" % (h, k), flush=True)
        else:
            empty += 1
            print("FAIL %-28s %s" % (h, (p.stderr.strip().splitlines() or ["?"])[-1][:160]), flush=True)
            if empty >= 3:
                print("STOP: 3 failures in a row, the source may be blocking"); return
        time.sleep(pause)

def do_csv(outdir, out):
    rows = []
    for f in sorted(os.listdir(outdir)):
        if not f.endswith(".json"):
            continue
        d = json.load(open(os.path.join(outdir, f)))
        es = [e for e in d.get("entries") or [] if e.get("view_count") is not None]
        if not es:
            continue
        med = statistics.median([e["view_count"] for e in es])
        ranked = sorted(es, key=lambda e: -e["view_count"])
        for e in es:
            v = e["view_count"]; cov = [t["url"] for t in e.get("thumbnails") or [] if t.get("id") == "cover"]
            rows.append({
                "url": e.get("url"), "creator": f[:-5], "creator_videos": len(es), "creator_median_views": int(med),
                "rank_in_creator": ranked.index(e) + 1, "views": v, "views_vs_creator_median": round(v / med, 2) if med else "",
                "likes": e.get("like_count"), "comments": e.get("comment_count"), "shares": e.get("repost_count"),
                "saves": e.get("save_count"), "like_rate_pct": round(100 * (e.get("like_count") or 0) / v, 2) if v else "",
                "duration_s": e.get("duration"),
                "date": time.strftime("%Y-%m-%d", time.gmtime(e["timestamp"])) if e.get("timestamp") else "",
                "track": e.get("track") or "", "description": (e.get("description") or e.get("title") or "").replace("\n", " ")[:300],
                "cover_url": cov[0] if cov else "",
            })
    with open(out, "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    print("%d rows from %d creators" % (len(rows), len({r['creator'] for r in rows})))

def do_covers(csvfile, coverdir, pause=1.5):
    os.makedirs(coverdir, exist_ok=True)
    for r in csv.DictReader(open(csvfile)):
        if not r.get("cover_url"):
            continue
        path = os.path.join(coverdir, "%s_%s.jpg" % (r["creator"], r["url"].rstrip("/").split("/")[-1]))
        if os.path.exists(path):
            continue
        try:
            req = urllib.request.Request(r["cover_url"], headers={"User-Agent": "Mozilla/5.0"})
            open(path, "wb").write(urllib.request.urlopen(req, timeout=30).read())
        except Exception as ex:
            print("FAIL", path, ex)
        time.sleep(pause)

if __name__ == "__main__":
    c = sys.argv[1]
    if c == "list":
        do_list(sys.argv[2], sys.argv[3], *(int(x) for x in sys.argv[4:6]))
    elif c == "csv":
        do_csv(sys.argv[2], sys.argv[3])
    elif c == "covers":
        do_covers(sys.argv[2], sys.argv[3], *(float(x) for x in sys.argv[4:5]))
    else:
        print(__doc__)

#!/usr/bin/env python3
"""fetch.py: list, search and download short videos (TikTok / YouTube Shorts) with yt-dlp.

Usage (run with python3 -I; needs `pip install --user yt-dlp`):
  fetch.py list   <creator-url> [N]        -> prints JSON lines {url, views, likes, duration, date, title} for the newest N (default 40)
                                              e.g. https://www.tiktok.com/@lonthelast  or  https://www.youtube.com/@SomeChannel/shorts
  fetch.py search "<query>" [N]            -> YouTube search (ytsearchN), JSON lines with views and duration (TikTok has no search in yt-dlp)
  fetch.py get    <urls.txt> <outdir>      -> downloads each url (<=576p: enough to read, 4x faster to analyse than 1080p HEVC) to <outdir>/<id>.mp4 + <id>.info.json (+ subtitles if any)
No logins, no cookies. TikTok tag/discover pages return nothing without a login; creator pages and single videos work (2026-12-17).
"""
import json, os, subprocess, sys

YTDLP = os.path.expanduser("~/.local/bin/yt-dlp")
if not os.path.exists(YTDLP):
    YTDLP = "yt-dlp"

def run(args, timeout=300):
    p = subprocess.run([YTDLP] + args, capture_output=True, text=True, timeout=timeout)
    return p.stdout, p.stderr

FIELDS = "%(webpage_url,url)s\t%(view_count)s\t%(like_count)s\t%(duration)s\t%(upload_date,timestamp)s\t%(title)s"

def listing(target, n):
    out, err = run(["--flat-playlist", "--playlist-end", str(n), "--print", FIELDS, target])
    for line in out.splitlines():
        parts = line.split("\t")
        if len(parts) < 6:
            continue
        url, views, likes, dur, date, title = parts[:6]
        print(json.dumps({"url": url, "views": views, "likes": likes, "duration": dur, "date": date, "title": title[:120]}))
    if not out.strip():
        sys.stderr.write(err[-800:])

def get(listfile, outdir):
    os.makedirs(outdir, exist_ok=True)
    for url in [l.strip() for l in open(listfile) if l.strip() and not l.startswith("#")]:
        args = ["-f", "b[height<=576][ext=mp4]/bv*[height<=576]+ba/b[height<=720]/b", "--merge-output-format", "mp4",
                "-o", os.path.join(outdir, "%(id)s.%(ext)s"), "--write-info-json", "--no-playlist",
                "--write-subs", "--write-auto-subs", "--sub-langs", "en.*", "--sub-format", "vtt",
                "--no-overwrites", "--ignore-errors", url]
        out, err = run(args, timeout=600)
        ok = "ERROR" not in err
        print(("OK  " if ok else "FAIL") + " " + url + ("" if ok else "  " + err.strip().splitlines()[-1][:200]))

if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "list":
        listing(sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 40)
    elif cmd == "search":
        n = int(sys.argv[3]) if len(sys.argv) > 3 else 20
        listing("ytsearch%d:%s" % (n, sys.argv[2]), n)
    elif cmd == "get":
        get(sys.argv[2], sys.argv[3])
    else:
        print(__doc__)

#!/usr/bin/env python3
"""VIDEO 1: "POV: IT KEEPS GOING" (the 50-viewer panel's winner, docs/army/scripts/WINNER-v2.md).
Written 2026-12-16 by Opus 5.5. Footage: the reveal v2 KRAKEN'S -> CALAMITY film (new luck scale natively).
Usage: python3 tools/trailer/video1.py --check   (SAFE: lists the inputs, renders nothing)
       python3 tools/trailer/video1.py <voice letter A-D> [--backdrop path/to/backdrop.mp4] [--logo path/to/reveal-9x16.mp4]
Shots follow the voice: each line starts where it is planned or right after the previous line ends.
"""
import json, subprocess, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from root import ROOT, SCRATCH  # PORTABLE (brief 314-T): was "/home/user/Ny mappe" and an old session scratchpad
FILM = ROOT + "/docs/videos/trailer/src/v2-kraken-calamity-2106.mp4"
VO = ROOT + "/docs/videos/trailer/vo2/trim/%s-%02d.wav"
OUT = ROOT + "/docs/videos/trailer/video1"
TMP = os.path.join(SCRATCH, "cut")
if "--check" in sys.argv:  # SAFE (brief 314-T): print the inputs this script needs and whether they exist, render nothing
    for _k in ('FILM', 'VO', 'OUT', 'TMP'): _v = globals()[_k]; print(_k, _v, "OK" if os.path.exists(_v.split('%')[0].split('/f*')[0]) else "MISSING")
    sys.exit(0)
os.makedirs(OUT, exist_ok=True)
v = sys.argv[1]
backdrop = sys.argv[sys.argv.index("--backdrop") + 1] if "--backdrop" in sys.argv else None
logo = sys.argv[sys.argv.index("--logo") + 1] if "--logo" in sys.argv else None
NAMES = {"A": "Cat", "B": "Dave", "C": "Lyan", "D": "River"}
TEAL, GOLD, RED, FOAM, GREEN = "#19D3C5", "#FFD23C", "#FF2E63", "#E8FFF9", "#7CF07A"
BAND = {"mode": "bands", "y": 860, "bg": "blur"}
# planned line starts (s); lines: 0 POV, 1 normal chest, 2 okay, 3 kraken, 4 same number, 5 fine, 6 not fine, 7-9 no, 10 26 million, 11 best pull
plan = [0.05, 1.0, 2.2, 3.3, 4.6, 6.4, 8.9, 10.8, 11.35, 11.9, 13.1, 15.0, 0, 0, 0]
NL = 15 if os.path.exists(VO % (v, 14)) else 12

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))

d = [dur(VO % (v, i)) for i in range(NL)]
st = []; end = 0
for i, p in enumerate(plan[:NL]):
    if i == 13: p = end + 0.7   # the logo lines start after the logo has landed
    s = max(p, end + 0.1); st.append(round(s, 3)); end = s + d[i]

def cap(t, y=1300, size=112, col=FOAM, **k):
    x = {"text": t, "y": y, "size": size, "color": col, "outline": "#05070f", "ow": 10}; x.update(k); return x
def big(t, col, y=380, size=170, **k):
    x = {"text": t, "y": y, "size": size, "color": col, "outline": "#05070f", "ow": 13}; x.update(k); return x
def count(lo, hi, col, dur=0.45, y=380):
    return {"text": "", "y": y, "size": 170, "color": col, "outline": "#05070f", "ow": 13, "slam": True, "count": [lo, hi], "count_dur": dur}
TAG = {"text": "in development", "x": 70, "y": 1560, "size": 34, "align": "l", "color": "#8a94a8", "ow": 3}

def shot(t0, length, texts=(), **k):
    s = {"src": FILM, "t0": t0, "dur": round(length, 3), "frame": BAND, "texts": list(texts) + [TAG]}
    s.update(k); return s

b = st + [None]
def L(i, extra=0.0):  # length of the stretch from line i to line i+1
    nxt = st[i + 1] if i + 1 < len(st) and i + 1 != 13 else st[i] + d[i] + 0.35
    return max(0.35, nxt - st[i] + extra)

shots = []
# 0 HOOK: the Great Wave slams x26,021,529 (spoiler first), POV caption
HOOKPNG = TMP + "/v1-hook.png"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "34.25", "-i", FILM, "-frames:v", "1", HOOKPNG], check=True)
shots.append(shot(33.75, 0.6, [big("x26,021,529", GOLD, slam=True), cap("POV: IT KEEPS GOING", slam=True)], shake=[0, 0.4, 16], flash=[0, 0.07, FOAM], sfx=["slam", "impact"]))
shots.append(dict(shot(0, max(0.3, L(0) + st[0] - 0.6), [big("x26,021,529", GOLD), cap("POV: IT KEEPS GOING")]), src=HOOKPNG))
# 1 a normal chest: night, moon, the eye in the sea
shots.append(shot(0.25, L(1), [big("LUCK x1.15", FOAM, size=96), cap("A NORMAL CHEST.")], sfx=["whoosh", "drone"]))
# 2 okay: the six-chest strip climbs
shots.append(shot(4.9, L(2), [count(1, 42, FOAM, L(2) * 0.9), cap("OKAY.")], sfx=["tick", "tick@0.35", "tick@0.7"]))
# 3 oh, a kraken: the x36,366 slam
shots.append(shot(5.85, L(3), [count(42, 36366, GOLD, 0.3), cap("OH. A KRAKEN.")], shake=[0.05, 0.3, 12], sfx=["impact"]))
# 4 same number, fancier chest: a fast tier strobe, number honestly flat
n4 = L(4); parts = [7.6, 8.7, 10.1, 11.6, 13.05]; each = n4 / len(parts)
for j, t0 in enumerate(parts):
    shots.append(shot(t0, each, [big("x36,366", GOLD), cap("SAME NUMBER." if j < 2 else "SAME NUMBER.", y=1250), ] + ([cap("FANCIER CHEST.", y=1370)] if j >= 2 else []), flash=[0, 0.05, "#FFFFFF"], sfx=["tick"]))
# 5 that is fine: MYTHICAL x36,366 -> x102,859
shots.append(shot(17.0, L(5), [count(36366, 102859, RED, 0.5), cap("THAT IS FINE.")], shake=[0.4, 0.3, 10], sfx=["riser@-1.0", "slam"]))
# 6 that is not fine: silence beat (black + red dot), vortex, CALAMITY x3,252,691
n6 = L(6)
shots.append(shot(23.05, 0.45, [big("x102,859", RED)]))
shots.append(shot(24.6, 0.55, [big("x102,859", RED)], speed=1.6, sfx=["whoosh"]))
shots.append(shot(28.45, max(0.6, n6 - 1.0), [count(102859, 3252691, TEAL, 0.5), cap("THAT IS NOT FINE.", **{"from": 0.15})], shake=[0, 0.5, 20], flash=[0, 0.08, FOAM], sfx=["impact", "slam"]))
# 7-9 no. no. no.: the Great Wave rises, the number rolls
NOS = {7: (3252691, 3252691, 32.0), 8: (3252691, 5470352, 32.55), 9: (5470352, 9200000, 33.05)}
for j, t in ((7, "NO."), (8, "NO. NO."), (9, "NO. NO. NO.")):
    lo, hi, t0 = NOS[j]
    shots.append(shot(t0, L(j), [count(lo, hi, TEAL, 0.3), cap(t, size=140, slam=True)], sfx=["glitch"]))
# 10 twenty-six million: the slam, then the end card with the true roll
n10 = L(10)
shots.append(shot(33.85, 0.7, [count(9200000, 26021529, GOLD, 0.3)], shake=[0, 0.5, 22], flash=[0, 0.08, "#FFFFFF"], sfx=["slam", "impact"]))
shots.append(shot(41.0, max(0.5, n10 - 0.7), [big("x26,021,529", GOLD), cap("A TRUE 1 IN 80,000 ROLL", size=74)]))
# 11 what's your best pull?
if NL == 15:
    shots.append(shot(42.2, L(11), [big("x26,021,529", GOLD), cap("WHAT'S YOUR", y=1250), cap("BEST PULL?", y=1370)]))
    shots.append(shot(42.2 + L(11), L(12), [big("x26,021,529", GOLD), cap("COMMENT", y=1250, slam=True), cap("BELOW", y=1370)]))
else:
    shots.append(shot(42.2, L(11) + 0.3, [big("x26,021,529", GOLD), cap("WHAT'S YOUR", y=1250), cap("BEST PULL?", y=1370)]))
# 12 logo
logo_len = (st[14] + d[14] + 0.6 - (st[12] + d[12] + 0.35)) if NL == 15 else 3.3
if logo:
    last = TMP + "/logo-last.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-sseof", "-0.1", "-i", logo, "-frames:v", "1", last], check=True)
    lt = [{"text": "COMING SOON", "y": 1480, "size": 84, "color": FOAM, "outline": "#05070f", "ow": 8, "from": st[13] - (st[12] + d[12] + 0.35) + 1.2 if NL == 15 else 1.5}]
    if NL == 15: lt.append({"text": "DISCORD LINK IN BIO", "y": 1590, "size": 60, "color": "#9aa4b8", "outline": "#05070f", "ow": 6, "from": st[14] - (st[12] + d[12] + 0.35)})
    shots.append({"sfx": ["logo"], "src": logo, "t0": 0, "dur": min(3.3, logo_len), "frame": {"mode": "fill"}, "texts": [t for t in lt if t["from"] < 3.3]})
    if logo_len > 3.3:
        shots.append({"src": last, "dur": logo_len - 3.3, "frame": {"mode": "fill"}, "texts": [dict(t, **{"from": max(0, t["from"] - 3.3)}) for t in lt]})
else:
    shots.append({"black": True, "dur": 2.4, "texts": [big("DREADTIDE", TEAL, y=900, size=200, slam=True)]})
if backdrop:
    for s in shots:
        if s.get("frame") == BAND: s["frame"] = dict(BAND, bg="video", bgsrc=backdrop)

spec = {"size": [1080, 1920], "fps": 30, "tmp": TMP, "shots": shots}
sp = TMP + "/v1-%s.json" % v; json.dump(spec, open(sp, "w"))
vid = TMP + "/v1-%s-v.mp4" % v
subprocess.run(["python3", ROOT + "/tools/trailer/cut.py", sp, vid, "--sheet", OUT + "/sheet-%s.png" % v], check=True)
total = dur(vid)
ins = []; flt = []
for i in range(NL):
    ins += ["-i", VO % (v, i)]; ms = int(st[i] * 1000); flt.append("[%d:a]adelay=%d|%d[a%d]" % (i, ms, ms, i))
flt.append("".join("[a%d]" % i for i in range(NL)) + "amix=inputs=%d" % NL + ":normalize=0,apad,atrim=0:%.3f,loudnorm=I=-16:TP=-1.5:LRA=11[out]" % total)
SFX = ROOT + "/docs/videos/trailer/sfx/%s.mp3"
GAIN = {"impact": -6, "slam": -8, "whoosh": -12, "tick": -14, "riser": -12, "glitch": -14, "drone": -18, "logo": -6}
t = 0.0; events = []
for sh_ in shots:
    for e in sh_.get("sfx", []):
        name, _, off = e.partition("@")
        events.append((max(0.0, t + (float(off) if off else 0.0)), name))
    t += round(sh_["dur"] * 30) / 30.0
base = len(ins) // 2
for k, (et, name) in enumerate(events):
    ins += ["-i", SFX % name]; ms = int(et * 1000)
    flt.append("[%d:a]volume=%ddB,adelay=%d|%d[s%d]" % (base + k, GAIN[name], ms, ms, k))
flt[-len(events) - 1] = flt[-len(events) - 1].replace("[out]", "[vo]")
flt.append("[vo]" + "".join("[s%d]" % k for k in range(len(events))) + "amix=inputs=%d:normalize=0,apad,atrim=0:%.3f,alimiter=limit=0.89,loudnorm=I=-15:TP=-1.5:LRA=11[out]" % (len(events) + 1, total))
aud = TMP + "/v1-%s.wav" % v
subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", ";".join(flt), "-map", "[out]", "-ar", "44100", aud], check=True)
fin = OUT + "/video1-pov-it-keeps-going-voice-%s-%s.mp4" % (v, NAMES[v])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", aud, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", fin], check=True)
print(fin, "voice starts", st, "total %.2f" % total)

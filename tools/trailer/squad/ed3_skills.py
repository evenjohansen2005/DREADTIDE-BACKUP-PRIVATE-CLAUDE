#!/usr/bin/env python3
"""ed3 concept A: "15 SKILLS IN 15 SECONDS" (brief 205). Written 2026-12-16 by Opus 5.5 (editor ed3).
Frames filmed with tools/trailer/film.js into SCR/fr/<name>/f*.png (1280x720, 30 fps); audio in SCR/au/.
Cuts land on the 120 bpm beat of an ElevenLabs drum bed (cuts every 1.0 s). Usage: python3 ed3_skills.py   (--check: SAFE, lists the inputs, renders nothing)"""
import json, subprocess, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from root import ROOT, SCRATCH  # PORTABLE (brief 314-T): was "/home/user/Ny mappe" and an old session scratchpad
SCR = os.path.join(SCRATCH, "ed3")
OUT = ROOT + "/docs/videos/squad/ed3"; FR = SCR + "/fr/%s/f*.png"
BD = ROOT + "/docs/redesign/v3/fxkit/pages/trailer/shots/backdrop.mp4"
LOGO = ROOT + "/docs/redesign/v3/fxkit/pages/trailer/logo/L3/reveal-9x16.mp4"
SFX = ROOT + "/docs/videos/trailer/sfx/%s.mp3"
if "--check" in sys.argv:  # SAFE (brief 314-T): print the inputs this script needs and whether they exist, render nothing
    for _k in ('SCR', 'OUT', 'BD', 'LOGO', 'SFX'): _v = globals()[_k]; print(_k, _v, "OK" if os.path.exists(_v.split('%')[0].split('/f*')[0]) else "MISSING")
    sys.exit(0)
TEAL, GOLD, RED, FOAM, PURP, ORNG = "#19D3C5", "#FFD23C", "#FF2E63", "#E8FFF9", "#B57CFF", "#FF8A2E"
EYE_AT = 14.0  # the backdrop Maw's eye (6.4 s in backdrop.mp4) opens on the AURORA payoff
BGOFF = int((6.4 - EYE_AT) * 30)

def band(cx, tint, a=0.25):
    return {"mode": "bands", "y": 860, "zoom": 1.35, "cx": cx, "bg": "video", "bgsrc": BD, "bgoffset": BGOFF, "tint": tint, "tint_a": a}
def T(text, y, size, col, **k):
    d = {"text": text, "y": y, "size": size, "color": col, "outline": "#05070f", "ow": max(4, size // 12)}; d.update(k); return d

# (film, [(start frame, dur s, speed)], cx, colour, name)
SK = [
 ("glass",     [(2, 0.55, 0.5), (17, 0.45, 0.55)], 640, TEAL, "FOURTH WALL"),
 ("storm",     [(2, 1.0, 0.5)],  600, PURP, "STORM CALL"),
 ("comet",     [(3, 1.0, 0.5)],  680, ORNG, "CAUGHT A COMET"),
 ("shade",     [(4, 1.0, 0.45)], 760, PURP, "LANTERN SHADE"),
 ("lantern",   [(1, 0.35, 0.3), (15, 0.65, 0.3)], 640, FOAM, "LANTERN SNUFF"),
 ("forge",     [(5, 1.0, 0.35)], 720, RED,  "SOUL FORGE"),
 ("hourglass", [(3, 1.0, 0.65)], 720, GOLD, "HOURGLASS"),
 ("tide",      [(6, 0.25, 0.3), (24, 0.75, 1.45)], 640, TEAL, "TIDE BREAKER"),
 ("lighthouse",[(6, 1.0, 0.4)],  760, GOLD, "LIGHTHOUSE"),
 ("keel",      [(6, 1.0, 0.5)],  640, ORNG, "KEEL BREAKER"),
 ("frameblade",[(2, 1.0, 0.5)],  720, GOLD, "THE FRAME"),
 ("master",    [(3, 1.0, 0.6)],  640, TEAL, "MASTER STRIKE"),
 ("skyfire",   [(0, 1.0, 0.7)],  600, RED,  "SKYFIRE SALUTE"),
 ("chimera",   [(2, 0.75, 0.45)], 760, RED, "CHIMERA DIVE"),
 ("aurora",    [(8, 0.45, 0.6), (18, 0.55, 0.5)], 640, PURP, "AURORA GLAIVE"),
]
shots = []; sfx = []; t = 0.0
for i, (film, parts, cx, col, name) in enumerate(SK):
    n = i + 1
    if n == 15:  # silence before the biggest hit
        shots.append({"black": True, "dur": 0.25}); t += 0.25
    for j, (f0, d, sp) in enumerate(parts):
        texts = [T("%d/15" % n, 330, 170, GOLD if n < 15 else RED, slam=(j == 0)),
                 T(name, 1385, 96, col, slam=(j == 0))]
        if n <= 2:
            texts = [T("15 SKILLS", 260, 150, FOAM, slam=(n == 1 and j == 0)), T("IN 15 SECONDS", 1385, 96, FOAM)] + \
                    [T("%d/15" % n, 1500, 110, GOLD, slam=(j == 0))]
        s = {"src": FR % film, "src_fps": 30, "t0": f0 / 30.0, "dur": d, "speed": sp, "frame": band(cx, col, 0.3 if n > 12 else 0.22),
             "texts": texts, "pulse": [[0.0, 0.35, 0.6 if n > 10 else 0.4]]}
        if j == 0:
            s["shake"] = [0, 0.25, 6 + n]; sfx.append((t, "impact", -9 if n < 13 else -6))
        else:
            s["flash"] = [0, 0.06, "#FFFFFF"]; sfx.append((t, "tick", -10))
        if n == 15 and j == 1:
            s["flash"] = [0, 0.12, "#FFFFFF"]; s["shake"] = [0, 0.4, 24]; sfx += [(t, "slam", -4)]
            s["texts"] = texts + [T("THE SKY FALLS.", 1500, 80, FOAM, slam=True)]
        shots.append(s); t += round(d * 30) / 30
sfx.append((t - 1.0 - 0.25, "whoosh", -12))  # into the silence
LT = t; LOGOD = 2.0
shots.append({"src": LOGO, "t0": 0.0, "dur": LOGOD, "speed": 3.3 / LOGOD, "frame": {"mode": "fill"},
              "texts": [T("COMING SOON", 1480, 92, FOAM, slam=True), T("DISCORD IN BIO", 1590, 58, "#9aa4b8", **{"from": 0.5})]})
sfx.append((LT, "logo", -6))
spec = {"size": [1080, 1920], "fps": 30, "tmp": SCR, "shots": shots}
sp = SCR + "/a.json"; json.dump(spec, open(sp, "w"))
vid = SCR + "/a-v.mp4"
if not os.environ.get("NORENDER"): subprocess.run(["python3", ROOT + "/tools/trailer/cut.py", sp, vid, "--sheet", OUT + "/A-15-skills-sheet.png"], check=True)
total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vid]))
# audio: drum bed (muted in the silence, fading into the logo), Dave open + end lines, hit effects
gap0 = LT - 1.0 - 0.25
ins = ["-i", SCR + "/au/a_beat.mp3", "-i", SCR + "/au/a_open.wav", "-i", SCR + "/au/a_end.wav"]
flt = ["[0:a]volume=-7dB,volume=enable='between(t,%.2f,%.2f)':volume=0,afade=t=out:st=%.2f:d=1.2[bed]" % (gap0, gap0 + 0.25, LT + 0.3),
       "[1:a]adelay=80|80,volume=4dB[v1]", "[2:a]atempo=1.08,adelay=%d|%d,volume=4dB[v2]" % ((int((LT - 0.15) * 1000),) * 2)]
for k, (et, name, g) in enumerate(sfx):
    ins += ["-i", SFX % name]; ms = int(et * 1000)
    flt.append("[%d:a]volume=%ddB,adelay=%d|%d[s%d]" % (3 + k, g, ms, ms, k))
flt.append("[bed][v1][v2]" + "".join("[s%d]" % k for k in range(len(sfx))) +
           "amix=inputs=%d:normalize=0,apad,atrim=0:%.3f,alimiter=limit=0.89,loudnorm=I=-15:TP=-1.5:LRA=11[out]" % (3 + len(sfx), total))
aud = SCR + "/a.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", ";".join(flt), "-map", "[out]", "-ar", "44100", aud], check=True)
fin = OUT + "/A-15-skills-in-15-seconds.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", aud, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", fin], check=True)
print(fin, "%.2f s" % total, "logo at", LT, "silence at", gap0)

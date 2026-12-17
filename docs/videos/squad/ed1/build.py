#!/usr/bin/env python3
"""ed1 (video squad, brief 205): A "WHICH ONE IS YOURS?" and B "RATE THIS BOSS 1-10". 2026-12-16, Opus 5.5.
Usage: python3 build.py A|B   (boss clips filmed with tools/trailer/film.js into the scratch dir, see SCRIPT-B.md)
All shots are full-frame (owner entry 206: gameplay covers the screen; no idle backdrop)."""
import json, subprocess, sys, os
ROOT = "/home/user/Ny mappe"; OUT = ROOT + "/docs/videos/squad/ed1"; VO = OUT + "/vo"
TMP = "/tmp/claude-0/s/856526756403/scratchpad/ed1"; KIT = ROOT + "/docs/videos/trailer/sfx/"
TR = ROOT + "/docs/redesign/v3/fxkit/pages/trailer/"
REEL = TR + "weapons/reel-9x16.mp4"; LOGO = TR + "logo/L3/reveal-9x16.mp4"
TEAL, GOLD, RED, FOAM = "#19D3C5", "#FFD23C", "#FF2E63", "#E8FFF9"
def txt(t, y, size, col=FOAM, **k):
    x = {"text": t, "y": y, "size": size, "color": col, "outline": "#05070f", "ow": max(6, size // 13)}; x.update(k); return x
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
which = sys.argv[1]; shots = []; ev = []  # ev: (time, file, gain dB, rate)
T = 0.0
def add(s):
    global T; shots.append(s); t0 = T; T += round(s["dur"] * 30) / 30.0; return t0
def vo(k, t): ev.append((t, VO + "/%s.wav" % k, 0, 1.0)); return t + dur(VO + "/%s.wav" % k)
def fx(name, t, g, rate=1.0):
    p = KIT + name + ".mp3" if os.path.exists(KIT + name + ".mp3") else VO + "/sfx-%s.mp3" % name
    ev.append((max(0, t), p, g, rate))
LOGOTXT = [txt("COMING SOON", 1240, 110, FOAM, slam=True, **{"from": 0.35}), txt("DISCORD IN BIO", 1370, 64, "#9aa4b8", **{"from": 0.6})]
SIL = None
if which == "A":
    Z = {"mode": "zoom", "box": [84, 400, 912, 1520]}     # hides the baked "WAIT FOR THE LAST ONE" + counter
    TICKS = [0.0, 0.52, 0.972, 1.366, 1.708, 2.006, 2.265, 2.49, 2.686, 2.857, 3.005, 3.134, 3.246, 3.344, 3.429, 3.509, 3.589, 3.669, 3.749, 3.829, 3.909, 3.989, 4.069, 4.149, 4.229, 4.309, 4.389, 4.469, 4.549, 4.629, 4.709, 4.789, 4.869, 4.949, 5.029, 5.109, 5.189, 5.269, 5.349, 5.429, 5.509, 5.589, 5.669, 5.749, 5.829, 5.959, 6.159, 6.459]
    S0, SLAM = 3.1, 6.919
    t = add({"src": REEL, "t0": S0, "dur": SLAM - S0, "frame": Z, "texts": [txt("WHICH ONE", 240, 140, FOAM), txt("IS YOURS?", 380, 150, GOLD)]})
    vo("A-00", 0.08)
    ticks = [x for x in TICKS if x >= S0]
    for i, x in enumerate(ticks):   # ticks climb in pitch as the reel speeds up, then hold high on the near miss
        fx("tick", x - S0, -15 + min(4, i * 0.12), 1.0 + 0.9 * i / len(ticks))
    vo("A-01", 5.959 - S0 + 0.02); vo("A-02", 6.159 - S0 + 0.05)
    fx("riser", 6.62 - S0 - 1.41, -9)      # the riser ends where the silence starts
    SIL = (6.62 - S0, SLAM - S0)            # silence before the slam
    t = add({"src": REEL, "t0": SLAM, "dur": 1.55, "frame": {"mode": "fill"}, "shake": [0.11, 0.5, 26], "flash": [0.11, 0.06, TEAL], "texts": []})
    fx("braam", t + 0.08, -4); fx("slam", t + 0.1, -5); fx("impact", t + 0.1, -6)
    vo("A-03", t + 0.75)
    t = add({"src": REEL, "t0": SLAM + 1.55, "dur": 1.0, "frame": {"mode": "zoom", "box": [200, 300, 640, 1138]}, "flash": [0, 0.04, TEAL],
             "texts": [txt("DROP RATE", 290, 96, FOAM), txt("0.001%", 430, 190, GOLD, slam=True)]})
    fx("whoosh", t - 0.1, -12); fx("impact", t + 0.02, -10)
    t = add({"src": LOGO, "t0": 0.45, "dur": 1.85, "frame": {"mode": "fill"}, "texts": LOGOTXT})
    fx("logo", t, -8); vo("A-04", t + 0.15)
    name = "A-which-one-is-yours"
else:
    def clip(d, t0, ln, box, name, score, line, col=RED, voat=0.3):
        t = add({"src": TMP + "/%s/f*.png" % d, "t0": t0, "dur": ln, "frame": {"mode": "zoom", "box": box}, "flash": [0, 0.05, "#FFFFFF"],
                 "texts": [txt(name, 250, 92 if len(name) > 13 else 120, FOAM, slam=True), txt(score, 1360, 230, col, slam=True, **{"from": voat})]})
        fx("whoosh", t - 0.12, -13); fx("slam", t + voat, -11); vo(line, t + voat)
        return t
    t = add({"src": TR + "shots/eye-open.mp4", "t0": 0.5, "dur": 1.0, "frame": {"mode": "fill"},
             "texts": [txt("RATING EVERY", 240, 120, FOAM), txt("BOSS 1-10", 380, 170, GOLD)]})
    fx("bubble", 0, -14); fx("impact", 0.38, -8); vo("B-00", 0.05)
    clip("atoll", 0.6, 1.2, [740, 90, 360, 630], "GRANDFATHER ATOLL", "6/10", "B-01", voat=0.45)
    clip("hourglass", 1.0, 1.6, [830, 80, 330, 640], "BARON HOURGLASS", "7/10", "B-02", voat=0.2)
    clip("beacon", 0.8, 1.1, [920, 0, 360, 640], "OLD BEACON", "8/10", "B-03", voat=0.35)
    clip("lev", 0.6, 1.1, [660, 10, 360, 640], "THE HORNED DEEP", "9/10", "B-04", col=GOLD, voat=0.3)
    clip("turtle", 0.6, 1.1, [330, 80, 340, 560], "THE DROWNED FORT", "9/10", "B-05", col=GOLD, voat=0.25)
    t = add({"src": TR + "shots/maw-rise.mp4", "t0": 1.0, "dur": 2.0, "frame": {"mode": "fill"}, "shake": [1.45, 0.5, 22],
             "texts": [txt("THE LANTERN MAW", 250, 100, TEAL, slam=True, **{"from": 1.45}), txt("??/10", 1360, 230, RED, slam=True, **{"from": 1.5})]})
    vo("B-06", t + 0.1); fx("bubble", t, -10); fx("roar", t + 1.3, -5); fx("braam", t + 1.42, -5)
    t = add({"src": TR + "shots/eye-open.mp4", "t0": 0.75, "dur": 0.75, "frame": {"mode": "fill"}, "shake": [0.2, 0.3, 14],
             "texts": [txt("RATE HIM", 230, 170, FOAM, slam=True), txt("1-10", 1360, 260, GOLD, slam=True)]})
    vo("B-07", t - 0.35); fx("impact", t + 0.25, -9)
    t = add({"src": LOGO, "t0": 0.45, "dur": 1.45, "frame": {"mode": "fill"}, "texts": LOGOTXT})
    fx("logo", t, -8); vo("B-08", t + 0.2)
    name = "B-rate-this-boss"

total = T
spec = {"size": [1080, 1920], "fps": 30, "tmp": TMP, "shots": shots}
sp = TMP + "/%s.json" % which; json.dump(spec, open(sp, "w"))
vid = TMP + "/%s-v.mp4" % which
subprocess.run(["python3", ROOT + "/tools/trailer/cut.py", sp, vid, "--sheet", OUT + "/%s-sheet.png" % name], check=True)
ins, flt = [], []
for k, (et, p, g, r) in enumerate(ev):
    ins += ["-i", p]; ms = int(et * 1000)
    pre = "asetrate=44100*%.4f,aresample=44100," % r if r != 1.0 else "aresample=44100,"
    flt.append("[%d:a]aformat=sample_rates=44100:channel_layouts=stereo,%svolume=%gdB,adelay=%d|%d[s%d]" % (k, pre, g, ms, ms, k))
mix = "".join("[s%d]" % k for k in range(len(ev))) + "amix=inputs=%d:normalize=0,apad,atrim=0:%.3f" % (len(ev), total)
if SIL: mix += ",volume=enable='between(t,%.3f,%.3f)':volume=0" % SIL
mix += ",alimiter=limit=0.89,loudnorm=I=-15:TP=-1.5:LRA=11[out]"
flt.append(mix)
aud = TMP + "/%s.wav" % which
subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", ";".join(flt), "-map", "[out]", "-ar", "44100", aud], check=True)
fin = OUT + "/%s.mp4" % name
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", aud, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", fin], check=True)
print(fin, "%.2f s" % total, [(round(e[0], 2), os.path.basename(e[1])) for e in ev if e[1].endswith("wav")])

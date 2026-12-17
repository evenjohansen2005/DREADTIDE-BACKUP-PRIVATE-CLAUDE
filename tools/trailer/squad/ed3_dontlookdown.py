#!/usr/bin/env python3
"""ed3 concept B: "DON'T LOOK DOWN" (brief 205), a 8 s horror micro video. Written 2026-12-16 by Opus 5.5 (editor ed3).
Footage: trailer/shots maw-rise.mp4 + eye-open.mp4 (1080x1920), logo L2. --check: SAFE, lists the inputs, renders nothing. Audio in SCR/au (ElevenLabs: River whisper, eleven_v3 [whispers]; calm sea, rumble, scare)."""
import json, subprocess, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from root import ROOT, SCRATCH  # PORTABLE (brief 314-T): was "/home/user/Ny mappe" and an old session scratchpad
SCR = os.path.join(SCRATCH, "ed3")
OUT = ROOT + "/docs/videos/squad/ed3"; SH = ROOT + "/docs/redesign/v3/fxkit/pages/trailer/shots/"
LOGO = ROOT + "/docs/redesign/v3/fxkit/pages/trailer/logo/L2/reveal-9x16.mp4"
SFX = ROOT + "/docs/videos/trailer/sfx/%s.mp3"; AU = SCR + "/au/%s"
if "--check" in sys.argv:  # SAFE (brief 314-T): print the inputs this script needs and whether they exist, render nothing
    for _k in ('SCR', 'OUT', 'SH', 'LOGO', 'SFX', 'AU'): _v = globals()[_k]; print(_k, _v, "OK" if os.path.exists(_v.split('%')[0].split('/f*')[0]) else "MISSING")
    sys.exit(0)
RED, FOAM, TEAL = "#FF2E63", "#E8FFF9", "#19D3C5"
BRIGHT = SCR + "/maw-bright.mp4"  # the calm opening is near-black on a phone: lift it
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SH + "maw-rise.mp4", "-vf", "eq=gamma=1.3:saturation=1.3", "-c:v", "libx264", "-crf", "14", BRIGHT], check=True)
def T(text, y, size, col, **k):
    d = {"text": text, "y": y, "size": size, "color": col, "outline": "#05070f", "ow": max(4, size // 12)}; d.update(k); return d
F = {"mode": "fill"}
shots = [
 {"src": SH + "eye-open.mp4", "t0": 1.0, "dur": 0.27, "frame": F, "shake": [0, 0.27, 14]},   # a flash-forward: the eye
 {"black": True, "dur": 0.13},
 {"src": BRIGHT, "t0": 0.3, "dur": 1.9, "speed": 0.63, "frame": F, "fade_in": 0.15,
  "texts": [T("DON'T LOOK DOWN.", 470, 140, FOAM, **{"from": 0.25})]},
 {"src": SH + "eye-open.mp4", "t0": 0.15, "dur": 1.5, "speed": 0.9, "frame": F,
  "texts": [T("DON'T LOOK DOWN.", 470, 140, FOAM, to=0.6)]},
 {"black": True, "dur": 0.35},
 {"src": SH + "maw-rise.mp4", "t0": 1.5, "dur": 1.0, "frame": F},
 {"src": SH + "maw-rise.mp4", "t0": 2.45, "dur": 1.3, "speed": 0.42, "frame": F, "flash": [0, 0.12, "#FFFFFF"], "shake": [0, 0.7, 30],
  "texts": [T("TOO LATE.", 380, 170, RED, slam=True)]},
 {"src": LOGO, "t0": 0, "dur": 1.5, "speed": 2.2, "frame": F,
  "texts": [T("COMING SOON", 1480, 92, FOAM, slam=True, **{"from": 0.35}), T("DISCORD IN BIO", 1590, 58, "#9aa4b8", **{"from": 0.7})]},
]
st = []; t = 0
for s in shots: st.append(t); t += round(s["dur"] * 30) / 30
spec = {"size": [1080, 1920], "fps": 30, "tmp": SCR, "shots": shots}
sp = SCR + "/b.json"; json.dump(spec, open(sp, "w")); vid = SCR + "/b-v.mp4"
if not os.environ.get("NORENDER"):
    subprocess.run(["python3", ROOT + "/tools/trailer/cut.py", sp, vid, "--sheet", OUT + "/B-dont-look-down-sheet.png"], check=True)
total = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vid]))
HIT = st[6]; SIL = st[4]
# (file, start, gain dB, extra filter)
ev = [(SFX % "glitch", 0.0, -6, ""), (SFX % "impact", 0.0, -8, ""),
      (AU % "b_calm.mp3", st[2], -6, ",afade=t=in:d=0.3,atrim=0:%.2f,afade=t=out:st=%.2f:d=0.3" % (SIL - st[2], SIL - st[2] - 0.3)),
      (AU % "b_whisper_river.wav", st[2] + 0.35, 5, ",aecho=0.8:0.6:60:0.25"),
      (AU % "b_rumble.mp3", st[3], -3, ",atrim=0:%.2f,afade=t=out:st=%.2f:d=0.15" % (SIL - st[3], SIL - st[3] - 0.15)),
      (AU % "b_rumble.mp3", st[5], -4, ",atrim=0:%.2f,afade=t=out:st=%.2f:d=0.12" % (HIT - st[5] - 0.12, HIT - st[5] - 0.25)),
      (AU % "b_scare.mp3", HIT, 2, ""), (SFX % "slam", HIT, -4, ""), (SFX % "impact", HIT, -4, ""),
      (SFX % "logo", st[7], -6, "")]
ins = []; flt = []
for k, (f, at, g, x) in enumerate(ev):
    ins += ["-i", f]; ms = int(at * 1000)
    flt.append("[%d:a]volume=%ddB%s,adelay=%d|%d[e%d]" % (k, g, x, ms, ms, k))
flt.append("".join("[e%d]" % k for k in range(len(ev))) + "amix=inputs=%d:normalize=0,apad,atrim=0:%.3f,alimiter=limit=0.89,loudnorm=I=-15:TP=-1.5:LRA=11[out]" % (len(ev), total))
aud = SCR + "/b.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", ";".join(flt), "-map", "[out]", "-ar", "44100", aud], check=True)
fin = OUT + "/B-dont-look-down.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", aud, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", fin], check=True)
print(fin, "%.2f s" % total, "starts", [round(x, 2) for x in st])

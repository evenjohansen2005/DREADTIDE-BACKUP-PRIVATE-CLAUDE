#!/usr/bin/env python3
"""ed4 (brief 205): A "GUESS THE RARITY" and B "THE SEA GAVE ME x26,000,000 LUCK".
Written 2026-12-16 by Opus 5.5 (video squad editor ed4). Usage: python3 build.py A|B
Voice lines are pre-made (ElevenLabs, trimmed) in the scratch vo/ folder; see SCRIPT-*.md for the texts.
"""
import json, subprocess, sys, os
ROOT = "/home/user/Ny mappe"
P = ROOT + "/docs/redesign/v3/fxkit/pages"
CAL = P + "/fight/lab/reveal4v2/films/reveal4v2-kraken-calamity.mp4"
BACK = P + "/trailer/shots/backdrop.mp4"; EYE = P + "/trailer/shots/eye-open.mp4"; MAW = P + "/trailer/shots/maw-rise.mp4"
REEL = P + "/trailer/weapons/reel-9x16.mp4"
LOGO = {"L2": P + "/trailer/logo/L2/reveal-9x16.mp4", "L3": P + "/trailer/logo/L3/reveal-9x16.mp4"}
SC = "/tmp/claude-0/s/856526756403/scratchpad/ed4"; VO = SC + "/vo/%s.wav"
OUT = ROOT + "/docs/videos/squad/ed4"
SFX = ROOT + "/docs/videos/trailer/sfx/%s.mp3"
GAIN = {"impact": -6, "slam": -8, "whoosh": -12, "tick": -14, "riser": -12, "glitch": -12, "drone": -16, "logo": -6}
TEAL, GOLD, RED, FOAM, GREEN = "#19D3C5", "#FFD23C", "#FF2E63", "#E8FFF9", "#7CF07A"
Z = {"mode": "zoom", "box": [508, 80, 264, 470]}  # the chest, 4x, labels and the film's own number left out
FILL = {"mode": "fill"}
BAND = {"mode": "bands", "y": 860, "zoom": 1.35, "cx": 640, "bg": "video", "bgsrc": BACK, "bgoffset": 40, "tint": "#19D3C5", "tint_a": 0.3}  # owner entry 206: gameplay bigger, backdrop reacts

def T(t, y, size, col, **k):
    x = {"text": t, "y": y, "size": size, "color": col, "outline": "#05070f", "ow": max(6, size // 12)}; x.update(k); return x
def count(lo, hi, col, dur, y=1420, size=170, **k):
    return T("", y, size, col, slam=True, count=[lo, hi], count_dur=dur, **k)
def S(src, t0, dur, frame, texts=(), **k):
    s = {"src": src, "t0": t0, "dur": dur, "frame": frame, "texts": list(texts)}; s.update(k); return s
def still(t, name, dim=0.45):
    p = SC + "/" + name + ".png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", CAL, "-frames:v", "1", "-vf", "eq=brightness=-%.2f:saturation=0.35" % (dim * 0.5), p], check=True)
    return p
def logo(which, dur=1.5, discord=True):
    tx = [T("COMING SOON", 1480, 84, FOAM, **{"from": 0.25, "slam": True})]
    if discord: tx.append(T("DISCORD IN BIO", 1585, 58, "#9aa4b8", **{"from": 0.5}))
    return S(LOGO[which], 1.65, dur, FILL, tx, sfx=["logo"])

def concept_A():
    def BA(tint, ta=0.28): return {"mode": "bands", "y": 860, "zoom": 1.4, "cx": 640, "bg": "video", "bgsrc": BACK, "bgoffset": 73, "tint": tint, "tint_a": ta}
    top = lambda: T("GUESS THE RARITY", 330, 110, FOAM)
    tiers = [(7.6, "#8a94a8"), (8.7, "#2E9E4F"), (10.1, "#2E6FD8"), (11.6, "#8A3FE0")]
    sh = [S(CAL, 3.0, 1.4, {"mode": "zoom", "box": [508, 40, 264, 470]}, [T("?", 560, 520, GOLD, slam=True), T("GUESS BEFORE", 1290, 130, FOAM, slam=True), T("IT STOPS", 1420, 130, FOAM, slam=True)],
            shake=[0, 1.4, 14], sfx=["whoosh", "tick@0.35", "tick@0.7", "tick@1.05"], vo="a1@0.05"),
          S(CAL, 5.55, 0.55, BA(GREEN, 0.2), [top(), T("LUCK!", 1420, 130, GREEN, slam=True)], shake=[0.05, 0.3, 14], flash=[0, 0.06, FOAM], pulse=[[0, 0.4, 0.8]], sfx=["impact"])]
    for t0, col in tiers:
        sh.append(S(CAL, t0, 0.3, BA(col), [top(), T("???", 1420, 150, GOLD)], flash=[0, 0.05, "#FFFFFF"], pulse=[[0, 0.25, 0.6]], sfx=["tick"]))
    sh.append(S(CAL, 12.55, 0.3, {"mode": "zoom", "box": [470, 60, 340, 604]}, [], shake=[0, 0.3, 10], sfx=["whoosh"]))
    sh.append(S(CAL, 13.1, 0.4, BA(GOLD), [top(), T("???", 1420, 150, GOLD)], flash=[0, 0.06, "#FFFFFF"], pulse=[[0, 0.35, 0.9]], sfx=["impact"]))
    sh.append(S(CAL, 16.95, 0.65, BA(RED, 0.35), [top(), T("MYTHICAL?!", 1420, 140, RED, slam=True)], shake=[0, 0.4, 16], flash=[0, 0.07, "#FFFFFF"], pulse=[[0, 0.5, 1.0]], sfx=["slam"]))
    fr = still(17.9, "freezeA")
    sh.append(S(fr, 0, 0.9, BA(RED, 0.45), [T("COMMENT", 780, 230, FOAM, slam=True), T("YOUR GUESS", 980, 180, GOLD, slam=True), T("IT'S NOT OVER", 1420, 110, FOAM, **{"from": 0.3})], sfx=["glitch"], vo="a2"))
    sh.append(S(CAL, 24.45, 0.55, Z, [], speed=1.8, sfx=["whoosh", "riser@-0.2"]))
    sh.append(S(CAL, 23.1, 0.4, Z, []))  # the black heartbeat: silence before the hit
    sh.append(S(CAL, 28.45, 1.1, BA(TEAL, 0.35), [T("BEYOND MYTHICAL", 330, 110, TEAL, slam=True), T("CALAMITY", 1430, 170, TEAL, slam=True)], shake=[0, 0.5, 22], flash=[0, 0.08, FOAM], pulse=[[0, 0.6, 1.2]], sfx=["impact", "slam"], vo="a3@0.3"))
    sh.append(S(CAL, 32.4, 0.75, BA(TEAL, 0.35), [T("BEYOND MYTHICAL", 330, 110, TEAL), T("IT KEEPS GOING", 1430, 120, FOAM, slam=True)], pulse=[[0.3, 0.3, 0.7]], sfx=["glitch"]))
    sh.append(S(CAL, 33.85, 0.75, BA(GOLD, 0.3), [count(9200000, 26021529, GOLD, 0.25, y=330, size=170), T("1 IN 80,000", 1430, 120, FOAM, **{"from": 0.3, "slam": True})],
                shake=[0, 0.5, 24], flash=[0, 0.08, "#FFFFFF"], pulse=[[0, 0.6, 1.4]], sfx=["slam", "impact"], vo="a4@0.5"))
    sh.append(logo("L3"))
    return sh

def concept_B():
    sh = [S(EYE, 0.40, 1.1, FILL, [T("THE SEA GAVE ME", 300, 120, FOAM, slam=True), count(1, 36366, GOLD, 1.0, y=1450, size=180)],
            flash=[0.38, 0.12, "#FF7A1A"], shake=[0.38, 0.4, 10], sfx=["drone", "riser@0.1"], vo="b1@0.1"),
          S(MAW, 1.55, 1.45, FILL, [T("THE SEA GAVE ME", 300, 120, FOAM), count(36366, 3252691, GOLD, 1.3, y=1450, size=180)],
            flash=[0.75, 0.1, "#FF7A1A"], shake=[0.75, 0.4, 14], sfx=["impact@0.75", "tick@1.1"]),
          S(CAL, 23.1, 0.4, Z, [T("x3,252,691", 1450, 140, "#5a6478")]),  # silence
          S(CAL, 28.45, 1.0, dict(BAND, tint=TEAL, tint_a=0.35, bgoffset=0), [T("THE SEA GAVE ME", 330, 120, FOAM), T("CALAMITY", 1430, 170, TEAL, slam=True)], shake=[0, 0.5, 22], flash=[0, 0.08, FOAM], pulse=[[0, 0.6, 1.2]], sfx=["impact", "slam"]),
          S(REEL, 6.95, 1.3, FILL, [count(9200000, 26021529, GOLD, 0.25, y=1200, size=170, **{"from": 0.25})], shake=[0.25, 0.5, 26], flash=[0.25, 0.08, "#FFFFFF"], sfx=["whoosh", "slam@0.25", "impact@0.25"]),
          S(CAL, 41.5, 1.5, BAND, [T("THE SEA GAVE ME", 330, 120, FOAM), T("I WAS FISHING.", 1380, 120, FOAM, **{"from": 0.15, "slam": True})], vo="b2@0.15", pulse=[[0.0, 0.5, 0.8]]),
          dict(logo("L2"), vo="b3@0.05")]
    return sh

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))

def build(name, shots):
    spec = {"size": [1080, 1920], "fps": 30, "tmp": SC, "shots": shots}
    sp = SC + "/%s.json" % name; json.dump(spec, open(sp, "w"), indent=1)
    vid = SC + "/%s-v.mp4" % name
    subprocess.run(["python3", ROOT + "/tools/trailer/cut.py", sp, vid, "--sheet", OUT + "/%s-sheet.png" % name], check=True)
    total = dur(vid)
    ins, flt, labels = [], [], []
    t = 0.0; n = 0
    for s in shots:
        evs = [("s", e) for e in s.get("sfx", [])] + ([("v", s["vo"])] if s.get("vo") else [])
        for kind, e in evs:
            nm, _, off = e.partition("@"); et = max(0.0, t + (float(off) if off else 0.0)); ms = int(et * 1000)
            if kind == "s":
                ins += ["-i", SFX % nm]; flt.append("[%d:a]volume=%ddB,adelay=%d|%d[x%d]" % (n, GAIN[nm], ms, ms, n))
            else:
                ins += ["-i", VO % nm]; flt.append("[%d:a]aformat=channel_layouts=stereo,volume=3dB,adelay=%d|%d[x%d]" % (n, ms, ms, n))
            labels.append("[x%d]" % n); n += 1
        t += round(s["dur"] * 30) / 30.0
    flt.append("".join(labels) + "amix=inputs=%d:normalize=0,apad,atrim=0:%.3f,alimiter=limit=0.89,loudnorm=I=-15:TP=-1.5:LRA=11[out]" % (n, total))
    aud = SC + "/%s.wav" % name
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", ";".join(flt), "-map", "[out]", "-ar", "44100", aud], check=True)
    fin = OUT + "/%s.mp4" % name
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", aud, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", fin], check=True)
    print(fin, "%.2f s" % total)

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    w = sys.argv[1]
    if w == "A": build("A-guess-the-rarity", concept_A())
    else: build("B-the-sea-gave-me", concept_B())

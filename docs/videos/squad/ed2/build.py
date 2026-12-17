#!/usr/bin/env python3
"""ed2 (video squad, brief 205): TESTING YOUR ROBLOX GAME IDEAS #1 and #2.
Written 2026-12-16 by Opus 5.5. Usage: python3 build.py [A|B ...]
Voice lines (Dave, eleven_v3, silence-trimmed) are expected in SCR/vo/<id>.wav (made with curl, see SCRIPT-*.md).
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = "/home/user/Ny mappe"
PG = ROOT + "/docs/redesign/v3/fxkit/pages"
OUT = ROOT + "/docs/videos/squad/ed2"
SCR = "/tmp/claude-0/s/856526756403/scratchpad/ed2"
FILM = PG + "/fight/lab/reveal4v2/films/reveal4v2-kraken-calamity.mp4"
BACK = PG + "/trailer/shots/backdrop.mp4"
MAW = PG + "/trailer/shots/maw-rise.mp4"
EYE = PG + "/trailer/shots/eye-open.mp4"
L2 = PG + "/trailer/logo/L2/reveal-9x16.mp4"
L3 = PG + "/trailer/logo/L3/reveal-9x16.mp4"
SFX = ROOT + "/docs/videos/trailer/sfx/%s.mp3"
GAIN = {"impact": -6, "slam": -8, "whoosh": -12, "tick": -14, "riser": -12, "glitch": -14, "drone": -16, "logo": -6}
GOLD, RED, TEAL, FOAM, GREEN = "#FFD23C", "#FF4D6D", "#3CF0D8", "#EAF6FF", "#7CFF6B"
BAND = {"mode": "bands", "y": 860, "zoom": 1.35, "bg": "video", "bgsrc": BACK, "bgoffset": -43, "tint_a": 0.2}  # band 450-1270; Maw eye opens on the CALAMITY hit (~7.3 s)

def band(tint, **k):
    return dict(BAND, tint=tint, **k)


def card(user, text, likes, path, sub="Reply to %s's comment"):
    """A TikTok-style comment card (white, rounded, avatar, name, text, heart) as RGBA png."""
    S = 2  # draw at 2x then downscale for smooth edges
    W, H = 900 * S, 250 * S
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((8 * S, 14 * S, W - 2 * S, H - 2 * S), 34 * S, fill=(0, 0, 0, 90))  # shadow
    d.rounded_rectangle((0, 0, W - 10 * S, H - 16 * S), 34 * S, fill=(255, 255, 255, 255))
    # avatar: a made-up cartoon (orange circle, pixel eyes)
    cx, cy, r = 92 * S, 112 * S, 52 * S
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 140, 60, 255))
    d.ellipse((cx - r + 10 * S, cy - r + 10 * S, cx + r - 10 * S, cy + r - 10 * S), fill=(255, 176, 90, 255))
    for ex in (-18, 14):
        d.rectangle((cx + ex * S, cy - 10 * S, cx + (ex + 8) * S, cy + 4 * S), fill=(30, 20, 30, 255))
    d.rectangle((cx - 12 * S, cy + 18 * S, cx + 14 * S, cy + 24 * S), fill=(30, 20, 30, 255))
    fb = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
    fs = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
    fsub = ImageFont.truetype(fs, 26 * S); fu = ImageFont.truetype(fb, 30 * S); ft = ImageFont.truetype(fb, 40 * S)
    x = 168 * S
    d.text((x, 34 * S), sub % user, font=fsub, fill=(140, 140, 150, 255))
    # wrap text to width
    words = text.split(); lines = [""]
    for w in words:
        t = (lines[-1] + " " + w).strip()
        if d.textlength(t, font=ft) > 600 * S: lines.append(w)
        else: lines[-1] = t
    y = 78 * S
    for ln in lines[:2]:
        d.text((x, y), ln, font=ft, fill=(22, 22, 28, 255)); y += 52 * S
    # heart on the right (no like count: we never show fake engagement numbers)
    hx, hy = W - 92 * S, 112 * S
    d.ellipse((hx - 22 * S, hy - 14 * S, hx + 2 * S, hy + 10 * S), fill=(254, 44, 85, 255))
    d.ellipse((hx - 2 * S, hy - 14 * S, hx + 22 * S, hy + 10 * S), fill=(254, 44, 85, 255))
    d.polygon([(hx - 22 * S, hy + 2 * S), (hx + 22 * S, hy + 2 * S), (hx, hy + 28 * S)], fill=(254, 44, 85, 255))
    im.resize((W // S, H // S), Image.LANCZOS).save(path)


def T(text, y, size=110, color=FOAM, **k):
    t = {"text": text, "y": y, "size": size, "color": color, "outline": "#05070f", "ow": max(6, size // 12)}
    t.update(k); return t


def count(lo, hi, color, dur, y=1400, size=170):
    return {"text": "", "count": [lo, hi], "count_dur": dur, "y": y, "size": size, "color": color, "outline": "#05070f", "ow": 12, "slam": True}


def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))


def build(name, shots, voice, overlays, logo_last):
    spec = {"size": [1080, 1920], "fps": 30, "tmp": SCR, "shots": shots}
    sp = SCR + "/%s.json" % name; json.dump(spec, open(sp, "w"), indent=1)
    raw = SCR + "/%s-v.mp4" % name
    subprocess.run(["python3", ROOT + "/tools/trailer/cut.py", sp, raw, "--sheet", SCR + "/%s-sheet0.png" % name], check=True)
    total = dur(raw)
    # comment-card overlays: pop in (slide up 40 px over 0.12 s), hold, cut out
    vin = ["-i", raw]; vf = []; last = "0:v"
    for i, (png, x, y, t0, t1) in enumerate(overlays):
        vin += ["-loop", "1", "-i", png]
        vf.append("[%s][%d:v]overlay=x=%d:y='%d+max(0,40*(1-(t-%.3f)/0.12))':enable='between(t,%.3f,%.3f)'[o%d]" % (last, i + 1, x, y, t0, t0, t1, i))
        last = "o%d" % i
    vid = SCR + "/%s-ov.mp4" % name
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + vin + ["-filter_complex", ";".join(vf), "-map", "[%s]" % last, "-t", "%.3f" % total,
                    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", vid], check=True)
    # sheet from the final picture
    sheet = OUT + "/%s-sheet.png" % name
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-vf", "fps=4,scale=180:320,tile=12x%d" % (int(total * 4) // 12 + 1), "-frames:v", "1", sheet], check=True)
    # audio: voice lines + sfx
    ins = []; flt = []; n = 0
    for vid_id, t, tempo in voice:
        ins += ["-i", SCR + "/vo/%s.wav" % vid_id]; ms = int(t * 1000)
        af = ("atempo=%.3f," % tempo if tempo != 1 else "") + "volume=2dB,adelay=%d|%d" % (ms, ms)
        flt.append("[%d:a]%s[v%d]" % (n, af, n)); n += 1
    nv = n; ev = []; tt = 0.0
    for s in shots:
        for e in s.get("sfx", []):
            nm, _, off = e.partition("@"); ev.append((max(0.0, tt + (float(off) if off else 0.0)), nm))
        tt += round(s["dur"] * 30) / 30.0
    for et, nm in ev:
        ins += ["-i", SFX % nm]; ms = int(et * 1000)
        flt.append("[%d:a]volume=%ddB,adelay=%d|%d[s%d]" % (n, GAIN[nm], ms, ms, n)); n += 1
    flt.append("".join("[v%d]" % i for i in range(nv)) + "amix=inputs=%d:normalize=0,aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[vo][vok]" % nv)
    flt.append("".join("[s%d]" % i for i in range(nv, n)) + "amix=inputs=%d:normalize=0,volume=-3dB,aformat=sample_rates=44100:channel_layouts=stereo[fx]" % (n - nv))
    flt.append("[fx][vok]sidechaincompress=threshold=0.05:ratio=4:attack=5:release=200[fxd]")
    flt.append("[fxd][vo]amix=inputs=2:normalize=0,apad,atrim=0:%.3f,alimiter=limit=0.85,loudnorm=I=-15:TP=-1.5:LRA=11[out]" % total)
    aud = SCR + "/%s.wav" % name
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + ins + ["-filter_complex", ";".join(flt), "-map", "[out]", "-ar", "44100", aud], check=True)
    fin = OUT + "/%s.mp4" % name
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", aud, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", fin], check=True)
    print(fin, "%.2f s" % total, "sfx", ev)


def A():
    c = SCR + "/card-a.png"
    card("xX_bilge_rat_9000_Xx", "make a chest that never stops upgrading", "", c)
    title = [T("TESTING YOUR", 250, 104, GOLD), T("ROBLOX GAME IDEAS #1", 352, 104, GOLD)]
    shots = [
        # 0 hook: the Kraken's Chest erupts out of the deck, tentacles; series title + comment card
        dict(src=FILM, t0=2.2, dur=2.3, frame=band("#8a2be2"), texts=title, pulse=[[0, 0.4, 0.8]], sfx=["whoosh"], flash=[0, 0.06, "#ffffff"]),
        # 1 luck climbs
        dict(src=FILM, t0=5.0, dur=0.8, speed=1.4, frame=band(GREEN), pulse=[[0.45, 0.35, 0.9]], texts=title[:0] + [T("LUCK", 1320, 80, GREEN), count(1, 36366, GREEN, 0.5, y=1420)], sfx=["tick", "impact"], shake=[0.45, 0.3, 10]),
        # 2 COMMON..LEGENDARY, fast
        dict(src=FILM, t0=7.5, dur=1.4, speed=3.6, frame=band(GOLD, tint_a=0.25), pulse=[[0, 0.3, 0.5], [0.45, 0.3, 0.5], [0.9, 0.3, 0.7]], texts=[T("UPGRADE.", 1400, 140, FOAM, slam=True)], sfx=["tick", "tick@0.45", "tick@0.9", "riser@0.3"]),
        # 3 face smash
        dict(src=FILM, t0=12.75, dur=0.3, frame={"mode": "crop", "cx": 640, "w": 405}, flash=[0, 0.05, "#ffffff"], sfx=["slam"]),
        # 3b LEGENDARY slam
        dict(src=FILM, t0=13.15, dur=0.4, frame=band(GOLD, tint_a=0.35), pulse=[[0, 0.4, 1.2]], shake=[0, 0.3, 14], sfx=["impact"]),
        # 4 MYTHICAL
        dict(src=FILM, t0=17.0, dur=1.2, speed=1.4, frame=band(RED, tint_a=0.3), pulse=[[0, 0.5, 1.0]], texts=[count(36366, 102859, RED, 0.6)], shake=[0, 0.35, 14], flash=[0, 0.06, RED], sfx=["impact"]),
        # 5 the red dot in the dark
        dict(src=FILM, t0=23.0, dur=0.4, frame=band("#300008", tint_a=0.5), sfx=["drone"]),
        # 6 vortex
        dict(src=FILM, t0=24.5, dur=0.8, speed=2.0, frame={"mode": "crop", "cx": 640, "w": 405}, sfx=["whoosh"]),
        # 7 silence
        dict(black=True, dur=0.25),
        # 8 CALAMITY
        dict(src=FILM, t0=28.45, dur=1.2, frame=band(TEAL, tint_a=0.3), pulse=[[0, 0.6, 1.4]], texts=[T("STILL GOING.", 330, 120, FOAM, slam=True, **{"from": 0.5}), count(102859, 3252691, TEAL, 0.6)], shake=[0, 0.5, 22], flash=[0, 0.08, "#ffffff"], sfx=["impact", "slam"]),
        # 9 THE GREAT WAVE: 26 million
        dict(src=FILM, t0=32.0, dur=1.6, speed=1.25, frame=band(TEAL, tint_a=0.25), pulse=[[0, 0.3, 0.5], [1.0, 0.6, 1.5]], texts=[T("WHAT.", 330, 150, GOLD, slam=True, **{"from": 1.0}), count(3252691, 26021529, GOLD, 1.0, size=180)], shake=[1.0, 0.5, 24], flash=[1.0, 0.08, "#ffffff"], sfx=["glitch", "slam@1.0", "impact@1.0"]),
        # 10 the ask
        dict(src=FILM, t0=41.0, dur=1.75, frame=band(GOLD, tint_a=0.15), texts=[T("NEVER STOPS.", 330, 120, GOLD), T("COMMENT THE", 1380, 110, FOAM, **{"from": 0.35}), T("NEXT IDEA", 1490, 130, GOLD, slam=True, **{"from": 0.35})]),
        # 11 logo
        dict(src=L3, t0=0.8, dur=1.0, frame={"mode": "fill"}, texts=[T("COMING SOON", 1480, 84, FOAM), T("DISCORD IN BIO", 1590, 58, "#9aa4b8")], sfx=["logo"]),
    ]
    voice = [("a0", 0.12, 1.0), ("a1", 2.95, 1.0), ("a2", 5.15, 1.0), ("a3", 6.55, 1.0), ("a4", 9.15, 1.0), ("a5", 11.0, 1.0), ("a6", 12.5, 1.0)]
    build("ep1-chest-never-stops", shots, voice, [(c, 95, 1290, 0.0, 2.3)], L3)


def B():
    c = SCR + "/card-b.png"
    card("squidlord.exe", "add a boss bigger than the screen", "", c)
    title = [T("TESTING YOUR", 250, 104, GOLD), T("ROBLOX GAME IDEAS #2", 352, 104, GOLD)]
    shots = [
        # 0 hook: the Lantern Maw's eye glowing open (slow-mo), title + comment card
        dict(src=MAW, t0=2.38, dur=2.2, speed=0.27, frame={"mode": "fill"}, texts=title, flash=[0.4, 0.08, "#ff6a3c"], shake=[0.4, 0.6, 10], sfx=["drone", "whoosh", "impact@0.4"]),
        # 1 it rises beside the tiny ship
        dict(src=MAW, t0=1.1, dur=1.9, frame={"mode": "fill"}, texts=[T("ADDED.", 300, 140, FOAM, slam=True, **{"from": 1.2})], shake=[1.35, 0.5, 20], flash=[1.35, 0.08, "#ff6a3c"], sfx=["riser", "impact@1.35"]),
        # 2 silence
        dict(black=True, dur=0.3),
        # 3 the eye opens
        dict(src=EYE, t0=0.2, dur=1.3, frame={"mode": "fill"}, shake=[0.55, 0.5, 26], flash=[0.55, 0.08, "#ffffff"], sfx=["slam@0.55", "impact@0.55"]),
        # 4 it is in our game: the deck fight under the monster
        dict(src=FILM, t0=0.0, dur=1.5, frame=band("#ff6a3c", tint_a=0.15, bgoffset=90), pulse=[[0, 0.4, 1.0]], texts=[T("IT'S IN", 250, 130, FOAM), T("THE GAME", 370, 150, GOLD, slam=True)], sfx=["glitch"]),
        # 5 the ask over the eye
        dict(src=EYE, t0=0.35, dur=1.15, frame={"mode": "fill"}, texts=[T("NEXT IDEA?", 1500, 160, GOLD, slam=True)], shake=[0.45, 0.4, 12], sfx=["tick", "impact@0.45"]),  # the eye blinks open again (no still hold)
        # 6 logo
        dict(src=L2, t0=1.3, dur=1.0, frame={"mode": "fill"}, texts=[T("COMING SOON", 1480, 84, FOAM), T("DISCORD IN BIO", 1590, 58, "#9aa4b8")], sfx=["logo"]),
    ]
    voice = [("b0", 0.1, 1.0), ("b1", 2.35, 1.3), ("b2", 5.25, 1.0), ("b3", 7.45, 1.0), ("b4", 8.5, 1.0)]
    build("ep2-boss-bigger-than-screen", shots, voice, [(c, 95, 1300, 0.0, 2.2)], L2)


if __name__ == "__main__":
    for a in (sys.argv[1:] or ["A", "B"]):
        {"A": A, "B": B}[a]()

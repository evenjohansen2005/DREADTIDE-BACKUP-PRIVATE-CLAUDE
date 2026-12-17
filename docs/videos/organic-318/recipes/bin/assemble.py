#!/usr/bin/env python3
"""assemble.py spec.json -> a silent 1080x1920 30 fps body mp4, whole-number nearest scaling only, text drawn in Jersey 25.
spec: {"out": "...mp4", "bg": "#0A1226",
 "shots": [{"dir": D, "a": first frame idx, "b": last idx (inclusive) | null = all, "step": 1.0, "k": 1|2|3, "cx": 640, "cy": 360, "y": null,
            "shake": [t0, len, px], "hold": 0, "flash": [t0, len, "#ffffff", alpha], "name": "s0"}],
 "texts": [{"text": "...", "t0": s, "t1": s, "y": 1700, "size": 110, "color": "#FFD23C", "slam": true, "x": 540}]}
k=1: the frames are already 1080x1920 (the vertical reveal). k=2/3: 1280x720 frames cropped to 540x720 / 360x640 and scaled 2x / 3x (NEAREST)."""
import json, os, sys, subprocess, random, glob
from PIL import Image, ImageDraw, ImageFont
S = json.load(open(sys.argv[1])); W, H = 1080, 1920
FONT = '/home/user/pirategame123/tools/trailer/jersey25.ttf'; _F = {}
def font(s):
    if s not in _F: _F[s] = ImageFont.truetype(FONT, s)
    return _F[s]
out = S['out']; tmp = out + '.frames'; subprocess.run(['rm', '-rf', tmp]); os.makedirs(tmp)
bg = Image.new('RGB', (W, H), S.get('bg', '#0A1226')); n = 0; rnd = random.Random(3); marks = []
def frames_of(sh):
    fs = sorted(glob.glob(os.path.join(sh['dir'], 'f*.png')))
    a = sh.get('a', 0); b = sh.get('b'); b = len(fs) - 1 if b is None else b
    st = float(sh.get('step', 1.0)); out = []; x = float(a)
    while round(x) <= b: out.append(fs[int(round(x))]); x += st
    return out + [out[-1]] * int(sh.get('hold', 0))
texts = S.get('texts', [])
for si, sh in enumerate(S['shots']):
    fl = frames_of(sh); marks.append([sh.get('name', 's%d' % si), round(n / 30, 3), len(fl)])
    k = sh.get('k', 1)
    for j, f in enumerate(fl):
        t = j / 30.0; im = Image.open(f).convert('RGB')
        dx = dy = 0
        if sh.get('shake'):
            s0, ln, px = sh['shake']
            if s0 <= t < s0 + ln: amp = px * (1 - (t - s0) / ln); dx = round(rnd.uniform(-amp, amp)); dy = round(rnd.uniform(-amp, amp))
        if k == 1:
            if im.size != (W, H): raise SystemExit('k=1 frame not 1080x1920: %s %s' % (f, im.size))
            fr = bg.copy(); fr.paste(im, (dx * 3, dy * 3)) if (dx or dy) else None
            if not (dx or dy): fr = im.copy()
        else:
            sw = W // k; sh_ = min(720, H // k); y = sh.get('y'); y = (H - k * sh_) // 2 if y is None else y
            fp = len(fl) - 1
            cx = sh.get('cx', 640); cy = sh.get('cy', 360)
            if 'cx2' in sh: cx = round(cx + (sh['cx2'] - cx) * j / max(1, fp))
            if 'cy2' in sh: cy = round(cy + (sh['cy2'] - cy) * j / max(1, fp))
            cx += dx; cy += dy
            x0 = max(0, min(1280 - sw, cx - sw // 2)); y0 = max(0, min(720 - sh_, cy - sh_ // 2))
            fr = bg.copy(); fr.paste(im.crop((x0, y0, x0 + sw, y0 + sh_)).resize((sw * k, sh_ * k), Image.NEAREST), (0, y))
        if sh.get('flash'):
            f0, fln, fc, fa = sh['flash']
            if f0 <= t < f0 + fln: fr = Image.blend(fr, Image.new('RGB', (W, H), fc), fa * (1 - (t - f0) / fln))
        T = n / 30.0; d = ImageDraw.Draw(fr)
        for tx in texts:
            if tx['t0'] <= T < tx['t1']:
                size = tx.get('size', 110)
                if tx.get('slam'):
                    age = T - tx['t0']
                    if age < 0.1: size = int(size * 1.35)
                    elif age < 0.17: size = int(size * 1.12)
                fnt = font(size); lines = tx['text'].split('\n'); lh = int(size * 0.95)
                y = tx.get('y', 1700) - lh * (len(lines) - 1) // 2
                if tx.get('box'):
                    ws = [d.textlength(l2, font=fnt) for l2 in lines]; bw = min(1040, max(ws) + 60); bh = lh * len(lines) + 30
                    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(ov).rectangle((tx.get('x', 540) - bw / 2, y - lh / 2 - 15, tx.get('x', 540) + bw / 2, y - lh / 2 - 15 + bh), fill=(5, 7, 15, 165))
                    fr = Image.alpha_composite(fr.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(fr)
                for ln in lines:
                    w = d.textlength(ln, font=fnt)
                    if w > tx.get('maxw', 1000):
                        fnt2 = font(int(size * tx.get('maxw', 1000) / w)); w = d.textlength(ln, font=fnt2)
                    else: fnt2 = fnt
                    ow = max(6, size // 11)
                    d.text((tx.get('x', 540) - w / 2, y), ln, font=fnt2, fill=tx.get('color', '#FFFFFF'), anchor='lm', stroke_width=ow, stroke_fill=tx.get('outline', '#05070f'))
                    y += lh
        fr.save(os.path.join(tmp, '%05d.png' % n), compress_level=1); n += 1
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(tmp, '%05d.png'), '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], check=True)
subprocess.run(['rm', '-rf', tmp])
json.dump({'frames': n, 'seconds': round(n / 30, 3), 'shots': marks}, open(out[:-4] + '-marks.json', 'w'), indent=1)
print(out, n, 'frames', round(n / 30, 2), 's'); [print(m) for m in marks]

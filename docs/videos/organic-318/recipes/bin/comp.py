#!/usr/bin/env python3
"""Pre-compose one 9:16 shot from a 1280x720 frame folder with WHOLE-NUMBER nearest scaling only.
comp.py OUT.mp4 FRAMEDIR START_FRAME NFRAMES --k 3 --cx 640 --cy 360 [--cx2 X --cy2 Y (linear pan, integer)] [--y 0 (screen top of picture)]
 [--h source height for k=2 bands] [--bg #0A1226] [--step 1 (frames per output frame: 2 = 2x speed)] [--shake start,len,px]
"""
import argparse, subprocess, os, random
a = argparse.ArgumentParser()
a.add_argument('out'); a.add_argument('dir'); a.add_argument('start', type=int); a.add_argument('n', type=int)
a.add_argument('--k', type=int, default=3); a.add_argument('--cx', type=int, default=640); a.add_argument('--cy', type=int, default=360)
a.add_argument('--cx2', type=int); a.add_argument('--cy2', type=int); a.add_argument('--h', type=int)
a.add_argument('--y', type=int); a.add_argument('--bg', default='#0A1226'); a.add_argument('--step', type=float, default=1.0)
a.add_argument('--shake', default=None); a.add_argument('--hold', type=int, default=0, help='repeat the last frame N times')
o = a.parse_args()
from PIL import Image
W, H = 1080, 1920
k = o.k; sw = W // k
sh = o.h if o.h else min(720, H // k)
if k * sh > H: sh = H // k
y = o.y if o.y is not None else (H - k * sh) // 2
tmp = o.out + '.d'; os.makedirs(tmp, exist_ok=True)
cx2 = o.cx2 if o.cx2 is not None else o.cx; cy2 = o.cy2 if o.cy2 is not None else o.cy
sk = [float(v) for v in o.shake.split(',')] if o.shake else None
rnd = random.Random(5)
bg = Image.new('RGB', (W, H), o.bg)
count = o.n
for i in range(count + o.hold):
    j = min(i, count - 1)
    src = o.start + int(round(j * o.step))
    im = Image.open(os.path.join(o.dir, 'f%05d.png' % src)).convert('RGB')
    f = j / max(1, count - 1)
    cx = round(o.cx + (cx2 - o.cx) * f); cy = round(o.cy + (cy2 - o.cy) * f)
    if sk:
        t = i / 30.0
        if sk[0] <= t < sk[0] + sk[1]:
            amp = sk[2] * (1 - (t - sk[0]) / sk[1]); cx += round(rnd.uniform(-amp, amp)); cy += round(rnd.uniform(-amp, amp))
    x0 = max(0, min(1280 - sw, cx - sw // 2)); y0 = max(0, min(720 - sh, cy - sh // 2))
    c = im.crop((x0, y0, x0 + sw, y0 + sh)).resize((sw * k, sh * k), Image.NEAREST)
    fr = bg.copy(); fr.paste(c, (0, y)); fr.save(os.path.join(tmp, '%05d.png' % i))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(tmp, '%05d.png'), '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', o.out], check=True)
subprocess.run(['rm', '-rf', tmp])
print(o.out, count + o.hold, 'frames', 'k', k, 'window', sw, sh, 'y', y)

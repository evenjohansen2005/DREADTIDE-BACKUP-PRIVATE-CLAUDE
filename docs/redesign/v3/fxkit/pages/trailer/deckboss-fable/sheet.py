# python3 sheet.py <framedir> <out.png> [stepMs=250] [tileW] : a film (f*.png at 30 fps) or stills (s<ms>.png) as one sheet, time under each tile
import sys, glob, os, re
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; step = int(sys.argv[3]) if len(sys.argv) > 3 else 250
fs = sorted(glob.glob(d + '/f*.png')); film = bool(fs)
if film: ts = list(range(0, round(len(fs) / 30 * 1000), step)); pick = [fs[min(len(fs) - 1, round(t * 30 / 1000))] for t in ts]
else: pick = sorted(glob.glob(d + '/s*.png')); ts = [int(re.search(r's(\d+)\.png', p).group(1)) for p in pick]
im0 = Image.open(pick[0]); vert = im0.height > im0.width
tw = int(sys.argv[4]) if len(sys.argv) > 4 else (270 if vert else 426); th = round(im0.height * tw / im0.width); cols = 6 if vert else 4; lab = 16; pad = 4
rows = (len(ts) + cols - 1) // cols
sh = Image.new('RGB', (cols * (tw + pad) + pad, rows * (th + lab + pad) + pad), (20, 20, 26)); dr = ImageDraw.Draw(sh)
for k, (t, p) in enumerate(zip(ts, pick)):
    im = Image.open(p).convert('RGB').resize((tw, th), Image.BILINEAR); x = pad + (k % cols) * (tw + pad); y = pad + (k // cols) * (th + lab + pad); sh.paste(im, (x, y)); dr.text((x + 2, y + th + 2), f'{t} ms', fill=(230, 230, 230))
sh.save(out); print(out, sh.size)

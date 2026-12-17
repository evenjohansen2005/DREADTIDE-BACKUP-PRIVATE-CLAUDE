#!/usr/bin/env python3
"""sheet.py: a contact sheet of frames with their time printed under each tile.
usage: sheet.py <frames_glob_or_dir> <out.png> [--every MS] [--fps 30] [--tw 270] [--cols 8] [--prefix f] [--t0 0]
Frames are taken every MS ms (default 250). Tiles are scaled with a box filter (a sheet is for looking, not for pixels)."""
import sys, glob, os, argparse
from PIL import Image, ImageDraw, ImageFont
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--every', type=float, default=250)
ap.add_argument('--fps', type=float, default=30); ap.add_argument('--tw', type=int, default=270); ap.add_argument('--cols', type=int, default=8)
ap.add_argument('--prefix', default='f'); ap.add_argument('--t0', type=float, default=0); ap.add_argument('--title', default='')
a = ap.parse_args()
fs = sorted(glob.glob(os.path.join(a.src, a.prefix + '[0-9]*.png'))) if os.path.isdir(a.src) else sorted(glob.glob(a.src))
step = 1000 / a.fps; idx = []; t = 0
while True:
    i = int(round(t / step))
    if i >= len(fs): break
    idx.append((i, t)); t += a.every
im0 = Image.open(fs[0]); W, H = im0.size; tw = a.tw; th = int(round(H * tw / W)); lab = 22; top = 34 if a.title else 0
rows = (len(idx) + a.cols - 1) // a.cols
S = Image.new('RGB', (a.cols * tw, top + rows * (th + lab)), (12, 12, 16)); d = ImageDraw.Draw(S)
try: F = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../../../../tools/trailer/jersey25.ttf'), 20)
except Exception: F = ImageFont.load_default()
if a.title: d.text((8, 6), a.title, fill=(255, 210, 60), font=F)
for k, (i, t) in enumerate(idx):
    im = Image.open(fs[i]).convert('RGB').resize((tw, th), Image.BOX); x = (k % a.cols) * tw; y = top + (k // a.cols) * (th + lab)
    S.paste(im, (x, y)); d.text((x + 4, y + th + 1), '%.2f s' % ((t + a.t0) / 1000), fill=(230, 230, 230), font=F)
S.save(a.out); print(a.out, len(idx), 'tiles')

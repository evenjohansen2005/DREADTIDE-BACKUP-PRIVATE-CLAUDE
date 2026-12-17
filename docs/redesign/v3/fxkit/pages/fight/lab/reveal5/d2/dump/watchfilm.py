#!/usr/bin/env python3
"""watch sheets from a 30 fps film: python3 dump/watchfilm.py <film_root> [paths]: one frame every 250 ms (the nearest film frame), labelled -> reveal5-watch-path<N>.png"""
import sys, os, glob, re
from PIL import Image, ImageDraw
root = sys.argv[1]; paths = sys.argv[2:] or list('1234567'); D = '/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/reveal5/d2/'
for p in paths:
    fs = glob.glob(os.path.join(root, 'p' + p, 'f*ms.png')); T = sorted((int(re.search(r'-(\d+)ms', f).group(1)), f) for f in fs)
    pick = []; t = 0
    while t <= T[-1][0]: pick.append(min(T, key=lambda q: abs(q[0] - t))); t += 250
    cols, sc = 10, 0.16; w, h = int(1280 * sc), int(720 * sc); rows = (len(pick) + cols - 1) // cols
    im = Image.new('RGB', (cols * w, rows * (h + 14) + 22), (12, 10, 20)); dr = ImageDraw.Draw(im); dr.text((6, 4), 'D2 THE BOLD path %s: one frame every 250 ms (from the 30 fps film)' % p, fill=(255, 220, 120))
    for i, (tt, f) in enumerate(pick):
        x, y = (i % cols) * w, 22 + (i // cols) * (h + 14); im.paste(Image.open(f).convert('RGB').resize((w, h), Image.BILINEAR), (x, y + 14)); dr.text((x + 3, y + 1), '%d ms' % tt, fill=(230, 230, 230))
    im.save(D + 'reveal5-watch-path%s.png' % p); print('path', p, len(pick), 'frames')

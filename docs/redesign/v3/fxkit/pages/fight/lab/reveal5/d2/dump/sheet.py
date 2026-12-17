#!/usr/bin/env python3
"""contact sheet: python3 sheet.py <dir> <out.png> [cols] [scale] [title]"""
import sys, glob, os, re
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4; sc = float(sys.argv[4]) if len(sys.argv) > 4 else 0.25
title = sys.argv[5] if len(sys.argv) > 5 else ''
fs = sorted(glob.glob(os.path.join(d, '*.png')))
w, h = int(1280 * sc), int(720 * sc); rows = (len(fs) + cols - 1) // cols; top = 22 if title else 0
im = Image.new('RGB', (cols * w, rows * (h + 14) + top), (12, 10, 20)); dr = ImageDraw.Draw(im)
if title: dr.text((6, 4), title, fill=(255, 220, 120))
for i, f in enumerate(fs):
    x, y = (i % cols) * w, top + (i // cols) * (h + 14)
    im.paste(Image.open(f).convert('RGB').resize((w, h), Image.NEAREST if sc >= 0.5 else Image.BILINEAR), (x, y + 14))
    m = re.search(r'-(\d+)ms', f); dr.text((x + 3, y + 1), (m.group(1) + ' ms') if m else os.path.basename(f), fill=(230, 230, 230))
im.save(out)

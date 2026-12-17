#!/usr/bin/env python3
"""Compose a watch sheet from tools/shoot.js watch output: python3 tools/watchsheet.py <tmpdir> <out.png> [cols] [thumbW]"""
import sys, json
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 10; tw = int(sys.argv[4]) if len(sys.argv) > 4 else 192
L = json.load(open(d + '/list.json')); th = tw * 9 // 16; lab = 14
marks = sorted(L['marks'].items(), key=lambda kv: kv[1])
rows = (len(L['files']) + cols - 1) // cols
sh = Image.new('RGB', (cols * tw, rows * (th + lab) + 30), (14, 12, 20)); dr = ImageDraw.Draw(sh)
dr.text((6, 8), 'D1 THE BLUEPRINT  path %s  %.1f s  one frame every 250 ms (time in ms; [mark] = the beat that starts at or before it)' % (L['path'], L['T'] / 1000), fill=(255, 230, 120))
for i, (f, t) in enumerate(L['files']):
    im = Image.open(f).convert('RGB').resize((tw, th), Image.LANCZOS); x = (i % cols) * tw; y = 30 + (i // cols) * (th + lab)
    sh.paste(im, (x, y + lab)); m = [k for k, v in marks if t - 250 < v <= t]
    dr.text((x + 2, y + 1), str(t) + (' [' + ','.join(m) + ']' if m else ''), fill=(255, 255, 0) if m else (170, 170, 190))
sh.save(out); print(out, sh.size)

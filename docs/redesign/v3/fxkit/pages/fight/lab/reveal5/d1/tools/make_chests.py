#!/usr/bin/env python3
"""D1: copy the round-2 chest ladders into art/chests/<TYPE>/ and recolour the planks for the two types that reuse a ladder.
Chest TYPE -> ladder (why in NOTES.md): REGULAR r2c, GOLD r2a, DIAMOND r2a (ice planks), RUBY r2b, DEEP-SEA r2b (abyss planks), KRAKEN r2d.
Seams (first row of the BODY; the lid is above it) were read by eye from 6x ruler sheets. Run from anywhere: python3 make_chests.py"""
import os, json, colorsys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SW = os.path.join(HERE, '../../../chestswarm')
OUT = os.path.join(HERE, '../art/chests')
SEAMS = {'r2a': [24, 24, 27, 28, 55, 60, 61], 'r2b': [20, 19, 21, 21, 42, 44, 51], 'r2c': [27, 29, 29, 50, 56, 64, 68], 'r2d': [18, 19, 21, 30, 35, 39, 40]}
TYPES = {'REGULAR': ('r2c', None), 'GOLD': ('r2a', None), 'DIAMOND': ('r2a', 'ice'), 'RUBY': ('r2b', 'ruby'), 'DEEPSEA': ('r2b', 'abyss'), 'KRAKEN': ('r2d', None)}
RAMPS = {'ice': ['#1A2E5A', '#2E5A9C', '#4C86C8', '#7CB4EC', '#B8E0FF', '#E8F8FF'],
         'abyss': ['#06161E', '#0A2A36', '#0E3E4A', '#145A62', '#1E7A7A', '#2E9A8E'],
         'ruby': ['#2A0610', '#4A0A1C', '#6E1028', '#921A34', '#B42840', '#D04050']}
def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def is_wood(r, g, b, thr=14):
    if not (r >= g >= b) or r == b: return False
    if max(r, g, b) > 200: return False
    if r - b < thr: return False
    return b / max(r, 1) > 0.14 and g / max(r, 1) < (0.86 if thr < 10 else 0.62)
def recol(im, ramp, thr=14):
    im = im.convert('RGBA'); px = im.load(); R = [hx(c) for c in RAMPS[ramp]]
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and is_wood(r, g, b, thr):
                L = (0.3 * r + 0.59 * g + 0.11 * b) / 160.0
                i = max(0, min(len(R) - 1, int(L * len(R))))
                px[x, y] = R[i] + (a,)
    return im
meta = {}
for T, (src, rc) in TYPES.items():
    os.makedirs(os.path.join(OUT, T), exist_ok=True); meta[T] = {'src': src, 'recolour': rc, 'rungs': []}
    for n in range(1, 8):
        im = Image.open(os.path.join(SW, src, 'ladder-%d.png' % n)).convert('RGBA')
        if rc: im = recol(im, rc, 5 if n == 1 else 14)
        im.save(os.path.join(OUT, T, 'ladder-%d.png' % n))
        meta[T]['rungs'].append({'w': im.width, 'h': im.height, 'seam': SEAMS[src][n - 1]})
    for f in ['c1-closed', 'c1-open', 'ladder-open-7']:
        im = Image.open(os.path.join(SW, src, f + '.png')).convert('RGBA')
        if rc: im = recol(im, rc)
        im.save(os.path.join(OUT, T, f + '.png'))
json.dump(meta, open(os.path.join(OUT, 'chests.json'), 'w'), indent=1)
# a check sheet
S = 3; rows = list(TYPES)
sheet = Image.new('RGB', (7 * 140 * S, len(rows) * 110 * S), (24, 20, 36))
for j, T in enumerate(rows):
    for n in range(1, 8):
        im = Image.open(os.path.join(OUT, T, 'ladder-%d.png' % n)); big = im.resize((im.width * S, im.height * S), Image.NEAREST)
        sheet.paste(big, ((n - 1) * 140 * S + 6, j * 110 * S + (110 * S - big.height) - 6), big)
sheet.save('/tmp/claude-0/s/856526756403/scratchpad/d1/chests-types.png'); print('ok', sheet.size)

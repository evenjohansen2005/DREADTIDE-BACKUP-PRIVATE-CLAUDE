# Upgrade icons as SVG path data on a 100x100 grid: ('F', d) filled (even-odd), ('S', d, width) stroked with round caps.
import json, math, re
from PIL import Image, ImageDraw, ImageChops, ImageFont
K = 0.5523
def n(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def poly(pts): return 'M' + ' L'.join(n(x) + ' ' + n(y) for x, y in pts) + ' Z'
def rect(x0, y0, x1, y1): return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
def circ(cx, cy, r, ry=None):
    ry = ry or r; k, ky = K * r, K * ry
    return 'M%s %s C%s %s %s %s %s %s C%s %s %s %s %s %s C%s %s %s %s %s %s C%s %s %s %s %s %s Z' % tuple(n(v) for v in (
        cx + r, cy, cx + r, cy + ky, cx + k, cy + ry, cx, cy + ry, cx - k, cy + ry, cx - r, cy + ky, cx - r, cy,
        cx - r, cy - ky, cx - k, cy - ry, cx, cy - ry, cx + k, cy - ry, cx + r, cy - ky, cx + r, cy))
def rot(pts, deg, cx=50, cy=50):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for x, y in pts]
def sword_parts(scale=1.0):
    return [[(50, 3), (58, 16), (56, 66), (44, 66), (42, 16)], [(24, 66), (76, 66), (76, 74), (24, 74)], [(46, 74), (54, 74), (54, 90), (46, 90)], [(45, 90), (55, 90), (57, 96), (50, 99), (43, 96)]]
def star(cx, cy, R, r, points=8, phase=-90):
    return poly([(cx + (R if i % 2 == 0 else r) * math.cos(math.radians(phase + i * 180 / points)), cy + (R if i % 2 == 0 else r) * math.sin(math.radians(phase + i * 180 / points))) for i in range(points * 2)])
def plus(cx, cy, r, t):
    return poly([(cx - t, cy - r), (cx + t, cy - r), (cx + t, cy - t), (cx + r, cy - t), (cx + r, cy + t), (cx + t, cy + t), (cx + t, cy + r), (cx - t, cy + r), (cx - t, cy + t), (cx - r, cy + t), (cx - r, cy - t), (cx - t, cy - t)])
def slots(k):
    # a grid of skill slots; the last one is the new slot, marked with a plus
    cols = 2 if k == 4 else 3; rows = 2; s = 100.0 / cols if cols == 3 else 46; gap = 6; out = []
    w = (100 - gap * (cols - 1)) / cols; h = min(w, (100 - gap) / 2); top = (100 - (2 * h + gap)) / 2
    for i in range(k):
        r, c = divmod(i, cols); n_in_row = cols if r == 0 or k - cols == cols else k - cols
        off = (100 - (n_in_row * w + (n_in_row - 1) * gap)) / 2 if r == 1 else 0
        x0 = off + c * (w + gap); y0 = top + r * (h + gap); x1, y1 = x0 + w, y0 + h; t = w * .16
        out.append(rect(x0, y0, x1, y1))
        if i < k - 1: out.append(rect(x0 + t, y0 + t, x1 - t, y1 - t)); out.append(rect(x0 + 2.2 * t, y0 + 2.2 * t, x1 - 2.2 * t, y1 - 2.2 * t))
        else: out.append(plus((x0 + x1) / 2, (y0 + y1) / 2, h * .32, h * .1))
    return ' '.join(out)
HEART = 'M50 92 C20 68 6 50 6 31 C6 15 18 6 30 6 C40 6 47 12 50 21 C53 12 60 6 70 6 C82 6 94 15 94 31 C94 50 80 68 50 92 Z'
SHIELD = 'M50 4 L88 16 L88 46 C88 70 72 86 50 96 C28 86 12 70 12 46 L12 16 Z'
FLAME = 'M50 4 C57 24 78 36 78 62 C78 82 65 96 50 96 C35 96 22 82 22 62 C22 48 30 40 37 29 C39 41 45 45 48 39 C51 31 46 16 50 4 Z'
BOOK = 'M47 22 C35 14 20 14 6 20 L6 80 C20 74 35 74 47 82 Z M53 22 C65 14 80 14 94 20 L94 80 C80 74 65 74 53 82 Z'
COINS = ' '.join([circ(50, 22, 30, 10), 'M20 22 L20 34 C20 40 34 44 50 44 C66 44 80 40 80 34 L80 22 C80 28 66 32 50 32 C34 32 20 28 20 22 Z', 'M20 40 L20 52 C20 58 34 62 50 62 C66 62 80 58 80 52 L80 40 C80 46 66 50 50 50 C34 50 20 46 20 40 Z', 'M20 58 L20 70 C20 76 34 80 50 80 C66 80 80 76 80 70 L80 58 C80 64 66 68 50 68 C34 68 20 64 20 58 Z', 'M20 76 L20 86 C20 92 34 96 50 96 C66 96 80 92 80 86 L80 76 C80 82 66 86 50 86 C34 86 20 82 20 76 Z'])
G = {
 'sword':   [('F', ' '.join(poly(p) for p in sword_parts()))],
 'heart':   [('F', HEART)],
 'target':  [('F', circ(50, 50, 40) + ' ' + circ(50, 50, 30) + ' ' + circ(50, 50, 9) + ' ' + rect(47, 0, 53, 16) + ' ' + rect(47, 84, 53, 100) + ' ' + rect(0, 47, 16, 53) + ' ' + rect(84, 47, 100, 53))],
 'wind':    [('S', 'M8 30 L58 30 C76 30 78 10 62 10 M8 52 L78 52 C96 52 96 74 80 74 M8 74 L50 74 C64 74 66 90 54 92', 9)],
 'shield':  [('F', SHIELD)],
 'chev':    [('F', poly([(10, 14), (44, 50), (10, 86), (28, 86), (62, 50), (28, 14)]) + ' ' + poly([(46, 14), (80, 50), (46, 86), (64, 86), (98, 50), (64, 14)]))],
 'dumb':    [('F', rect(4, 26, 20, 74) + ' ' + rect(20, 35, 29, 65) + ' ' + rect(29, 45, 71, 55) + ' ' + rect(71, 35, 80, 65) + ' ' + rect(80, 26, 96, 74))],
 'book':    [('F', BOOK)],
 'flame':   [('F', FLAME)],
 'coins':   [('F', COINS)],
 'hook':    [('S', 'M58 14 L58 58 C58 80 42 92 28 86 C18 82 14 70 18 60 L32 66', 9), ('F', circ(58, 9, 8) + ' ' + circ(58, 9, 3.5))],
 'fish':    [('F', 'M6 50 C22 22 60 22 76 50 C60 78 22 78 6 50 Z M72 50 L96 28 L96 72 Z ' + circ(26, 44, 5))],
 'clock':   [('F', circ(50, 56, 38) + ' ' + circ(50, 56, 29) + ' ' + rect(46, 30, 54, 58) + ' ' + rect(50, 52, 70, 60) + ' ' + rect(42, 6, 58, 16))],
 'poster':  [('F', rect(18, 6, 82, 94) + ' ' + rect(25, 13, 75, 87) + ' ' + circ(50, 38, 13) + ' ' + rect(32, 60, 68, 68) + ' ' + rect(38, 74, 62, 79))],
 'slot4':   [('F', slots(4))], 'slot5': [('F', slots(5))], 'slot6': [('F', slots(6))],
 'blades':  [('F', ' '.join(poly(rot(p, 42)) for p in sword_parts()) + ' ' + ' '.join(poly(rot(p, -42)) for p in sword_parts()))],
 'heartp':  [('F', HEART + ' ' + plus(50, 44, 20, 6.5))],
 'burst':   [('F', star(50, 50, 48, 22, 8))],
 'fruit':   [('F', circ(50, 60, 34) + ' M58 40 C64 46 66 54 64 62 L60 60 C62 54 60 48 55 43 Z'), ('S', 'M50 28 C50 16 56 8 66 6', 7), ('F', 'M50 24 C36 22 28 14 26 6 C38 6 48 12 50 24 Z')],
 'ship':    [('F', 'M6 62 L94 62 L80 88 L20 88 Z ' + rect(48, 8, 52, 62) + ' ' + poly([(56, 14), (88, 56), (56, 56)]) + ' ' + poly([(44, 22), (18, 56), (44, 56)]))],
 'pyre':    [('F', FLAME + ' M50 44 C54 54 64 60 64 72 C64 82 58 88 50 88 C42 88 36 82 36 72 C36 62 46 56 50 44 Z')],
 'crown':   [('F', poly([(10, 76), (14, 28), (34, 52), (50, 20), (66, 52), (86, 28), (90, 76)]) + ' ' + rect(10, 82, 90, 92))],
 'barrier': [('F', SHIELD + ' M50 20 L74 28 L74 46 C74 62 64 74 50 80 C36 74 26 62 26 46 L26 28 Z')],
 'crew':    [('F', circ(50, 28, 13) + ' M28 80 C28 58 38 46 50 46 C62 46 72 58 72 80 Z ' + circ(18, 40, 10) + ' M2 82 C2 66 9 56 18 56 C22 56 25 58 28 61 C22 68 20 76 20 82 Z ' + circ(82, 40, 10) + ' M98 82 C98 66 91 56 82 56 C78 56 75 58 72 61 C78 68 80 76 80 82 Z')],
}
out = {}
for k, els in G.items():
    f = ' '.join(e[1] for e in els if e[0] == 'F'); s = [e for e in els if e[0] == 'S']
    out[k] = {'f': f, 's': s[0][1] if s else '', 'w': s[0][2] if s else 0}
json.dump(out, open('glyphs.json', 'w'))
# ---- preview: flatten and paint (even-odd fill, round strokes) -----------------------------------------------------------
def flatten(d):
    toks = re.findall(r'[MLCZ]|-?\d+\.?\d*', d); subs, cur, i, pen, start = [], [], 0, (0, 0), (0, 0)
    while i < len(toks):
        c = toks[i]; i += 1
        if c == 'M': pen = (float(toks[i]), float(toks[i + 1])); i += 2; cur = [pen]; subs.append([cur, False]); start = pen
        elif c == 'L': pen = (float(toks[i]), float(toks[i + 1])); i += 2; cur.append(pen)
        elif c == 'C':
            p1, p2, p3 = [(float(toks[i + j]), float(toks[i + j + 1])) for j in (0, 2, 4)]; i += 6; p0 = pen
            for t in [x / 12 for x in range(1, 13)]:
                u = 1 - t; cur.append((u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0], u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]))
            pen = p3
        elif c == 'Z': subs[-1][1] = True; pen = start
        else:  # implicit repeat of the last command (pairs after M/L)
            i -= 1; pen = (float(toks[i]), float(toks[i + 1])); i += 2; cur.append(pen)
    return subs
def paint(name, size, level):
    S = 4; m = Image.new('1', (size * S, size * S), 0); k = size * S / 100.0; g = out[name]
    for pts, closed in flatten(g['f']) if g['f'] else []:
        if len(pts) < 3: continue
        t = Image.new('1', m.size, 0); ImageDraw.Draw(t).polygon([(x * k, y * k) for x, y in pts], fill=1); m = ImageChops.logical_xor(m, t)
    if g['s']:
        dd = ImageDraw.Draw(m); w = g['w'] * k
        for pts, closed in flatten(g['s']):
            P = [(x * k, y * k) for x, y in pts]; dd.line(P, fill=1, width=int(w))
            for x, y in P: dd.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=1)
    a = m.convert('L').resize((size, size), Image.LANCZOS)
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0)); cut = int(size * (1 - level))
    dim = Image.new('RGBA', (size, size), (150, 172, 214, 70)); gold = Image.new('RGBA', (size, size), (255, 196, 64, 255))
    mix = Image.new('RGBA', (size, size)); mix.paste(dim, (0, 0)); mix.paste(gold.crop((0, cut, size, size)), (0, cut)); mix.putalpha(ImageChops.multiply(a, mix.split()[3]))
    return mix
names = list(G.keys()); cols = 8; cell = 150
sheet = Image.new('RGBA', (cols * cell, ((len(names) + cols - 1) // cols) * (cell + 24) + (cols and 90)), (12, 20, 36, 255)); dr = ImageDraw.Draw(sheet); f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 14)
for i, nm in enumerate(names):
    x, y = (i % cols) * cell, (i // cols) * (cell + 24)
    sheet.alpha_composite(paint(nm, 110, [1, .78, .5, .2, 0][i % 5]), (x + 20, y + 14)); dr.text((x + 75, y + 138), nm, font=f, fill=(200, 212, 235), anchor='mm')
y0 = ((len(names) + cols - 1) // cols) * (cell + 24) + 10
for i, nm in enumerate(names[:16]): sheet.alpha_composite(paint(nm, 56, .6), (20 + i * 72, y0))
strip = Image.new('RGBA', (4 * 120, 120), (12, 20, 36, 255))
for i, nm in enumerate(['slot4', 'slot5', 'slot6', 'heartp']): strip.alpha_composite(paint(nm, 100, [1, .6, .3, .7][i]), (10 + i * 120, 10))
strip.convert('RGB').save('strip.png')  # at the size used on the sky
sheet.convert('RGB').save('sheet.png'); print(len(names), 'icons;', sum(len(v['f']) + len(v['s']) for v in out.values()), 'chars of path data')

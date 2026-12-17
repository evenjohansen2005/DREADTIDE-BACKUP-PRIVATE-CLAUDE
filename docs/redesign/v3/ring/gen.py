# Draws every object on the training page as convex pieces, cuts each into shards, and records the cuts as cracks.
# Output: data.json (used by the board) and sheet.png (to look at).
import json, math, random
from PIL import Image, ImageDraw, ImageFont
def n(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def pathd(pts): return 'M' + ' L'.join(n(x) + ' ' + n(y) for x, y in pts) + ' Z'
def rect(a, b, c, d): return [(a, b), (c, b), (c, d), (a, d)]
def ngon(x, y, r, k=12, ry=None): return [(x + r * math.cos(2 * math.pi * i / k), y + (ry or r) * math.sin(2 * math.pi * i / k)) for i in range(k)]
def area(p): return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2
def cen(p): return (sum(x for x, y in p) / len(p), sum(y for x, y in p) / len(p))
def split(poly, p, ang):
    dx, dy = math.cos(ang), math.sin(ang); s = [dx * (y - p[1]) - dy * (x - p[0]) for x, y in poly]; A, B, cut = [], [], []
    for i in range(len(poly)):
        a, b, sa, sb = poly[i], poly[(i + 1) % len(poly)], s[i], s[(i + 1) % len(poly)]
        (A if sa >= 0 else B).append(a)
        if (sa >= 0) != (sb >= 0):
            t = sa / (sa - sb); q = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); A.append(q); B.append(q); cut.append(q)
    return A, B, cut
def fracture(parts, count, seed):
    rnd = random.Random(seed); sh = [dict(p=list(p), tone=t, keep=k) for p, t, k in parts]; cuts = []
    guard = 0
    while len(sh) < count and guard < 400:
        guard += 1; big = max((s for s in sh if not s['keep']), key=lambda s: area(s['p']), default=None)
        if not big: break
        c = cen(big['p']); xs = [x for x, y in big['p']]; ys = [y for x, y in big['p']]; w, h = max(xs) - min(xs), max(ys) - min(ys)
        ang = (math.pi / 2 if w > h else 0) + rnd.uniform(-0.7, 0.7); p = (c[0] + rnd.uniform(-.14, .14) * w, c[1] + rnd.uniform(-.14, .14) * h)
        A, B, cut = split(big['p'], p, ang)
        if len(cut) != 2 or min(area(A), area(B)) < 0.3 * area(big['p']): continue
        sh.remove(big); sh.append(dict(p=A, tone=big['tone'], keep=False)); sh.append(dict(p=B, tone=big['tone'], keep=False)); cuts.append(cut)
        if area(A) < 60: sh[-2]['keep'] = True
        if area(B) < 60: sh[-1]['keep'] = True
    return sh, cuts
# ---- the things you break: (polygon, tone, keep whole) ; tone 0 = body, 1 = lighter band, -1 = darker ----
O = {}
O['boulder'] = [([(18, 80), (6, 54), (18, 26), (44, 10), (74, 16), (94, 42), (90, 70), (68, 90), (36, 92)], 0, False)]
ring = [([(50 + 10 * math.cos(a0), 14 + 10 * math.sin(a0)), (50 + 10 * math.cos(a1), 14 + 10 * math.sin(a1)), (50 + 4.5 * math.cos(a1), 14 + 4.5 * math.sin(a1)), (50 + 4.5 * math.cos(a0), 14 + 4.5 * math.sin(a0))], 1, True) for a0, a1 in [(2 * math.pi * i / 8, 2 * math.pi * (i + 1) / 8) for i in range(8)]]
outer = [(13, 62), (21, 78), (35, 90), (50, 94), (65, 90), (79, 78), (87, 62)]; inner = [(28, 62), (33, 72), (41, 79.5), (50, 82), (59, 79.5), (67, 72), (72, 62)]
O['anchor'] = ring + [(rect(45, 23, 55, 84), 0, False), (rect(27, 30, 73, 39), 1, False), ([(5, 63), (21, 43), (30, 63)], 0, True), ([(70, 63), (79, 43), (95, 63)], 0, True)] + [([outer[i], outer[i + 1], inner[i + 1], inner[i]], 0, True) for i in range(6)]
O['cannon'] = [(ngon(8, 46, 6, 10), 1, True), ([(13, 33), (34, 34), (34, 60), (13, 61)], 0, False), ([(34, 33), (40, 33.3), (40, 60.7), (34, 61)], 1, True), ([(40, 34.5), (66, 36), (66, 58), (40, 59.5)], 0, False), ([(66, 35), (72, 35.3), (72, 58.7), (66, 59)], 1, True), ([(72, 36.5), (88, 37.5), (88, 56.5), (72, 57.5)], 0, False), (rect(88, 31, 97, 63), 1, True),
               ([(24, 62), (72, 60), (80, 78), (16, 78)], -1, False), (ngon(30, 82, 11, 12), 1, True), (ngon(68, 82, 11, 12), 1, True)]
O['boat'] = [([(3, 58), (97, 58), (83, 90), (17, 90)], 0, False), (rect(3, 54, 97, 60), 1, False), (rect(47, 6, 53, 54), -1, False), ([(56, 10), (90, 50), (56, 50)], 1, False), ([(44, 16), (44, 50), (18, 50)], 1, False)]
O['mountain'] = [([(2, 92), (30, 34), (46, 58), (40, 92)], 0, False), ([(40, 92), (46, 58), (64, 12), (98, 92)], 0, False), ([(64, 12), (56, 32), (63, 36), (68, 30), (74, 34)], 1, True), ([(30, 34), (25, 44), (31, 46), (35, 42)], 1, True)]
O['plate'] = [(rect(14, 22, 86, 78), 0, False), (rect(12, 8, 88, 22), 1, False), (rect(12, 78, 88, 92), 1, False)]
O['shield'] = [(ngon(50, 50, 43, 18), 0, False), (ngon(50, 50, 12, 10), 1, True)]
O['vault'] = [([(22, 6), (78, 6), (94, 22), (94, 78), (78, 94), (22, 94), (6, 78), (6, 22)], 0, False), (ngon(50, 50, 20, 12), 1, True), (rect(46, 24, 54, 76), -1, True), (rect(24, 46, 76, 54), -1, True)]
COUNT = dict(boulder=16, anchor=27, cannon=23, boat=15, mountain=14, plate=14, shield=15, vault=17)
EXTRA = {'anchor': [(outer[i], inner[i]) for i in range(1, 6)] + [((21, 43), (30, 63)), ((79, 43), (70, 63)), ((45, 23), (55, 23))], 'cannon': [((34, 33), (34, 61)), ((66, 35), (66, 59)), ((88, 37.5), (88, 56.5)), ((24, 62), (72, 60))]}
def rr(x0, y0, x1, y1, r):
    k = 0.5523 * r
    return 'M%s %s L%s %s C%s %s %s %s %s %s L%s %s C%s %s %s %s %s %s L%s %s C%s %s %s %s %s %s L%s %s C%s %s %s %s %s %s Z' % tuple(n(v) for v in [x0 + r, y0, x1 - r, y0, x1 - r + k, y0, x1, y0 + r - k, x1, y0 + r, x1, y1 - r, x1, y1 - r + k, x1 - r + k, y1, x1 - r, y1, x0 + r, y1, x0 + r - k, y1, x0, y1 - r + k, x0, y1 - r, x0, y0 + r, x0, y0 + r - k, x0 + r - k, y0, x0 + r, y0])
def cc(x, y, r): return rr(x - r, y - r, x + r, y + r, r)
ICON = {
    # a fist seen from the side, punching right: cuff, palm, four fingers, thumb folded on top (drawn as a union)
    'fist': ' '.join([rr(2, 30, 22, 78, 5), rr(16, 24, 62, 88, 12)] + [rr(46, 24 + i * 16.4, 94 - (3 if i in (0, 3) else 0), 24 + i * 16.4 + 14.4, 7) for i in range(4)] + [rr(30, 10, 76, 27, 8.5)]),
    'eye': 'M3 50 C22 16 78 16 97 50 C78 84 22 84 3 50 Z ' + cc(50, 50, 17) + ' ' + cc(50, 50, 7),
    'crown': 'M10 76 L14 28 L34 52 L50 20 L66 52 L86 28 L90 76 Z M10 82 L90 82 L90 92 L10 92 Z',
    'ball': cc(50, 52, 38) + ' ' + cc(37, 39, 7),
    'blind': 'M3 40 C22 76 78 76 97 40 L97 50 C78 88 22 88 3 50 Z M20 74 L26 70 L20 88 L14 86 Z M47 80 L53 80 L53 97 L47 97 Z M74 70 L80 74 L86 86 L80 88 Z',
    'bullet': 'M8 34 L60 34 C80 34 94 42 98 50 C94 58 80 66 60 66 L8 66 Z M0 34 L5 34 L5 66 L0 66 Z',
    'pawn': cc(50, 26, 17) + ' M30 92 L38 46 L62 46 L70 92 Z',
}
out = {'obj': {}, 'icon': ICON}
for name, parts in O.items():
    sh, cuts = fracture(parts, COUNT[name], sum(map(ord, name)))
    cuts += [list(c) for c in EXTRA.get(name, [])]
    cuts.sort(key=lambda c: math.hypot((c[0][0] + c[1][0]) / 2 - 10, (c[0][1] + c[1][1]) / 2 - 50))
    out['obj'][name] = {'s': [[pathd(s['p']), s['tone'], round(cen(s['p'])[0], 1), round(cen(s['p'])[1], 1)] for s in sh],
                        'c': ['M%s %s L%s %s' % (n(c[0][0]), n(c[0][1]), n(c[1][0]), n(c[1][1])) for c in cuts], 'u': ' '.join(pathd(p) for p, t, k in parts)}
    out['obj'][name]['_p'] = [s['p'] for s in sh]; out['obj'][name]['_c'] = cuts
json.dump({'obj': {k: {a: b for a, b in v.items() if a[0] != '_'} for k, v in out['obj'].items()}, 'icon': ICON}, open('data.json', 'w'), separators=(',', ':'))
print('data.json', len(open('data.json').read()), 'bytes;', {k: (len(v['s']), len(v['c'])) for k, v in out['obj'].items()})
# ---- look at it ----
import re
def flat(d):
    toks = re.findall(r'[MLCZ]|-?\d+\.?\d*', d); subs, cur, i, pen = [], [], 0, (0, 0)
    while i < len(toks):
        c = toks[i]; i += 1
        if c == 'M': pen = (float(toks[i]), float(toks[i + 1])); i += 2; cur = [pen]; subs.append(cur)
        elif c == 'L': pen = (float(toks[i]), float(toks[i + 1])); i += 2; cur.append(pen)
        elif c == 'C':
            p1, p2, p3 = [(float(toks[i + j]), float(toks[i + j + 1])) for j in (0, 2, 4)]; i += 6; p0 = pen
            for t in [x / 10 for x in range(1, 11)]:
                u = 1 - t; cur.append((u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0], u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]))
            pen = p3
    return subs
def tone(t, cy, i): 
    base = {0: (86, 100, 138), 1: (124, 138, 176), -1: (62, 74, 106)}[t]; k = 1.12 - 0.26 * cy / 100 + ((i * 37) % 9 - 4) * 0.012
    return tuple(min(255, int(v * k)) for v in base)
S = 3; cell = 200; names = list(O.keys()); sheet = Image.new('RGB', (cell * len(names) * S // S, cell * 3), (14, 24, 46)); big = Image.new('RGB', (cell * len(names) * S, cell * 3 * S), (14, 24, 46)); d = ImageDraw.Draw(big)
for ci, nm in enumerate(names):
    o = out['obj'][nm]
    for row, (dmg, boom) in enumerate([(0.0, 0), (0.7, 0), (1, 1)]):
        ox, oy = (ci * cell + 25) * S, (row * cell + 25) * S; k = 1.5 * S
        for i, p in enumerate(o['_p']):
            c = cen(p); vx, vy = c[0] - 20, c[1] - 55; L = math.hypot(vx, vy) or 1; off = (boom * (vx / L) * 14, boom * (vy / L) * 14 - boom * 4)
            pts = [(ox + (x + off[0]) * k, oy + (y + off[1]) * k) for x, y in p]; col = tone(o['s'][i][1], c[1], i); d.polygon(pts, fill=col, outline=col if not boom else (232, 200, 120))
        if not boom:
            for c in o['_c'][:round(len(o['_c']) * dmg)]: d.line([(ox + c[0][0] * k, oy + c[0][1] * k), (ox + c[1][0] * k, oy + c[1][1] * k)], fill=(255, 215, 102), width=2 * S)
f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 14 * S)
for ci, nm in enumerate(names): d.text((ci * cell * S + 20, 8), nm, font=f, fill=(200, 212, 235))
big.resize((cell * len(names), cell * 3), Image.LANCZOS).save('sheet.png')
# icons
ic = Image.new('RGB', (150 * len(ICON) * 2, 300), (14, 24, 46)); dd = ImageDraw.Draw(ic)
for i, (nm, dpath) in enumerate(ICON.items()):
    m = Image.new('L', (280, 280), 0); md = ImageDraw.Draw(m)
    if nm in ('fist',):
        for sub in flat(dpath): md.polygon([(x * 2.8, y * 2.8) for x, y in sub], fill=255)
    else:
        from PIL import ImageChops
        for sub in flat(dpath):
            t = Image.new('L', (280, 280), 0); ImageDraw.Draw(t).polygon([(x * 2.8, y * 2.8) for x, y in sub], fill=255); m = ImageChops.difference(m, t)
    ic.paste(Image.new('RGB', (280, 280), (255, 196, 64)), (i * 300 + 10, 10), m)
ic.save('icons.png'); print('drawn')

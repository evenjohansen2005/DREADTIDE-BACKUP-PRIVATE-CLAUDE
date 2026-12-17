# s09 COLOUR LAB (2026-12-16, Opus 5.5, brief 132). One strong flat-front chest shape; four colour/jewel schemes; a 4-step ladder.
# Run: python3 make.py   (writes PNGs at 1x next to this file)
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))

def hx(s): s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)

# ---------------------------------------------------------------- palettes (roles -> colours)
# gold ramp g0..g4 (dark->light, shadows redder, lights warmer/yellower); panel ramp p0..p2; interior k0,k1;
# gem slots a,b,c (each 3: dark, mid, light), d = white/pearl/diamond (2), outline o, sparkle h.
GOLD = ['#5a2410', '#a8501a', '#e09a24', '#ffd23c', '#fff3a0']
SCHEMES = {
 'classic': dict(o='#1c0f12', g=GOLD, p=['#3e1f14', '#6b3a1f', '#8f5530'], k=['#160a0c', '#2c1510'],
                 a=['#7a0a24', '#e0203c', '#ff8a8a'], b=['#0d5a3a', '#26c060', '#9cf5a4'], c=['#123a8a', '#2f7cff', '#9cd2ff'],
                 d=['#5a6e9a', '#b8d4f0', '#ffffff'], h='#ffffff'),
 'royal':   dict(o='#0c0a1e', g=GOLD, p=['#141a4a', '#22307a', '#3550a8'], k=['#07071a', '#13153a'],
                 a=['#7a0a24', '#e0203c', '#ff8a8a'], b=['#0d5a3a', '#26c060', '#9cf5a4'], c=['#4a1478', '#a040ff', '#e0b0ff'],
                 d=['#9a7a80', '#f0dcd0', '#ffffff'], h='#ffffff'),
 'crimson': dict(o='#1e070c', g=GOLD, p=['#5a0c18', '#9a1a26', '#c83a34'], k=['#1a0508', '#3a0a12'],
                 a=['#0a5a3a', '#1ed07a', '#a8ffc8'], b=['#123a8a', '#2f9cff', '#a8e4ff'], c=['#6a3a00', '#ff9a1a', '#ffe08a'],
                 d=['#5a6e9a', '#b8d4f0', '#ffffff'], h='#ffffff'),
 'obsidian':dict(o='#06040c', g=['#5a2a08', '#b8661a', '#f0b030', '#ffe060', '#fffbd0'], p=['#0e0a1a', '#1e1630', '#33284a'],
                 k=['#040308', '#100c1c'],
                 a=['#7a0630', '#ff2e63', '#ffa0c0'], b=['#04606a', '#18d8e0', '#b0fff8'], c=['#4a1478', '#b060ff', '#e8c0ff'],
                 d=['#5a5a9a', '#c8d4ff', '#ffffff'], h='#ffffff'),
 # ladder metals (band ramps); panels stay walnut
 'iron':    dict(o='#141218', g=['#24262e', '#40444e', '#62687a', '#8a92a6', '#b4bccc'], p=['#3e2a1e', '#5e4430', '#7a5a40'],
                 k=['#120c0a', '#241812'], a=['#24262e', '#62687a', '#b4bccc'], b=['#0d5a3a', '#26c060', '#9cf5a4'],
                 c=['#123a8a', '#2f7cff', '#9cd2ff'], d=['#5a6e9a', '#b8d4f0', '#ffffff'], h='#ffffff'),
 'bronze':  dict(o='#1a0e0e', g=['#3e1a10', '#7a3a1e', '#b8662e', '#e09a56', '#ffd0a0'], p=['#3e1f14', '#6b3a1f', '#8f5530'],
                 k=['#160a0c', '#2c1510'], a=['#0d5a3a', '#26c060', '#9cf5a4'], b=['#0d5a3a', '#26c060', '#9cf5a4'],
                 c=['#123a8a', '#2f7cff', '#9cd2ff'], d=['#5a6e9a', '#b8d4f0', '#ffffff'], h='#ffffff'),
 'goldblue':dict(o='#1c0f12', g=GOLD, p=['#3e1f14', '#6b3a1f', '#8f5530'], k=['#160a0c', '#2c1510'],
                 a=['#123a8a', '#2f7cff', '#9cd2ff'], b=['#0d5a3a', '#26c060', '#9cf5a4'], c=['#7a0a24', '#e0203c', '#ff8a8a'],
                 d=['#5a6e9a', '#b8d4f0', '#ffffff'], h='#ffffff'),
}

import math
W = 63            # chest width (odd: one true centre column, x = 31)
CX = 31
LH = 25           # lid height
BH = 27           # body height (feet below)
LIDO = 14         # open lid: squashed, tilted back
GAP = 18          # open: dark interior visible between raised lid and body rim
import sys
LAYOUT = 'wide'
BANDS = ((0, 5), (17, 19), (43, 45), (57, 62))
PANELS = ((6, 16), (20, 42), (46, 56))

class Canvas:
    def __init__(s, w, h): s.w, s.h = w, h; s.px = [[None] * w for _ in range(h)]
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h and c is not None: s.px[y][x] = c
    def get(s, x, y): return s.px[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.set(x, y, c)
    def outline(s, c):
        add = [(x, y) for y in range(s.h) for x in range(s.w) if s.px[y][x] is None and
               any(s.get(x + dx, y + dy) is not None for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in add: s.px[y][x] = c
    def image(s, P):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for y in range(s.h):
            for x in range(s.w):
                c = s.px[y][x]
                if c is not None: im.putpixel((x, y), hx(P[c[0]][c[1]]) if isinstance(c, tuple) else hx(P[c]))
        return im.crop(im.getbbox())

G = lambda i: ('g', i); Pn = lambda i: ('p', i); K = lambda i: ('k', i)

def hband(cv, x0, x1, rows):
    for i, c in enumerate(rows): cv.rect(x0, rows_y0[0] + i, x1, rows_y0[0] + i, c)
rows_y0 = [0]
def hb(cv, x0, x1, y0, cols):
    for i, c in enumerate(cols): cv.rect(x0, y0 + i, x1, y0 + i, c)

def vband_colour(x, a, b):
    if x == b: return G(1)
    if x <= a + (1 if b - a >= 3 else 0): return G(3)
    return G(2)

def panel(cv, x0, y0, x1, y1, plank=5):
    cv.rect(x0, y0, x1, y1, 'o')
    cv.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, Pn(1))
    cv.rect(x0 + 1, y0 + 1, x1 - 1, y0 + 2, Pn(0))           # cast shadow under the frame
    cv.rect(x0 + 1, y0 + 1, x0 + 2, y1 - 1, Pn(0))
    y = y0 + 3
    while y < y1:
        cv.rect(x0 + 3, y, x1 - 1, y, Pn(2))                 # lit plank edge
        y += plank
        if y < y1: cv.rect(x0 + 1, y - 1, x1 - 1, y - 1, Pn(0))

def gem(cv, cx, cy, r, slot, shape='round'):
    pts = []
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if shape == 'round' and x * x + y * y <= r * r + r * 0.8: pts.append((x, y))
            if shape == 'diamond' and abs(x) + abs(y) <= r: pts.append((x, y))
            if shape == 'square' and max(abs(x), abs(y)) <= r and abs(x) + abs(y) < 2 * r: pts.append((x, y))
    S = set(pts)
    for x, y in pts:
        if any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): c = 'o'
        elif x + y >= r - 1 and r > 1: c = (slot, 0)
        elif x + y <= -r + 1 + (1 if r >= 4 else 0): c = (slot, 2)
        else: c = (slot, 1)
        cv.set(cx + x, cy + y, c)
    if r >= 2:
        g = (-1, -r + 2) if shape == 'diamond' else (-r + 2, -r + 2) if r >= 3 else (-1, -1)
        cv.set(cx + g[0], cy + g[1], 'h')
        if r >= 4: cv.set(cx + g[0] + 1, cy + g[1], 'h'); cv.set(cx + g[0], cy + g[1] + 1, 'h')

def stud(cv, x, y, slot):     # 3x3 jewel stud
    cv.set(x, y - 1, 'o'); cv.set(x - 1, y, 'o'); cv.set(x + 1, y, 'o'); cv.set(x, y + 1, 'o')
    cv.set(x, y, (slot, 1)); cv.set(x - 1, y - 1, G(4)); cv.set(x + 1, y + 1, G(1))

def pearl(cv, x, y):
    cv.rect(x, y, x + 1, y + 1, ('d', 1)); cv.set(x + 1, y + 1, ('d', 0)); cv.set(x, y, 'h')

def coin(cv, x, y, mask=None):
    rows = [(None, G(4), G(4), G(3), None), (G(3), G(3), G(3), G(2), G(2)), (None, G(2), G(2), G(1), None)]
    for j, row in enumerate(rows):
        for i, c in enumerate(row):
            if c is not None and (mask is None or mask(x + i, y + j)): cv.set(x + i, y + j, c)

ARCHK = [6]
def coin_o(cv, x, y):
    """loose coin with a dark outline, so it reads against gold"""
    shape = [(i, j) for j, row in enumerate(((0, 1, 1, 1, 0), (1, 1, 1, 1, 1), (0, 1, 1, 1, 0))) for i, v in enumerate(row) if v]
    S = set(shape)
    for i, j in shape:
        for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (i + di, j + dj) not in S: cv.set(x + i + di, y + j + dj, 'o')
    coin(cv, x, y)

def arch(x):
    t = (x - CX) / (W / 2); a = round(ARCHK[0] * t * t)
    return a + (2 if x in (0, W - 1) else 1 if x in (1, W - 2) else 0)

# ---------------------------------------------------------------- lid
def draw_lid(cv, ox, oy, jewel, LH=LH):
    ARCHK[0] = 6 if LH >= 22 else 4
    for x in range(W):
        top = oy + arch(x)
        cv.rect(ox + x, top, ox + x, oy + LH - 1, G(2))
        hb(cv, ox + x, ox + x, top, [G(4), G(3), G(2), G(1)])
    yb = oy + LH - 5
    for a, b in PANELS:                               # panels follow the dome
        for x in range(a, b + 1):
            t = oy + arch(x) + 4
            for y in range(t, yb + 1):
                if x in (a, b) or y in (t, yb): c = 'o'
                elif y <= t + 2 or x <= a + 2: c = Pn(0)
                elif (y - oy) % 4 == 0: c = Pn(0)
                elif (y - oy) % 4 == 1: c = Pn(2)
                else: c = Pn(1)
                cv.set(ox + x, y, c)
    for a, b in BANDS:                                # straps over the dome
        for x in range(a, b + 1):
            for y in range(oy + arch(x) + 1, yb): cv.set(ox + x, y, vband_colour(x, a, b))
            cv.set(ox + x, oy + arch(x), G(4))
    hb(cv, ox, ox + W - 1, oy + LH - 5, ['o', G(4), G(3), G(2), G(1)])
    # clasp plate on the centre panel, carrying the lid jewel
    if jewel >= 1:
        x0, x1, y0, y1 = ox + CX - 5, ox + CX + 5, oy + 4, oy + LH - 3
        cv.rect(x0, y0, x1, y1, 'o'); cv.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, G(2))
        cv.rect(x0 + 1, y0 + 1, x1 - 1, y0 + 1, G(4)); cv.rect(x0 + 1, y0 + 2, x0 + 1, y1 - 1, G(3))
        cv.rect(x1 - 1, y0 + 2, x1 - 1, y1 - 1, G(1)); cv.rect(x0 + 1, y1 - 1, x1 - 1, y1 - 1, G(1))
        gem(cv, ox + CX, oy + (LH + 1) // 2, (4 if LH >= 20 else 3) if jewel >= 2 else 3, 'a', 'round')
    if jewel >= 3:
        for x in (11, 51): gem(cv, ox + x, oy + (LH + 3) // 2, 2, 'b', 'diamond')
    if jewel >= 2:
        for x in (2, W - 3): stud(cv, ox + x, oy + LH - 3, 'a')

# ---------------------------------------------------------------- body
def draw_body(cv, ox, oy, jewel):
    cv.rect(ox, oy, ox + W - 1, oy + BH - 1, G(2))
    hb(cv, ox, ox + W - 1, oy, [G(4), G(3), G(2), G(1), 'o'])
    for a, b in PANELS: panel(cv, ox + a, oy + 4, ox + b, oy + BH - 7, plank=5)
    for a, b in BANDS:
        for x in range(a, b + 1):
            for y in range(oy + 5, oy + BH - 7): cv.set(ox + x, y, vband_colour(x, a, b))
    hb(cv, ox, ox + W - 1, oy + BH - 7, ['o', G(4), G(3), G(2), G(2), G(1), G(0)])
    for a in (1, W - 7):
        hb(cv, ox + a, ox + a + 5, oy + BH, [G(1), G(0)])
    studs = (2, 18, 44, W - 3)
    for x in studs:
        if jewel >= 2: stud(cv, ox + x, oy + BH - 4, 'a')
        else: cv.set(ox + x, oy + BH - 4, G(4)); cv.set(ox + x + 1, oy + BH - 3, G(1))
    if jewel >= 3:
        for y in (oy + 9, oy + 15):
            for x in (2, W - 3): stud(cv, ox + x + (1 if x < CX else -1), y, 'c')
    draw_lock(cv, ox, oy, jewel)

def draw_lock(cv, ox, oy, jewel):
    x0, x1, y0, h = ox + CX - 6, ox + CX + 6, oy + 2, 15
    S = set()
    for y in range(h):
        ins = max(0, y - (h - 5))
        for x in range(x0 + ins, x1 - ins + 1): S.add((x, y0 + y))
    for (x, y) in S:
        edge = any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if edge: c = 'o'
        elif y == y0 + 1: c = G(4)
        elif x == x0 + 1 or y == y0 + 2: c = G(3)
        elif x >= x1 - 1 or (x - x0) + (y - y0) > 20 or y >= y0 + h - 2: c = G(1)
        else: c = G(2)
        cv.set(x, y, c)
    if jewel >= 1:
        gem(cv, ox + CX, y0 + 5, 2, 'a', 'diamond'); ky = y0 + 9
    else: ky = y0 + 5
    cv.rect(ox + CX - 1, ky, ox + CX + 1, ky + 1, 'o'); cv.rect(ox + CX, ky + 2, ox + CX, ky + 4, 'o')

# ---------------------------------------------------------------- treasure
def draw_heap(cv, ox, by, peak, gems, seed=0):
    xs = range(2, W - 2)
    tops = {}
    for x in xs:
        t = (x - CX) / (W / 2 - 2)
        m = max(0, 1 - t * t) ** 2.2
        bump = 1.3 * math.sin(x * 0.8 + seed) + 0.8 * math.sin(x * 2.1 + 2 * seed)
        tops[ox + x] = by + 1 - round(peak * m + bump * (0.4 + m) + 3)
    inside = lambda x, y: x in tops and y >= tops[x]
    for x, t in tops.items(): cv.rect(x, t, x, by + 3, G(1))
    yy = min(tops.values()); r = 0
    while yy < by + 3:
        off = (r * 3 + seed) % 6; r += 1
        for x in range(ox + off - 2, ox + W - 1, 6): coin(cv, x, yy, inside)
        yy += 2
    for x, t in tops.items():                       # rim light on the mound
        if cv.get(x, t) in (G(2), G(3), G(1)): cv.set(x, t, G(3))
    for g in gems:
        kind = g[0]
        if kind == 'gem': gem(cv, ox + g[1], by + g[2], g[3], g[4], g[5])
        if kind == 'pearls':
            for i, (dx, dy) in enumerate(g[1]): pearl(cv, ox + dx, by + dy)
        if kind == 'crown': crown(cv, ox + g[1], by + g[2])
        if kind == 'cup': goblet(cv, ox + g[1], by + g[2])
        if kind == 'bar': ingot(cv, ox + g[1] - 5, by + g[2])
    return tops

CROWN = [
 "...o.......o.......o...",
 "..oho.....oho.....oho..",
 "...o.......o.......o...",
 "..o4o.....o4o.....o4o..",
 ".o433o...o433o...o433o.",
 ".o4332o.o43332o.o4332o.",
 "o433332oo433332oo433332o"[:23],
 "o433333443333334433332o",
 "ooooooooooooooooooooooo",
 "o444444444444444444444o",
 "o33ror333eee333sos3333o",
 "o22rrr222eee222sss2222o",
 "o111111111111111111111o",
 "ooooooooooooooooooooooo",
]
def crown(cv, cx, y):
    """crown sprite (23x14), authored as a grid. y = top"""
    L = {'o': 'o', 'h': 'h', '4': G(4), '3': G(3), '2': G(2), '1': G(1), 'r': ('a', 1), 'e': ('b', 1), 's': ('c', 1)}
    for j, row in enumerate(CROWN):
        for i, ch in enumerate(row.ljust(23, '.')):
            if ch in L: cv.set(cx - 11 + i, y + j, L[ch])

def goblet(cv, cx, y):
    for dy, w in enumerate((4, 4, 4, 4, 3, 2, 1, 1, 1, 2, 4)):
        cv.rect(cx - w - 1, y + dy, cx + w + 1, y + dy, 'o')
    for dy, w in enumerate((4, 4, 4, 4, 3, 2, 1, 1, 1, 2, 4)):
        for x in range(-w, w + 1):
            c = ('d', 2) if x == -w else ('d', 0) if x == w else ('d', 1)
            if dy in (0,) : c = ('d', 2)
            cv.set(cx + x, y + dy, c)
    cv.rect(cx - 1, y + 2, cx, y + 3, ('a', 1)); cv.set(cx - 1, y + 2, 'h')

def sparkle(cv, x, y, big):
    cv.set(x, y, 'h')
    for d in range(1, 4 if big else 2):
        for dx, dy in ((d, 0), (-d, 0), (0, d), (0, -d)): cv.set(x + dx, y + dy, 'h' if d == 1 else G(4))

HEAPS = {
 'classic': dict(spill=[(14, 2, 2, 'a', 'round'), (51, 3, 2, 'b', 'diamond')], peak=16, gems=[('bar', 50, -7), ('cup', 12, -16), ('gem', 31, -10, 6, 'a', 'round'), ('gem', 20, -8, 4, 'b', 'square'),
                ('gem', 43, -11, 4, 'd', 'diamond'), ('gem', 39, -16, 2, 'c', 'round'), ('gem', 23, -15, 2, 'd', 'diamond'),
                ('gem', 53, -3, 3, 'c', 'square'), ('gem', 8, -3, 2, 'b', 'round')]),
 'royal': dict(spill=[(12, 2, 2, 'c', 'round')], peak=14, gems=[('bar', 10, -5), ('gem', 14, -8, 3, 'a', 'round'), ('gem', 50, -7, 4, 'b', 'square'),
                ('gem', 39, -4, 3, 'c', 'diamond'), ('gem', 54, -3, 2, 'a', 'round'),
                ('pearls', [(17 + 2 * i, -10 + [0, 1, 2, 2, 3, 3, 3, 2, 2, 1, 0, 0, 0, 1][i]) for i in range(14)]),
                ('crown', 31, -18)]),
 'crimson': dict(spill=[(14, 2, 2, 'a', 'square'), (50, 3, 2, 'c', 'diamond')], peak=16, gems=[('bar', 11, -6), ('gem', 31, -10, 6, 'a', 'square'), ('gem', 19, -9, 4, 'b', 'round'), ('gem', 43, -10, 4, 'd', 'diamond'),
                ('gem', 23, -15, 2, 'c', 'diamond'), ('gem', 40, -15, 2, 'a', 'round'), ('gem', 52, -4, 3, 'b', 'round')]),
 'obsidian': dict(spill=[(14, 2, 2, 'a', 'diamond'), (49, 3, 2, 'b', 'diamond')], peak=16, gems=[('bar', 51, -6), ('gem', 31, -12, 7, 'a', 'diamond'), ('gem', 19, -9, 4, 'b', 'diamond'), ('gem', 43, -9, 4, 'c', 'diamond'),
                ('gem', 23, -15, 2, 'b', 'round'), ('gem', 40, -15, 2, 'c', 'round'), ('gem', 10, -4, 3, 'c', 'round'),
                ('gem', 31, -20, 1, 'd', 'round')]),
}

def ingot(cv, x, y):
    """chunky gold bar 10x5, bright top face"""
    rows = [(1, 8, 'o'), (1, 8, G(4)), (0, 9, G(3)), (0, 9, G(2)), (0, 9, G(1))]
    for j, (a, b, c) in enumerate(rows):
        cv.rect(x + a - 1, y + j, x + b + 1, y + j, 'o'); 
    for j, (a, b, c) in enumerate(rows):
        if c != 'o': cv.rect(x + a, y + j, x + b, y + j, c)
    cv.rect(x - 1, y + 5, x + 10, y + 5, 'o'); cv.set(x + 2, y + 1, 'h')

M = 4
def chest(P, jewel=3, open_=False, heap=None):
    H = LH + BH + 2 + (GAP + 6 if open_ else 0)
    cv = Canvas(W + 2 * M, H + 2 * M)
    ox, oy = M, M + (6 if open_ else 0)
    lh = LIDO if open_ else LH
    draw_lid(cv, ox, oy, jewel, lh)
    by = oy + lh + (GAP if open_ else 0)
    if open_:
        cv.rect(ox + 3, oy + lh, ox + W - 4, by - 1, K(0))
        for y in range(oy + lh + 2, by, 4): cv.rect(ox + 3, y, ox + W - 4, y, K(1))
        for a in (0, W - 3):                         # the lid's side arms down to the hinges
            cv.rect(ox + a, oy + lh, ox + a + 2, by - 1, G(1)); cv.set(ox + a, oy + lh, G(2))
            cv.rect(ox + a + (2 if a == 0 else 0), oy + lh, ox + a + (2 if a == 0 else 0), by - 1, 'o')
        hd = HEAPS[heap]
        draw_heap(cv, ox, by, hd['peak'], [g for g in hd['gems']], seed=len(heap))
    draw_body(cv, ox, by, jewel)
    if open_:
        # spill over the front rim: breaks the rim's straight line
        for dx, dy in ((5, -1), (9, 0), (13, -1), (17, 1), (11, 2), (15, 4), (21, 0),
                       (38, 0), (42, -1), (46, 1), (50, 0), (54, -1), (44, 3), (48, 5), (57, 1)): coin_o(cv, ox + dx, by + dy)
        sg = HEAPS[heap].get('spill', [])
        for g in sg: gem(cv, ox + g[0], by + g[1], g[2], g[3], g[4])
        for dx, dy in ((-2, BH - 1), (2, BH), (-1, BH - 3), (59, BH), (63, BH - 1), (61, BH - 3)): coin_o(cv, ox + dx, by + dy)
        if heap == 'royal':
            for i, dy in enumerate((0, 1, 2, 3, 4, 4, 3)): pearl(cv, ox + 44 + 2 * i, by + dy)
    cv.outline('o')
    if open_:
        for sx, sy, big in ((ox + 10, oy + lh + 3, True), (ox + 53, oy + lh + 5, False)):
            sparkle(cv, sx, sy, big)
    return cv.image(P)

def save(im, name): im.save(os.path.join(HERE, name)); print(name, im.size)

if __name__ == '__main__':
    for i, k in enumerate(('obsidian', 'crimson', 'royal', 'classic'), 1):
        P = SCHEMES[k]
        save(chest(P, 3, False), 'c%d-closed.png' % i)
        save(chest(P, 3, True, k), 'c%d-open.png' % i)
    for i, (k, j) in enumerate((('iron', 0), ('bronze', 1), ('goldblue', 2), ('obsidian', 3)), 1):
        save(chest(SCHEMES[k], j, False), 'ladder-%d.png' % i)

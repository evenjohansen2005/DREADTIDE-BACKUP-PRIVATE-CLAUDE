# s08 SILHOUETTES (chest swarm brief 132). Flat front-view pixel chests, four FORMS:
# c1 dome, c2 strongbox, c3 round coffer, c4 beast-head lid. Run: python3 make.py (writes PNGs beside it).
import os, math, random
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))

# ---------------- palette ----------------
OUT = (34, 14, 24)
G0, G1, G2, G3, G4 = (120, 50, 22), (204, 112, 30), (244, 176, 44), (255, 226, 92), (255, 250, 210)
W0, W1, W2 = (50, 20, 30), (92, 40, 38), (126, 60, 46)
IN = (30, 10, 24)
R0, R1, R2 = (110, 10, 40), (214, 26, 52), (255, 96, 96)
E0, E1, E2 = (12, 84, 64), (34, 178, 84), (120, 246, 140)
S0, S1, S2 = (24, 46, 130), (46, 118, 236), (120, 206, 255)
D1, D2 = (150, 186, 222), (226, 240, 255)
WH = (255, 255, 255)
F0, F1, F2, F3 = (44, 44, 62), (86, 90, 112), (136, 144, 166), (196, 206, 222)   # iron (ladder)
B0, B1, B2 = (96, 44, 26), (160, 92, 46), (206, 136, 70)                           # bronze (ladder)
P0, P1, P2 = (70, 20, 110), (150, 60, 230), (210, 150, 255)                        # amethyst


class C:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.px = {}

    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h:
            if c is None: s.px.pop((x, y), None)
            else: s.px[(x, y)] = c

    def get(s, x, y): return s.px.get((x, y))

    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.set(x, y, c)

    def hl(s, x0, x1, y, c): s.rect(x0, y, x1, y, c)
    def vl(s, x, y0, y1, c): s.rect(x, y0, x, y1, c)

    def sprite(s, x, y, rows, pal):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch != '.': s.set(x + i, y + j, pal[ch])

    def ellipse(s, cx, cy, rx, ry, c):
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1: s.set(x, y, c)

    def outline(s, c=OUT, diag=False):
        add = []
        for y in range(-1, s.h + 1):
            for x in range(-1, s.w + 1):
                if (x, y) in s.px: continue
                nb = [(1, 0), (-1, 0), (0, 1), (0, -1)] + ([(1, 1), (-1, 1), (1, -1), (-1, -1)] if diag else [])
                if any((x + a, y + b) in s.px for a, b in nb): add.append((x, y))
        for p in add: s.set(p[0], p[1], c)

    def ncolors(s): return len(set(s.px.values()))

    def save(s, name):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.px.items(): im.putpixel((x, y), c + (255,))
        im = im.crop(im.getbbox())
        im.save(os.path.join(HERE, name))
        return im.size


# ---------------- shared parts ----------------
def band_v(c, x0, x1, y0, y1, m):
    """vertical metal band, lit from the left: m = (dark, mid-dark, mid, light)"""
    c.rect(x0, y0, x1, y1, m[2])
    c.vl(x0, y0, y1, m[3])
    c.vl(x1, y0, y1, m[1])


def band_h(c, x0, x1, y0, y1, m):
    c.rect(x0, y0, x1, y1, m[2])
    c.hl(x0, x1, y0, m[3])
    c.hl(x0, x1, y1, m[1])


def panel(c, x0, x1, y0, y1, w=(W0, W1, W2), plank=4):
    """recessed wood panel: shadow on top and left, planks every `plank` rows"""
    c.rect(x0, y0, x1, y1, w[1])
    for y in range(y0 + 1, y1 + 1):
        if (y - y0) % plank == 0: c.hl(x0, x1, y, w[0])
        elif (y - y0) % plank == 1: c.hl(x0 + 1, x1, y, w[2])
    c.hl(x0, x1, y0, w[0]); c.vl(x0, y0, y1, w[0])



# ---------------- gems, coins, treasure ----------------
GEMS = {
    'xl': ['...ooooo...', '..oMMMMMo..', '.oMWWLMMMo.', 'oMWLLMMMMDo', 'oMLLMMMMMDo', 'oMMMMMMMDDo',
           'oMMMMMMMDDo', 'oMMMMMMDDDo', '.oMMMDDDDo.', '..oDDDDDo..', '...ooooo...'],
    'xxl': ['....ooooo....', '..ooMMMMMoo..', '.oMMWWLMMMMo.', '.oMWWLLMMMMo.', 'oMWLLMMMMMMDo', 'oMLLMMMMMMMDo', 'oMLMMMMMMMDDo',
            'oMMMMMMMMMDDo', 'oMMMMMMMMDDDo', '.oMMMMMMDLDo.', '.oMMMMDDDDDo.', '..ooDDDDDoo..', '....ooooo....'],
    'big9': ['..ooooo..', '.oMMMMMo.', 'oMWWLMMMo', 'oMWLMMMDo', 'oMLMMMMDo', 'oMMMMMDDo', 'oMMMMDDDo', '.oMDDDDo.', '..ooooo..'],
    'emr9': ['.ooooooo.', 'oLLLLLLMo', 'oLWLLMMDo', 'oLLMMMMDo', 'oLMMMMMDo', 'oLMMMMMDo', 'oLMMMMDDo', 'oMMMMDDDo', 'oMDDDDDDo', '.ooooooo.'],
    'dia11': ['.ooooooooo.', 'oWWLLLLMMMo', 'oWLLLMMMMDo', '.oLLMMMMDo.', '..oLMMMDo..', '...oMMDo...', '....oDo....', '.....o.....'],
    'goblet': ['ooooooooo', 'oWMMMMMDo', 'oWMMMMMDo', 'oWMMMMDDo', '.oMMMMDo.', '..oMMDo..', '...oMo...', '...oMo...', '..oMMDo..', '.ooooooo.'],
    'big': ['..ooo..', '.oMMMo.', 'oMWLMMo', 'oMLMMDo', 'oMMMDDo', '.oMDDo.', '..ooo..'],
    'emr': ['.ooooo.', 'oLLLLMo', 'oLWMMDo', 'oLMMMDo', 'oLMMMDo', 'oMDDDDo', '.ooooo.'],
    'dia': ['.ooooooo.', 'oWLLLLMMo', 'oLLMMMMDo', '.oLMMMDo.', '..oMMDo..', '...oDo...', '....o....'],
    'sq': ['.ooo.', 'oWLMo', 'oLMDo', 'oMDDo', '.ooo.'],
    'tri': ['...o...', '..oLo..', '.oWLMo.', 'oWLMMDo', 'oLMMDDo', '.ooooo.'],
    'stud': ['.o.', 'oWo', '.o.'],
    'pearl': ['oo', 'oo'],
}
GEMPAL = {'R': (R0, R1, R2), 'E': (E0, E1, E2), 'S': (S0, S1, S2), 'D': (D1, D2, WH), 'P': (P0, P1, P2)}


def gem(c, x, y, kind, col):
    d, m, l = GEMPAL[col]
    o = S0 if col == 'D' else d
    if kind == 'pearl':
        c.sprite(x, y, ['WL', 'LD'], {'W': WH, 'L': D2, 'D': D1}); return
    c.sprite(x, y, GEMS[kind], {'o': o, 'M': m, 'L': l, 'D': d, 'W': WH})


COIN = ['..oooo..', '.oLLMMo.', 'oLMMMMDo', '.oMMMDo.', '..oooo..']
COIN_PAL = {'o': G0, 'L': G4, 'M': G3, 'D': G2}
INGOT = ['..oooooooo..', '.oLLLLLLLLo.', 'oMMMMMMMMMMo', 'oMMMMMMMMMDo', 'oDDDDDDDDDDo', '.oooooooooo.']
INGOT_PAL = {'o': G0, 'L': G4, 'M': G2, 'D': G1}


def coin(c, x, y): c.sprite(x, y, COIN, COIN_PAL)


def heap(c, x0, x1, base, peak, seed, gems=(), bump=1.6, ncoins=1.0, shape=.55):
    """treasure mound x0..x1 rising `peak` px above row `base`; coins sit ON the contour so they break the silhouette."""
    rnd = random.Random(seed)
    mid, half = (x0 + x1) / 2, (x1 - x0) / 2
    tops = {}
    ph = [rnd.random() * 6 for _ in range(3)]
    for x in range(x0, x1 + 1):
        t = 1 - ((x - mid) / (half + .5)) ** 2
        h = peak * max(t, 0) ** shape + bump * (math.sin(x * .8 + ph[0]) * .6 + math.sin(x * .33 + ph[1]) * .4)
        tops[x] = base - max(1, int(round(h)))
    for x in range(x0, x1 + 1):
        t = tops[x]
        for y in range(t, base + 3):
            d = y - t
            c.set(x, y, G3 if d == 0 else (G2 if d < 4 else G1))
    # inner coins (sparse, chunky), then contour coins
    row = 0
    for y in range(min(tops.values()) + 3, base, 3):
        for x in range(x0 + (row % 2) * 4 - 1, x1 - 5, 8):
            xx = x + rnd.randint(-1, 1)
            if y - tops[min(max(xx + 3, x0), x1)] >= 3 and rnd.random() < .75 * ncoins: coin(c, xx, y)
        row += 1
    x = x0 - 1
    while x < x1 - 3:
        cx = min(max(x + 2, x0), x1)
        coin(c, x, tops[cx] - 2 + rnd.randint(0, 1))
        x += rnd.randint(5, 8)
    for (gx, gy, kind, col) in gems:
        gem(c, gx, gy, kind, col)
    return tops


def pearls(c, pts):
    for (x, y) in pts: gem(c, x, y, 'pearl', 'D')


def arc_pts(x0, y0, x1, y1, sag, step=2):
    pts = []
    n = max(2, int(abs(x1 - x0) / step))
    for i in range(n + 1):
        t = i / n
        pts.append((int(round(x0 + (x1 - x0) * t)), int(round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)))))
    return pts


def lock(c, cx, y, m, gemcol=None):
    lx = cx - 5
    c.rect(lx, y, lx + 9, y + 11, m[2]); c.vl(lx, y, y + 11, m[3]); c.hl(lx, lx + 9, y, m[3])
    c.vl(lx + 9, y, y + 11, m[1]); c.hl(lx, lx + 9, y + 11, m[1])
    c.set(lx + 9, y, m[2]); c.set(lx, y + 11, m[2])
    c.sprite(lx + 3, y + 4, ['oooo', 'oooo', '.oo.', '.oo.'], {'o': OUT})
    if gemcol: gem(c, lx + 2, y - 4, 'big', gemcol) if False else None


SPARK = ['..W..', '..W..', 'WWWWW', '..W..', '..W..']
SPARK_S = ['.W.', 'WWW', '.W.']


def finish(c, name, sparks=()):
    c.outline()
    for (x, y, big) in sparks:
        c.sprite(x, y, SPARK if big else SPARK_S, {'W': WH})
    n = c.ncolors()
    sz = c.save(name)
    print(name, sz, n, 'colours', '  !! TOO MANY' if n > 24 else '')


GOLD = (G0, G1, G2, G3)
IRON = (F0, F1, F2, F3)
BRONZE = (W0, B0, B1, B2)


# ================= c1: DOME (classic humped lid) =================
def dome(open_, tier=4, name=None):
    W = 66
    c = C(W + 8, 96)
    m = GOLD if tier >= 3 else (BRONZE if tier == 2 else IRON)
    L, R = 4, W + 3
    cx = (L + R) / 2; cxi = int(cx)
    if open_: lid_top, lid_h, dome_h, body_top = 2, 14, 6, 34
    else: lid_top, lid_h, dome_h, body_top = 10, 25, 13, 36
    lid_bot = lid_top + lid_h
    body_bot = body_top + 26
    VB = ((L, L + 4), (R - 4, R), (L + 18, L + 22), (R - 22, R - 18))

    def prof(x):
        dx = (x + .5 - cx) / ((R - L + 1) / 2)
        return lid_top + int(round(dome_h * (1 - math.sqrt(max(0, 1 - dx * dx)))))
    if open_: c.rect(L + 1, lid_bot, R - 1, body_top + 2, IN)
    for x in range(L, R + 1):
        t = prof(x)
        for y in range(t, lid_bot + 1):
            k = (y - lid_top) % 5
            c.set(x, y, W0 if k == 0 else (W2 if k == 1 else W1))
        c.set(x, t, m[3]); c.set(x, t + 1, m[2]); c.set(x, t + 2, m[2]); c.set(x, t + 3, m[1])
    band_h(c, L, R, lid_bot - 3, lid_bot, m)
    for (a, b) in VB:
        for x in range(a, b + 1):
            for y in range(prof(x), lid_bot - 3):
                c.set(x, y, m[3] if x == a else (m[1] if x == b else m[2]))
    if tier >= 3:   # lid crest with a ruby, like his
        c.rect(cxi - 5, lid_bot - 10, cxi + 4, lid_bot, m[2]); c.vl(cxi - 5, lid_bot - 10, lid_bot, m[3])
        c.vl(cxi + 4, lid_bot - 10, lid_bot, m[1]); c.hl(cxi - 5, cxi + 4, lid_bot - 10, m[3])
        if not open_: gem(c, cxi - 3, lid_bot - 9, 'big', 'R')
        else: gem(c, cxi - 1, lid_bot - 8, 'stud', 'R')
    if tier >= 4:
        gem(c, L + 9, lid_bot - 2 - 7, 'emr', 'E'); gem(c, R - 15, lid_bot - 2 - 7, 'emr', 'S')
        for (a, b) in VB:
            gem(c, a, lid_bot - 3, 'sq', 'R' if a in (L, R - 4) else 'D') if False else gem(c, a + 1, lid_bot - 2, 'stud', 'R')
    # body
    panel(c, L, R, body_top, body_bot)
    band_h(c, L, R, body_bot - 5, body_bot, m)
    for (a, b) in VB: band_v(c, a, b, body_top + 5, body_bot - 6, m)
    for fx in (L + 1, R - 7):
        band_h(c, fx, fx + 6, body_bot + 1, body_bot + 2, m)
    if open_:
        pk = [0, 10, 14, 17, 20][tier]
        g = [(cxi - 6, body_top - pk - 2, 'xxl', 'R'), (cxi - 19, body_top - pk + 5, 'emr9', 'E'), (cxi + 8, body_top - pk + 4, 'dia11', 'D'),
             (L + 3, body_top - 9, 'goblet', 'D'), (R - 14, body_top - 10, 'big9', 'S'), (cxi + 19, body_top - pk + 12, 'big', 'E'),
             (cxi - 28, body_top - pk + 12, 'big', 'S'), (cxi - 2, body_top - pk + 12, 'big', 'E')]
        g = g[:[0, 2, 3, 6, 8][tier]]
        heap(c, L + 1, R - 1, body_top + 1, pk, seed=7, gems=g, ncoins=[0, .4, .7, 1, 1.2][tier], shape=1.1, bump=1.2)
    band_h(c, L, R, body_top, body_top + 4, m)
    c.hl(L, R, body_top + 5, m[0])
    if open_ and tier >= 2:
        for (x, y) in ((cxi - 22, body_top + 1), (cxi + 12, body_top + 2), (cxi + 17, body_top), (L + 2, body_top + 8)):
            coin(c, x, y)
    if open_ and tier >= 3:
        for (x, y) in ((L - 2, body_bot), (R - 3, body_bot - 1), (L + 3, body_bot + 2), (R - 8, body_bot + 2)):
            coin(c, x, y)
    if tier >= 3:
        for (x, y) in ((L + 1, body_bot - 4), (R - 3, body_bot - 4), (L + 1, body_top + 1), (R - 3, body_top + 1)):
            gem(c, x, y, 'stud', 'R')
    if not open_ and tier >= 3:   # overstuffed: treasure squeezed out of the seam
        for (x, y) in ((L - 2, body_top - 2), (R - 5, body_top - 3), (R - 8, body_top - 1)): coin(c, x, y)
        gem(c, R - 23, body_top - 4, 'big', 'E')
        pearls(c, arc_pts(L + 10, body_top - 1, L + 22, body_top + 1, 6))
        gem(c, L + 15, body_top + 7, 'sq', 'S') if False else None
    lock(c, cxi, body_top - (1 if open_ else 2), m)
    sp = []
    if open_ and tier >= 3: sp = [(cxi + 3, body_top - pk - 5, True), (cxi + 15, body_top - pk + 2, False), (cxi - 18, body_top - pk + 3, False)]
    if open_ and tier >= 4: sp += [(R - 6, body_top - 13, True), (L + 5, body_top - 12, False)]
    if not open_ and tier >= 3: sp = [(cxi + 1, lid_bot - 12, False)]
    finish(c, name or ('c1-%s.png' % ('open' if open_ else 'closed')), sp)


# ================= c2: STRONGBOX (low, wide, heavy, a giant padlock) =================
def strongbox(open_, name=None):
    W = 60
    c = C(W + 16, 96)
    L, R = 8, W + 7
    cx = (L + R) / 2; cxi = int(round(cx))
    if open_: lid_top, lid_h, body_top = 3, 9, 29
    else: lid_top, lid_h, body_top = 12, 12, 24
    lid_bot = lid_top + lid_h - 1
    body_bot = body_top + 28
    m = GOLD
    if open_: c.rect(L + 1, lid_bot + 1, R - 1, body_top + 2, IN)
    # lid: iron with a bevelled top and gold lower edge
    for y in range(lid_top, lid_bot + 1):
        inset = 2 if y == lid_top else (1 if y == lid_top + 1 else 0)
        c.hl(L + inset, R - inset, y, F2 if y < lid_top + 3 else F1)
    c.hl(L + 2, R - 2, lid_top, F3)
    band_h(c, L, R, lid_bot - 3, lid_bot, m)
    # body iron plates
    c.rect(L, body_top, R, body_bot, F1)
    for x in (cxi - 18, cxi + 17): c.vl(x, body_top, body_bot, F0)
    c.hl(L, R, body_top + 5, F0)
    c.hl(L, R, body_top + 6, F2)
    band_h(c, L, R, body_bot - 4, body_bot, m)
    band_h(c, L - 1, R + 1, body_bot + 1, body_bot + 3, m)   # heavy plinth, wider than the box
    # gold corner brackets (triangles) on body
    for (x0, sx, y0, sy) in ((L, 1, body_top + 5, 1), (R, -1, body_top + 5, 1), (L, 1, body_bot - 5, -1), (R, -1, body_bot - 5, -1)):
        for i in range(10):
            for j in range(10):
                if i < 4 or j < 4:
                    if i < 10 - 0 and j < 10: c.set(x0 + sx * i, y0 + sy * j, m[3] if (i == 0 or (sy > 0 and j == 0)) else (m[1] if (i == 3 and j >= 4) or (j == 3 and i >= 4) else m[2]))
    # side handles (iron rings) break the silhouette sideways
    for (hx, s) in ((L - 1, -1), (R + 1, 1)):
        for (dx, dy) in ((0, 0), (0, 1), (1, -1), (2, -1), (3, 0), (3, 1), (3, 2), (3, 3), (3, 4), (2, 5), (1, 5), (0, 5), (0, 4)):
            c.set(hx + s * dx, body_top + 9 + dy, F2 if dy < 2 else F1)
    if open_:
        # gold ingot pyramid + coins and gems
        heap(c, L + 1, R - 1, body_top + 1, 7, seed=3, gems=(), ncoins=.8, shape=.8)
        rows = [(-24, 4), (-18, 3), (-12, 2)]
        base = body_top - 1
        for r, n in enumerate((4, 3, 2)):
            w = n * 11 + 1
            x0 = cxi - w // 2
            for i in range(n): c.sprite(x0 + i * 11, base - 5 - r * 5 - 1, INGOT, INGOT_PAL)
        gem(c, cxi - 6, base - 28, 'xxl', 'R')
        gem(c, cxi - 21, base - 19, 'emr9', 'E'); gem(c, cxi + 12, base - 18, 'big9', 'S')
        gem(c, L + 1, body_top - 7, 'dia11', 'D'); gem(c, R - 9, body_top - 6, 'big', 'E')
        band_h(c, L, R, body_top, body_top + 4, m)
        c.hl(L, R, body_top + 5, G0)
        for (x, y) in ((L - 4, body_bot + 2), (R - 1, body_bot + 2), (L + 3, body_bot + 4), (R - 9, body_bot + 4)): coin(c, x, y)
        # padlock hangs open from the hasp
        ly = body_top + 5
        c.rect(cxi - 2, body_top, cxi + 1, body_top + 6, m[1])
        pad(c, cxi, ly + 3, m, open_=True)
    else:
        band_h(c, L, R, body_top, body_top + 2, m)
        c.rect(cxi - 3, lid_bot - 6, cxi + 2, body_top + 3, m[2]); c.vl(cxi - 3, lid_bot - 6, body_top + 3, m[3]); c.vl(cxi + 2, lid_bot - 6, body_top + 3, m[1])
        pad(c, cxi, body_top + 2, m)
    finish(c, name or ('c2-%s.png' % ('open' if open_ else 'closed')), [(cxi + 3, body_top - 32, True), (L + 3, body_top - 10, False)] if open_ else [])


def pad(c, cx, y, m, open_=False):
    """oversized padlock: shackle above a fat gold body with a ruby and keyhole; y = top of the body"""
    # shackle (2 px thick arch)
    sh = [(-6, 0), (-6, -1), (-6, -2), (-6, -3), (-5, -4), (-5, -5), (-4, -6), (-3, -6), (-2, -7), (-1, -7), (0, -7), (1, -7), (2, -6), (3, -6), (4, -5), (4, -4), (5, -3), (5, -2), (5, -1), (5, 0)]
    dy = -4 if open_ else 0
    for (dx, yy) in sh:
        off = dy if dx > 0 or (open_ and dx >= -1) else 0
        off = dy if open_ else 0
        if open_ and dx > 3: continue
        c.set(cx + dx, y + yy + off, F2); c.set(cx + dx + (1 if dx < 0 else -1), y + yy + off, F1)
    w = 18; h = 16
    x0 = cx - w // 2
    for yy in range(h):
        inset = 2 if yy in (0, h - 1) else (1 if yy in (1, h - 2) else 0)
        c.hl(x0 + inset, x0 + w - 1 - inset, y + yy, m[2])
        c.set(x0 + inset, y + yy, m[3]); c.set(x0 + w - 1 - inset, y + yy, m[1])
    c.hl(x0 + 2, x0 + w - 3, y, m[3]); c.hl(x0 + 2, x0 + w - 3, y + h - 1, m[0]); c.hl(x0 + 1, x0 + w - 2, y + h - 2, m[1])
    gem(c, cx - 5, y + 2, 'xl' if False else 'big', 'R')
    gem(c, cx - 4 + 1, y + 2, 'big', 'R')
    c.sprite(cx - 2, y + 10, ['oooo', '.oo.', '.oo.'], {'o': OUT})


# ================= c3: ROUND COFFER (a fat jewel pot with a domed cap and a gem finial) =================
def coffer(open_, name=None):
    W = 60
    c = C(W + 14, 100)
    L, R = 7, W + 6
    cx = (L + R + 1) / 2; cxi = int(cx)
    rx = (R - L + 1) / 2
    lift = 14 if open_ else 0
    rim = 42                      # body top row
    # body: 6 straight rows then a round belly
    def bot(x):
        dx = (x + .5 - cx) / rx
        return rim + 6 + int(round(17 * math.sqrt(max(0, 1 - dx * dx))))
    if open_:
        c.ellipse(cx, rim - lift + 3, rx - 1, 6 + lift / 2, IN)
        c.rect(L + 1, rim - lift + 2, R - 1, rim + 1, IN)
    for x in range(L, R + 1):
        for y in range(rim, bot(x) + 1):
            d = bot(x) - y
            c.set(x, y, R1 if d > 6 else R0)
    # enamel highlight band and gold ribs following the belly
    for x in range(L, R + 1):
        b = bot(x)
        c.set(x, b, G1); c.set(x, b - 1, G2); c.set(x, b - 2, G2)
    for rx_ in (-20, -9, 8, 19):
        x = cxi + rx_
        for xx in (x, x + 1, x + 2):
            for y in range(rim + 4, bot(xx) - 1):
                c.set(xx, y, G3 if xx == x else (G1 if xx == x + 2 else G2))
    for x in range(L + 2, R - 1):
        if c.get(x, rim + 12) == R1: c.set(x, rim + 12, R2)
    band_h(c, L, R, rim, rim + 4, GOLD)
    # jewel belt
    for i, gx in enumerate(range(cxi - 26, cxi + 26, 13)):
        gem(c, gx + 3, rim + 13, 'sq', 'RESER'[i % 5] if False else ('S' if i % 2 == 0 else 'E'))
    if not open_:
        c.rect(cxi - 4, rim - 2, cxi + 3, rim + 8, G2); c.vl(cxi - 4, rim - 2, rim + 8, G3); c.vl(cxi + 3, rim - 2, rim + 8, G1)
        c.hl(cxi - 4, cxi + 3, rim + 8, G1); c.sprite(cxi - 1, rim + 2, ['oo', 'oo', 'oo'], {'o': OUT})
    # claw feet
    for fx in (cxi - 19, cxi - 3, cxi + 13):
        fb = bot(fx + 3)
        c.sprite(fx, fb, ['.LMMMD.', 'LMMMMMD', 'MMDMDMD'], {'L': G3, 'M': G2, 'D': G1})
    # lid: half-ellipse dome, overhanging rim, finial
    lb = rim - 1 - lift
    lrx = rx + 1
    for x in range(L - 1, R + 2):
        dx = (x + .5 - cx) / lrx
        if abs(dx) > 1: continue
        top = lb - int(round(15 * math.sqrt(1 - dx * dx)))
        for y in range(top, lb + 1):
            d = y - top
            c.set(x, y, G3 if d == 0 else (G2 if d < 3 else (R1 if y < lb - 3 else R0)))
    for x in range(L - 1, R + 2):
        dx = (x + .5 - cx) / lrx
        top = lb - int(round(15 * math.sqrt(max(0, 1 - dx * dx))))
        # ribs on the lid
    for rx_ in (-14, -1, 12):
        for xx in range(cxi + rx_, cxi + rx_ + 3):
            dx = (xx + .5 - cx) / lrx
            top = lb - int(round(15 * math.sqrt(max(0, 1 - dx * dx))))
            for y in range(top, lb):
                if c.get(xx, y) in (R0, R1): c.set(xx, y, G3 if xx == cxi + rx_ else (G1 if xx == cxi + rx_ + 2 else G2))
    band_h(c, L - 1, R + 1, lb - 3, lb, GOLD)
    for x in range(L - 1, R + 2):
        pass
    # finial: stalk + big ruby on top
    ft = lb - 15
    c.rect(cxi - 2, ft - 4, cxi + 1, ft, G2); c.vl(cxi - 2, ft - 4, ft, G3); c.vl(cxi + 1, ft - 4, ft, G1)
    c.hl(cxi - 4, cxi + 3, ft - 4, G2); c.hl(cxi - 4, cxi + 3, ft - 5, G3)
    gem(c, cxi - 4, ft - 12, 'big', 'R')
    gem(c, cxi - 9, lb - 10, 'sq', 'S' if False else 'E'); gem(c, cxi + 5, lb - 10, 'sq', 'E')
    if open_:
        heap(c, L + 2, R - 2, rim + 1, 15, seed=21, ncoins=1.1, gems=[
            (cxi - 6, rim - 18, 'xxl', 'R'), (cxi - 20, rim - 12, 'emr9', 'E'), (cxi + 8, rim - 13, 'dia11', 'D'),
            (L + 3, rim - 7, 'big9', 'S'), (R - 11, rim - 7, 'big', 'E')])
        band_h(c, L, R, rim, rim + 4, GOLD)
        # pearl strand draped over the rim
        pearls(c, arc_pts(L + 3, rim, cxi - 2, rim + 1, 7))
        pearls(c, arc_pts(cxi + 4, rim - 1, R - 4, rim + 2, 5))
        for (x, y) in ((L - 5, bot(L) + 1), (R + 1, bot(R) - 2), (L + 2, bot(L + 4) + 4), (R - 8, bot(R - 6) + 4)): coin(c, x, y)
    finish(c, name or ('c3-%s.png' % ('open' if open_ else 'closed')), [(cxi + 3, rim - 22, True), (cxi - 14, rim - 14, False)] if open_ else [(cxi + 1, lb - 30, False)])


# ================= c4: BEAST (the lid is a horned sea-beast's head; opening = its jaw) =================
def horn(c, pts, r0, r1, flip):
    n = len(pts)
    for i, (x, y) in enumerate(pts):
        r = r0 + (r1 - r0) * i / (n - 1)
        for yy in range(int(y - r) - 1, int(y + r) + 2):
            for xx in range(int(x - r) - 1, int(x + r) + 2):
                if (xx + .5 - x) ** 2 + (yy + .5 - y) ** 2 <= r * r:
                    lx = (xx + .5 - x) * (-1 if flip else 1)
                    c.set(xx, yy, WH if lx < -r * .45 and i > 1 else (D2 if lx < r * .35 else D1))


def beast(open_, name=None):
    W = 56
    c = C(W + 30, 110)
    L, R = 15, W + 14
    cx = (L + R + 1) / 2; cxi = int(cx)
    lift = 13 if open_ else 0
    body_top = 46
    body_bot = body_top + 22
    lid_bot = body_top - 1 - lift
    lid_top = lid_bot - 23
    # horns (drawn first: the head covers their roots)
    for flip in (False, True):
        pts = []
        for i in range(16):
            t = i / 15
            x = L + 5 - 14 * t + 2 * t * t
            y = lid_top + 9 - 3 * t - 12 * t * t
            if flip: x = 2 * cx - x - 1
            pts.append((x, y))
        horn(c, pts, 6, 1.4, flip)
    if open_:
        c.rect(L + 2, lid_bot - 2, R - 2, body_top + 3, R0)
        c.rect(L + 6, lid_bot + 1, R - 6, body_top + 3, IN)
    # head shape: rounded top corners
    for x in range(L, R + 1):
        d = min(x - L, R - x)
        top = lid_top + (6 - d if d < 6 else 0) + (1 if d < 2 else 0)
        for y in range(top, lid_bot + 1):
            k = (y - lid_top) % 5
            c.set(x, y, W0 if k == 0 else (W2 if k == 1 else W1))
        c.set(x, top, G3); c.set(x, top + 1, G2); c.set(x, top + 2, G1)
    for (a, b) in ((L, L + 4), (R - 4, R)):
        for x in range(a, b + 1):
            for y in range(lid_top, lid_bot + 1):
                if c.get(x, y) is not None: c.set(x, y, G3 if x == a else (G1 if x == b else G2))
    # angry brow: a gold V
    for i in range(20):
        for s in (-1, 1):
            x = cxi + s * (i + 2) - (1 if s < 0 else 0)
            y = lid_top + 9 - (i * 6) // 19
            for k in range(4):
                c.set(x, y + k, G3 if k == 0 else (G2 if k < 3 else G1))
    # eyes: glowing emeralds under the brow
    for s in (-1, 1):
        ex = cxi + s * 11 - 4 + (1 if s > 0 else 0)
        ey = lid_top + 11
        c.rect(ex - 1, ey - 1, ex + 7, ey + 7, OUT)
        gem(c, ex, ey, 'big', 'E')
    # snout plate with nostrils
    for j, y in enumerate(range(lid_top + 9, lid_bot - 2)):     # snout: a tapering gold muzzle
        hw = 5 + (j * 3) // 12
        c.hl(cxi - hw, cxi + hw - 1, y, G2); c.set(cxi - hw, y, G3); c.set(cxi + hw - 1, y, G1)
    c.hl(cxi - 5, cxi + 4, lid_top + 9, G3)
    c.sprite(cxi - 4, lid_bot - 8, ['oo..oo', 'oo..oo'], {'o': OUT})
    band_h(c, L, R, lid_bot - 3, lid_bot, GOLD)
    # fangs: upper hang from the lid, lower stand on the body
    def fang(x, y, h, down, hw=3):
        for j in range(h):
            w = max(1, hw - (j * hw) // h)
            yy = y + j if down else y - j
            for i in range(w * 2 - 1 if w > 1 else 1):
                xx = x - (w - 1) + i
                c.set(xx, yy, WH if i == 0 and w > 1 else (D1 if i == (w * 2 - 2) else D2))
    upper = [(cxi - 16, 11, 4), (cxi + 15, 11, 4)]
    lower = [(L + 8, 7, 3), (R - 8, 7, 3)]
    # body
    panel(c, L, R, body_top, body_bot)
    for (a, b) in ((L, L + 4), (R - 4, R)): band_v(c, a, b, body_top, body_bot - 5, GOLD)
    band_h(c, L, R, body_bot - 4, body_bot, GOLD)
    for fx in (L + 1, R - 8):
        c.sprite(fx, body_bot + 1, ['LMMMMMD', '.LMDMD.'], {'L': G3, 'M': G2, 'D': G1})
    if open_:
        heap(c, L + 2, R - 2, body_top + 1, 15, seed=5, ncoins=1.1, shape=1.0, gems=[
            (cxi - 6, body_top - 16, 'xxl', 'R'), (cxi - 16, body_top - 11, 'big9', 'S'), (cxi + 7, body_top - 11, 'dia11', 'D'),
            (L + 2, body_top - 8, 'emr9', 'E'), (R - 10, body_top - 8, 'big', 'E')])
    band_h(c, L, R, body_top, body_top + 3, GOLD)
    for (x, h, hw) in lower: fang(x, body_top - 1, h if open_ else 4, False, hw)
    for (x, h, hw) in upper: fang(x, lid_bot + 1, h if open_ else 5, True, hw)
    # nose ring (the lock; gone when the jaw opens)
    ry = lid_bot - 2 if not open_ else -50
    for (dx, dy) in ((-3, 1), (-4, 2), (-4, 3), (-4, 4), (-3, 5), (-2, 6), (-1, 6), (0, 6), (1, 6), (2, 5), (3, 4), (3, 3), (3, 2), (2, 1)):
        c.set(cxi + dx, ry + dy + (0 if not open_ else 0), G2 if dy < 4 else G1)
        c.set(cxi + dx + (1 if dx < 0 else -1), ry + dy, G3 if dy < 4 and dx < 0 else c.get(cxi + dx + (1 if dx < 0 else -1), ry + dy))
    gem(c, cxi - 2, ry + 5, 'stud', 'R') if False else gem(c, cxi - 3, ry + 5, 'sq', 'R')
    if open_:
        for (x, y) in ((cxi - 20, body_top + 1), (cxi + 14, body_top + 2), (L - 3, body_bot), (R - 2, body_bot - 1), (L + 3, body_bot + 3)):
            coin(c, x, y)
    finish(c, name or ('c4-%s.png' % ('open' if open_ else 'closed')), [(cxi + 3, body_top - 20, True)] if open_ else [])


if __name__ == '__main__':
    for o in (False, True):
        dome(o); strongbox(o); coffer(o); beast(o)
    for t in range(1, 5):
        dome(True, tier=t, name='ladder-%d.png' % t)

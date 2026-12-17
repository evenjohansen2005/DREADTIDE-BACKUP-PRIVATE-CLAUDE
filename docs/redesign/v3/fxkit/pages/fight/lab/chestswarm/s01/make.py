# s01 ICON CLASSIC chest swarm (brief 132), Opus 5.5. Flat frontal RPG reward-icon chests, exact shape code at 1x.
# usage: python3 make.py   (writes c1..c4 closed/open, ladder-1..4 next to this file)
import os, random
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))

P = {  # hue-shifted ramps
    'ol': (34, 14, 20),
    'g0': (122, 52, 18), 'g1': (196, 104, 22), 'g2': (240, 164, 32), 'g3': (255, 214, 72), 'g4': (255, 246, 176),
    'w0': (58, 26, 26), 'w1': (92, 44, 30), 'w2': (130, 68, 38), 'w3': (166, 96, 52),
    'k0': (22, 8, 24), 'k1': (44, 18, 40), 'k2': (66, 30, 52),
    'r0': (110, 6, 40), 'r1': (206, 22, 58), 'r2': (255, 84, 92),
    'e0': (6, 74, 60), 'e1': (24, 168, 84), 'e2': (122, 236, 122),
    'b0': (24, 40, 132), 'b1': (50, 120, 255), 'b2': (140, 210, 255),
    'a0': (70, 20, 120), 'a1': (156, 70, 230),
    's0': (92, 108, 140), 's1': (176, 196, 220), 'wh': (255, 255, 255),
    'i0': (40, 44, 62), 'i1': (78, 86, 110), 'i2': (128, 140, 166),
}

class C:
    def __init__(s, w, h): s.w, s.h, s.px = w, h, {}
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.px[(x, y)] = c
    def rect(s, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w): s.set(i, j, c)
    def outline(s):
        add = []
        for (x, y) in list(s.px):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in s.px: add.append((x + dx, y + dy))
        for x, y in add: s.set(x, y, 'ol')
    def save(s, name):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.px.items(): im.putpixel((x, y), P[c] + (255,))
        b = im.getbbox(); im = im.crop((b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1))
        im.save(os.path.join(HERE, name)); return im

def hband(c, x, y, w, h, gold):
    hi, a, b, d, dd = gold
    for j in range(h):
        c.rect(x, y + j, w, 1, hi if j == 0 else (dd if j == h - 1 else (a if j < h / 2 else b)))
    c.rect(x, y + h, w, 1, 'ol')

def vband(c, x, y, w, h, gold):
    hi, a, b, d, dd = gold
    for i in range(w):
        c.rect(x + i, y, 1, h, a if i == 0 else (d if i == w - 1 else b))
    c.rect(x - 1, y, 1, h, 'ol'); c.rect(x + w, y, 1, h, 'ol'); c.rect(x, y, w, 1, hi)

def planks(c, x, y, w, h, wood, plank=4, seed=1):
    d, m, l, hl = wood; r = random.Random(seed)
    for j in range(h):
        k = j % plank
        c.rect(x, y + j, w, 1, l if k == 0 else (d if k == plank - 1 else m))
    for j in range(0, h, plank):
        for _ in range(max(1, w // 14)):
            gx = x + r.randrange(1, max(2, w - 4)); c.rect(gx, y + j + 1, 3, 1, d if r.random() < .5 else hl)

RAMP = {'r': ('r0', 'r1', 'r2'), 'e': ('e0', 'e1', 'e2'), 'b': ('b0', 'b1', 'b2'), 'a': ('a0', 'a1', 's1'), 's': ('s0', 's1', 'wh')}
def gem(c, cx, cy, kind, size=2):
    ramp = RAMP[kind]; rr = size + .5
    for j in range(-size - 1, size + 2):
        for i in range(-size - 1, size + 2):
            d = (i * i + j * j) ** .5
            if d <= rr:
                col = ramp[1]
                if i + j > size * .9: col = ramp[0]
                if i + j < -size * .6: col = ramp[2]
                c.set(cx + i, cy + j, col)
            elif d <= rr + 1: c.set(cx + i, cy + j, 'ol')
    c.set(cx - max(1, size // 2), cy - max(1, size // 2), 'wh')
    if size >= 3: c.set(cx - size // 2 + 1, cy - size // 2, 'wh')

def dgem(c, cx, cy, kind, size=3):
    ramp = RAMP[kind]
    for j in range(-size - 1, size + 2):
        for i in range(-size - 1, size + 2):
            d = abs(i) + abs(j)
            if d <= size:
                col = ramp[1] if i >= 0 else ramp[2]
                if j > 0 and i >= 0: col = ramp[0]
                c.set(cx + i, cy + j, col)
            elif d <= size + 1: c.set(cx + i, cy + j, 'ol')
    c.set(cx - 1, cy - 1, 'wh')

def coin(c, cx, cy, edge=False):
    if edge:
        c.rect(cx - 2, cy, 5, 1, 'g3'); c.rect(cx - 2, cy + 1, 5, 1, 'g1')
        for i in range(-3, 4): c.set(cx + i, cy - 1, 'ol'); c.set(cx + i, cy + 2, 'ol')
        for k in (0, 1): c.set(cx - 3, cy + k, 'ol'); c.set(cx + 3, cy + k, 'ol')
        return
    rows = [(-1, 1, 'g3'), (-2, 2, 'g2'), (-2, 2, 'g2'), (-1, 1, 'g1')]
    for j, (a, b, col) in enumerate(rows):
        c.set(cx + a - 1, cy + j, 'ol'); c.set(cx + b + 1, cy + j, 'ol')
        for i in range(a, b + 1): c.set(cx + i, cy + j, col)
    for i in range(-1, 2): c.set(cx + i, cy - 1, 'ol'); c.set(cx + i, cy + 4, 'ol')
    c.set(cx - 1, cy + 1, 'g4'); c.set(cx + 1, cy + 2, 'g1')

def sparkle(c, x, y, big=False):
    c.set(x, y, 'wh')
    for d in ((1, 0), (-1, 0), (0, 1), (0, -1)): c.set(x + d[0], y + d[1], 'g4' if big else 'wh')
    if big:
        for d in ((2, 0), (-2, 0), (0, 2), (0, -2)): c.set(x + d[0], y + d[1], 'g4')

def _goblet(c, x, ybase):
    cup = [(-4, 4), (-4, 4), (-3, 3), (-3, 3), (-2, 2), (-1, 1), (0, 0), (0, 0), (-2, 2), (-3, 3)]
    y = ybase - len(cup)
    for j, (a, b) in enumerate(cup):
        for i in range(a, b + 1):
            col = 'g3' if i <= a + 1 else ('g1' if i >= b - 1 else 'g2')
            if j == 0: col = 'g4'
            c.set(x + i, y + j, col)
        c.set(x + a - 1, y + j, 'ol'); c.set(x + b + 1, y + j, 'ol')
    for i in range(-4, 5): c.set(x + i, y - 1, 'ol')
    c.rect(x - 3, y, 7, 1, 'k1'); c.set(x - 2, y + 2, 'wh')
    gem(c, x, y + 3, 'e', 1)

def _crown(c, x, ybase):
    y = ybase - 9
    for i in range(-6, 7):
        for j in range(5, 9): c.set(x + i, y + j, 'g2' if j < 8 else 'g1')
        c.set(x + i, y + 5, 'g3')
    for tip in (-6, 0, 6):
        for j in range(0, 5):
            for i in range(-1, 2):
                if abs(i) <= j // 2: c.set(x + tip + i, y + j, 'g3' if i <= 0 else 'g1')
        c.set(x + tip, y - 1, 'wh')
    for tip in (-3, 3):
        for j in range(3, 5): c.set(x + tip, y + j, 'g2')
    gem(c, x, y + 6, 'r', 1); c.set(x - 4, y + 7, 'e1'); c.set(x + 4, y + 7, 'b1'); c.set(x - 4, y + 6, 'e2'); c.set(x + 4, y + 6, 'b2')

def _pearls(c, x0, W, ybody, fx):
    sx = x0 + int(W * fx)
    for i in range(7):
        px_, py = sx + i * 2, ybody + 2 + int(4 * (1 - ((i - 3) / 3) ** 2))
        c.rect(px_, py, 2, 2, 's1'); c.set(px_, py, 'wh'); c.set(px_ + 1, py + 1, 's0')

def _sword(c, x, ybase):
    ybase += 4
    for k in range(16):
        c.set(x + k // 2, ybase - k, 's1'); c.set(x + k // 2 + 1, ybase - k, 's0')
    hx, hy = x + 8, ybase - 16
    c.rect(hx - 3, hy, 8, 2, 'g2'); c.rect(hx - 3, hy, 8, 1, 'g4')
    c.rect(hx, hy - 4, 2, 4, 'w2'); gem(c, hx + 1, hy - 6, 'r', 1)

# ---------- round 2 construction ----------
GOLD = ('g4', 'g3', 'g2', 'g1', 'g0')
IRON = ('i2', 'i2', 'i1', 'i0', 'i0')
DOME = (8, 5, 3, 2, 1, 1)         # stepped rounding of the lid's top corners

def dome_cells(x, y, w, h, dome=DOME):
    cells = set(); tops = {}
    for i in range(x, x + w):
        e = min(i - x, x + w - 1 - i)
        t = 0
        for k, ins in enumerate(dome):
            if e < ins: t = k + 1
        tops[i] = y + t
        for j in range(y + t, y + h): cells.add((i, j))
    return cells, tops

def lock_plate(c, cx, y, w, h, gemk=None):
    for j in range(h):
        inset = max(0, j - (h - 4))
        a, b = -w // 2 + inset, w // 2 - inset
        for i in range(a, b):
            col = 'g3' if i < a + 2 else ('g1' if i >= b - 2 else 'g2')
            if j == 0: col = 'g4'
            c.set(cx + i, y + j, col)
        c.set(cx + a - 1, y + j, 'ol'); c.set(cx + b, y + j, 'ol')
    c.rect(cx - w // 2, y - 1, w, 1, 'ol'); c.rect(cx - 2, y + h, 4, 1, 'ol')
    if gemk:
        gem(c, cx, y + 4, gemk, 2); c.rect(cx - 1, y + 8, 2, 3, 'k0')
    else:
        c.rect(cx - 1, y + 3, 2, 2, 'k0'); c.rect(cx - 2, y + 4, 4, 2, 'k0'); c.rect(cx - 1, y + 6, 2, 3, 'k0')

def lid(c, x, y, w, h, st, band, rich, seed, opened=False):
    wood = st['wood']; cells, tops = dome_cells(x, y, w, h, st.get('dome', DOME))
    if opened:   # the raised lid sits back in shadow so the treasure is the brightest thing
        sh = {'w0': 'k0', 'w1': 'w0', 'w2': 'w1', 'w3': 'w2', 'g0': 'w0', 'g1': 'g0', 'g2': 'g1', 'g3': 'g2', 'g4': 'g3',
              'r0': 'k1', 'r1': 'r0', 'r2': 'r1', 'k0': 'k0', 'i0': 'k0', 'i1': 'i0', 'i2': 'i1'}
        wood = tuple(sh.get(k, k) for k in wood); band = tuple(sh.get(k, k) for k in band)
    planks(c, x, y, w, h, wood, plank=st.get('lidplank', 5), seed=seed + 7)
    for (i, j) in list(c.px):
        if y <= j < y + h and x <= i < x + w and (i, j) not in cells: del c.px[(i, j)]
    for i in range(x, x + w): c.set(i, tops[i], wood[3])
    hband(c, x, y + h - 4, w, 4, band)
    cw = st.get('cw', 6)
    ribs = [x, x + w - cw] + [x + int(w * f) - 2 for f in st.get('inner', (1 / 3, 2 / 3))]
    for k, bx in enumerate(ribs):
        bw = cw if k < 2 else 4
        t = min(tops[i] for i in range(bx, bx + bw)) - (0 if k < 2 else 1)   # inner ribs stand 1 px proud of the dome
        vband(c, bx, t, bw, y + h - 4 - t, band)
        for i in range(bx, bx + bw):
            for j in range(t, tops[i]): c.set(i, j, band[2])
            c.set(i, t, band[0])
        c.rect(bx - 1, t, 1, 1, 'ol'); c.rect(bx + bw, t, 1, 1, 'ol')
        if k < 2:   # corner ribs follow the dome, so the lid keeps its rounded shoulders
            for i in range(bx - 1, bx + bw + 1):
                for j in range(y - 2, y + h):
                    if (i, j) not in cells and (i, j) in c.px: del c.px[(i, j)]
            for i in range(bx, bx + bw):
                if i in tops: c.set(i, tops[i], band[0])
    if rich >= 3 and st.get('lidgem') and opened:
        cxm = x + w // 2
        dgem(c, cxm, y + 5, st['lidgem'], 3 if rich >= 4 else 2)
    if rich >= 4 and st.get('lidrow'):
        for f in (1 / 6, 5 / 6):
            gem(c, x + int(w * f), y + h // 2 - 1, st['lidrow'], 1)
        cw = st.get('cw', 6)
        for bx in [x + int(w * f) - 2 for f in st.get('inner', (1 / 3, 2 / 3))]:
            gem(c, bx + 2, y + h // 2 - 2, st.get('stud', 'r'), 1)

def body(c, x, y, w, h, st, band, rich, seed):
    planks(c, x, y, w, h, st['wood'], plank=st.get('plank', 4), seed=seed)
    hband(c, x, y, w, 4, band)
    hband(c, x, y + h - 5, w, 5, band)
    if st.get('midband'): hband(c, x, y + h // 2, w, 3, band)
    cw = st.get('cw', 6)
    for bx in (x, x + w - cw): vband(c, bx, y + 5, cw, h - 10, band)
    for f in st.get('inner', (1 / 3, 2 / 3)):
        vband(c, x + int(w * f) - 2, y + 5, 4, h - 10, band)
    if rich >= 3:
        for sx in (x + 3, x + w - 4, x + int(w / 3), x + int(2 * w / 3)):
            gem(c, sx, y + h - 3, st.get('stud', 'r'), 1)
    if st.get('feet', True):
        for fx in (x + 1, x + w - 8):
            c.rect(fx, y + h + 1, 7, 2, band[3]); c.rect(fx, y + h + 1, 7, 1, band[2])

def pile(c, x0, x1, ybase, peak, seed, rich):
    """treasure mound: silhouette made of coin-sized lumps; inside, overlapping coins with dark-gold gaps."""
    r = random.Random(seed); w = x1 - x0; top = {}
    for x in range(x0, x1):
        t = (x - x0 + .5) / w
        top[x] = ybase - int(peak * max(0, 1 - abs(2 * t - 1) ** 1.6) ** .7)
    for x in range(x0, x1, 5):            # lumpy edge
        dy = r.choice((0, 1, 2))
        for k in range(1, 4):
            if x + k in top: top[x + k] -= dy
    for x in range(x0, x1):
        for y in range(top[x], ybase + 1): c.set(x, y, 'g1')
    # coins: jittered discs, back to front, so the pile reads as loose coins (not bricks)
    pts = []
    for y in range(min(top.values()) - 1, ybase + 2, 3):
        for x in range(x0, x1, 4):
            pts.append((y + r.randrange(0, 2), x + r.randrange(-1, 3)))
    for (y, x) in sorted(pts):
        if x in top and y >= top[x] - 1: _pcoin(c, x, y, top)
    return top

def _pcoin(c, cx, y, top):
    # 6x5 coin disc: bright upper-left face, dark-gold rim lower-right
    rows = [".oooo.", "o4332o", "o3322o", "o3221o", ".oooo."]
    cmap = {'o': 'g0', '4': 'g4', '3': 'g3', '2': 'g2', '1': 'g1'}
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            xx = cx + i - 3
            if ch != '.' and xx in top and y + j >= top[xx]: c.set(xx, y + j, cmap[ch])

def treasure(c, x0, W, ybody, rich, st, seed):
    peak = {1: 5, 2: 9, 3: 13, 4: st.get('peak', 15)}[rich]
    top = pile(c, x0 + 3, x0 + W - 3, ybody + 1, peak, seed + 11, rich)
    def ty(x): return top.get(x, ybody)
    for x in top: c.set(x, top[x] - 1, 'ol')
    if rich == 1: return top
    for (kind, fx, minr) in st.get('props', ()):
        if rich < minr: continue
        px_ = x0 + int(W * fx)
        {'goblet': lambda: _goblet(c, px_, ty(px_) + 2), 'crown': lambda: _crown(c, px_, ty(px_) + 3),
         'sword': lambda: _sword(c, px_, ty(px_) + 2), 'plate': lambda: _plate(c, px_, ty(px_) + 4),
         'pearls': lambda: _pearls(c, x0, W, ybody, fx)}[kind]()
    for (fx, dy, kind, size, minr) in st.get('gems', []):
        if rich >= minr:
            gx = x0 + int(W * fx); (dgem if size < 0 else gem)(c, gx, ty(gx) + dy, kind, abs(size))
    if rich >= 4 and st.get('crown_top', True):
        cx = x0 + W // 2; _crown(c, cx, ty(cx) - 1)
    if rich >= 2:
        hg = st.get('hero', ('r', 4)); cx = x0 + W // 2
        gem(c, cx, ty(cx) + 3, hg[0], {2: 2, 3: 3, 4: hg[1]}[rich])
    return top

def _plate(c, x, ybase):
    dgem(c, x, ybase - 5, 's', 5); c.set(x - 2, ybase - 8, 'wh'); c.set(x - 3, ybase - 7, 'wh'); return

    # a silver disc/plate standing on edge behind the gems (white contrast)
    for j in range(-5, 6):
        for i in range(-5, 6):
            d = (i * i + j * j) ** .5
            if d <= 5.4: c.set(x + i, ybase - 6 + j, 'wh' if i + j < -5 else ('s1' if d < 3.5 or i + j < 2 else 's0'))
            elif d <= 6.4: c.set(x + i, ybase - 6 + j, 'ol')

def chest(state, st, rich=4, seed=1):
    W, BH, LH = st['W'], st['BH'], st['LH']
    band = GOLD if rich >= 2 else IRON
    H = 104; c = C(W + 24, H); x0 = 12; yb = H - 6 - BH
    lw, lh = st.get('lockw', 12), st.get('lockh', 13)
    if state == 'closed':
        body(c, x0, yb, W, BH, st, band, rich, seed)
        lid(c, x0, yb - LH, W, LH, st, band, rich, seed)
        c.rect(x0, yb - 1, W, 1, 'ol')
        lock_plate(c, x0 + W // 2, yb - 5, lw, lh + 2, st.get('lockgem') if rich >= 3 else None)
    else:
        LO = st.get('openlid', 17); gap = st.get('gap', 12)
        ylid = yb - LO - gap
        lid(c, x0 + 1, ylid, W - 2, LO, st, band, rich, seed, opened=True)
        yi = ylid + LO + 1
        for j in range(yi, yb):
            for i in range(x0 + 1, x0 + W - 1): c.set(i, j, 'k0' if j > yi + 2 else 'k1')
        c.rect(x0, yi, 1, yb - yi, 'ol'); c.rect(x0 + W - 1, yi, 1, yb - yi, 'ol')
        vband(c, x0 + 1, yi, 3, yb - yi, band); vband(c, x0 + W - 4, yi, 3, yb - yi, band)
        treasure(c, x0, W, yb, rich, st, seed)
        body(c, x0, yb, W, BH, st, band, rich, seed)
        if rich >= 2:
            for (fx, dy, e) in st.get('spill', ((.16, 1, False), (.8, 2, True))):
                coin(c, x0 + int(W * fx), yb + dy, e)
        if rich >= 4 and any(p[0] == 'pearls' for p in st.get('props', ())):
            _pearls(c, x0, W, yb, [p for p in st['props'] if p[0] == 'pearls'][0][1])
        lock_plate(c, x0 + W // 2, yb + 1, lw, lh, st.get('lockgem') if rich >= 3 else None)
        if rich >= 4:
            fy = yb + BH + 1
            pass
    c.outline()
    if state == 'open' and rich >= 3:
        for (fx, dy, big) in st.get('sparkles', ()):
            sparkle(c, x0 + int(W * fx), yb - st.get('peak', 17) + dy, big and rich >= 4)
    return c

W1 = ('w0', 'w1', 'w2', 'w3')
S1 = dict(W=62, BH=26, LH=24, wood=W1, dome=(16, 11, 8, 6, 4, 3, 2, 1, 1), cw=6, inner=(1 / 3, 2 / 3), lockgem='r', lidgem='r', lidrow='r', stud='r',
          hero=('r', 5), peak=18, openlid=22, gap=12, lockw=12,
          props=(('plate', .3, 3), ('goblet', .76, 3), ('pearls', .62, 4)),
          gems=[(.22, 3, 'e', 3, 2), (.80, 3, 'b', 3, 2), (.66, 4, 'e', 2, 3), (.12, 4, 'b', 2, 4),
                (.88, 4, 'e', 2, 4), (.44, 6, 's', 1, 4), (.36, 7, 'r', 1, 4)],
          sparkles=((.14, -4, True), (.86, -6, True), (.62, -14, False)))
S2 = dict(W=60, BH=28, LH=19, wood=('w0', 'g0', 'g1', 'g2'), plank=7, lidplank=6, cw=7, inner=(.5,), midband=True,
          lockgem='b', lidgem='b', lidrow='r', stud='b', hero=('b', 5), peak=18,
          props=(('pearls', .14, 4), ('plate', .76, 3)),
          gems=[(.22, 3, 'r', 3, 2), (.33, 5, 'e', 2, 3), (.66, 4, 'r', 2, 3), (.88, 4, 'e', 2, 4), (.12, 4, 'a', 2, 4), (.42, 6, 's', -2, 4)],
          sparkles=((.18, -2, True), (.8, -6, True), (.5, -12, False)))
S3 = dict(W=66, BH=26, LH=20, wood=W1, cw=6, inner=(.5,), lockgem='a', lidgem='a', lidrow='a', stud='a', midband=True,
          hero=('a', 5), peak=18, lockw=12, crown_top=False,
          props=(('plate', .7, 3), ('goblet', .24, 3), ('pearls', .1, 4)),
          gems=[(.36, 3, 'r', 3, 2), (.64, 3, 'e', 3, 2), (.12, 4, 'e', 2, 3), (.88, 4, 'r', 2, 3), (.5, 7, 's', 1, 4), (.8, 4, 'e', 1, 4)],
          sparkles=((.14, -4, True), (.86, -6, True), (.5, -14, False)))
S4 = dict(W=54, BH=30, LH=22, wood=('r0', 'r0', 'r1', 'r2'), plank=6, lidplank=6, inner=(.5,), lockgem='e', lidgem='e', lidrow='e', stud='e',
          hero=('e', 5), peak=17, openlid=18, props=(('goblet', .74, 3), ('plate', .26, 3)),
          gems=[(.14, 4, 'r', 2, 2), (.88, 4, 'b', 2, 3), (.38, 5, 's', -2, 3), (.62, 5, 'a', 2, 4)],
          sparkles=((.16, -2, True), (.86, -4, False), (.5, -12, True)))

if __name__ == '__main__':
    for n, st in enumerate((S1, S2, S3, S4), 1):
        chest('closed', st, 4, seed=n).save('c%d-closed.png' % n)
        chest('open', st, 4, seed=n).save('c%d-open.png' % n)
    for r in (1, 2, 3, 4):
        chest('open', S1, r, seed=1).save('ladder-%d.png' % r)
    print('ok')

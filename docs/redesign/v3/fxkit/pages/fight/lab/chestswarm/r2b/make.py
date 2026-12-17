# r2b THE PIRATE'S HOARD, round 2 (brief 136), base s02 c1. Opus 5.5, 2026-12-16 (UTC).
# usage: python3 make.py   -> c1/c2 closed+open, ladder-1..7, ladder-open-7, ladder-strip.png, next to this file.
# Flat, frontal, symmetric; exact shape code + character grids; hard pixels; 1x output; <= 24 colours per sprite.
import os, math
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))

def hx(s): s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))

P = dict(
    O=(28, 12, 22),                                                                          # outline: dark plum
    g0=(118, 50, 20), g1=(190, 96, 22), g2=(236, 156, 32), g3=(255, 210, 66), g4=(255, 248, 176),  # gold
    w0=(52, 24, 28), w1=(94, 46, 34), w2=(138, 72, 42), w3=(170, 102, 54),                   # wood
    i1=(58, 26, 34),                                                                         # interior (with O as its dark)
    k0=(110, 116, 150), k1=(178, 188, 214), k2=(232, 238, 248), W=(255, 255, 255),          # silver / bone (cool)
    r0=(110, 8, 40), r1=(214, 30, 54), r2=(255, 116, 104),                                  # ruby
    e0=(10, 82, 66), e1=(30, 186, 96), e2=(170, 250, 150),                                  # emerald
    b0=(26, 38, 130), b1=(52, 124, 240), b2=(156, 216, 255),                                # sapphire
    n0=(46, 44, 60), n1=(82, 84, 104), n2=(130, 136, 156), n3=(176, 184, 202),              # iron
)
# rarity accent ramps: a0 deep, a1 the exact rarity colour, a2 light, a3 near-white core
RAR = {
    1: ('COMMON', '#6E7688', '#C8D0DC', '#E6EBF2', '#FFFFFF'),
    2: ('UNCOMMON', '#1E7A3A', '#5CE06A', '#B6FFAE', '#F0FFE8'),
    3: ('RARE', '#1C4CA8', '#4AA0FF', '#A8D8FF', '#EEF8FF'),
    4: ('EPIC', '#5A2496', '#B060FF', '#DCB0FF', '#F8EEFF'),
    5: ('LEGENDARY', '#B86A10', '#FFD23C', '#FFF09A', '#FFFFF0'),
    6: ('MYTHICAL', '#8E0E36', '#FF2E63', '#FF9AB4', '#FFF0F4'),
    7: ('CALAMITY', '#0E6E78', '#19D3C5', '#8FF5EA', '#E8FFF9'),
}
NAVY = dict(v0=hx('#0B1026'), v1=hx('#16224A'), v2=hx('#243A72'))   # calamity wood: the deep sea

GOLD = ('g0', 'g1', 'g2', 'g3', 'g4')
IRON = ('O', 'n0', 'n1', 'n2', 'n3')


class C:
    def __init__(s, w=120, h=120):
        s.w, s.h, s.px = w, h, {}
        s.pal = dict(P)

    def set(s, x, y, c):
        if c is not None and 0 <= x < s.w and 0 <= y < s.h:
            s.px[(x, y)] = c

    def get(s, x, y): return s.px.get((x, y))

    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.set(x, y, c)

    def hline(s, x0, x1, y, c): s.rect(x0, y, x1, y, c)
    def vline(s, x, y0, y1, c): s.rect(x, y0, x, y1, c)

    def stamp(s, x0, y0, rows, key):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch not in '. ':
                    s.set(x0 + i, y0 + j, key.get(ch, ch))

    def poly(s, pts, c):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            for x in range(int(min(xs)), int(max(xs)) + 1):
                if inside(pts, x + 0.5, y + 0.5):
                    s.set(x, y, c)

    def outline(s, c='O', skip=()):
        add = [(x, y) for y in range(s.h) for x in range(s.w) if (x, y) not in s.px and
               any(s.px.get((x + dx, y + dy)) not in (None,) + tuple(skip) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for p in add:
            s.px[p] = c

    def image(s):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.px.items():
            im.putpixel((x, y), s.pal[c] + (255,))
        return im

    def save(s, name):
        im = s.image(); im = im.crop(im.getbbox())
        cols = len(set(s.pal[v] for v in s.px.values()))
        assert cols <= 24, (name, cols, sorted(set(s.px.values())))
        im.save(os.path.join(HERE, name))
        return im.size, cols


def inside(pts, x, y):
    n = len(pts); ins = False
    for i in range(n):
        x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            ins = not ins
    return ins


# ---------- metal ----------
def band_h(c, x0, x1, y, h, r):
    """horizontal band, rows y..y+h-1: bright top edge, body, dark lower edge; dark line above and below"""
    c.hline(x0, x1, y - 1, 'O'); c.hline(x0, x1, y + h, 'O')
    for j in range(h):
        c.hline(x0, x1, y + j, r[4] if j == 0 else r[1] if j == h - 1 else r[3] if j == 1 else r[2])


def band_v(c, x0, y0, y1, w, r):
    c.vline(x0 - 1, y0, y1, 'O'); c.vline(x0 + w, y0, y1, 'O')
    for i in range(w):
        c.vline(x0 + i, y0, y1, r[4] if i == 0 else r[1] if i == w - 1 else r[3] if i == 1 and w > 3 else r[2])


def planks(c, x0, y0, x1, y1, wood, step=4):
    w0, w1, w2, w3 = wood
    for y in range(y0, y1 + 1):
        k = (y - y0) % step
        c.hline(x0, x1, y, w0 if k == 0 else w3 if k == 1 else w1 if k == step - 1 else w2)
    c.hline(x0, x1, y0, w0)


def stud(c, x, y, a, big=False):
    """a gem stud: 2x2 (or 3x3) in the accent ramp with a glint"""
    if big:
        c.rect(x - 1, y - 1, x + 3, y + 3, 'O')
        c.rect(x, y, x + 2, y + 2, a[1]); c.set(x + 2, y + 2, a[0]); c.set(x + 1, y + 2, a[0]); c.set(x + 2, y + 1, a[0])
        c.set(x, y, a[3]); c.set(x + 1, y, a[2]); c.set(x, y + 1, a[2])
    else:
        c.rect(x, y, x + 1, y + 1, a[1]); c.set(x, y, a[3]); c.set(x + 1, y + 1, a[0])


# ---------- the skull lock (identity) ----------
SKULL = ['.....OOOOOO.....',
         '...OOaaaaaaOO...',
         '..OaaWWaaaaabO..',
         '.OaWaaaaaaaaabO.',
         '.OaaaaaaaaaaabO.',
         '.OaOOOOaaOOOObO.',
         '.OaORrOabORrObO.',
         '.OaORROabORRObO.',
         '.ObOOOObbOOOOcO.',
         '..ObbbbOObbbcO..',
         '...OaOaOaOaOcO..',
         '...OaOaOaOaOcO..',
         '....OOOOOOOOO...']


def skull_lock(c, cx, y, eyes, gold, plate=True):
    """gold shield plate with a bone skull; eyes = (deep, mid, light) keys"""
    if plate:
        # shield plate 22 wide, 19 tall, pointed bottom
        x0 = cx - 11
        pts = [(x0, y), (x0 + 22, y), (x0 + 22, y + 13), (cx + 4, y + 19), (cx - 4, y + 19), (x0, y + 13)]
        c.poly([(px - 1, py - 1) for px, py in pts] and [(x0 - 1, y - 1), (x0 + 23, y - 1), (x0 + 23, y + 13), (cx + 4, y + 20), (cx - 4, y + 20), (x0 - 1, y + 13)], 'O')
        c.poly(pts, gold[2])
        c.hline(x0 + 1, x0 + 20, y, gold[4]); c.vline(x0, y, y + 12, gold[3])
        c.vline(x0 + 21, y + 1, y + 12, gold[1])
        for j in range(13, 20):
            for x in range(x0, x0 + 22):
                if c.get(x, j + y) == gold[2] and c.get(x, j + y + 1) == 'O':
                    c.set(x, j + y, gold[1])
    c.stamp(cx - 8, y + 3, SKULL, {'a': 'k2', 'b': 'k1', 'c': 'k0', 'R': eyes[1], 'r': eyes[2]})


# ---------- treasure ----------
def disc_gem(c, x, y, n, k, W_='W'):
    R = n / 2.0; cf = (n - 1) / 2.0
    ins = lambda i, j: (i - cf) ** 2 + (j - cf) ** 2 <= (R - 0.1) ** 2 + 0.5
    for j in range(-1, n + 1):
        for i in range(-1, n + 1):
            if not ins(i, j) and any(ins(i + dx, j + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                c.set(x + i, y + j, 'O')
    for j in range(n):
        for i in range(n):
            if ins(i, j):
                d = (i - cf) + (j - cf)
                c.set(x + i, y + j, k[0] if d > R * 0.5 else k[2] if d < -R * 0.6 else k[1])
    if n >= 8:   # facet table + crescent rim light
        t = n // 3
        c.rect(x + t, y + t, x + t + 1, y + t + 1, k[2])
        for i in range(n):
            for j in range(n):
                if ins(i, j) and not ins(i + 1, j + 1) and (i + j) > n:
                    c.set(x + i, y + j, k[1])
    g = max(1, int(n * 0.25))
    c.set(x + g, y + g, W_)
    if n >= 8:
        c.set(x + g + 1, y + g, W_); c.set(x + g, y + g + 1, W_)


def cut_gem(c, x, y, k, w=8, h=9):
    """emerald-cut: octagon with a light table, dark lower facets"""
    pts = [(x + 2, y), (x + w - 2, y), (x + w, y + 2), (x + w, y + h - 2), (x + w - 2, y + h), (x + 2, y + h), (x, y + h - 2), (x, y + 2)]
    c.poly([(px - 1 if px <= x + w / 2 else px + 1, py - 1 if py <= y + h / 2 else py + 1) for px, py in pts], 'O')
    c.poly(pts, k[1])
    c.poly([(x + 3, y + 2), (x + w - 3, y + 2), (x + w - 2, y + 3), (x + w - 2, y + h - 3), (x + w - 3, y + h - 2), (x + 3, y + h - 2), (x + 2, y + h - 3), (x + 2, y + 3)], k[2])
    for i in range(w + 1):
        for j in range(h - 2, h + 1):
            if c.get(x + i, y + j) in (k[1], k[2]): c.set(x + i, y + j, k[0])
    for j in range(h + 1):
        if c.get(x + w - 1, y + j) in (k[1], k[2]): c.set(x + w - 1, y + j, k[0])
    c.set(x + 2, y + 1, 'W'); c.set(x + 3, y + 1, 'W'); c.set(x + 1, y + 2, 'W')


def shard(c, pts, light_side=0):
    """a big silver chunk: outlined polygon; facets k0/k1/k2; a white edge"""
    c.poly([(px + (1 if px > sum(p[0] for p in pts) / len(pts) else -1), py + (1 if py > sum(p[1] for p in pts) / len(pts) else -1)) for px, py in pts], 'O')
    c.poly(pts, 'k1')
    mx = sum(p[0] for p in pts) / len(pts); my = sum(p[1] for p in pts) / len(pts)
    c.poly([pts[0], pts[1], (mx, my)], 'k2')
    c.poly([pts[-1], pts[0], (mx, my)], 'W')
    c.poly([pts[2], pts[3], (mx, my)] if len(pts) > 3 else [pts[1], pts[2], (mx, my)], 'k0')


def coin(c, x, y, silver=False):
    m = ('k0', 'k1', 'k2', 'W') if silver else ('g1', 'g2', 'g3', 'g4')
    c.stamp(x, y, ['.OOOOO.',
                   'O33443O',
                   'O3o3o2O',
                   'O33322O',
                   'O3ooo2O',
                   'O22211O',
                   '.OOOOO.'], {'1': m[0], '2': m[1], '3': m[2], '4': m[3], 'o': m[0]})


def flatcoin(c, x, y, silver=False):
    m = ('k0', 'k1', 'k2', 'W') if silver else ('g1', 'g2', 'g3', 'g4')
    c.stamp(x, y, ['.OOOOOO.', 'O334432O', 'O122221O', '.OOOOOO.'], {'1': m[0], '2': m[1], '3': m[2], '4': m[3]})


def sparkle(c, x, y, big=False, k='g4'):
    c.set(x, y, 'W')
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        c.set(x + dx, y + dy, k)
    if big:
        for dx, dy in ((2, 0), (-2, 0), (0, 2), (0, -2)):
            c.set(x + dx, y + dy, k)
        for dx, dy in ((0, 3), (0, -3)):
            c.set(x + dx, y + dy, k)


def pearls(c, pts):
    for (x, y) in pts:
        c.rect(x - 1, y, x + 4, y + 3, 'O'); c.rect(x, y - 1, x + 3, y + 4, 'O')
    for (x, y) in pts:
        c.rect(x, y, x + 3, y + 3, 'k2'); c.set(x, y, 'k1'); c.set(x + 1, y, 'W'); c.set(x, y + 1, 'W'); c.set(x + 1, y + 1, 'W')
        c.set(x + 3, y + 3, 'k0'); c.set(x + 3, y + 2, 'k1'); c.set(x + 2, y + 3, 'k1'); c.set(x + 3, y, 'k1'); c.set(x, y + 3, 'k1')


# ---------- the chest ----------
DOME = [6, 3, 2, 1, 1]


def blob_outline(c, pts, col='O'):
    """outline a set of pixels locally (used for parts that stick out: blades, crest, foam)"""
    S = set(pts)
    for (x, y) in S:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in S and c.get(*q) is None:
                c.set(q[0], q[1], col)


def spec_for(rung):
    """what each rung has; every rung keeps everything below it"""
    s = dict(rung=rung, W=[0, 56, 58, 60, 62, 64, 65, 66][rung], LH=18 + (rung >= 5), BH=26 + (rung >= 4),
             lid=IRON if rung <= 2 else GOLD, body=IRON if rung <= 2 else GOLD,
             rim=IRON if rung == 1 else GOLD, lock=IRON if rung == 1 else GOLD,
             eyes=('O', 'n1', 'n2') if rung == 1 else ('a0', 'a1', 'a3'),
             studs=max(0, rung - 1), feet=rung >= 4, crest=rung >= 5, swords=rung >= 6, sea=rung == 7,
             wood=('O', 'v0', 'v1', 'v2') if rung == 7 else ('w0', 'w1', 'w2', 'w3'))
    return s


def chest(c, X, Y, S, opened=False, gap=17, heap=None, front=None):
    W, LH, BH = S['W'], S['LH'], S['BH']
    wood = S['wood']; a = ('a0', 'a1', 'a2', 'a3')
    lidM, bodyM, rimM = S['lid'], S['body'], S['rim']
    cx = X + W // 2
    ly = Y
    by = Y + LH + 1 + (gap if opened else 0)
    sw = 3
    straps = [X + W // 4 - 1, X + W - W // 4 - 2]
    FW = 5                                                                  # corner frame width

    # --- lid ---
    for j in range(LH):
        d = DOME[j] if j < len(DOME) else 0
        c.hline(X + d, X + W - 1 - d, ly + j, wood[2])
    planks(c, X, ly + 5, X + W - 1, ly + LH - 7, wood, 4)
    c.hline(X, X + W - 1, ly + 5, wood[0])
    for sx in straps:
        band_v(c, sx, ly + 5, ly + LH - 7, sw, lidM)
    band_v(c, cx - 3, ly + 2, ly + LH - 7, 6, lidM)
    for x0 in (X, X + W - FW):
        band_v(c, x0, ly + 2, ly + LH - 1, FW, rimM)
    for j, col in enumerate((rimM[4], rimM[3], rimM[2], rimM[1])):          # crest band rides the dome
        d = DOME[j]
        c.hline(X + d, X + W - 1 - d, ly + j, col)
    c.hline(X + DOME[4], X + W - 1 - DOME[4], ly + 4, 'O')
    band_v(c, cx - 3, ly + 5, ly + LH - 7, 6, lidM)
    band_h(c, X, X + W - 1, ly + LH - 5, 5, rimM)                           # lid lip
    for x0 in (X, X + W - FW):                                              # brighter corner caps on the lip
        c.rect(x0, ly + LH - 5, x0 + FW - 1, ly + LH - 2, rimM[3]); c.hline(x0, x0 + FW - 1, ly + LH - 5, rimM[4])
    for j in range(len(DOME)):                                              # clip to the dome
        d = DOME[j]
        for x in list(range(X, X + d)) + list(range(X + W - d, X + W)):
            c.px.pop((x, ly + j), None)

    # --- the open mouth (dark, so the treasure pops) ---
    if opened:
        my0 = ly + LH; my1 = by - 1
        c.rect(X, my0, X + W - 1, my1, 'a0' if S['sea'] else 'i1')
        c.hline(X, X + W - 1, my0, 'O'); c.hline(X + 1, X + W - 2, my0 + 1, 'O')
        c.vline(X, my0, my1, wood[1]); c.vline(X + W - 1, my0, my1, wood[1])
        c.vline(X + 1, my0 + 2, my1, wood[0]); c.vline(X + W - 2, my0 + 2, my1, wood[0])
        for yy in range(my0 + 5, my1, 4):
            c.hline(X + 3, X + W - 4, yy, 'O')
        if heap:
            heap(c, X, W, my0, by)

    # --- body ---
    c.rect(X, by, X + W - 1, by + BH - 1, wood[2])
    planks(c, X, by + 6, X + W - 1, by + BH - 7, wood, 5)
    c.hline(X, X + W - 1, by + 6, wood[0])
    for sx in straps:
        band_v(c, sx, by + 6, by + BH - 7, sw, bodyM)
    for x0 in (X, X + W - FW):
        band_v(c, x0, by + 1, by + BH - 1, FW, bodyM)
    band_h(c, X, X + W - 1, by + 1, 4, bodyM)
    band_h(c, X, X + W - 1, by + BH - 5, 5, bodyM)
    for x0 in (X, X + W - FW):
        c.rect(x0, by + 1, x0 + FW - 1, by + 4, bodyM[3]); c.hline(x0, x0 + FW - 1, by + 1, bodyM[4])
        c.rect(x0, by + BH - 5, x0 + FW - 1, by + BH - 1, bodyM[3]); c.hline(x0, x0 + FW - 1, by + BH - 5, bodyM[4])
        c.hline(x0, x0 + FW - 1, by + BH - 1, bodyM[1])
    c.hline(X, X + W - 1, by, 'O')

    # --- lock ---
    py = by - 1
    if S.get('lockstyle', 'plate') == 'plate':
        skull_lock(c, cx, py, S['eyes'], S['lock'])
    if not opened and S.get('lockstyle', 'plate') == 'plate':                                                          # hasp from the centre strap
        c.rect(cx - 3, py - 5, cx + 2, py - 1, 'O'); c.rect(cx - 2, py - 5, cx + 1, py - 1, S['lock'][2])
        c.vline(cx - 2, py - 5, py - 1, S['lock'][3]); c.vline(cx + 1, py - 5, py - 1, S['lock'][1])

    # --- studs: the rarity colour spreads over the box ---
    st = S['studs']
    if st >= 1:
        for x in (X + 1, X + W - 4):
            stud(c, x, by + BH - 4, a, big=True)
        stud(c, cx - 2, ly + 7, a, big=True)                                # gem on the centre strap
    if st >= 2:
        for x in (X + 1, X + W - 4):
            stud(c, x, ly + LH - 4, a, big=True)
    if st >= 3:
        for sx in straps:
            stud(c, sx, by + BH - 4, a, big=True)
    if st >= 4:
        for sx in straps:
            stud(c, sx, ly + LH - 4, a, big=True)
        for x in (X + 1, X + W - 4):
            stud(c, x, by + 2, a)
    if st >= 5:
        for sx in straps:
            stud(c, sx, by + 2, a)
    if front:
        front(c, X, W, by)
    return dict(cx=cx, ly=ly, by=by, base=by + BH, straps=straps)


def feet(c, X, W, y, M):
    for x0 in (X - 1, X + W - 8):
        c.rect(x0, y, x0 + 8, y + 2, M[2]); c.hline(x0, x0 + 8, y, M[3]); c.hline(x0 + 1, x0 + 7, y + 2, M[1])
        c.set(x0, y + 2, None); c.px.pop((x0, y + 2), None); c.px.pop((x0 + 8, y + 2), None)


def crest(c, cx, y, M):
    """a gold fan crest on top of the lid holding a big gem in the rarity colour"""
    pts = []
    for j in range(10):
        for i in range(-10, 11):
            if (i / 10.5) ** 2 + ((9.5 - j) / 10.0) ** 2 <= 1.0:
                pts.append((cx + i - 1 + (1 if i > 0 else 0) * 0, y + j))
    for (x, yy) in pts:
        c.set(x, yy, M[2])
    for (x, yy) in pts:                                                     # ribs
        i = x - cx; jj = yy - y
        if i != 0 and abs(i) % 4 == 0: c.set(x, yy, M[1])
        if jj <= 2 and c.get(x, yy) == M[2]: c.set(x, yy, M[3])
    for (x, yy) in pts:
        if (x, yy - 1) not in set(pts): c.set(x, yy, M[4])
    blob_outline(c, pts)
    disc_gem(c, cx - 5, y + 3, 9, ('a0', 'a1', 'a2'), 'a3')


def blade(c, x0, y0, x1, y1, bow=2.5, thick=3):
    """a curved silver cutlass blade from (x0,y0) (hilt end) to (x1,y1) (tip), outlined"""
    n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
    cen = []
    for i in range(n + 1):
        t = i / n
        x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t - bow * math.sin(t * math.pi)
        p = (round(x), round(y))
        if p not in cen: cen.append(p)
    pts = []
    for k, (x, y) in enumerate(cen):
        th = thick if k < len(cen) - 4 else max(1, thick - (k - (len(cen) - 5)))
        for d in range(th):
            pts.append((x, y + d, d, th))
    blob_outline(c, [(x, y) for x, y, d, th in pts])
    for x, y, d, th in pts:
        c.set(x, y, 'W' if d == 0 else 'k0' if d == th - 1 and th > 2 else 'k2' if d == 1 else 'k1')
    return cen


def cutlass(c, hx_, hy, tx, ty):
    cen = blade(c, hx_, hy, tx, ty, 3.0, 3)
    # hilt: gold knuckle guard and quillon across the blade, dark grip, ruby pommel
    c.stamp(hx_ - 8, hy - 4, ['.......OO...',
                              '......O43O..',
                              '..OOOOO32O..',
                              '.O4333O32O..',
                              'OrrOwwO21O..',
                              'Or0OwwO2O...',
                              '.OOO332O....',
                              '....OOO.....'], {'4': 'g4', '3': 'g3', '2': 'g2', '1': 'g1', 'w': 'w1', 'r': 'r1', '0': 'r0'})


def rays(c, cx, cy, rx, ry, n, inner, foam=False):
    """chunky stepped light wedges behind the chest (only into empty pixels); foam=True caps each with spray"""
    if foam:
        for k in range(n):
            ang = math.pi + (k + 0.5) * math.pi / n
            fx = round(cx + (rx - 1) * math.cos(ang)); fy = round(cy + (ry - 1) * math.sin(ang))
            blob = [(fx + i, fy + j) for i in range(-2, 2) for j in range(-2, 2) if not (abs(i + 0.5) > 1 and abs(j + 0.5) > 1)]
            if all(c.get(*q) is None for q in blob):
                for q in blob: c.set(q[0], q[1], 'a3')
                c.set(fx, fy, 'a2'); c.set(fx + 1, fy, 'a2'); c.set(fx + 1, fy - 1, 'a2')
                blob_outline(c, blob)
            dx, dy = round(cx + (rx + 3) * math.cos(ang)), round(cy + (ry + 3) * math.sin(ang))
            if k % 2 == 0 and c.get(dx, dy) is None: c.set(dx, dy, 'a3')
    for k in range(n):
        ang = math.pi + (k + 0.5) * math.pi / n
        for hw, col in ((0.10, 'a1'), (0.05, 'a2'), (0.018, 'a3' if n > 7 else 'a2')):
            pts = [(cx, cy)]
            for m in range(5):
                aa = ang - hw + 2 * hw * m / 4
                pts.append((cx + rx * math.cos(aa), cy + ry * math.sin(aa)))
            for y in range(int(cy - ry) - 1, int(cy) + 1):
                for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                    if inside(pts, x + 0.5, y + 0.5) and c.get(x, y) in (None, 'a0'):
                        rr = math.hypot((x - cx) / rx, (y - cy) / ry)
                        if rr >= inner:
                            c.set(x, y, col if rr < 0.86 else {'a3': 'a2', 'a2': 'a1'}.get(col, 'a0'))


def glow_seam(c, X, W, y, rung):
    """light leaking out of the lid seam in the rarity colour"""
    cx = X + W // 2
    L = [0, 0, int(W * 0.7), int(W * 0.9), W, W, W, W][rung]
    rows = [y] if rung < 3 else [y, y + 1]
    for yy in rows:
        for x in range(X, X + W):
            d = abs(x - cx + 0.5)
            if d <= L / 2 and c.get(x, yy) == 'O':
                c.set(x, yy, "a3" if d <= max(13, L / 4) else "a2" if d <= L / 2.6 else "a1")
    n = [0, 0, 0, 1, 3, 4, 5, 2][rung]
    for s in (-1, 1):
        for i in range(1, n + 1):
            x = (X - 1 - i) if s < 0 else (X + W + i)
            for yy in rows:
                c.set(x, yy, 'a3' if i <= 1 else 'a2' if i <= n // 2 else 'a1')
            if i <= n // 3:
                c.set(x, rows[0] - 1, 'a1'); c.set(x, rows[-1] + 1, 'a1')


def waves(c, X, W, top, base, sides=True):
    """CALAMITY: the sea breaks around the chest: a thick wave rises up each side and curls over the lid
    shoulder with a foam lip; foam bursts at the feet. Painted only where the chest is not (it is behind)."""
    for s_ in ((-1, 1) if sides else ()):
        rows = ['......ffff...',
                '....ffaaaaf..',
                '...faa1111af.',
                '..fa1100001a.',
                '..a100....01f',
                '.fa10.....0.a',
                '.a10.......f.',
                '.a10.........',
                'fa10.........',
                'a110.........',
                'a100.........',
                'a10..........',
                'a10..........',
                'a10..........',
                'a110.........',
                'fa10.........',
                'fa110........',
                'ffa10........']
        if s_ > 0: rows = [r[::-1] for r in rows]
        x0 = X - 4 if s_ < 0 else X + W - 9
        pts = []
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in '. ': continue
                x, y = x0 + i, top + 3 + j
                if c.get(x, y) is None:
                    c.set(x, y, {'f': 'a3', 'a': 'a2', '1': 'a1', '0': 'a0'}[ch]); pts.append((x, y))
        blob_outline(c, pts)
    for s_ in (-1, 1):                                                      # foam bursting at the feet
        rows = ['..f.....f...',
                '.faf..ffaf..',
                'fa1affa11af.',
                'fa1aaaa1a11f',
                'a11a1a11a10a']
        if s_ > 0: rows = [r[::-1] for r in rows]
        bx = X - 5 if s_ < 0 else X + W - 7
        pts = []
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in '. ': continue
                x, y = bx + i, base - 2 + j
                c.set(x, y, {'f': 'a3', 'a': 'a2', '1': 'a1', '0': 'a0'}[ch]); pts.append((x, y))
        blob_outline(c, pts)


def sea_arch(c, X, W, top, base):
    """CALAMITY: the sea rises behind the chest as a breaking wave: navy body, teal bands, a scalloped foam lip
    curling over at the top left, spray flying. Painted only into empty pixels (it is behind the chest)."""
    cx = X + W / 2 - 0.5; rx = W / 2 + 6.5; ry = base - top + 22
    cy = base
    for y in range(int(cy - ry) - 4, int(cy) + 1):
        for x in range(int(cx - rx) - 2, int(cx + rx) + 3):
            if c.get(x, y) is not None: continue
            # scalloped edge: radius wobbles
            ang = math.atan2((y - cy) / ry, (x - cx) / rx)
            wob = 0.035 * math.sin(ang * 9) 
            r = math.hypot((x - cx) / rx, (y - cy) / ry) - wob
            if r > 1.0: continue
            d = (1.0 - r) * ry                                              # px depth from the edge
            col = 'a3' if d < 2 else 'a2' if d < 3.2 else 'a1' if d < 5 else 'a0' if d < 8 else 'v1'
            c.set(x, y, col)
    # the curl: foam lip folding over at the top-left
    cxx = int(cx - rx * 0.55); cyy = int(cy - ry * 0.86)
    c.stamp(cxx - 3, cyy - 6, ['....OOOO....',
                               '..OOffffOO..',
                               '.OfffaaaffO.',
                               'Offa1OO1aafO',
                               'Ofa1O..O1afO',
                               'Ofa0O...OaO.',
                               '.Oa0O....O..'], {'f': 'a3', 'a': 'a2', '1': 'a1', '0': 'a0'})
    for (x, y) in ((cx - rx + 1, cy - ry * 0.5), (cx + rx - 1, cy - ry * 0.6), (cx + rx * 0.3, cy - ry - 4),
                   (cx - rx * 0.1, cy - ry - 3), (cx + rx * 0.75, cy - ry * 0.9)):
        x, y = int(x), int(y)
        if c.get(x, y) is None:
            c.set(x, y, 'a3'); c.set(x + 1, y, 'a2'); c.set(x, y + 1, 'a2'); c.set(x + 1, y + 1, 'a1')


def sea_walls(c, X, W, top, base):
    """CALAMITY: the sea breaks against both sides of the chest: a wall of water climbs each side and its
    foam lip curls over the lid's shoulder. Painted only where the chest is not; outlined."""
    pts = []
    for s_ in (-1, 1):
        for y in range(top, base + 3):
            t = (y - top) / (base + 2 - top)                                 # 0 at the crest, 1 at the deck
            th = int(round(2 + 2 * t))                                       # thicker at the bottom
            for k in range(th):
                x = (X - 2 - k) if s_ < 0 else (X + W + 1 + k)
                if c.get(x, y) is not None: continue
                col = 'a3' if k == th - 1 and y % 6 not in (0, 1) else 'a2' if k >= th - 2 else 'a1' if k >= th - 3 else 'a0'
                c.set(x, y, col); pts.append((x, y))
        # the curling foam lip over the shoulder
        rows = ['..ffff...',
                '.faaaaf..',
                'fa1001af.',
                'fa0..0a1.',
                'a1....0..']
        if s_ > 0: rows = [r[::-1] for r in rows]
        x0 = X - 5 if s_ < 0 else X + W - 4
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in '. ': continue
                x, y = x0 + i, top - 5 + j
                if c.get(x, y) is None:
                    c.set(x, y, {'f': 'a3', 'a': 'a2', '1': 'a1', '0': 'a0'}[ch]); pts.append((x, y))
    blob_outline(c, pts)


def halo(c, col='a0'):
    """a 1-px aura in the rarity colour around the outlined silhouette"""
    add = [(x, y) for y in range(c.h) for x in range(c.w) if (x, y) not in c.px and
           any(c.px.get((x + dx, y + dy)) == 'O' for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for p in add:
        c.px[p] = col


BIGSKULL_TEETH = 7


def big_skull(c, cx, seam, by, eyes, opened):
    """c2: the lock IS a big skull across the seam: the cranium is on the lid, the jaw on the box;
    when the lid opens the skull's mouth opens and the hoard sits between its teeth"""
    top = seam - 17
    cran = []
    for y in range(top, seam):
        j = y - top
        if j < 11:
            hw = 13 * math.sqrt(max(0, 1 - ((10.5 - j) / 11.5) ** 2))
        else:
            hw = 10 if j < 14 else 9
        for x in range(int(round(cx - hw)), int(round(cx + hw))):
            cran.append((x, y))
    S = set(cran)
    for (x, y) in cran:
        c.set(x, y, 'k2' if x < cx + 6 else 'k1')
        if (x, y - 1) not in S and x < cx: c.set(x, y, 'W')
    for (x, y) in cran:
        if x >= cx + 9 or (y > top + 12 and x >= cx + 5): c.set(x, y, 'k1')
    for (x, y) in cran:                                                     # cheek shadow under the dome
        if y == top + 11 and abs(x - cx) >= 10: c.set(x, y, 'k0')
    for (x, y) in list(S):                                                  # forced outline
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in S: c.set(x + dx, y + dy, 'O')
    for s_ in (-1, 1):                                                      # eye sockets with ruby eyes
        ex = cx + s_ * 6 - (1 if s_ > 0 else 0)
        ey = top + 8
        c.stamp(ex - 4, ey - 3, ['..OOOO..',
                                 '.OOOOOO.',
                                 'OOOOOOOO',
                                 'OOerreOO',
                                 'OOeRReOO',
                                 '.OeeeeO.',
                                 '..OOOO..'], {'e': eyes[0], 'r': eyes[2], 'R': eyes[1]})
    c.stamp(cx - 2, top + 13, ['.OO.', 'OOOO', '.OO.'], {})                  # nose
    tx0 = cx - 9
    for i in range(BIGSKULL_TEETH):                                         # upper teeth
        x = tx0 + i * 3 - 1
        c.vline(x, seam - 3, seam - 1, 'O')
        c.rect(x + 1, seam - 3, x + 2, seam - 1, 'k2'); c.set(x + 2, seam - 1, 'k1')
    c.vline(tx0 + BIGSKULL_TEETH * 3 - 1, seam - 3, seam - 1, 'O')
    c.hline(tx0 - 1, tx0 + BIGSKULL_TEETH * 3 - 1, seam, 'O')
    # jaw on the box
    jy = by
    jaw = []
    for j in range(9):
        hw = 11 if j < 5 else 11 - (j - 4) * 2
        for x in range(cx - hw, cx + hw):
            jaw.append((x, jy + j))
    J = set(jaw)
    for (x, y) in jaw:
        c.set(x, y, 'k2' if x < cx + 5 else 'k1')
        if y >= jy + 6: c.set(x, y, 'k1' if x < cx + 3 else 'k0')
    for (x, y) in list(J):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in J: c.set(x + dx, y + dy, 'O')
    for i in range(BIGSKULL_TEETH):                                         # lower teeth
        x = tx0 + i * 3 - 1
        c.vline(x, jy, jy + 3, 'O')
        c.rect(x + 1, jy, x + 2, jy + 3, 'k2'); c.set(x + 1, jy, 'W'); c.set(x + 2, jy + 3, 'k1')
    c.vline(tx0 + BIGSKULL_TEETH * 3 - 1, jy, jy + 3, 'O')
    c.hline(tx0 - 1, tx0 + BIGSKULL_TEETH * 3 - 1, jy + 4, 'O')


def set_accent(c, rung):
    name, d, m, l, w = RAR[rung]
    c.pal.update(a0=hx(d), a1=hx(m), a2=hx(l), a3=hx(w))


def ruby_accent(c):
    c.pal.update(a0=P['r0'], a1=P['r1'], a2=P['r2'], a3=P['W'])


def hoard(style='c1'):
    def heap(c, X, W, my0, rim):
        cx = X + W // 2
        half = W // 2 - 2
        for i in range(-half, half + 1):                                    # a FULL mound: high shoulders, scalloped coin top
            t = i / half
            h = 13 * (1 - t ** 2) ** 0.3 + (1 if (i + 40) % 5 in (1, 2) else 0)
            ty = rim - int(round(h))
            c.vline(cx + i, ty, rim, 'g2')
            c.set(cx + i, ty, 'g4' if i < 0 else 'g3'); c.set(cx + i, ty + 1, 'g3')
            c.set(cx + i, ty - 1, 'O')
            if (i + 40) % 5 == 0: c.set(cx + i, ty + 1, 'g1'); c.set(cx + i, ty + 2, 'g1')
            for yy in range(ty + 4, rim + 1):
                if (cx + i + 2 * yy) % 9 == 0: c.set(cx + i, yy, 'g1')
        gems = ('a0', 'a1', 'a2') if style == 'cal' else ('e0', 'e1', 'e2')
        blue = ('k0', 'k2', 'W') if style == 'cal' else ('b0', 'b1', 'b2')
        coin(c, X + 2, rim - 19)                                            # back row: coins standing up
        coin(c, X + W - 9, rim - 18, silver=True)
        shard(c, [(X + 4, rim - 6), (X + 9, rim - 20), (X + 16, rim - 16), (X + 15, rim - 4)])
        shard(c, [(X + W - 17, rim - 8), (X + W - 12, rim - 21), (X + W - 5, rim - 15), (X + W - 7, rim - 4)])
        cutlass(c, cx + 7, rim - 11, X + W + (1 if style == 'cal' else 6), rim - 29)
        coin(c, cx - 19, rim - 14)
        cut_gem(c, cx - 17, rim - 10, gems, 9, 9)
        disc_gem(c, cx + 9, rim - 9, 8, blue)
        disc_gem(c, cx - 7, rim - (15 if style == 'c2' else 20), 14, ('r0', 'r1', 'r2'))           # the hero ruby, breaking into the lid
        flatcoin(c, cx - 2, rim - 4)
        flatcoin(c, cx - 24, rim - 4)
        flatcoin(c, cx + 16, rim - 4)
    return heap


def pearl_strand(c, X, W, by):
    """overflow over the front rim: a pearl strand slipping out on the left, a coin tipping over on the right"""
    pts = [(X + 5 + 5 * i, by - 2 + int(round(7 * math.sin(i / 3.0 * math.pi)))) for i in range(4)]
    pearls(c, pts)
    flatcoin(c, X + W - 15, by - 1)


def make(spec, opened=False, accent=None, extras=True):
    c = C(140, 140)
    rung = spec['rung']
    set_accent(c, rung)
    if spec['sea']:
        c.pal.update(NAVY)
    W, LH = spec['W'], spec['LH']
    X = (140 - W) // 2; Y = 44
    info = chest(c, X, Y, spec, opened, 17, hoard('c1' if not spec['sea'] else 'cal') if opened else None,
                 pearl_strand if opened else None)
    base = info['base']
    if spec['feet']:
        feet(c, X, W, base + 1, GOLD)
    if spec['swords']:
        for s in (-1, 1):
            blade(c, info['cx'] - s * 4, Y + 4, info['cx'] + s * 22, Y - 14, 1.5 * s, 3)
    if spec['crest']:
        crest(c, info['cx'], Y - 8, GOLD)
    if spec['sea']:
        sea_walls(c, X, W, Y + 3, base + 1)
        waves(c, X, W, Y, base + 3, sides=False)
    c.outline('O')
    if rung == 6 and extras:
        halo(c, 'a0')
    if not opened and rung >= 2 and extras:
        glow_seam(c, X, W, Y + LH, rung)
    if rung >= 5 and extras:
        rx = 38 - (rung == 7) * 2; ry = LH + 18 + 3 * (rung - 5)
        rays(c, X + W // 2, Y + LH, rx, ry, 7 if rung < 7 else 9, 0.0, foam=spec['sea'])
    if rung >= 3 and extras:
        sp = [(X - 4, Y + 1), (X + W + 3, Y + LH + 8), (X + W - 2, Y - 6), (X - 3, base - 4), (X + 8, Y - 9)][: rung - 2]
        for i, (x, y) in enumerate(sp):
            if c.get(x, y) is None:
                sparkle(c, x, y, big=(i % 2 == 0), k='a2')
    return c


if __name__ == '__main__':
    for r in range(1, 8):
        c = make(spec_for(r)); print('ladder-%d' % r, c.save('ladder-%d.png' % r))
    c = make(spec_for(7), True); print('ladder-open-7', c.save('ladder-open-7.png'))
    # c1: the rebuilt pirate's hoard: all gold, ruby skull eyes and ruby studs, feet, no rarity light
    s1 = spec_for(4); s1.update(W=62, studs=3)
    for op, nm in ((False, 'c1-closed.png'), (True, 'c1-open.png')):
        c = C(140, 140); ruby_accent(c)
        X = (140 - s1['W']) // 2; Y = 44
        info = chest(c, X, Y, s1, op, 17, hoard('c1') if op else None, pearl_strand if op else None)
        feet(c, X, s1['W'], info['base'] + 1, GOLD)
        if not op:                                                          # overstuffed: pearls + a coin pinched in the seam
            L_ = Y + s1['LH']
            pearls(c, [(X + 7, L_ - 1), (X + 9, L_ + 4), (X + 13, L_ + 7)])
            disc_gem(c, X + 13, L_ + 12, 5, ('r0', 'r1', 'r2'))
            flatcoin(c, X + s1['W'] - 17, Y + s1['LH'] - 1)
        c.outline('O')
        if not op:
            sparkle(c, X - 3, Y + 3, True); sparkle(c, X + s1['W'] + 2, Y + s1['LH'] + 10)
            c.set(X + 6, Y + 1, 'W'); c.set(X + 7, Y + 1, 'W')
        if op:
            for (x, y, b) in ((X - 3, Y + 4, True), (X + s1['W'] + 2, Y + LH + 2 if False else Y + 22, False), (X + 14, Y + 16, False)):
                if c.get(x, y) is None or True: sparkle(c, x, y, b)
        print(nm, c.save(nm))
    # c2: THE GRINNING HOARD: the lock grows into one big bone skull across the seam; opening the lid opens its jaws
    s2 = spec_for(4); s2.update(W=64, studs=3, lockstyle='none')
    for op, nm in ((False, 'c2-closed.png'), (True, 'c2-open.png')):
        c = C(140, 140); ruby_accent(c)
        X = (140 - s2['W']) // 2; Y = 44
        info = chest(c, X, Y, s2, op, 17, hoard('c2') if op else None, pearl_strand if op else None)
        big_skull(c, info['cx'], Y + s2['LH'], info['by'], ('r0', 'r1', 'r2'), op)
        feet(c, X, s2['W'], info['base'] + 1, GOLD)
        c.outline('O')
        if op:
            for (x, y, b) in ((X - 3, Y + 4, True), (X + s2['W'] + 2, Y + 22, False)):
                sparkle(c, x, y, b)
        print(nm, c.save(nm))

    # ladder-strip.png: the 7 closed rungs side by side, bottoms aligned, one integer scale, labelled
    from PIL import ImageDraw
    S_ = 3
    ims = [Image.open(os.path.join(HERE, 'ladder-%d.png' % r)) for r in range(1, 8)]
    Hm = max(i.height for i in ims) * S_
    strip = Image.new('RGBA', (sum(i.width * S_ + 18 for i in ims) + 18, Hm + 44), (34, 28, 52, 255))
    g = ImageDraw.Draw(strip); x = 18
    for r, im in enumerate(ims, 1):
        b = im.resize((im.width * S_, im.height * S_), Image.NEAREST)
        strip.alpha_composite(b, (x, 10 + Hm - b.height))
        g.text((x, Hm + 20), '%d %s' % (r, RAR[r][0]), fill=hx(RAR[r][2]))
        x += b.width + 18
    strip.convert('RGB').save(os.path.join(HERE, 'ladder-strip.png'))

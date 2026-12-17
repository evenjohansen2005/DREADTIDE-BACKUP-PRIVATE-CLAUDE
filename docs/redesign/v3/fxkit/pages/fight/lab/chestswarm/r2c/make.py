# r2c chest round 2 (brief 136), Opus 5.5. Base: s01 c1 (arched classic, ruby + diamond on the centre axis).
# usage: python3 make.py  -> c1/c2 closed+open, ladder-1..7, ladder-open-7, ladder-strip.png (all 1x, transparent)
import os, sys
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))

P = {
    'ol': (30, 12, 22),
    # gold: highlight warm cream -> deep orange-brown shadow (hue-shifted)
    'g4': (255, 248, 178), 'g3': (255, 214, 64), 'g2': (240, 158, 28), 'g1': (190, 94, 22), 'g0': (112, 42, 20),
    # walnut wood (recessed panels)
    'w3': (150, 84, 48), 'w2': (112, 58, 38), 'w1': (80, 38, 32), 'w0': (52, 22, 28),
    # interior / shadow
    'k0': (20, 8, 22), 'k1': (42, 18, 38),
    # iron
    'i3': (200, 208, 222), 'i2': (130, 140, 164), 'i1': (80, 86, 112), 'i0': (44, 46, 66),
    # jewels
    'r0': (112, 6, 42), 'r1': (214, 24, 60), 'r2': (255, 108, 110),
    'e0': (8, 84, 66), 'e1': (30, 180, 92), 'e2': (150, 246, 140),
    'b0': (26, 44, 140), 'b1': (60, 140, 255), 'b2': (160, 222, 255),
    's0': (112, 128, 160), 's1': (196, 212, 232), 'wh': (255, 255, 255),
    # rarity ramps (mid = the exact rarity colour)
    'C0': (92, 100, 122), 'C1': (0xC8, 0xD0, 0xDC), 'C2': (240, 244, 250),
    'U0': (18, 110, 54), 'U1': (0x5C, 0xE0, 0x6A), 'U2': (196, 255, 180),
    'R0': (22, 64, 168), 'R1': (0x4A, 0xA0, 0xFF), 'R2': (176, 226, 255),
    'E0': (84, 26, 160), 'E1': (0xB0, 0x60, 0xFF), 'E2': (230, 196, 255),
    'L0': (196, 120, 10), 'L1': (0xFF, 0xD2, 0x3C), 'L2': (255, 250, 200),
    'M0': (140, 10, 52), 'M1': (0xFF, 0x2E, 0x63), 'M2': (255, 170, 190),
    # calamity: the sea breaking
    'N0': (0x0B, 0x10, 0x26), 'N1': (22, 52, 92), 'T0': (10, 120, 130), 'T1': (0x19, 0xD3, 0xC5), 'T2': (0xE8, 0xFF, 0xF9),
}

class C:
    def __init__(s, w=140, h=140): s.w, s.h, s.px = w, h, {}
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.px[(x, y)] = c
    def get(s, x, y): return s.px.get((x, y))
    def rect(s, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w): s.set(i, j, c)
    def stamp(s, x, y, rows, cmap):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != '.': s.set(x + i, y + j, cmap.get(ch, ch))
    def outline(s, col='ol'):
        add = set()
        for (x, y) in s.px:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in s.px: add.add((x + dx, y + dy))
        for x, y in add: s.set(x, y, col)
    def image(s):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.px.items(): im.putpixel((x, y), P[c] + (255,))
        b = im.getbbox(); return im.crop((b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1))
    def save(s, name):
        im = s.image(); n = len(im.getcolors(4096)) - 1
        assert n <= 24, '%s has %d colours' % (name, n)
        im.save(os.path.join(HERE, name)); return im, n

# ---------------- materials ----------------
GOLD = ('g4', 'g3', 'g2', 'g1', 'g0')
IRON = ('i3', 'i2', 'i1', 'i0', 'i0')
WOOD = ('w0', 'w1', 'w2', 'w3')

def hband(c, x, y, w, h, m):
    hi, a, b, d, dd = m
    for j in range(h):
        c.rect(x, y + j, w, 1, hi if j == 0 else (d if j == h - 1 else (a if j <= (h - 1) // 2 else b)))
    c.rect(x, y + h, w, 1, 'ol')

def vband(c, x, y, w, h, m, top_hi=True):
    hi, a, b, d, dd = m
    for i in range(w):
        c.rect(x + i, y, 1, h, a if i == 0 else (d if i == w - 1 else b))
    c.rect(x - 1, y, 1, h, 'ol'); c.rect(x + w, y, 1, h, 'ol')
    if top_hi: c.rect(x, y, w - 1, 1, hi)

def panel(c, x, y, w, h, wood=WOOD, plank=4):
    """recessed wood panel: shadow row under the band above, planks with a lit top edge."""
    d, m, l, hl = wood
    for j in range(h):
        k = j % plank
        c.rect(x, y + j, w, 1, l if k == 1 else (d if k == 0 else m))
    c.rect(x, y, w, 1, d); c.rect(x, y, 1, h, d)          # cast shadow from band (top) and rib (left)
    for j in range(1, h, plank):                            # a few grain highlights, deterministic
        for gx in range(x + 3 + (j * 7) % 5, x + w - 3, 9): c.rect(gx, y + j, 3, 1, hl)

# ---------------- gems (authored) ----------------
def ramp_of(k):
    return {'r': ('r0', 'r1', 'r2'), 'e': ('e0', 'e1', 'e2'), 'b': ('b0', 'b1', 'b2'), 's': ('s0', 's1', 'wh')}.get(k, (k + '0', k + '1', k + '2'))

GEM_S = [".oo.", "oLMo", "oMDo", ".oo."]                         # 2x2 stud
GEM_M = [".ooo.", "oWLMo", "oLMDo", "oMDDo", ".ooo."]             # 3x3
GEM_L = ["..ooo..", ".oLLMo.", "oLWLMMo", "oLLMMDo", "oMMMDDo", ".oMDDo.", "..ooo.."]   # 5x5 round
GEM_XL = ["...ooooo...", ".ooLLLMMoo.", ".oLWWLMMMo.", "oLWWLMMMMDo", "oLLLMMMMMDo", "oMLMMMMMDDo",
          "oMMMMMMMDDo", "oMMMMMMDDDo", ".oMMMMDDLo.", ".ooDDDDDoo.", "...ooooo..."]       # 9x9 cabochon (hero)
GEM_LOCK = ["..ooo..", ".oLWMo.", "oLWLMMo", "oLLMMDo", "oMMMDDo", ".oMDDo.", "..ooo.."]

def gem(c, cx, cy, kind, rows):
    d, m, l = ramp_of(kind); h, w = len(rows), len(rows[0])
    c.stamp(cx - w // 2, cy - h // 2, rows, {'o': 'ol', 'D': d, 'M': m, 'L': l, 'W': 'wh'})

def sparkle(c, x, y, size=2, col='wh', tip='wh'):
    c.set(x, y, 'wh')
    for k in range(1, size + 1):
        cc = col if k < size else tip
        for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)): c.set(x + dx, y + dy, cc)

# ---------------- chest parts ----------------
def dome_tops(x, w, y, steps):
    tops = {}
    for i in range(x, x + w):
        e = min(i - x, x + w - 1 - i); t = 0
        for k, ins in enumerate(steps):
            if e < ins: t = k + 1
        tops[i] = y + t
    return tops

def ribs_x(x, w, cw):
    inner = [x + round(w / 3) - 2, x + w - round(w / 3) - 2]
    return [(x, cw), (x + w - cw, cw), (inner[0], 4), (inner[1], 4)]

def draw_lid(c, x, y, w, h, band, wood, steps, cw, ribm=None):
    ribm = ribm or band
    tops = dome_tops(x, w, y, steps)
    for i in range(x, x + w):
        for j in range(tops[i], y + h): c.set(i, j, 'w2')
    # panels between ribs
    rb = sorted(ribs_x(x, w, cw))
    edges = []
    for k in range(len(rb) - 1):
        a = rb[k][0] + rb[k][1] + 1; b = rb[k + 1][0] - 1
        edges.append((a, b))
    for a, b in edges:
        top = min(tops[i] for i in range(a, b))
        panel(c, a, top, b - a, y + h - 4 - top, wood, plank=5)
        for i in range(a, b):
            for j in range(top, tops[i]): c.px.pop((i, j), None)
            c.set(i, tops[i], wood[3] if tops[i] > top else wood[2])
    # dome rim highlight: the top edge of the lid is gold trim (a thin gold arch)
    for i in range(x, x + w):
        c.set(i, tops[i], band[1]); c.set(i, tops[i] + 1, band[2] if band[0] != 'i3' else band[2])
    for i in range(x, x + w):
        c.set(i, tops[i], band[0] if i < x + w // 2 else band[1])
    hband(c, x, y + h - 4, w, 4, band)
    for bx, bw in rb:
        t = min(tops[i] for i in range(bx, bx + bw))
        if bw == 4: t -= 1
        vband(c, bx, t, bw, y + h - 4 - t, ribm)
        for i in range(bx, bx + bw):
            for j in range(t, tops[i]): c.set(i, j, ribm[2])
            if bw == 4: c.set(i, t, ribm[0])
        if bw != 4:
            for i in range(bx - 1, bx + bw + 1):
                for j in range(y - 3, y + h):
                    ti = tops.get(i, tops[x] if i < x else tops[x + w - 1])
                    if j < ti: c.px.pop((i, j), None)
            for i in range(bx, bx + bw): c.set(i, tops[i], ribm[0])
    return tops

def draw_body(c, x, y, w, h, band, wood, cw, ribm=None):
    ribm = ribm or band
    rb = sorted(ribs_x(x, w, cw))
    for k in range(len(rb) - 1):
        a = rb[k][0] + rb[k][1] + 1; b = rb[k + 1][0] - 1
        panel(c, a, y + 5, b - a, h - 10, wood, plank=4)
    hband(c, x, y, w, 4, band)
    hband(c, x, y + h - 5, w, 5, band)
    for bx, bw in rb: vband(c, bx, y + 5, bw, h - 10, ribm)

def lock_plate(c, cx, y, w, h, m, gemk=None, glow=None):
    hi, a, b, d, dd = m
    for j in range(h):
        inset = max(0, j - (h - 5))
        L, R = -w // 2 + inset, w // 2 - inset
        for i in range(L, R):
            col = a if i < L + 2 else (d if i >= R - 2 else b)
            if j == 0: col = hi
            if j == h - 1: col = d
            c.set(cx + i, y + j, col)
        c.set(cx + L - 1, y + j, 'ol'); c.set(cx + R, y + j, 'ol')
    c.rect(cx - w // 2, y - 1, w, 1, 'ol'); c.rect(cx - 2, y + h, 4, 1, 'ol')
    kh = glow or 'k0'
    if gemk:
        gem(c, cx, y + 5, gemk, GEM_LOCK)
        c.rect(cx - 1, y + 10, 2, 3, kh); c.set(cx - 2, y + 10, 'ol'); c.set(cx + 1, y + 10, 'ol')
    else:
        c.rect(cx - 1, y + 3, 2, 2, kh); c.rect(cx - 2, y + 4, 4, 2, kh); c.rect(cx - 1, y + 6, 2, 3, kh)

def corner_caps(c, x, y, w, h, m, gk, big=False):
    """gold L-shaped corner fittings at the four corners, a stud gem in each."""
    s = 8 if big else 6
    for (cx, cy, fx, fy) in ((x, y, 1, 1), (x + w - 1, y, -1, 1), (x, y + h - 1, 1, -1), (x + w - 1, y + h - 1, -1, -1)):
        for j in range(s):
            for i in range(s - j):
                px, py = cx + fx * i, cy + fy * j
                col = m[1] if (i == 0 or j == 0) else m[2]
                if i + j == s - 1: col = m[3]
                c.set(px, py, col)
        if gk: gem(c, cx + fx * 2, cy + fy * 2, gk, GEM_S if not big else GEM_M)

def feet(c, x, y, w, m):
    for fx in (x + 1, x + w - 9):
        c.rect(fx, y, 8, 3, m[2]); c.rect(fx, y, 8, 1, m[1]); c.rect(fx + 7, y, 1, 3, m[3])
        c.rect(fx, y + 3, 8, 1, 'ol')

# ---------------- the closed chest (ladder) ----------------
RUNG = {1: 'C', 2: 'U', 3: 'R', 4: 'E', 5: 'L', 6: 'M', 7: 'T'}
import math

def geom(r):
    W = (58, 61, 64, 66, 68, 70, 74)[r - 1]
    BH = (24, 25, 25, 26, 27, 28, 29)[r - 1]
    LH = (22, 23, 23, 24, 25, 26, 27)[r - 1]
    f = W / 62
    steps = tuple(max(1, round(v * f)) for v in (17, 12, 9, 7, 5, 4, 3, 2, 1, 1))
    return W, BH, LH, steps

def under(c, x, y, col):
    if (x, y) not in c.px: c.set(x, y, col)

def rays(c, cx, cy, n, L, mid, lt, spread=150, width=7, core=.5, skip_down=True):
    """stepped god-ray wedges fanning up from the seam, WIDENING outward, drawn BEHIND the chest (empty pixels only).
    long and short rays alternate; a light core runs up the middle of each."""
    angs = [-90 - spread / 2 + spread * (k + .5) / n for k in range(n)]
    for y in range(cy - L - 2, cy + 6):
        for x in range(cx - L - 4, cx + L + 5):
            dx, dy = x - cx, y - cy; d = math.hypot(dx, dy)
            if d > L or d < 4: continue
            a = math.degrees(math.atan2(dy, dx))
            for k, a0 in enumerate(angs):
                Lk = L if k % 2 == 0 else int(L * .7)
                if d > Lk: continue
                off = abs(a - a0) * math.pi / 180 * d          # px from the ray's centre line
                hw = width * (.25 + .5 * d / Lk)               # half-width grows outward
                tip = d > Lk - 3
                if off <= hw * (.5 if tip else 1):
                    inner = off <= hw * .4 and d < Lk * .8
                    under(c, x, y, lt if inner else mid)

def closed_chest(r, k=None, ox=60, base=130, rich=None, geo=None, wood=WOOD):
    W, BH, LH, steps = geom(geo or r)
    k = k or RUNG[r]; rich = rich or r
    c = C(200, 170)
    x, yb = ox - W // 2, base - BH
    cw = 6 if rich < 5 else 7
    hb = IRON if rich == 1 else GOLD               # UNCOMMON: the horizontal bands turn gold first
    rm = IRON if rich <= 2 else GOLD               # RARE: then the ribs
    draw_body(c, x, yb, W, BH, hb, wood, cw, rm)
    tops = draw_lid(c, x, yb - LH, W, LH, hb, wood, steps, cw, rm)
    c.rect(x, yb - 1, W, 1, 'ol')
    rb = sorted(ribs_x(x, W, cw))
    cx = x + W // 2
    if rich >= 2: corner_caps(c, x, yb, W, BH - 1, GOLD, k, big=rich >= 5)
    if rich >= 4:   # a gem where every inner rib meets the base band and the lid band
        for bx, bw in rb:
            if bw == 4:
                gem(c, bx + 2, yb + BH - 3, k, GEM_M); gem(c, bx + 2, yb - 3, k, GEM_M)
    if rich >= 6:   # and on the corner ribs, lid and body
        for bx, bw in rb:
            if bw != 4:
                gem(c, bx + bw // 2, yb - LH // 2, k, GEM_M); gem(c, bx + bw // 2, yb + BH // 2 - 1, k, GEM_M)
    # crest on the lid (the hero axis): clasp gem (3), gold crest plate (4+)
    if rich >= 4: crest(c, cx, yb - LH + 7, rich)
    if rich >= 3: gem(c, cx, yb - LH + 11, k, GEM_L)
    # lock: iron (1), gold + gem (2+), wider with a bigger gem (6+)
    lockm = IRON if rich == 1 else GOLD
    if rich >= 6:
        lock_big(c, cx, yb - 8, k)
    else:
        lock_plate(c, cx, yb - 6, 12 if rich < 4 else 14, 16 if rich < 4 else 17, lockm, k if rich >= 2 else None,
                   glow=(k + '2') if rich >= 3 else None)
    if rich >= 5: finial(c, cx, tops[cx], rich, k)
    feet(c, x, base, W, GOLD if rich >= 2 else IRON)
    c.outline()
    seam_light(c, x, yb - 1, W, r, k, rb, rich)
    fx_behind(c, cx, yb - 2, W, BH, LH, r, k, tops, base, x)
    return c, (x, yb, W, BH, LH, tops)

def crest(c, cx, y, rich):
    rows = ["oooooooooooo", "oHAAAAAAAAMo", "oAAMMMMMMMDo", "oAMMMMMMMMDo", "oAMMMMMMMMDo", "oAMMMMMMMMDo",
            ".oAMMMMMMDo.", ".oAMMMMMMDo.", "..oAMMMMDo..", "...oAMMDo...", "....oDDo....", ".....oo....."]
    if rich >= 6:   # wings
        wl = ["oo.....", "oHAo...", ".oAAMo.", "..oAMMo", "...oAMo", "....oDo"]
        c.stamp(cx - 12, y + 1, wl, {'o': 'ol', 'H': 'g4', 'A': 'g3', 'M': 'g2', 'D': 'g1'})
        c.stamp(cx + 6, y + 1, [r[::-1] for r in wl], {'o': 'ol', 'H': 'g4', 'A': 'g3', 'M': 'g2', 'D': 'g1'})
    c.stamp(cx - 6, y - 1, rows, {'o': 'ol', 'H': 'g4', 'A': 'g3', 'M': 'g2', 'D': 'g1'})

def lock_big(c, cx, y, k):
    lock_plate(c, cx, y, 18, 21, GOLD)
    for (i, j) in [(i, j) for i in range(cx - 4, cx + 4) for j in range(y + 3, y + 18)]:
        pass
    gem(c, cx, y + 8, k, GEM_XL)
    c.rect(cx - 1, y + 15, 2, 3, k + '2'); c.set(cx - 2, y + 15, 'ol'); c.set(cx + 1, y + 15, 'ol')

def finial(c, cx, ytop, rich, k):
    if rich == 5:
        rows = ["...o.....o.....o...", "..oHo...oHo...oHo..", "..oAo..oHAMo..oMo..", ".oHAMooHAAAMDooAMo.", ".oAAAMAAAAAAAMDAMDo", "..oAAAAAAAAAAAAMo..", "...oooooooooooooo.."]
    else:
        rows = ["......o.....o.....o......", ".....oHo...oHo...oHo.....", ".....oAo..oHAMo..oMo.....", "o...oHAMooHAAAMDooAMo...o",
                "Ho..oAAAMAAAAAAAMDAMDo.oD", "oAo.oAAAAAAAAAAAAAAMo.oMo", ".oAooAAAAAAAAAAAAAAMooMo.", "..oAAAAAAAAAAAAAAAAAAMo..", "...oooooooooooooooooooo.."]
    h, w = len(rows), len(rows[0])
    c.stamp(cx - w // 2, ytop - h + 3, rows, {'o': 'ol', 'H': 'g4', 'A': 'g3', 'M': 'g2', 'D': 'g1'})
    gem(c, cx, ytop - h + 6, k, GEM_M)
    if rich >= 6:
        gem(c, cx - 6, ytop - h + 7, k, GEM_S); gem(c, cx + 6, ytop - h + 7, k, GEM_S)

def seam_light(c, x, y, W, r, k, rb, rich):
    if r < 3: return
    lock = set(range(x + W // 2 - 10, x + W // 2 + 10))
    mid, lt = k + '1', k + '2'
    for i in range(x, x + W):
        if i in lock: continue
        c.set(i, y, lt)
        if r >= 4: c.set(i, y - 1, mid)
    if r >= 5:   # beams escape out of both sides
        n = {5: 6, 6: 10, 7: 14}[r]
        for s, ex in ((-1, x - 2), (1, x + W + 1)):
            for d in range(n):
                xx = ex + s * d
                under(c, xx, y, lt if d < n - 3 else mid); under(c, xx, y - 1, mid if d < n - 4 else lt)
                if d < n // 2: under(c, xx, y + 1, mid); under(c, xx, y - 2, mid)

def fx_behind(c, cx, sy, W, BH, LH, r, k, tops, base, x):
    mid, lt = k + '1', k + '2'
    if r == 7:
        sea_arch(c, cx, base, W, LH, BH)
    if 4 <= r <= 6:
        n, L = {4: (5, 46), 5: (7, 56), 6: (9, 60), 7: (9, 66)}[r]
        rays(c, cx, sy, n, L, mid, lt, spread={4: 100, 5: 150, 6: 170, 7: 180}[r], width={4: 7, 5: 9, 6: 10, 7: 10}[r])
    if r >= 4:
        sparkle(c, x - 5, sy - LH + 4, 2, lt, mid)
        sparkle(c, x + W + 4, sy - LH - 1, 2, lt, mid)
    if r >= 5:
        sparkle(c, cx + 20, sy - LH - 12, 3, lt, mid)
        sparkle(c, cx - 22, sy - LH - 9, 2, lt, mid)
    if r >= 6:
        sparkle(c, x - 9, sy + 14, 2, lt, mid)
        sparkle(c, x + W + 8, sy + 12, 3, lt, mid)
        sparkle(c, cx + 4, sy - LH - 26, 2, lt, mid)

WAVE = [
    "..........oooo........",
    "........ooWWWWoo......",
    ".......oWWWWWWWWo.....",
    "......oWWTTTTTWWWo....",
    ".....oWTTTTTTTTTWWo...",
    ".....oWTTToooooTTWo...",
    "....oWTTTo....oTTWWo..",
    "....oWTTo......oTWWo..",
    "...oWTTNo.......oWWo..",
    "...oWTTNo........oo...",
    "...oWTNNo.............",
    "..oWTTNNo.............",
    "..oWTNNno.............",
    "..oWTNNno.............",
    "..oWTNnno.............",
    "..oWTNnno.............",
    ".oWTTNnno.............",
    ".oWTNNnnno............",
    ".oWTNnnnno............",
    ".oWTNnnnno............",
    ".oWTNnnnnno...........",
    "oWTTNnnnnno...........",
    "oWTNNnnnnnno..........",
    "oWTNnnnnnnnoo.........",
    "oWTNnnnnnnnnnoo.......",
    "oWTNnnnnnnnnnnnoooo...",
    "oWTNNnnnnnnnnnnnnnnoo.",
    "oWTTNNNnnnnnnnnnnnnnno",
    ".oooooooooooooooooooo."]

def waves(c, x, base, W):
    """the sea breaking: two curling waves rise behind both sides of the chest, foam crests curling inward."""
    cm = {'o': 'N0', 'W': 'T2', 'T': 'T1', 'N': 'T0', 'n': 'N1'}
    h = len(WAVE)
    for (sx, rows) in ((x - 15, WAVE), (x + W - 7, [r[::-1] for r in WAVE])):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != '.': under(c, sx + i, base + 5 - h + j, cm[ch])
    for i in range(x - 2, x + W + 2):
        under(c, i, base + 4, 'T2' if i % 6 == 0 else 'T1'); under(c, i, base + 5, 'N0')
    for (dx, dy, col) in ((-14, -32, 'T2'), (-18, -27, 'T1'), (-9, -37, 'T1'), (W + 13, -33, 'T2'), (W + 17, -27, 'T1'), (W + 8, -38, 'T1'),
                          (-21, -14, 'T2'), (W + 20, -15, 'T2'), (-4, -40, 'T2'), (W + 3, -42, 'T2')):
        for (i, j) in ((0, 0), (1, 0), (0, 1), (1, 1)): under(c, x + dx + i, base + dy + j, col)
        c.set(x + dx, base + dy, 'T2')

def sea_arch(c, cx, base, W, LH, BH):
    """CALAMITY: the sea breaks over the chest. Two walls of water rise behind both sides and curl in over the lid,
    foam claws on the crest, spray where they meet; the navy deep fills the space behind the chest."""
    rx_out, ry_out = W // 2 + 22, BH + LH + 30
    th = 13
    cy = base + 2
    for y in range(cy - ry_out - 6, cy + 6):
        for x in range(cx - rx_out - 6, cx + rx_out + 7):
            dx, dy = x - cx, y - cy
            if dy > 3: continue
            e = math.hypot(dx / rx_out, dy / ry_out)         # 1 at the outer edge
            depth = (1 - e) * min(rx_out, ry_out)             # px inside the outer edge (approx)
            ang = math.degrees(math.atan2(-dy, dx))          # 0 right, 90 top, 180 left
            gap = abs(ang - 90) < 15                          # the two waves meet at the top: a breach of spray
            # scalloped foam claws curling inward along the crest
            claw = (int(ang) // 13) % 2 == 0
            outer = 0 if not claw else 2
            if gap: continue
            crest = 35 < ang < 145
            if not crest: outer = 0
            if -outer <= depth < 2: col = 'T2' if crest else 'T1'
            elif depth < 5: col = 'T1' if not (crest and depth < 3 and claw) else 'T2'
            elif 6 <= depth < 7 and int(ang) % 11 < 4: col = 'T2'
            elif depth < 9 and depth >= 7 and int(ang + 5) % 17 < 3: col = 'T1'
            elif depth < 9: col = 'T0'
            elif depth < th: col = 'N1'
            elif depth < th + 1: col = 'T1' if (x + y) % 4 == 0 else 'N0'
            else: col = 'N0'
            if depth >= -outer: under(c, x, y, col)
    # outline the water's outer edge in deep navy
    pts = [p for p, v in c.px.items() if v == 'T2']
    for (x, y) in pts:
        for dx, dy in ((1, 0), (-1, 0), (0, -1)):
            if (x + dx, y + dy) not in c.px: c.set(x + dx, y + dy, 'N0')
    # the two crests curl over and hang inward, like a breaking wave's lip
    CURL = ["....oooooo......",
            "..ooWWWWWWoo....",
            ".oWWWTTTTWWWo...",
            "oWWTTooooTTWWo..",
            "oWTTo....ooTWWo.",
            "oWTo......oTTWo.",
            "oWTo..oo...oTWo.",
            "oTTo.oWWo..oTWo.",
            "oNTTooTWo.oTWo..",
            ".oNTTTTo..oWo...",
            "..oooooo.oWo....",
            ".........oo....."]
    top = cy - ry_out
    for s_, rows in ((-1, CURL), (1, [r[::-1] for r in CURL])):
        bx = cx - 24 if s_ < 0 else cx + 9
        c.stamp(bx, top + 1, rows, {"o": "N0", "W": "T2", "T": "T1", "N": "T0"})
    # spray where the waves meet, and drops off the crests
    top = cy - ry_out
    for (dx, dy, s_) in ((0, -6, 3), (-6, -2, 2), (6, -3, 2), (-3, -11, 1), (4, -10, 1), (-12, 3, 1), (12, 2, 1)):
        sparkle(c, cx + dx, top + dy, s_, 'T2', 'T1')
    for (dx, dy) in ((-rx_out - 5, -20), (rx_out + 4, -24), (-rx_out + 2, -44), (rx_out - 1, -46), (-rx_out - 8, -6), (rx_out + 7, -8)):
        for (i, j) in ((0, 0), (1, 0), (0, 1), (1, 1)): under(c, cx + dx + i, cy + dy + j, 'T1')
        c.set(cx + dx, cy + dy, 'T2')
    for i in range(cx - rx_out - 2, cx + rx_out + 3):   # foam line where the sea meets the deck
        under(c, i, base + 4, 'T2' if i % 5 == 0 else 'T1'); under(c, i, base + 5, 'N0')

# ---------------- open chest: few BIG treasure pieces, silver/white against the gold ----------------
DIAMOND = ["...ooooooooo...", "..oWWWWLLLLLo..", ".oWWWWWLLLLbbo.", "oWWWWWWLLLbbbbo", "oLLLLLLLbbbssso",
           ".oWLLLLbbbbsso.", "..oWLLLbbbsso..", "...oWLLbbsso...", "....oWLbsso....", ".....oLbso.....", "......oso......", ".......o......."]
EMERALD = ["..ooooooo..", ".oLLLLLLMo.", "oLWLLLLLMDo", "oLLMMMMMMDo", "oLLMMMMMMDo", "oLLMMMMMMDo", "oLMMMMMMDDo", ".oMDDDDDDo.", "..ooooooo.."]
CHALICE = ["ooooooooooooo", "oWWWWLLLLLLso", "okkkkkkkkkkko", ".oWLLLLLLLso.", ".oWLLRRLLLso.", ".oLLRWRRLsso.", "..oLLRRLsso..",
           "...oLLLsso...", "....oLsso....", ".....oso.....", ".....oLo.....", ".....oso.....", "....oWLso....", "...oWLLLso...", "..ooooooooo.."]
INGOT = ["..oooooooooo..", ".oWWWWWWWWLLo.", "oLLLLLLLLLLsso", "osssssssssssso", "oooooooooooooo"]
COIN = ["..ooooo..", ".oHHAAAo.", "oHAAMMAMo", "oAAMAAMDo", "oAAMAAMDo", "oAAAMMDDo", ".oMDDDDo.", "..ooooo.."]
SCOIN = ["..ooooo..", ".oWWLLLo.", "oWLLssLso", "oLLsLLsso", "oLLsLLsso", "oLLLssss.", ".osssss..", "..oooo..."]
HERO = ["....ooooo....", "..ooLLLMMoo..", ".oLLWWLMMMMo.", ".oLWWWLMMMMDo", "oLLWWLMMMMMDo", "oLLLLMMMMMMDo",
        "oMLMMMMMMMMDo", "oMMMMMMMMMDDo", "oMMMMMMMMDDDo", ".oMMMMMMDDLo.", ".oDMMMMDDLDo.", "..ooDDDDDoo..", "....ooooo...."]
GM = {'o': 'ol', 'W': 'wh', 'L': 's1', 'b': 'b2', 's': 's0', 'k': 'k1', 'H': 'g4', 'A': 'g3', 'M': 'g2', 'D': 'g1', 'R': 'r1'}

def gemk(kind):
    d, m, l = ramp_of(kind); return {'o': 'ol', 'D': d, 'M': m, 'L': l, 'W': 'wh'}

def treasure(c, cx, yb, x0, W, k='r', lift=0, mound=True):
    def put(rows, x, y, cm=GM): c.stamp(x, y - lift, rows, cm)
    # a low mound: deep-gold shadow body, a FEW big coins on it (no gold-on-gold brick texture)
    half = W // 2 - 5
    for i in (range(-half, half + 1) if mound else ()):
        t = abs(i) / half
        top = yb - 6 - round(8 * (1 - t ** 2)) - lift
        for j in range(top, yb + 1): c.set(cx + i, j, 'g1' if j == top else ('g0' if j < top + 3 else 'k1'))
    for (dx, dy, kind) in ((-27, -13, 'g'), (-20, -9, 'g'), (-29, -6, 's'), (-15, -15, 'g'), (5, -14, 'g'), (16, -9, 's'),
                           (23, -13, 'g'), (9, -7, 'g'), (-9, -6, 'g'), (-1, -16, 'g')):
        put(COIN if kind == 'g' else SCOIN, cx + dx, yb + dy)
    put(INGOT, cx + 15, yb - 16); put(INGOT, cx + 20, yb - 12)
    put(CHALICE, cx - 29, yb - 26)
    put(DIAMOND, cx - 8, yb - 28)
    put(EMERALD, cx + 9, yb - 17, gemk('e'))
    gem(c, cx - 12, yb - 10 - lift, 'b', GEM_L)
    put(HERO, cx - 6, yb - 17, gemk(k))
    gem(c, cx + 26, yb - 5 - lift, 'r', GEM_M); gem(c, cx - 17, yb - 3 - lift, 'e', GEM_M)

def pearls(c, x0, x1, y, sag):
    n = (x1 - x0) // 3
    for i in range(n + 1):
        t = i / n; x = x0 + round((x1 - x0) * t); yy = y + round(sag * 4 * t * (1 - t))
        c.stamp(x - 1, yy - 1, ["oLo", "LWs", "oso"], GM)

SCROWN = [".o.....o.....o.", "oWo...oWo...oLo", "oLso.oWLso.oLso", "oLLsoWLLLsoLLso", "oWLLLLLRLLLLLso",
          "oLLsLLRWRLLsLso", "oLLLLLLRLLLLsso", "ossssssssssssso", "ooooooooooooooo"]
EBONY = ('x0', 'x1', 'x2', 'x3')
P.update({'x0': (22, 14, 38), 'x1': (40, 26, 64), 'x2': (60, 40, 92), 'x3': (92, 66, 128)})

def open_chest(k='r', rich=5, geo=4, gap=18, wood=WOOD, crown=False, r=0, hero=None):
    W, BH, LH, steps = geom(geo)
    c = C(220, 220); ox, base = 110, 190
    x, yb = ox - W // 2, base - BH
    cw = 6 if rich < 5 else 7
    cx = x + W // 2
    LH = LH - 8                                   # the raised lid is tipped back: its front face is foreshortened
    steps = tuple(max(1, round(v * .75)) for v in steps[:7])
    ylid = yb - gap - LH
    rb = sorted(ribs_x(x, W, cw))
    # 1. the lid, frontal, floating above
    tops = draw_lid(c, x, ylid, W, LH, GOLD, wood, steps, cw)
    for bx, bw in rb:
        if bw == 4: gem(c, bx + 2, ylid + LH - 3, k, GEM_S)
    if rich >= 6:
        for bx, bw in rb:
            if bw != 4: gem(c, bx + bw // 2, ylid + LH - 3, k, GEM_S)
    if rich >= 5: finial(c, cx, tops[cx], rich, k)
    c.rect(x, ylid + LH, W, 1, 'ol')
    # 2. the dark interior between lid and box; the box's back corner posts rise to the lid
    deep, glow = ('N0', 'T0') if r == 7 else ('k0', 'k1')
    for j in range(ylid + LH + 1, yb):
        for i in range(x + 1, x + W - 1): c.set(i, j, deep if j > ylid + LH + 2 else glow)
    for bx in (x, x + W - cw + 2):
        vband(c, bx, ylid + LH + 1, cw - 2, yb - ylid - LH - 1, GOLD, top_hi=False)
    # 3. the hoard, which breaks past the lid's band
    treasure(c, cx, yb, x, W, hero or k)
    if crown: c.stamp(cx - 7, yb - 36, SCROWN, GM)
    # 4. the box
    draw_body(c, x, yb, W, BH, GOLD, wood, cw)
    corner_caps(c, x, yb, W, BH - 1, GOLD, k, big=rich >= 5)
    for bx, bw in rb:
        if bw == 4: gem(c, bx + 2, yb + BH - 3, k, GEM_M)
        elif rich >= 6: gem(c, bx + bw // 2, yb + BH // 2 + 1, k, GEM_M)
    if rich >= 6: lock_big(c, cx, yb + 1, k)
    else: lock_plate(c, cx, yb + 1, 14, 16, GOLD, k)
    c.stamp(cx - 25, yb - 4, COIN, GM); c.stamp(cx + 20, yb - 4, SCOIN, GM); gem(c, cx + 13, yb - 1, 'e', GEM_M)
    pearls(c, cx - 28, cx - 11, yb, 9)
    for i in range(0, 13, 2):
        t = i / 12; px_ = cx + 11 + i; py = yb + 1 + round(8 * 4 * t * (1 - t))
        c.stamp(px_, py, ["AM", "MD"], GM)
    gem(c, cx + 17, yb + 11, k, GEM_M)
    feet(c, x, base, W, GOLD)
    c.outline()
    for (sx, sy, sz) in ((cx - 4, yb - 20, 2), (cx - 22, yb - 19, 1), (cx + 14, yb - 9, 1), (cx - 3, yb - 9, 1), (cx + 22, yb - 13, 1)):
        sparkle(c, sx, sy, sz)
    if r == 7:   # the deep has taken the rubies: remap to the sea (and keep within 24 colours)
        remap = {'r0': 'N1', 'r1': 'T1', 'r2': 'T2', 'k1': 'N1', 'k0': 'N0'}
        for p_, v in list(c.px.items()): c.px[p_] = remap.get(v, v)
        # the sea's light pours out of the gap: foam beams escape both sides, the sea breaks behind
        sy = yb - gap // 2
        for s_, ex in ((-1, x - 2), (1, x + W + 1)):
            for d in range(14):
                xx = ex + s_ * d
                under(c, xx, sy, 'T2' if d < 10 else 'T1'); under(c, xx, sy - 1, 'T1'); under(c, xx, sy + 1, 'T1')
                if d < 8: under(c, xx, sy - 2 - d // 3, 'T1'); under(c, xx, sy + 2 + d // 3, 'T1')
        sea_arch(c, cx, base, W, LH + 18, BH)
        for (dx, dy, z) in ((-38, -50, 2), (36, -44, 3), (-30, -14, 2), (40, -6, 2), (0, -78, 2)):
            sparkle(c, cx + dx, yb + dy, z, 'T2', 'T1')
    return c, (x, yb, W, BH, LH, ylid, tops)

def open_burst(k='r', wood=EBONY, geo=4, hero='r'):
    """c2: the lid is thrown all the way back (we see its dark inside), the hoard towers above the box,
    a silver crown on top, gems flying out, coins spilling down the front and onto the deck."""
    W, BH, LH, steps = geom(geo)
    c = C(220, 220); ox, base = 110, 190
    x, yb = ox - W // 2, base - BH
    cw = 7; cx = x + W // 2
    rb = sorted(ribs_x(x, W, cw))
    # the lid's inside, standing up behind the hoard: dark planks inside a gold rim
    IH = LH + 14
    tops = dome_tops(x, W, yb - IH, steps)
    for i in range(x, x + W):
        for j in range(tops[i], yb):
            e = min(i - x, x + W - 1 - i, j - tops[i])
            if e < 3: col = ('g3', 'g2', 'g1')[e]
            else: col = 'k1' if (j - yb) % 5 else 'k0'
            c.set(i, j, col)
    for i in range(x + 3, x + W - 3): c.set(i, yb - IH + 12, 'k0')
    # the hoard, lifted high
    lift = 7
    half = W // 2 - 4
    for i in range(-half, half + 1):
        t = abs(i) / half; top = yb - 8 - round(16 * (1 - t ** 1.6))
        for j in range(top, yb + 1):
            col = 'g3' if j == top else ('g2' if j < top + 2 else ('g0' if (j - top) % 4 == 0 and (i + j) % 6 else 'g1'))
            c.set(cx + i, j, col)
        c.set(cx + i, top - 1, 'ol')
    c.stamp(cx - 7, yb - 47, SCROWN, GM)
    treasure(c, cx, yb, x, W, hero, lift=lift, mound=False)
    c.stamp(cx + 9, yb - 24, EMERALD, gemk('e'))
    put = lambda rows, xx, yy, cm=GM: c.stamp(xx, yy, rows, cm)
    put(DIAMOND, cx - 8, yb - 36)
    put(HERO, cx - 6, yb - 24, gemk(hero))
    # the box
    draw_body(c, x, yb, W, BH, GOLD, wood, cw)
    corner_caps(c, x, yb, W, BH - 1, GOLD, k, big=True)
    for bx, bw in rb:
        if bw == 4: gem(c, bx + 2, yb + BH - 3, k, GEM_M)
    lock_plate(c, cx, yb + 1, 14, 16, GOLD, k)
    c.stamp(cx - 25, yb - 4, COIN, GM); c.stamp(cx + 20, yb - 4, SCOIN, GM); gem(c, cx + 13, yb - 1, 'e', GEM_M)
    pearls(c, cx - 28, cx - 11, yb, 9)
    for i in range(0, 13, 2):
        t = i / 12; c.stamp(cx + 11 + i, yb + 1 + round(8 * 4 * t * (1 - t)), ["AM", "MD"], GM)
    gem(c, cx + 17, yb + 11, k, GEM_M)
    feet(c, x, base, W, GOLD)
    # spilled on the deck beside the feet
    for (dx, rows) in ((-W // 2 - 8, COIN), (-W // 2 - 2, SCOIN), (W // 2 - 1, COIN), (W // 2 + 6, COIN)):
        put(rows, cx + dx, base - 4)
    c.outline()
    # flying out: gems with sparkle trails
    for (dx, dy, kind, rows) in ((-34, -44, 'e', GEM_L), (30, -48, 'b', GEM_L), (-20, -58, 'r', GEM_M), (22, -62, 's', GEM_M)):
        gem(c, cx + dx, yb + dy, kind, rows)
        sx = 1 if dx > 0 else -1
        for d in (4, 7): c.set(cx + dx - sx * d, yb + dy + d, 'g3' if d == 4 else 'g2')
    for (dx, dy, z) in ((-4, -40, 2), (0, -56, 3), (-38, -30, 2), (38, -34, 2), (14, -40, 1), (-12, -50, 1)):
        sparkle(c, cx + dx, yb + dy, z)
    return c

def strip(names, out, S=4, labels=None):
    ims = [Image.open(os.path.join(HERE, n)).convert('RGBA') for n in names]
    H = max(i.height for i in ims) * S; pad = 20
    Wd = pad + sum(i.width * S + pad for i in ims)
    img = Image.new('RGB', (Wd, H + 44), (24, 22, 40)); g = ImageDraw.Draw(img); x = pad
    for n, i, lab in zip(names, ims, labels or names):
        b = i.resize((i.width * S, i.height * S), Image.NEAREST); img.paste(b, (x, 10 + H - b.height), b)
        g.text((x + b.width // 2 - 3 * len(lab), H + 22), lab, fill=(230, 220, 210)); x += b.width + pad
    img.save(os.path.join(HERE, out))

if __name__ == '__main__':
    for r in range(1, 8):
        c, _ = closed_chest(r); im, n = c.save('ladder-%d.png' % r); print('ladder', r, im.size, n, 'colours')
    oc, _ = open_chest('r', 4); print('c1-open', oc.save('c1-open.png')[1])
    cc, _ = closed_chest(2, 'r', rich=4, geo=4); print('c1-closed', cc.save('c1-closed.png')[1])
    oc = open_burst('r'); print('c2-open', oc.save('c2-open.png')[1])
    cc, _ = closed_chest(2, 'r', rich=5, geo=4, wood=EBONY); print('c2-closed', cc.save('c2-closed.png')[1])
    oc, _ = open_chest('T', 7, geo=7, r=7, hero='s'); print('ladder-open-7', oc.save('ladder-open-7.png')[1])
    strip(['ladder-%d.png' % r for r in range(1, 8)], 'ladder-strip.png', 3,
          ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'])

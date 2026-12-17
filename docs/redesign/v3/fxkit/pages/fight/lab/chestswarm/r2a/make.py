# r2a (brief 136): s06 c1 REBUILT + a 7-rung ladder. Opus 5.5, 2026-12-16.
# s06 c1's identity (fat gold frame, domed lid with a ruby on the strap, an OVERSIZED SHIELD LOCK holding a fist-sized gem)
# rebuilt with: warm wood planks with grain, a 3-panel gold grid (gold dominates), protruding band caps on the lid,
# and an open state of FEW, BIG treasure pieces (a cut ruby, white diamonds/silver shards, emerald, sapphire, a pearl strand,
# a few big coins as the bed) in a DARK mouth.
# usage: python3 make.py   -> c1/c2 closed+open, ladder-1..7, ladder-open-7, ladder-strip.png (all 1x, transparent)
import os, sys, random
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
def hx(s): s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
OUT = hx('1a0a12')
WHITE = hx('ffffff')
# metal ramps: deep, dark, base, light, spec  (shadows redder, highlights warmer)
GOLD = [hx('6a2410'), hx('b8561a'), hx('f09e26'), hx('ffd448'), hx('fff6b8')]
IRON = [hx('22222c'), hx('3c4050'), hx('626a80'), hx('949db4'), hx('cdd6e6')]
BRONZE = [hx('3a160c'), hx('7a3a1a'), hx('b4682e'), hx('e09c56'), hx('ffd8a0')]
SILVER = [hx('262c46'), hx('56607e'), hx('98a6c4'), hx('d2dcf0'), hx('ffffff')]
# wood ramps: line, shadow, base, light
WOOD = [hx('2c0e10'), hx('56221c'), hx('7e3a26'), hx('a65a34')]
WOOD_DULL = [hx('2a1612'), hx('4a2c20'), hx('6a4430'), hx('8a6040')]
WOOD_SEA = [hx('060818'), hx('0B1026'), hx('17284c'), hx('24476e')]
LIDIN = [hx('1a0a12'), hx('1e0a12'), hx('2c0e10'), hx('3c1418')]
INTERIOR = [hx('2c0e10'), hx('1e0a12')]
# gem ramps: dark, mid, light, highlight
RUBY = [hx('5a0626'), hx('c0143a'), hx('ff4858'), WHITE]
EMER = [hx('0a4430'), hx('18a056'), hx('62ec7a'), WHITE]
SAPH = [hx('14206e'), hx('2a68e8'), hx('6ac4ff'), WHITE]
DIAM = [hx('5a6c9c'), hx('b6c8e8'), hx('eef6ff'), WHITE]
PEARL = [hx('8a8aa8'), hx('d2dcf0'), WHITE, WHITE]
# rarity ramps (dark, mid, EXACT rarity colour, pale)
RAR = {
    1: [hx('4e5668'), hx('8a94a6'), hx('C8D0DC'), hx('f4f8ff')],
    2: [hx('0e5a2e'), hx('2aa448'), hx('5CE06A'), hx('d6ffd2')],
    3: [hx('14327e'), hx('2a68d0'), hx('4AA0FF'), hx('d2ecff')],
    4: [hx('3a1068'), hx('7430c4'), hx('B060FF'), hx('f0dcff')],
    5: [hx('7a4a06'), hx('d8981a'), hx('FFD23C'), hx('fffbe0')],
    6: [hx('620a2a'), hx('c4163e'), hx('FF2E63'), hx('ffd6e0')],
    7: [hx('0B1026'), hx('0e7a86'), hx('19D3C5'), hx('E8FFF9')],
}
NAMES = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY']

# ------------------------------------------------------------------ canvas
class Spr:
    def __init__(s, w=150, h=150): s.w, s.h = w, h; s.px = {}; s.behind = []; s.post = {}
    def put(s, x, y, c):
        if c is not None and 0 <= x < s.w and 0 <= y < s.h: s.px[(x, y)] = c
    def get(s, x, y): return s.px.get((x, y))
    def image(s, outline=True):
        if outline:
            add = []
            for (x, y), c in list(s.px.items()):
                if c[3] < 255: continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (x + dx, y + dy) not in s.px: add.append((x + dx, y + dy))
            for q in add: s.put(*q, OUT)
        for p, c in s.post.items():
            if p not in s.px or s.px[p] == OUT and c is not None: s.px[p] = c
        for fn in s.behind:   # glow layers painted only where the chest is not (no outline of their own)
            for (x, y), c in fn().items():
                if (x, y) not in s.px: s.put(x, y, c)
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.px.items(): im.putpixel((x, y), c)
        return im.crop(im.getbbox())

def mask(fn, w=150, h=150):
    m = Image.new('1', (w, h), 0); fn(ImageDraw.Draw(m))
    return {(x, y) for y in range(h) for x in range(w) if m.getpixel((x, y))}
def rect(x0, y0, x1, y1, r=0):
    if r: return mask(lambda d: d.rounded_rectangle((x0, y0, x1, y1), r, fill=1))
    return {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}
def ell(x0, y0, x1, y1): return mask(lambda d: d.ellipse((x0, y0, x1, y1), fill=1))
def poly(pts): return mask(lambda d: d.polygon(pts, fill=1))
def border(m): return {p for p in m if any((p[0] + a, p[1] + b) not in m for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
def dist(m, p, dx, dy):
    n = 0; x, y = p
    while (x + dx, y + dy) in m: x += dx; y += dy; n += 1
    return n

def metal(S, m, R, spec=True, clip=None):
    """a gold/iron part: dark outline, bright top edge, base face, dark bottom + right edge, spec on the top-left."""
    if clip is not None: m = m & clip
    if not m: return m
    b = border(m); inner = m - b
    for p in m:
        if p in b: S.put(*p, OUT); continue
        u, d, l, r = dist(inner, p, 0, -1), dist(inner, p, 0, 1), dist(inner, p, -1, 0), dist(inner, p, 1, 0)
        c = 2
        if l == 0: c = 3
        if r == 0: c = 1
        if d == 0: c = 1 if r > 0 else 0
        if u == 0: c = 3 if r > 0 else 2
        if spec and u == 0 and l <= 1: c = 4
        S.put(*p, R[c])
    return m

def wood(S, m, R, seed, plank=5, y0=None):
    """horizontal planks: a dark line every `plank` rows, grain streaks, shadow under the top edge."""
    rnd = random.Random(seed)
    if not m: return
    y0 = min(y for x, y in m) if y0 is None else y0
    xs = [x for x, y in m]; xa, xb = min(xs), max(xs)
    streak = {}
    for row in range(y0, y0 + 80, plank):
        for k in range(3):
            sx = rnd.randint(xa, xb); ln = rnd.randint(3, 8); sy = row + rnd.choice((1, 2))
            for x in range(sx, sx + ln): streak[(x, sy)] = 3
        sx = rnd.randint(xa, xb); ln = rnd.randint(3, 6); sy = row + 3
        for x in range(sx, sx + ln): streak[(x, sy)] = 1
    for (x, y) in m:
        r = (y - y0) % plank
        c = 0 if r == plank - 1 else streak.get((x, y), 2)
        S.put(x, y, R[c])
    for (x, y) in m:  # shadow cast by whatever sits above (gold bands are drawn later over the edges)
        if (x, y - 1) not in m: S.put(x, y, R[1]); S.put(x, y + 1, R[1] if (x, y + 1) in m and (y + 1 - y0) % plank != plank - 1 else S.get(x, y + 1))

def gem_round(S, cx, cy, r, G, out=True):
    m = ell(cx - r, cy - r, cx + r, cy + r); b = border(m)
    for (x, y) in m:
        if (x, y) in b and out: S.put(x, y, OUT); continue
        nx, ny = (x - cx) / r, (y - cy) / r
        v = -(nx + ny) * 0.75 + (1 - (nx * nx + ny * ny)) * 0.5
        c = 0 if v < -0.25 else (1 if v < 0.35 else 2)
        S.put(x, y, G[c])
    if r >= 5:  # a table facet ring + a big highlight + a bounce light lower right
        for (x, y) in border(ell(cx - r + 3, cy - r + 3, cx + r - 3, cy + r - 3)):
            if (x - cx) + (y - cy) > 1: S.put(x, y, G[0])
        for p in ((cx - r // 2, cy - r // 2), (cx - r // 2 + 1, cy - r // 2), (cx - r // 2, cy - r // 2 + 1)): S.put(*p, G[3])
        S.put(cx + r // 2, cy + r // 2 - 1, G[2]); S.put(cx + r // 2 - 1, cy + r // 2, G[2])
    elif r >= 2:
        S.put(cx - r // 2, cy - r // 2, G[3])
    else:
        S.put(cx, cy, G[2]); S.put(cx - 1 + 1, cy - 1 + 1, G[3]) if r == 1 else None

def gem_cut(S, cx, top, w, h, G):
    """front view of a brilliant: crown (top trapezoid) + pavilion (point down). w odd."""
    hw = w // 2; t = max(3, h // 3)
    m = poly([(cx - hw + 2, top), (cx + hw - 2, top), (cx + hw, top + t), (cx, top + h), (cx - hw, top + t)])
    b = border(m)
    for (x, y) in m:
        if (x, y) in b: S.put(x, y, OUT); continue
        if y < top + t:   # crown: table in the middle bright, sides mid
            c = 2 if abs(x - cx) < hw - 3 else 1
            if y == top + 1 and abs(x - cx) < hw - 3: c = 3 if x < cx else 2
        else:             # pavilion: left lit, right dark, a facet line
            c = 1 if x < cx else 0
            if x == cx - (top + h - y) // 3 and x < cx: c = 2
        S.put(x, y, G[c])
    for x in range(cx - hw + 1, cx + hw):
        if (x, top + t) in m and (x, top + t) not in b: S.put(x, top + t, G[0] if x >= cx else G[1])
    S.put(cx - hw + 3, top + 1, G[3]); S.put(cx - hw + 4, top + 1, G[3]); S.put(cx - hw + 3, top + 2, G[3])
    return m

def shard(S, pts, G):
    """an angular silver/diamond chunk: lit left facet, dark right facet, white edge."""
    m = poly(pts); b = border(m)
    xs = [p[0] for p in pts]; mid = (min(xs) + max(xs)) / 2
    for (x, y) in m:
        if (x, y) in b: S.put(x, y, OUT); continue
        S.put(x, y, G[2] if x < mid - 1 else (G[1] if x < mid + 2 else G[0]))
    inner = m - b
    for (x, y) in inner:
        if (x - 1, y) not in inner and (x, y - 1) not in inner: S.put(x, y, G[3])
    return m

def coin(S, cx, cy, r, R, flat=True):
    """a big coin tilted toward us: wider than tall (reads as a coin, not a ball), a bright rim on top, a dark rim below, a face inside."""
    rx, ry = (r + 1, r - 1) if flat else (r, r)
    m = ell(cx - rx, cy - ry, cx + rx, cy + ry); b = border(m)
    inner = ell(cx - rx + 2, cy - ry + 1, cx + rx - 2, cy + ry - 1)
    for (x, y) in m:
        if (x, y) in b: S.put(x, y, OUT); continue
        if (x, y) in inner: S.put(x, y, R[2])
        else: S.put(x, y, R[3] if y < cy else R[1])
    for (x, y) in border(inner):
        if y > cy and (x, y) not in b: S.put(x, y, R[3])
        elif y <= cy - ry + 2 and (x, y) not in b: S.put(x, y, R[1])
    S.put(cx - rx + 2, cy - ry + 1, R[4]); S.put(cx - rx + 3, cy - ry + 1, R[4])

def coin_edge(S, cx, cy, w, R):
    """a coin seen edge-on in a stack: a 3-row bevelled lozenge."""
    for x in range(cx - w // 2, cx + w // 2 + 1):
        S.put(x, cy - 1, OUT); S.put(x, cy, R[3]); S.put(x, cy + 1, R[1]); S.put(x, cy + 2, OUT)
    for y in (cy, cy + 1): S.put(cx - w // 2 - 1, y, OUT); S.put(cx + w // 2 + 1, y, OUT)
    S.put(cx - w // 2 + 1, cy, R[4])

def pearl(S, x, y, r=2):
    m = ell(x - r, y - r, x + r, y + r); b = border(m)
    for (px_, py_) in m:
        S.put(px_, py_, OUT if (px_, py_) in b else (SILVER[2] if (px_ - x) + (py_ - y) >= 2 else PEARL[1]))
    S.put(x - 1, y - 1, WHITE); S.put(x - 1, y, WHITE) if r >= 3 else None

def sparkle(S, x, y, n, c=WHITE, c2=None):
    S.post[(x, y)] = c
    for i in range(1, n + 1):
        for a, b in ((i, 0), (-i, 0), (0, i), (0, -i)): S.post[(x + a, y + b)] = c if i < n or c2 is None else c2

# ------------------------------------------------------------------ the chest
def chest(cfg, open_=False):
    S = Spr()
    W = cfg['W']; X0 = 30; X1 = X0 + W - 1; cx = X0 + W // 2           # W is odd: a true centre column
    M = cfg['metal']; WD = cfg.get('wood', WOOD); lvl = cfg.get('lvl', 6); G = cfg['gem']
    rise = cfg.get('rise', 4); LH = cfg.get('LH', 19); BH = cfg.get('BH', 28); IH = cfg.get('IH', 16) if open_ else 0
    TOP = 34                          # dome peak
    SEAM = TOP + rise + LH            # first row of the body
    BY = SEAM + IH                    # body top when open
    BOT = BY + BH - 1
    cfg['_BOT'] = BOT
    def domey(x):                     # lid top at column x
        t = (x - cx) / (W / 2)
        return TOP + int(round(rise * t * t))
    lid = {(x, y) for x in range(X0, X1 + 1) for y in range(domey(x), SEAM)}
    lid -= {(X0, domey(X0)), (X1, domey(X1)), (X0, domey(X0) + 1), (X1, domey(X1) + 1), (X0 + 1, domey(X0 + 1)), (X1 - 1, domey(X1 - 1))}
    body = rect(X0, BY, X1, BOT)
    cap = cfg.get('cap', 8); band = cfg.get('band', 5); sw = cfg.get('sidew', 7)
    sx = int(round(W * 0.29))
    st = cfg.get('studs', 0); SG = cfg.get('studgem', G)
    LI = open_ and cfg.get('lidinside')     # open: show the lid's dark INSIDE face, so the hoard pops against it
    # ---------- interior (open): a dark mouth, darkest right under the lid
    if open_:
        mouth = rect(X0 + 3, SEAM - 2, X1 - 3, BY + 2)
        IN = cfg.get('interior', INTERIOR)
        for (x, y) in mouth: S.put(x, y, IN[0] if y < SEAM + 4 else IN[1])
    # ---------- the lid
    wood(S, lid, LIDIN if LI else WD, seed=cfg.get('seed', 3), y0=TOP + rise + 1)
    metal(S, {(x, y) for (x, y) in lid if y < domey(x) + 4}, M)                                   # top rim following the dome
    if cfg.get('sides', True) and not LI:
        for x in (cx - sx, cx + sx):
            metal(S, {(a, y) for a in range(x - sw // 2, x + sw // 2 + 1) for y in range(domey(a) - 1, SEAM)}, M)
    if not LI: metal(S, {(a, y) for a in range(cx - 4, cx + 5) for y in range(domey(a) - 2, SEAM)}, M)   # centre strap, capped above the dome
    metal(S, rect(X0 - 1, SEAM - band, X1 + 1, SEAM - 1, 2), M)                                   # lid bottom band
    for x0 in (X0 - 1, X1 - cap + 2):                                                             # lid corner caps
        metal(S, {(a, y) for a in range(x0, x0 + cap) for y in range(domey(a) - 1, SEAM)} & (lid | rect(X0 - 1, TOP, X1 + 1, SEAM)), M)
    crest(S, cfg, cx, TOP, M, open_)
    if st >= 2:
        for x in (X0 + 3, X1 - 3): gem_round(S, x, SEAM - 3, 2, SG)
    if st >= 3:
        for x in (cx - sx, cx + sx): gem_round(S, x, SEAM - 3, 2, SG)
    if st >= 4:
        for x in (X0 + 3, X1 - 3): gem_round(S, x, domey(x) + 3, 2, SG)
    lg = cfg.get('lidgem')
    if lg and not LI: gem_round(S, cx, (TOP + SEAM) // 2 + 1, cfg.get('lidgem_r', 3), lg)
    for (dx, GG) in ([] if LI else cfg.get('lidrow', [])):
        gem_cut(S, cx + dx, (TOP + SEAM) // 2 - 3 + rise // 2, 7, 7, GG)
    # ---------- the hoard sits INSIDE: drawn before the box front, so the rim cuts it cleanly
    if open_: treasure(S, cfg, X0, X1, cx, SEAM, BY)
    # ---------- the box front
    wood(S, body, WD, seed=cfg.get('seed', 3) + 1, y0=BY + band)
    if cfg.get('sides', True):
        for x in (cx - sx, cx + sx): metal(S, rect(x - sw // 2, BY, x + sw // 2, BOT), M)
    metal(S, rect(X0 - 1, BY, X1 + 1, BY + band - 1, 2), M)                                       # body top band (the rim)
    metal(S, rect(X0 - 1, BOT - band + 1, X1 + 1, BOT, 2), M)                                     # body bottom band
    for x0 in (X0 - 1, X1 - cap + 2):
        metal(S, rect(x0, BY, x0 + cap - 1, BOT + (3 if cfg.get('feet', True) else 0), 2), M)    # corner caps run down into feet
    if st >= 1:
        for x in (X0 + 3, X1 - 3): gem_round(S, x, BOT - 2, 2, SG)
    if st >= 3:
        for x in (X0 + 3, X1 - 3): gem_round(S, x, BY + 2, 2, SG)
        for x in (cx - sx, cx + sx): gem_round(S, x, BOT - 2, 2, SG)
    if st >= 4:
        for x in (cx - sx, cx + sx): gem_round(S, x, BY + 2, 2, SG)
    gl = cfg.get('glow')
    if gl and not open_: seam_glow(S, cfg, X0, X1, cx, SEAM, gl, cfg.get('glow_lvl', 1))
    # ---------- the lock: an oversized shield with a fist-sized gem
    lock(S, cfg, cx, SEAM - 7 if not open_ else BY + 1, M, G, open_)
    if open_ and cfg.get('spill', True): spill(S, cfg, X0, X1, cx, SEAM, BY, BOT)
    for (x, y, n) in cfg.get('osparkles' if open_ else 'sparkles', cfg.get('sparkles', []) if not open_ else []):
        sparkle(S, cx + x, (BY if open_ else SEAM) + y, n, WHITE, cfg.get('sparkc'))
    if cfg.get('halo') or cfg.get('rays') or cfg.get('sea'):
        add_aura(S, cfg, cx, BY if open_ else SEAM, cfg.get('glow') or G, lvl, X0, X1, TOP)
    return S

def lock(S, cfg, cx, ly, M, G, open_):
    hw = cfg.get('lockw', 11); r = cfg.get('gem_r', 6)
    sh = rect(cx - hw, ly, cx + hw, ly + 15, 4) | poly([(cx - hw, ly + 12), (cx + hw, ly + 12), (cx + 4, ly + 22), (cx - 4, ly + 22)])
    metal(S, sh, M)
    # a darker bezel ring and the gem
    gy = ly + 9
    for (x, y) in border(ell(cx - r - 2, gy - r - 2, cx + r + 2, gy + r + 2)):
        S.put(x, y, M[1] if (x - cx) + (y - gy) >= 0 else M[3])
    if cfg.get('keyhole'):
        gem_round(S, cx, gy, r, G)
        for (x, y) in rect(cx - 1, ly + 17, cx + 1, ly + 20): S.put(x, y, OUT)
    else:
        gem_round(S, cx, gy, r, G)
        for (x, y) in rect(cx - 1, ly + 18, cx + 1, ly + 20): S.put(x, y, OUT)
    if cfg.get('lockprongs'):   # gold claws holding the gem (epic+)
        for (a, b) in ((-r - 1, -r - 1), (r + 1, -r - 1), (-r - 1, r + 1), (r + 1, r + 1)):
            S.put(cx + a, gy + b, M[4]); S.put(cx + a + (1 if a < 0 else -1), gy + b, M[3]); S.put(cx + a, gy + b + (1 if b < 0 else -1), M[3])
    if cfg.get('lockwings'):    # legendary+: gold wings flaring off the shield
        for sgn in (-1, 1):
            pts = [(cx + sgn * hw, ly + 3), (cx + sgn * (hw + 8), ly - 1), (cx + sgn * (hw + 9), ly + 3), (cx + sgn * (hw + 6), ly + 7), (cx + sgn * (hw + 8), ly + 9), (cx + sgn * hw, ly + 12)]
            m = poly(pts) - sh
            metal(S, m, M)
            for k in range(3): S.put(cx + sgn * (hw + 2 + 2 * k), ly + 4 + k % 2, M[1])
        metal(S, sh, M)
        for (x, y) in border(ell(cx - r - 2, gy - r - 2, cx + r + 2, gy + r + 2)):
            S.put(x, y, M[1] if (x - cx) + (y - gy) >= 0 else M[3])
        gem_round(S, cx, gy, r, G)
        for (x, y) in rect(cx - 1, ly + 18, cx + 1, ly + 20): S.put(x, y, OUT)

def crest(S, cfg, cx, TOP, M, open_):
    k = cfg.get('crest')
    if not k: return
    G = cfg['gem']
    if k == 'crown':     # a 3-point crown rising off the dome
        m = rect(cx - 9, TOP - 5, cx + 9, TOP + 1, 1) | poly([(cx - 9, TOP - 4), (cx - 10, TOP - 12), (cx - 5, TOP - 6), (cx, TOP - 15), (cx + 5, TOP - 6), (cx + 10, TOP - 12), (cx + 9, TOP - 4)])
        metal(S, m, M)
        gem_round(S, cx, TOP - 2, 2, G); gem_round(S, cx, TOP - 12, 2, G)
        gem_round(S, cx - 9, TOP - 10, 1, G); gem_round(S, cx + 9, TOP - 10, 1, G)
    if k == 'bigcrown':  # mythical: a 5-point crown, taller, a gem on every point
        pts = [(cx - 13, TOP - 4), (cx - 14, TOP - 13), (cx - 9, TOP - 7), (cx - 7, TOP - 16), (cx - 3, TOP - 8), (cx, TOP - 19),
               (cx + 3, TOP - 8), (cx + 7, TOP - 16), (cx + 9, TOP - 7), (cx + 14, TOP - 13), (cx + 13, TOP - 4)]
        metal(S, rect(cx - 13, TOP - 6, cx + 13, TOP + 1, 1) | poly(pts), M)
        for x in range(cx - 11, cx + 12, 2): S.put(x, TOP - 3, M[1])
        gem_round(S, cx, TOP - 2, 2, G); gem_round(S, cx - 7, TOP - 2, 1, EMER); gem_round(S, cx + 7, TOP - 2, 1, SAPH)
        gem_round(S, cx, TOP - 16, 2, G); gem_round(S, cx - 7, TOP - 13, 1, G); gem_round(S, cx + 7, TOP - 13, 1, G)
        gem_round(S, cx - 13, TOP - 11, 1, G); gem_round(S, cx + 13, TOP - 11, 1, G)
    if k == 'seacrown':
        cfg2 = dict(cfg); cfg2['crest'] = 'bigcrown'; crest(S, cfg2, cx, TOP, M, open_)
        gem_round(S, cx, TOP - 19, 4, [SILVER[1], PEARL[1], WHITE, WHITE])
    if k == 'pearl':     # calamity: a gold shell medallion holding a sea pearl
        metal(S, ell(cx - 8, TOP - 12, cx + 8, TOP + 3), M)
        for a in (-5, 0, 5): S.put(cx + a, TOP - 9 + abs(a) // 3, M[1])
        gem_round(S, cx, TOP - 4, 5, [SILVER[1], PEARL[1], WHITE, WHITE])

# ---------------------------------------------------------------- light: seam glow, flares, halo, rays, the breaking sea
def seam_glow(S, cfg, X0, X1, cx, SEAM, G, lvl):
    """the crack under the lid glows in the rarity colour (inside the caps only: no bar sticking out)."""
    cap = cfg.get('cap', 8)
    for x in range(X0 + cap - 1, X1 - cap + 2):
        if S.get(x, SEAM - 1) == OUT:
            S.put(x, SEAM - 1, G[1] if lvl == 1 else (G[2] if lvl == 2 or abs(x - cx) > 20 else G[3]))
        if lvl >= 3 and S.get(x, SEAM) == OUT and abs(x - cx) < 24: S.put(x, SEAM, G[1])

def add_aura(S, cfg, cx, oy, G, lvl, X0, X1, TOP):
    halo = cfg.get('halo', 0); rays = cfg.get('rays', 0); sea = cfg.get('sea')
    def layer():
        import math
        out = {}
        px = S.px
        if sea:
            out.update(sea_layer(cfg, X0, X1, cx, oy, TOP, set(px)))
        solid = set(px) | {p for p, c in out.items()}
        if halo:
            ring1 = set()
            for (x, y) in solid:
                for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (x + a, y + b)
                    if q not in solid: ring1.add(q)
            for q in ring1: out[q] = G[2]
            if halo >= 2:
                for (x, y) in ring1:
                    for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        q = (x + a, y + b)
                        if q not in solid and q not in ring1: out[q] = G[1]
        if rays:
            L = rays; n = cfg.get('nrays', 7); oy2 = TOP + 10
            angs = [math.radians(200 + 140 * i / (n - 1)) for i in range(n)]
            for y in range(oy2 - L - 2, oy2 + 1):
                for x in range(cx - L - 2, cx + L + 3):
                    if (x, y) in px or (x, y) in out: continue
                    dx, dy = x - cx, y - oy2
                    d = math.hypot(dx, dy)
                    if d > L: continue
                    a = math.atan2(dy, dx) % (2 * math.pi)
                    for i, ra in enumerate(angs):
                        lim = L if i % 2 == 0 else int(L * 0.75)
                        da = abs((a - ra + math.pi) % (2 * math.pi) - math.pi)
                        w = math.radians(3.2) + 1.2 / max(d, 1)
                        if da < w and d <= lim:
                            out[(x, y)] = G[3] if d < lim * 0.55 else (G[2] if d < lim * 0.85 else G[1])
                            break
        return out
    S.behind.append(layer)

def sea_layer(cfg, X0, X1, cx, oy, TOP, chestpx):
    """the sea breaking behind the chest: a wave rises off each side and curls in over the lid, foam on the lip."""
    import math
    F = RAR[7]; out = {}; m_all = set(); col = {}
    for sgn in (-1, 1):
        ex = X0 if sgn < 0 else X1
        BOTY = cfg['_BOT']
        ccx, ccy = ex + sgn * 4, BOTY - 13          # centre of the curl, beside the chest's foot
        Ro, Ri = 16, 8
        for y in range(BOTY - 34, BOTY + 6):
            for x in range(min(ex - sgn * 30, ex + sgn * 26), max(ex - sgn * 30, ex + sgn * 26) + 1):
                dx, dy = (x - ccx) * -sgn, -(y - ccy)   # dx > 0 = outward
                d = math.hypot(dx, dy); ang = math.degrees(math.atan2(dy, dx))   # 0 = outward, 90 = up, 180 = inward
                inring = Ri <= d <= Ro and -2 <= ang <= 170 if dy >= 0 else False
                # the water column under the outer half of the ring, down to the deck
                incol = dy < 0 and -4 <= dx <= Ro and y <= BOTY + 3
                tip = 150 <= ang <= 200 and Ri - 2 <= d <= Ri + 3 and dy >= -3
                if inring or incol or tip:
                    m_all.add((x, y))
                    if inring and d >= Ro - 2 and 20 < ang < 165: c = F[3]
                    elif inring and d >= Ro - 5: c = F[2]
                    elif inring: c = F[1]
                    elif tip: c = F[3]
                    else: c = F[2] if y < ccy + 3 else (F[1] if y < BOTY - 3 else WOOD_SEA[3])
                    col[(x, y)] = c
                elif dy >= -1 and d < Ri and ang < 175:
                    col[(x, y)] = WOOD_SEA[2]; m_all.add((x, y))   # the hollow of the curl
        # foam on the crest and spray off the lip
        for k in range(30, 160, 22):
            r = math.radians(k); x = round(ccx - sgn * (Ro + 1) * math.cos(r)); y = round(ccy - (Ro + 1) * math.sin(r))
            col[(x, y)] = WHITE; m_all.add((x, y))
        tipx, tipy = round(ccx + sgn * Ri * 1.0), ccy + 1
        for (a, b) in ((0, 0), (1, 0), (0, -1), (1, 1), (2, 0)):
            col[(tipx + sgn * a, tipy + b)] = WHITE; m_all.add((tipx + sgn * a, tipy + b))
        for (a, b) in ((-21, -14), (-16, -21), (-8, -23), (-24, -6), (-26, 1), (-25, -17)):
            out[(ccx - sgn * a, ccy + b)] = F[3] if (a + b) % 3 else WHITE
    bd = border(m_all)
    for p in m_all:
        if p in chestpx: continue
        out[p] = OUT if p in bd else col[p]
    return out

# ---------------------------------------------------------------- the hoard: FEW, BIG pieces (dx from centre, dy from the rim BY)
def chalice(S, cx, by, M, G):
    cup = rect(cx - 6, by - 17, cx + 6, by - 11, 1) | poly([(cx - 6, by - 12), (cx + 6, by - 12), (cx + 2, by - 7), (cx - 2, by - 7)])
    metal(S, cup | rect(cx - 1, by - 8, cx + 1, by - 3) | rect(cx - 5, by - 3, cx + 5, by - 1, 1), M)
    gem_round(S, cx, by - 13, 2, G)

def mound(S, X0, X1, cx, BY, C, peak):
    """a low bed of gold under the pieces (the floor of the hoard, not the show): bright top edge, coin rims below."""
    m = set()
    for x in range(X0 + 4, X1 - 3):
        t = (x - cx) / ((X1 - X0) / 2 - 3)
        top = BY + 2 - int(round(peak * max(0, 1 - t * t) ** 0.6))
        for y in range(top, BY + 3): m.add((x, y))
    b = border(m)
    for (x, y) in m:
        if (x, y) in b and (x, y - 1) not in m: S.put(x, y, OUT); continue
        d = dist(m, (x, y), 0, -1)
        S.put(x, y, C[3] if d == 1 else (C[1] if (x * 3 + y * 2) % 7 == 0 else C[2]))

def cutlass(S, gx, gy, M):
    """a cutlass plunged into the hoard, blade up and out past the lid: the weapon that comes next."""
    blade = poly([(gx - 1, gy), (gx + 3, gy - 1), (gx - 2, gy - 14), (gx - 7, gy - 25), (gx - 12, gy - 31), (gx - 11, gy - 25), (gx - 7, gy - 14)])
    b = border(blade)
    for (x, y) in blade:
        if (x, y) in b: S.put(x, y, OUT); continue
        S.put(x, y, SILVER[3] if (x - gx) * 2 + (y - gy) < -1 else SILVER[2])
    for (x, y) in blade - b:
        if (x + 1, y) in b and (x, y) not in b: pass
    metal(S, rect(gx - 6, gy - 1, gx + 7, gy + 2, 1), M)
    gem_round(S, gx + 1, gy + 0, 1, RUBY)

def treasure(S, cfg, X0, X1, cx, SEAM, BY):
    C = cfg.get('coins', GOLD); T = cfg.get('hoard', 'classic')
    SV = [SILVER[1], SILVER[1], SILVER[2], SILVER[3], WHITE]
    DI = [SILVER[1], SILVER[2], SILVER[3], WHITE]
    F = RAR[7]
    if T == 'sea': DI = [F[1], F[2], F[3], WHITE]
    if T == 'bold': cutlass(S, cx - 19, BY - 8, GOLD)
    mound(S, X0, X1, cx, BY, C, 8)
    # back row: the tall pieces (silver and white against the dark mouth)
    chalice(S, cx - 21, BY - 2, SV, RUBY if T != 'sea' else SAPH)
    shard(S, [(cx - 15, BY - 2), (cx - 14, BY - 15), (cx - 9, BY - 22), (cx - 4, BY - 14), (cx - 5, BY - 2)], DI)
    shard(S, [(cx + 6, BY - 2), (cx + 7, BY - 16), (cx + 12, BY - 26), (cx + 17, BY - 17), (cx + 16, BY - 2)], DI)
    gem_cut(S, cx + 23, BY - 16, 11, 12, SAPH)
    if T == 'sea':   # hero: a giant pearl with a teal glow ring
        for (x, y) in border(ell(cx - 10, BY - 28, cx + 10, BY - 8)): S.put(x, y, F[2])
        pr = ell(cx - 9, BY - 27, cx + 9, BY - 9); b = border(pr); pcy = BY - 18
        for (x, y) in pr:
            if (x, y) in b: S.put(x, y, OUT); continue
            nx, ny = (x - cx) / 9, (y - pcy) / 9
            v = -(nx + ny) * 0.7 + (1 - (nx * nx + ny * ny)) * 0.6
            S.put(x, y, WHITE if v > 0.8 else (PEARL[1] if v > 0.15 else (SILVER[2] if v > -0.45 else F[1])))
        for p in ((cx - 4, pcy - 4), (cx - 3, pcy - 4), (cx - 4, pcy - 3)): S.put(*p, WHITE)
        S.put(cx + 5, pcy + 4, F[3]); S.put(cx + 4, pcy + 5, F[3])
    elif T == 'bold':  # hero: a giant cut ruby towering over the lid band, coins thrown in the air
        gem_cut(S, cx, BY - 29, 19, 19, RUBY)
        coin(S, X1 + 7, BY - 22, 4, C); coin(S, X0 - 6, BY - 30, 3, C); coin(S, X1 + 3, BY - 36, 3, C)
    else:            # hero: a huge cut ruby dead centre, standing above the rim
        gem_cut(S, cx, BY - 23, 15, 15, RUBY)
    # middle row: big coins wedged between the tall pieces (gold and silver)
    for dx, dy, r, R in ((-27, -4, 4, C), (-17, -7, 5, C), (-6, -4, 4, SV), (16, -8, 5, C), (27, -4, 4, SV)):
        coin(S, cx + dx, BY + dy, r, R)
    for i in range(3): coin_edge(S, cx + 6, BY - 3 - 3 * i, 9, C)   # a short stack of coins seen edge-on
    # front row: an emerald and a ruby lying on top
    gem_round(S, cx - 11, BY - 3, 4, EMER)
    gem_round(S, cx + 12, BY - 2, 3, RUBY if T != 'sea' else EMER)
    gem_round(S, cx - 24, BY - 10, 2, SAPH); gem_round(S, cx + 20, BY - 3, 2, EMER); gem_round(S, cx - 2, BY - 4, 2, SAPH if T != 'sea' else EMER)

def strand(S, a, b, y0, sag, r=3, step=6):
    """pearls draped over the rim and hanging down the front (white on the dark wood: the brightest thing on the box)."""
    n = max(2, round((b - a) / step))
    pts = [(a + round(i * (b - a) / n), y0 + int(round(sag * (1 - (2 * i / n - 1) ** 2)))) for i in range(n + 1)]
    for (x, y) in pts: pearl(S, x, y, r)
    return pts

def spill(S, cfg, X0, X1, cx, SEAM, BY, BOT):
    """over the rim: pearl strands hanging down the front, a ruby pendant on the left one, a coin tipping over each corner."""
    sea = cfg.get('hoard') == 'sea'
    C = cfg.get('coins', GOLD)
    strand(S, cx + 12, X1 - 8, BY, 9)
    pts = strand(S, X0 + 9, cx - 13, BY, 7)
    lo = max(pts, key=lambda p: p[1])
    gem_cut(S, lo[0], lo[1] + 2, 7, 7, RAR[7] if sea else RUBY)
    coin(S, X0 + 4, BY - 1, 4, C)
    coin(S, X1 - 4, BY - 1, 4, [SILVER[1], SILVER[1], SILVER[2], SILVER[3], WHITE])

# ------------------------------------------------------------------ configs
def base_c1():
    return dict(W=69, rise=7, LH=18, BH=28, IH=16, metal=GOLD, wood=WOOD, gem=RUBY, studs=2, studgem=RUBY, lidgem=RUBY, lidgem_r=3,
                osparkles=[(-9, -27, 2), (20, -30, 2), (-29, -20, 1)], sparkles=[(-30, -14, 1), (29, 6, 1)], seed=3)

def bold_c2():
    # c2 THE RUBY HEART: same chest, pushed: taller dome, a winged lock with a ruby the size of a skull, rubies on every joint,
    # a jewelled lid; open, the hoard erupts past the lid with a giant ruby, a cutlass plunged in it and coins in the air.
    return dict(W=71, rise=9, LH=19, BH=28, IH=16, metal=GOLD, wood=WOOD, gem=RUBY, studs=4, studgem=RUBY, lidgem=None,
                lidrow=[(-14, EMER), (0, RUBY), (14, SAPH)], gem_r=8, lockw=13, lockwings=True, lockprongs=True, hoard='bold',
                lidinside=True, osparkles=[(-24, -42, 2), (16, -36, 2), (-34, -18, 1), (34, -22, 1)], sparkles=[(-33, -16, 1), (33, 4, 1)], seed=5)

def ladder_cfg(k):
    G = RAR[k]
    c = dict(lvl=k, metal=GOLD, wood=WOOD, gem=G, studgem=G, seed=3, IH=16)
    if k == 1: c.update(W=59, metal=IRON, wood=WOOD_DULL, gem_r=5, studs=0, sides=False, rise=5, LH=16, BH=25, lockw=10)
    if k == 2: c.update(W=61, metal=BRONZE, studs=1, sides=False, rise=5, LH=16, BH=25, lidgem=G, lidgem_r=2, lockw=10)
    if k == 3: c.update(W=63, metal=SILVER, studs=2, rise=6, LH=17, BH=26, lidgem=G, glow=G, glow_lvl=1)
    if k == 4: c.update(W=65, studs=2, rise=6, LH=17, BH=26, lidgem=G, glow=G, glow_lvl=2, lockprongs=True, halo=1)
    if k == 5: c.update(W=67, studs=3, rise=7, LH=18, BH=27, lidgem=G, glow=G, glow_lvl=3, lockprongs=True, crest='crown',
                        halo=1, rays=44, nrays=7, sparkles=[(-37, -28, 2), (35, -6, 1)])
    if k == 6: c.update(W=71, studs=4, rise=7, LH=19, BH=28, lidgem=G, glow=G, glow_lvl=3, lockprongs=True, lockwings=True, crest='bigcrown',
                        lidrow=[(-15, EMER), (15, SAPH)], gem_r=7, lockw=12, halo=2, rays=52, nrays=9,
                        sparkles=[(-42, -30, 2), (40, -10, 2), (31, -40, 1)])
    if k == 7: c.update(W=75, wood=WOOD_SEA, studs=4, rise=7, LH=20, BH=29, lidgem=G, glow=G, glow_lvl=3, lockprongs=True, lockwings=True,
                        crest='seacrown', interior=[WOOD_SEA[0], WOOD_SEA[1]], lidrow=[(-16, G), (16, G)], gem_r=7, lockw=12, hoard='sea', halo=1, rays=56, nrays=9, sea=True,
                        sparkles=[(-45, -34, 2), (44, -14, 2)], sparkc=RAR[7][2])
    return c

def save(im, name):
    im.save(os.path.join(HERE, name + '.png'))
    n = len({p for p in im.getdata() if p[3] > 0})
    print('%-16s %dx%d  %d colours%s' % (name, im.width, im.height, n, '  <-- OVER 24' if n > 24 else ''))

if __name__ == '__main__':
    c1 = base_c1()
    save(chest(c1).image(), 'c1-closed'); save(chest(c1, True).image(), 'c1-open')
    c2 = bold_c2(); save(chest(c2).image(), 'c2-closed'); save(chest(c2, True).image(), 'c2-open')
    rungs = []
    for k in range(1, 8):
        im = chest(ladder_cfg(k)).image(); save(im, 'ladder-%d' % k); rungs.append(im)
    save(chest(ladder_cfg(7), True).image(), 'ladder-open-7')
    # ladder strip: 7 closed rungs side by side at x4, bottoms aligned, labelled
    from PIL import ImageDraw as D
    s = 4; pad = 16; H = max(r.height for r in rungs) * s
    Wt = pad + sum(r.width * s + pad for r in rungs)
    strip = Image.new('RGB', (Wt, H + 60), (24, 20, 36)); g = D.Draw(strip); x = pad
    for k, r in enumerate(rungs):
        big = r.resize((r.width * s, r.height * s), Image.NEAREST)
        strip.paste(big, (x, 10 + H - big.height), big)
        col = RAR[k + 1][2][:3] if k < 6 else (25, 211, 197)
        g.text((x + 4, H + 22), NAMES[k], fill=col); x += big.width + pad
    strip.save(os.path.join(HERE, 'ladder-strip.png'))

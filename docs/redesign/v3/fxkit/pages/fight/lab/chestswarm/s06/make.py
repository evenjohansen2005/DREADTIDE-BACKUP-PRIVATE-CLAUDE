# s06 CHUNKY MOBILE chests (brief 132). Opus 5.5, 2026-12-16.
# Supercell-style proportions in pixel art: fat bevels (each part = outline + light top rows + dark bottom rows),
# big rounded shapes, an oversized lock, treasure heaped high above the rim. Everything is exact shape code, 1x output.
# usage: python3 make.py   (writes c1..c4 closed/open, ladder-1..4 next to this file)
import os, random
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))

def hx(s): s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)

# ---------- palettes (ramps go dark -> light, hue-shifted: shadows redder/cooler, highlights warmer) ----------
OUT = hx('1c0a10')
P = {
    'gold':   [hx('7a3410'), hx('c0601a'), hx('f2a024'), hx('ffd24a'), hx('fff6b0')],
    'wood':   [hx('300c18'), hx('52181e'), hx('7a2c22'), hx('a24a2c')],
    'dark':   [hx('2a0e14'), hx('46202a')],
    'ruby':   [hx('6a0a2a'), hx('c4183a'), hx('ff4a5a'), hx('ffffff')],
    'emer':   [hx('0e4a3a'), hx('1aa858'), hx('6af07a'), hx('ffffff')],
    'saph':   [hx('1a2878'), hx('2c70ee'), hx('6cc8ff'), hx('ffffff')],
    'silv':   [hx('1a2878'), hx('9aa8c8'), hx('e4eeff'), hx('ffffff')],
    'amet':   [hx('3a1660'), hx('8a3ad8'), hx('d08aff'), hx('ffffff')],
    'iron':   [hx('2a2a3a'), hx('4a4c62'), hx('767c98'), hx('a8b0c8'), hx('dce4f4')],
    'bronze': [hx('4a2010'), hx('86401c'), hx('b86a30'), hx('e09a50'), hx('ffd090')],
    'teal':   [hx('0a2a3a'), hx('104e62'), hx('1a8a96'), hx('3ec8c0')],
    'purple': [hx('240c3a'), hx('46186a'), hx('6e2aa0'), hx('9a4ad0')],
    'red':    [hx('3a0a1a'), hx('6e1424'), hx('a82230'), hx('d8403a')],
}

class Canvas:
    def __init__(s, w, h): s.w, s.h = w, h; s.px = {}
    def put(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h and c is not None: s.px[(x, y)] = c
    def save(s, name):
        # silhouette outline: every empty pixel 4-touching the art becomes OUT
        add = []
        for (x, y) in list(s.px):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in s.px and 0 <= q[0] < s.w and 0 <= q[1] < s.h: add.append(q)
        for q in add: s.px[q] = OUT
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.px.items(): im.putpixel((x, y), c)
        b = im.getbbox(); im = im.crop((b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1))
        im.save(os.path.join(HERE, name + '.png'))
        return len({c for c in im.getdata() if c[3] > 0})

# ---------- masks ----------
def mask_from(drawfn, w=96, h=96):
    m = Image.new('1', (w, h), 0); drawfn(ImageDraw.Draw(m))
    return {(x, y) for y in range(h) for x in range(w) if m.getpixel((x, y))}
def rrect(x0, y0, x1, y1, r):
    return mask_from(lambda d: d.rounded_rectangle((x0, y0, x1, y1), r, fill=1) if r > 0 else d.rectangle((x0, y0, x1, y1), fill=1))
def ellipse(x0, y0, x1, y1): return mask_from(lambda d: d.ellipse((x0, y0, x1, y1), fill=1))
def poly(pts): return mask_from(lambda d: d.polygon(pts, fill=1))
def dome(x0, y0, x1, y1, rise):
    # a box whose top is an arc that rises `rise` px in the middle (Clash-style chest lid)
    m = rrect(x0, y0 + rise, x1, y1, 0)
    m |= {p for p in ellipse(x0, y0, x1, y0 + 2 * rise + 2) if p[1] <= y0 + rise + 1}
    return m

def border(m):
    return {p for p in m if any((p[0] + dx, p[1] + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}

def run(m, p, dx, dy):
    n = 0; x, y = p
    while (x + dx, y + dy) in m: x += dx; y += dy; n += 1
    return n

def part(cv, m, ramp, outline=OUT, bev=2, recess=False, clip=None):
    """Fat-bevel part: 1-px outline, then top rows bright, bottom rows dark, left lighter, right darker.
    ramp: 4 or 5 colours dark->light. recess=True flips it (a sunken panel: shadow at the top)."""
    if clip is not None: m = m & clip
    b = border(m) if outline is not None else set()
    inner = m - b
    n = len(ramp)
    for p in m:
        if p in b: cv.put(*p, outline); continue
        up = run(inner, p, 0, -1); dn = run(inner, p, 0, 1); lf = run(inner, p, -1, 0); rt = run(inner, p, 1, 0)
        if recess: up, dn = dn, up; lf, rt = rt, lf
        mid = n - 3 if n >= 5 else 2
        i = mid
        if dn < bev: i = 0 if dn == 0 else max(0, mid - 1)
        if rt == 0 and up >= 1: i = min(i, max(0, mid - 1))
        if lf == 0 and dn >= bev: i = mid + 1
        if up < bev: i = n - 1 if (up == 0 and n >= 5 and not recess) else mid + 1
        if up == 0 and lf <= 1 and n >= 5 and not recess: i = n - 1
        cv.put(*p, ramp[min(i, n - 1)])
    return m

def gem_round(cv, cx, cy, r, g):
    m = ellipse(cx - r, cy - r, cx + r, cy + r); b = border(m)
    for (x, y) in m:
        if (x, y) in b: cv.put(x, y, OUT); continue
        dx, dy = x - cx, y - cy
        i = 1
        if dx + dy > r * 0.6: i = 0
        if dx + dy < -r * 0.5: i = 2
        cv.put(x, y, g[i])
    cv.put(cx - r // 2, cy - r // 2, g[3]);
    if r >= 4: cv.put(cx - r // 2 + 1, cy - r // 2, g[3]); cv.put(cx - r // 2, cy - r // 2 + 1, g[2])

def gem_cut(cv, cx, cy, w, h, g):
    """faceted cut gem seen from front: table on top, pavilion pointing down"""
    t = max(2, h // 3)
    pts = [(cx - w // 2 + 1, cy - h // 2), (cx + w // 2 - 1, cy - h // 2), (cx + w // 2, cy - h // 2 + t), (cx, cy + h // 2), (cx - w // 2, cy - h // 2 + t)]
    m = poly(pts); b = border(m)
    for (x, y) in m:
        if (x, y) in b: cv.put(x, y, OUT); continue
        if y < cy - h // 2 + t: i = 2 if x < cx + 1 else 1
        else: i = 1 if x < cx else 0
        cv.put(x, y, g[i])
    cv.put(cx - w // 2 + 2, cy - h // 2 + 1, g[3])

def coin(cv, cx, cy, gold=None, w=7, h=4):
    gold = gold or P['gold']
    m = ellipse(cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2); b = border(m)
    for (x, y) in m:
        if (x, y) in b: cv.put(x, y, gold[0]); continue
        cv.put(x, y, gold[3] if y <= cy - (h // 2) + 1 else gold[2])
    cv.put(cx - 1, cy - h // 2 + 1, gold[4])

def coin_face(cv, cx, cy, r=3, gold=None):
    gold = gold or P['gold']
    m = ellipse(cx - r, cy - r, cx + r, cy + r); b = border(m)
    for (x, y) in m:
        if (x, y) in b: cv.put(x, y, OUT); continue
        cv.put(x, y, gold[3] if (x - cx) + (y - cy) < 0 else gold[2])
    for (x, y) in border(ellipse(cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1)):
        if (x - cx) + (y - cy) > 0: cv.put(x, y, gold[1])
    cv.put(cx - r + 2, cy - r + 2, gold[4])

def heap(cv, x0, x1, base, peak, seed, gems, gold=None, extra=None):
    """a mound of coins rising from `base` (rim line) up to `peak` px above it, irregular top, gems on top."""
    gold = gold or P['gold']; rnd = random.Random(seed)
    cx = (x0 + x1) / 2; half = (x1 - x0) / 2
    def top(x):  # irregular mound profile
        t = 1 - ((x - cx) / half) ** 2
        return base - max(0, t) ** 0.7 * peak
    # mound body (gold with coin rows), drawn as a bevelled part with irregular top
    m = set()
    for x in range(x0, x1 + 1):
        ty = int(round(top(x) + rnd.choice((0, 0, 1, -1))))
        for y in range(ty, base + 3): m.add((x, y))
    part(cv, m, gold, outline=OUT, bev=1)
    # coin rows on the mound: few, big, staggered (reads as coins, not noise)
    rows = list(range(int(base - peak) + 5, base + 1, 5))
    for j, y in enumerate(rows):
        off = 0 if j % 2 else 5
        for x in range(x0 + 4 + off, x1 - 3, 10):
            if top(x) + 3 < y: coin(cv, x + rnd.choice((0, 1)), y, gold, w=9, h=5)
    # standing coins breaking the silhouette
    for fx in (0.12, 0.3, 0.7, 0.88):
        x = int(x0 + fx * 2 * half); y = int(top(x)) - 1
        coin_face(cv, x, y, 3, gold)
    if extra: extra(cv)
    for (kind, gx, gy, sz, g) in gems:
        if kind == 'r': gem_round(cv, gx, gy, sz, g)
        else: gem_cut(cv, gx, gy, sz, sz + 1, g)

def sparkle(cv, x, y, n=2, c=None):
    c = c or hx('ffffff')
    cv.put(x, y, c)
    for i in range(1, n + 1):
        for dx, dy in ((i, 0), (-i, 0), (0, i), (0, -i)): cv.put(x + dx, y + dy, c if i < n else P['gold'][4])
# ======================================================================================================
# The chest builder. Every chest = fat bevelled parts, a big lock, treasure heaped above the rim when open.
# cfg keys: W, body (ramp), panel (ramp or None), metal (ramp), rise (lid arc), lock ('shield'|'gem'|'skull'|'medal'|'keyhole'),
#           lockgem (gem ramp), studs (gem ramp or None), gems (list), peak, extras (list), lidgems (bool), spill (bool)
# ======================================================================================================
def lock(cv, kind, cx, ly, metal, g):
    if kind in ('shield', 'keyhole'):
        sh = rrect(cx - 10, ly, cx + 10, ly + 13, 4) | poly([(cx - 10, ly + 10), (cx + 10, ly + 10), (cx + 3, ly + 20), (cx - 3, ly + 20)])
        part(cv, sh, metal, bev=2)
        if kind == 'shield' and g: gem_round(cv, cx, ly + 8, 6, g)
        else:
            for (x, y) in ellipse(cx - 3, ly + 4, cx + 3, ly + 10) | poly([(cx - 1, ly + 9), (cx + 1, ly + 9), (cx + 3, ly + 16), (cx - 3, ly + 16)]): cv.put(x, y, OUT)
    elif kind == 'gem':     # the lock IS a giant cut gem in a fat gold bezel
        part(cv, rrect(cx - 12, ly - 1, cx + 12, ly + 19, 6), metal, bev=2)
        gem_cut(cv, cx, ly + 9, 18, 15, g)
        cv.put(cx - 5, ly + 5, g[3]); cv.put(cx - 4, ly + 5, g[3]); cv.put(cx - 5, ly + 6, g[3])
    elif kind == 'skull':   # an oversized gold skull with ruby eyes
        head = ellipse(cx - 11, ly - 2, cx + 11, ly + 16) | rrect(cx - 7, ly + 12, cx + 7, ly + 21, 3)
        part(cv, head, metal, bev=2)
        for ex in (cx - 5, cx + 5):
            for p in ellipse(ex - 3, ly + 5, ex + 3, ly + 11): cv.put(*p, OUT)
            gem_round(cv, ex, ly + 8, 2, g)
        for p in poly([(cx, ly + 12), (cx - 2, ly + 15), (cx + 2, ly + 15)]): cv.put(*p, OUT)
        for x in range(cx - 6, cx + 7): cv.put(x, ly + 17, OUT)
        for x in (cx - 3, cx, cx + 3):
            for y in (ly + 18, ly + 19, ly + 20): cv.put(x, y, OUT)
    elif kind == 'medal':   # a huge round medallion, ring of gems
        part(cv, ellipse(cx - 12, ly - 3, cx + 12, ly + 21), metal, bev=2)
        part(cv, ellipse(cx - 7, ly + 2, cx + 7, ly + 16), metal, bev=1, recess=True)
        gem_round(cv, cx, ly + 9, 5, g)
        for a, b in ((cx - 10, ly + 9), (cx + 10, ly + 9), (cx, ly - 1), (cx, ly + 19)): gem_round(cv, a, b, 1, P['ruby'])

def crown(cv, cx, by, metal):
    m = rrect(cx - 12, by - 7, cx + 12, by, 2) | poly([(cx - 12, by - 6), (cx - 13, by - 17), (cx - 6, by - 8), (cx, by - 20), (cx + 6, by - 8), (cx + 13, by - 17), (cx + 12, by - 6)])
    part(cv, m, metal, bev=2)
    gem_round(cv, cx, by - 20, 3, P['ruby']); gem_round(cv, cx - 13, by - 17, 2, P['saph']); gem_round(cv, cx + 13, by - 17, 2, P['saph'])
    gem_round(cv, cx, by - 4, 2, P['emer']); gem_round(cv, cx - 7, by - 4, 1, P['ruby']); gem_round(cv, cx + 7, by - 4, 1, P['ruby'])

def cutlass(cv, x, y, metal):
    """a gold-hilted cutlass stuck in the hoard, blade up and out: breaks the silhouette, teases the weapon to come"""
    blade = poly([(x - 2, y), (x + 5, y), (x - 4, y - 22), (x - 9, y - 28), (x - 12, y - 27), (x - 10, y - 20)])
    bb = border(blade)
    for p in blade: cv.put(*p, OUT if p in bb else (P['silv'][2] if p[0] - x < (p[1] - y) * 0.4 + 1 else P['silv'][1]))
    part(cv, rrect(x - 7, y - 1, x + 10, y + 3, 2), metal, bev=1)   # guard
    part(cv, rrect(x, y + 3, x + 4, y + 9, 1), P['wood'], bev=1)  # grip
    gem_round(cv, x + 2, y + 1, 2, P['ruby'])

def pearls(cv, pts, c=None):
    for (x, y) in pts:
        m = ellipse(x - 2, y - 2, x + 2, y + 2); b = border(m)
        for p in m: cv.put(*p, OUT if p in b else P['silv'][2])
        cv.put(x - 1, y - 1, hx('ffffff')); cv.put(x + 1, y + 1, P['silv'][1]); cv.put(x, y + 1, P['silv'][1])

def chest(open_, cfg):
    W = cfg.get('W', 64); cv = Canvas(96, 96)
    metal, body, panel = cfg['metal'], cfg['body'], cfg.get('panel')
    X0, X1 = 4, 4 + W - 1; cx = (X0 + X1) // 2
    by0 = 50; by1 = cfg.get('by1', 78)
    # ---- body
    part(cv, rrect(X0, by0, X1, by1, 4), body, bev=1)
    if panel:
        for (a, b) in ((X0 + 8, cx - 5), (cx + 5, X1 - 8)):
            pm = rrect(a, by0 + 7, b, by1 - 6, 1); part(cv, pm, panel, recess=True, bev=1)
            if cfg.get('planks', True):
                for y in range(by0 + 12, by1 - 6, 5):
                    for x in range(a + 1, b):
                        if (x, y) in pm: cv.put(x, y, panel[0])
    part(cv, rrect(X0, by0, X1, by0 + 6, 3), metal, bev=2)
    part(cv, rrect(X0, by1 - 5, X1, by1, 3), metal, bev=2)
    for xa in (X0, X1 - 7): part(cv, rrect(xa, by0, xa + 7, by1, 3), metal, bev=2)
    if cfg.get('studs'):
        for xa in (X0 + 3, X1 - 4):
            for ya in (by0 + 3, by1 - 3): gem_round(cv, xa, ya, 2, cfg['studs'])
    # ---- lid
    rise = cfg.get('rise', 9)
    if not open_: lid = dome(X0 - 1, 22 + (9 - rise), X1 + 1, by0 - 1, rise)
    else:
        part(cv, rrect(X0 + 2, 24, X1 - 2, by0 + 2, 2), [P['dark'][0], P['dark'][0], P['dark'][1]], bev=1, recess=True)
        lid = dome(X0 - 1, 6 + (9 - rise) // 2, X1 + 1, 26, max(3, rise // 2 + 1))
    part(cv, lid, cfg.get('lidbody', body), bev=2)
    lb = max(y for (x, y) in lid); ltop = min(y for (x, y) in lid)
    if cfg.get('planks', True):
        for y in range(ltop + 6, lb - 5, 5):
            for x in range(X0 + 9, X1 - 8):
                if (x, y) in lid and (x, y - 1) in lid: cv.put(x, y, body[1])
    part(cv, rrect(X0 - 1, lb - 5, X1 + 1, lb, 2), metal, bev=2)
    for xa in (X0 - 1, X1 - 7): part(cv, rrect(xa, ltop, xa + 8, lb, 3), metal, bev=2, clip=lid)
    part(cv, rrect(X0 - 1, ltop, X1 + 1, ltop + 4, 2), metal, bev=1, clip=lid)
    if cfg.get('strap'):
        part(cv, rrect(cx - 5, ltop, cx + 5, lb, 2), metal, bev=2, clip=lid)
        if cfg.get('lockgem'): gem_round(cv, cx, (ltop + lb) // 2 + 1, 3, cfg['lockgem'])
    if cfg.get('lidgems'):
        lm = (ltop + lb) // 2 + 1
        gem_round(cv, cx, lm, 4 if not open_ else 3, cfg['lockgem'])
        sg = cfg.get('lidside', (P['emer'], P['saph']))
        for dx, g in ((-13, sg[0]), (13, sg[1])): gem_cut(cv, cx + dx, lm, 7, 7, g)
    # ---- treasure
    if open_:
        g0 = by0 - 1
        gems = [(k, cx + dx, g0 + dy, s, g) for (k, dx, dy, s, g) in cfg['gems']]
        heap(cv, X0 + 3, X1 - 3, by0 + 1, cfg.get('peak', 20), cfg.get('seed', 7), gems, cfg.get('coins'))
        part(cv, rrect(X0, by0, X1, by0 + 6, 3), metal, bev=2)
        for xa in (X0, X1 - 7): part(cv, rrect(xa, by0, xa + 7, by0 + 12, 3), metal, bev=2)
        for e in cfg.get('extras', []):
            if e == 'cutlass': cutlass(cv, cx - 18, g0 - 6, P['gold'])
            if e == 'crown': crown(cv, cx, g0 - 15, P['gold'])
            if e == 'pearls':
                for (a, b) in ((X0 + 7, cx - 12), (cx + 12, X1 - 7)):
                    n = (b - a) // 4
                    pearls(cv, [(a + i * 4, by0 + 2 + int(round(6 * (1 - ((i - n / 2) / (n / 2.0)) ** 2)))) for i in range(n + 1)])
        if cfg.get('spill'):
            for (sx, sy) in ((X0 + 13, by0 + 2), (X1 - 12, by0 + 3), (X1 - 18, by0 + 1)): coin_face(cv, sx, sy, 3, cfg.get('coins'))
    if cfg.get('glint') and not open_:
        sparkle(cv, X0 + 2, 24, 2); sparkle(cv, X1 - 3, by0 + 4, 2)
    lock(cv, cfg['lock'], cx, by0 - 6 if not open_ else by0 - 1, metal, cfg.get('lockgem'))
    if open_ and cfg.get('sparkles', True):
        sparkle(cv, cx - 9, by0 - 26, 2); sparkle(cv, cx + 20, by0 - 18, 2); sparkle(cv, cx - 26, by0 - 12, 1)
    return cv

GEMS_A = [('r', 0, -18, 6, P['ruby']), ('c', -14, -9, 10, P['emer']), ('c', 14, -9, 10, P['saph']),
          ('c', -24, -2, 8, P['silv']), ('c', 24, -2, 8, P['emer']), ('r', -6, -3, 4, P['saph']), ('r', 7, -4, 4, P['silv'])]
WOOD = P['wood']
CHESTS = {
    # c1 THE CLASSIC, BIGGER: domed wood, fat gold, a shield lock wearing a ruby the size of a fist
    'c1': dict(body=WOOD, panel=WOOD, metal=P['gold'], lock='shield', lockgem=P['ruby'], studs=P['ruby'], gems=GEMS_A, spill=True, strap=True, peak=24),
    # c2 THE GEM VAULT: purple lacquer (the magic chest), flat-ish lid, the lock IS a giant amethyst
    'c2': dict(body=P['purple'], panel=P['purple'], planks=False, metal=P['gold'], rise=4, lock='gem', lockgem=P['amet'], studs=P['amet'], lidgems=True, lidside=(P['saph'], P['saph']),
               gems=[('c', 0, -16, 12, P['amet']), ('c', -15, -8, 9, P['saph']), ('c', 15, -8, 9, P['amet']), ('r', -24, -2, 4, P['ruby']),
                     ('r', 24, -2, 4, P['ruby']), ('c', -6, -2, 6, P['saph']), ('r', 8, -2, 3, P['amet'])], peak=24, seed=3),
    # c3 THE PIRATE'S CUT: red lacquer, an oversized gold skull with ruby eyes for a lock, pearls draped over the rim
    'c3': dict(body=P['red'], panel=WOOD, metal=P['gold'], rise=7, lock='skull', lockgem=P['ruby'], studs=None,
               gems=[('c', -7, -9, 9, P['emer']), ('c', 15, -9, 9, P['ruby']), ('r', 4, -18, 6, P['ruby']), ('r', -26, -2, 4, P['ruby']), ('c', 25, -2, 7, P['emer'])],
               extras=['cutlass'], peak=23, seed=11, spill=False),
    # c4 THE KING'S COFFER: wide, tall dome, teal enamel, round medallion lock, a jewelled CROWN on top of the hoard
    'c4': dict(W=68, body=P['teal'], panel=P['teal'], planks=False, lidbody=P['teal'], metal=P['gold'], rise=12, lock='medal', lockgem=P['saph'], studs=P['ruby'],
               gems=[('c', -16, -8, 9, P['emer']), ('c', 17, -8, 9, P['ruby']), ('c', -26, -2, 7, P['saph']), ('c', 26, -2, 7, P['emer'])],
               extras=['crown'], peak=19, seed=5, spill=True, lidgems=True),
}
SILVER = [hx('3a4260'), hx('6a7698'), hx('a8b6d4'), hx('dce6f8'), hx('ffffff')]
LADDER = [  # c1 getting richer: same shape, same lock, same proportions
    dict(body=WOOD, panel=WOOD, metal=P['iron'], lock='keyhole', lockgem=None, studs=None),
    dict(body=WOOD, panel=WOOD, metal=SILVER, lock='shield', lockgem=P['saph'], studs=None, strap=True),
    dict(body=WOOD, panel=WOOD, metal=P['gold'], lock='shield', lockgem=P['ruby'], studs=P['ruby'], strap=True),
    dict(body=P['purple'], panel=P['purple'], planks=False, metal=P['gold'], lock='shield', lockgem=P['ruby'], studs=P['ruby'], strap=True, lidgems=True, glint=True),
]

if __name__ == '__main__':
    for k, cfg in CHESTS.items():
        print(k, 'closed', chest(False, cfg).save(k + '-closed'), 'open', chest(True, cfg).save(k + '-open'))
    for i, cfg in enumerate(LADDER):
        print('ladder', i + 1, chest(False, cfg).save('ladder-%d' % (i + 1)))

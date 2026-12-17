# s11 SEA MYTH chests (brief 132). Python 3 + PIL. Run: python3 make.py  -> 1x PNGs next to this file.
# Exact shape code: every pixel is placed by rect / disc / curve rules from a small named palette.
# Hard pixels only: no anti-aliasing, no blur, stepped bands; one dark outline; hue-shifted ramps.
import os, math
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
def hx(s): s = s.lstrip('#'); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)

OUT = hx('1a0c1c')            # the one outline colour (deep purple-black)
WHITE = hx('ffffff')
GOLD   = dict(d=hx('7a2a14'), s=hx('c0581c'), m=hx('f0a02a'), l=hx('ffd84a'), h=hx('fff8c0'))
BRASS  = dict(d=hx('3a2410'), s=hx('6a4a20'), m=hx('9a7838'), l=hx('c8a858'), h=hx('e8d8a0'))
IRONB  = dict(d=hx('141420'), s=hx('2c2e3e'), m=hx('4a4e60'), l=hx('6e7488'), h=hx('a0a8b8'))
SILVER = dict(d=hx('2a2e48'), s=hx('6a74a0'), m=hx('a8b4d4'), l=hx('e0e8f8'), h=hx('ffffff'))
WOOD_ABYSS = dict(d=hx('081624'), s=hx('103048'), m=hx('184a62'), l=hx('22627a'))  # deep-sea teal planks
WOOD_BROWN = dict(d=hx('2e1410'), s=hx('5a2a18'), m=hx('7e3e20'), l=hx('9e5a2c'))
WOOD_CORAL = dict(d=hx('2e0824'), s=hx('5a1240'), m=hx('82204e'), l=hx('a43462'))
IRON_ABYSS = dict(d=hx('05070e'), s=hx('0e1626'), m=hx('16243a'), l=hx('20344c'))
GEM = {   # [body, lit, glint]; the ring around every gem is OUT; one white pixel is the sparkle
    'ruby':  [hx('a8102c'), hx('f02c3c'), hx('ff9a8a')],
    'emer':  [hx('0e8a48'), hx('3ce070'), hx('c0ffb8')],
    'sapph': [hx('1c48d8'), hx('4aa0ff'), hx('c0ecff')],
    'aqua':  [hx('0a9a9a'), hx('3ef0d8'), hx('d0fff6')],
    'amet':  [hx('7024b0'), hx('b060ff'), hx('ecc8ff')],
    'pearl': [hx('aab2d8'), hx('eef0fa'), hx('ffffff')],
    'pink':  [hx('d8689c'), hx('ffb0d0'), hx('ffffff')],
}
TENT = dict(s=hx('5e1660'), m=hx('a02c7c'), l=hx('e0609c'), suck=hx('ffc8dc'))
TEAL = [hx('0a5a66'), hx('16a8a8'), hx('4cf4dc'), hx('d0fff6')]
CORAL = dict(s=hx('b01c30'), m=hx('ff4a3c'), l=hx('ffa078'))
STAR = dict(s=hx('c84818'), m=hx('ff8a2a'), l=hx('ffcc66'))
KELP = dict(s=hx('1a5a2a'), m=hx('3a8a30'), l=hx('7ac048'))

class Canvas:
    def __init__(s, w, h): s.w, s.h = w, h; s.px = {}; s.clip = None
    def set(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if s.clip and not s.clip(x, y): return
        if 0 <= x < s.w and 0 <= y < s.h and c is not None: s.px[(x, y)] = c
    def get(s, x, y): return s.px.get((int(x), int(y)))
    def rect(s, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1): s.set(x, y, c)
    def hline(s, x0, x1, y, c): s.rect(x0, y, x1, y, c)
    def vline(s, x, y0, y1, c): s.rect(x, y0, x, y1, c)
    def disc(s, cx, cy, r, c):
        for y in range(int(cy - r - 2), int(cy + r + 3)):
            for x in range(int(cx - r - 2), int(cx + r + 3)):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3: s.set(x, y, c)
    def poly(s, pts, c):
        ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            xs = []
            for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
                if (ay <= y + 0.5 < by) or (by <= y + 0.5 < ay):
                    xs.append(ax + (y + 0.5 - ay) * (bx - ax) / (by - ay))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(round(a)), int(round(b))): s.set(x, y, c)
    def outline(s, c=OUT):
        add = [(x + dx, y + dy) for (x, y) in s.px for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) not in s.px]
        s.clip = None
        for (x, y) in add: s.set(x, y, c)
    def save(s, name):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.px.items(): im.putpixel((x, y), c)
        b = im.getbbox(); im = im.crop(b)
        ncol = len(set(im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()) - {(0, 0, 0, 0)})
        im.save(os.path.join(HERE, name)); print('%-16s %dx%d  %d colours' % (name, im.width, im.height, ncol))
        return ncol

# ---------------- building blocks ----------------
def metal(cv, x0, y0, x1, y1, P):
    """A bevelled metal band: bright top edge, warm-lit left edge, dark orange right and bottom edges."""
    cv.rect(x0, y0, x1, y1, P['m'])
    cv.hline(x0, x1, y0, P['l']); cv.vline(x0, y0, y1, P['l'])
    cv.vline(x1, y0, y1, P['s']); cv.hline(x0, x1, y1, P['s'])
    if x1 - x0 >= 4: cv.set(x0 + 1, y0, P['h']); cv.set(x0 + 2, y0, P['h'])

def planks(cv, x0, y0, x1, y1, W, pitch=6):
    """Recessed wood panel: a deep shadow under the frame, broad planks with one lit row and one dark seam each."""
    cv.rect(x0, y0, x1, y1, W['m'])
    for y in range(y0, y1 + 1):
        k = (y - y0) % pitch
        if k == 0: cv.hline(x0, x1, y, W['s'])
        elif k == 1: cv.hline(x0, x1, y, W['l'])
    cv.hline(x0, x1, y0, W['d']); cv.hline(x0, x1, y0 + 1, W['s']); cv.vline(x0, y0, y1, W['d'])

def gem(cv, cx, cy, r, kind):
    """A round cabochon: OUT ring, body, an up-left lit cap, a white glint."""
    b, m, l = GEM[kind]
    cv.disc(cx, cy, r + 1, OUT); cv.disc(cx, cy, r, b); cv.disc(cx - r * 0.25, cy - r * 0.25, r * 0.66, m)
    gx, gy = int(round(cx - r * 0.45)), int(round(cy - r * 0.45))
    cv.set(gx, gy, WHITE)

def cut(cv, cx, cy, r, kind):
    """A faceted diamond-cut gem, frontal: a flat crown table on top, a pointed pavilion below."""
    b, m, l = GEM[kind]
    top = cy - r // 2 - 1
    pts = [(cx - r + 1, top), (cx + r, top), (cx + r + 1, top + 2), (cx + 0.5, cy + r + 1), (cx, cy + r + 1), (cx - r, top + 2)]
    cv.poly([(x - 1, y - 1) for x, y in pts] + [], OUT)
    big = [(cx - r, top - 1), (cx + r + 1, top - 1), (cx + r + 2, top + 2), (cx + 1, cy + r + 2), (cx, cy + r + 2), (cx - r - 1, top + 2)]
    cv.poly(big, OUT)
    cv.poly(pts, b)
    cv.poly([(cx - r + 1, top), (cx + 1, top), (cx + 1, cy + r), (cx - r, top + 2)], m)
    cv.set(cx - r + 2, top, WHITE); cv.set(cx - r + 3, top, WHITE); cv.set(cx - r + 2, top + 1, WHITE)

def coin_face(cv, cx, cy, r=3, P=GOLD):
    """A coin standing up in the hoard, face-on: rim, face, a stamped centre, glint."""
    cv.disc(cx, cy, r + 1, OUT); cv.disc(cx, cy, r, P['s']); cv.disc(cx - 0.6, cy - 0.6, r - 0.7, P['m'])
    cv.disc(cx - 0.3, cy - 0.3, max(0.6, r - 2.2), P['l']); cv.set(cx - r + 1, cy - r + 1.5, P['h'])

def heap(cv, x0, x1, ybase, peaks, P=GOLD):
    """The gold mound: a bumpy silhouette (cosine-eased between peaks), a lit crest, a shadowed foot, and
    a staggered field of small coin faces so it reads as a pile of coins, not a slab."""
    pts = sorted(peaks)
    def top_at(x):
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            if ax <= x <= bx:
                t = (x - ax) / max(1, bx - ax); t = (1 - math.cos(t * math.pi)) / 2
                return int(round(ay + (by - ay) * t))
        return ybase
    for x in range(x0, x1 + 1):
        ty = top_at(x); cv.set(x, ty - 1, OUT)
        for y in range(ty, ybase + 1):
            cv.set(x, y, P['l'] if y == ty else P['s'] if ybase - y < 2 else P['m'])
    ytop = min(top_at(x) for x in range(x0, x1 + 1))
    for row, y in enumerate(range(ybase - 3, ytop, -4)):
        for x in range(x0 + 3 + (row % 2) * 4, x1 - 2, 8):
            if y - top_at(x) >= 2 and y - top_at(x - 2) >= 1 and y - top_at(x + 2) >= 1:
                cv.hline(x - 1, x + 1, y - 1, P['l']); cv.set(x - 2, y, P['l']); cv.set(x + 2, y, P['s'])
                cv.hline(x - 1, x + 1, y + 1, P['s']); cv.set(x - 1, y, P['h'] if 'h' in P and row % 3 == 0 else P['m'])
    return top_at

def pearls(cv, pts, r=1.3, kind='pearl'):
    b, m, l = GEM[kind]
    for x, y in pts: cv.disc(x, y, r + 1, OUT)
    for x, y in pts:
        cv.disc(x, y, r, b); cv.set(x, y, m); cv.set(x - 1, y, m); cv.set(x - 1, y - 1, WHITE)

def bezier(ctrl, n):
    p0, p1, p2, p3 = ctrl; out = []
    for i in range(n + 1):
        t = i / n; u = 1 - t
        out.append((u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0], u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1]))
    return out

def curl(pts, turns=1.1, rad=4.0, n=36):
    """Append a closing spiral that continues the path's direction: the tentacle tip rolls up (the kraken signature).
    The curl turns toward whichever side the path was already bending."""
    (ax, ay), (bx, by) = pts[-2], pts[-1]
    a0 = math.atan2(by - ay, bx - ax)
    (px, py) = pts[-6]; bend = (bx - ax) * (ay - py) - (by - ay) * (ax - px)
    sign = -1 if bend > 0 else 1
    cx = bx + rad * math.cos(a0 + sign * math.pi / 2); cy = by + rad * math.sin(a0 + sign * math.pi / 2)
    start = math.atan2(by - cy, bx - cx); out = []
    for i in range(1, n + 1):
        t = i / n; a = start + sign * t * turns * 2 * math.pi; rr = rad * (1 - 0.6 * t)
        out.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts + out

def tentacle(cv, pts, r0, r1, suckers=True, toward=None, T=TENT, every=8):
    """A tentacle along a path, tapering r0 -> r1 (eased, so the tip goes thin fast): outline, stepped tube shading lit
    from up-left, pale sucker pairs on the side that faces `toward` (the chest)."""
    n = len(pts) - 1; rad = [r1 + (r0 - r1) * (1 - i / n) ** 1.3 for i in range(n + 1)]
    for (x, y), r in zip(pts, rad): cv.disc(x, y, r + 1, OUT)
    for (x, y), r in zip(pts, rad): cv.disc(x, y, r, T['s'])
    for (x, y), r in zip(pts, rad): cv.disc(x - r * 0.3, y - r * 0.3, r * 0.6, T['m'])
    for (x, y), r in zip(pts, rad):
        if r > 2.6: cv.disc(x - r * 0.5, y - r * 0.5, r * 0.2, T['l'])
    if suckers:
        for i in range(2, n - 4, every):
            (x, y), r = pts[i], rad[i]
            if r < 2.4: continue
            (ax, ay), (bx, by) = pts[i - 1], pts[i + 1]
            L = math.hypot(bx - ax, by - ay) or 1; nx, ny = -(by - ay) / L, (bx - ax) / L
            if toward and nx * (toward[0] - x) + ny * (toward[1] - y) < 0: nx, ny = -nx, -ny
            sx, sy = x + nx * (r - 0.6), y + ny * (r - 0.6)
            cv.disc(sx, sy, 1.5 if r > 3.4 else 1.0, T['suck']); cv.set(sx + nx * 0.3, sy + ny * 0.3, T['l'])

def sparkle(cv, x, y, n=2):
    cv.set(x, y, WHITE)
    for k in range(1, n + 1):
        c = WHITE if k == 1 else GOLD['l']
        for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)): cv.set(x + dx, y + dy, c)

# ---------------- THE FRONTAL CHEST (shared skeleton) ----------------
DOME = (5, 3, 2, 1, 1)   # how far each top row of the lid is inset: a frontal, gently domed lid
def lid_top(x, L, R, yt):
    dx = min(x - L, R - x)
    return yt + next((k for k, ins in enumerate(DOME) if dx >= ins), len(DOME))

def lid(cv, L, R, yt, h, M, W, gemkind='ruby', bands=True, rim=4):
    yb = yt + h - 1; mid = (L + R) // 2
    planks(cv, L, yt, R, yb, W, pitch=6)
    for x in range(L, R + 1):
        t = lid_top(x, L, R, yt)
        for y in range(yt, t): cv.px.pop((x, y), None)
        cv.set(x, t, M['l']); cv.set(x, t + 1, M['m']); cv.set(x, t + 2, M['s'])
        if 3 <= min(x - L, R - x) <= 8: cv.set(x, t, M['h'])
    metal(cv, L, yb - rim + 1, R, yb, M)
    metal(cv, L, yt + 2, L + 3, yb, M); metal(cv, R - 3, yt + 2, R, yb, M)
    if bands:
        q = (R - L) // 4
        for bx in (L + q, R - q): metal(cv, bx - 2, lid_top(bx, L, R, yt), bx + 1, yb, M)
        metal(cv, mid - 3, yt, mid + 3, yb, M)
    for x in range(L, R + 1): cv.set(x, lid_top(x, L, R, yt), M['l'] if not 3 <= min(x - L, R - x) <= 8 else M['h'])
    if gemkind: gem(cv, mid, yb - rim // 2 - 1, 3, gemkind)
    return mid

def body(cv, L, R, yt, h, M, W, bands=True, lock=True, studs='ruby'):
    yb = yt + h - 1; mid = (L + R) // 2
    planks(cv, L, yt, R, yb, W)
    metal(cv, L, yt, R, yt + 3, M)
    metal(cv, L, yb - 5, R, yb, M); cv.hline(L + 1, R - 1, yb - 2, M['s']); cv.hline(L + 1, R - 1, yb - 1, M['l'])
    metal(cv, L, yt, L + 4, yb, M); metal(cv, R - 4, yt, R, yb, M)
    if bands:
        q = (R - L) // 4
        for bx in (L + q, R - q): metal(cv, bx - 2, yt, bx + 1, yb, M)
    if lock: lockplate(cv, mid, yt + 1, M)
    if studs:
        q = (R - L) // 4
        for x in (L + 2, L + q - 0.5, R - q + 0.5, R - 2): gem(cv, x, yb - 3, 1.4, studs)
    return mid

def lockplate(cv, mid, y0, M, h=14):
    """A big shield-shaped hasp plate, outlined so it reads as its own shape, with a keyhole."""
    x0, x1 = mid - 7, mid + 7
    shape = [(x0, y0), (x1 + 1, y0), (x1 + 1, y0 + h - 5), (mid + 1, y0 + h + 1), (mid, y0 + h + 1), (x0, y0 + h - 5)]
    cv.poly([(x - 1, y) for x, y in shape[:1]] + [(x1 + 2, y0), (x1 + 2, y0 + h - 4), (mid + 1, y0 + h + 2), (mid, y0 + h + 2), (x0 - 1, y0 + h - 4)], OUT)
    cv.poly(shape, M['m'])
    cv.poly([(mid + 1, y0), (x1 + 1, y0), (x1 + 1, y0 + h - 5), (mid + 1, y0 + h + 1)], M['s'] if M is not GOLD else M['m'])
    cv.vline(x1, y0, y0 + h - 5, M['s']); cv.vline(x0, y0, y0 + h - 5, M['l']); cv.hline(x0, x1, y0, M['l'])
    for k in range(6): cv.set(x1 - k, y0 + h - 4 + k, M['s']); cv.set(x0 + k, y0 + h - 4 + k, M['l'])
    ky = y0 + 4
    cv.disc(mid, ky, 1.6, OUT); cv.rect(mid - 1, ky + 1, mid + 1, ky + 5, OUT); cv.set(mid - 1, ky + 5, M['m']); cv.set(mid + 1, ky + 5, M['m'])
    cv.set(x0 + 2, y0 + 1, M['h']); cv.set(x0 + 3, y0 + 1, M['h']); cv.set(x0 + 2, y0 + 2, M['l'])

def cavity(cv, L, R, y0, y1, M, C=(hx('07040e'), hx('07040e'))):
    """The dark gap of the open chest (back wall in shadow) with the side posts running up to the raised lid."""
    cv.rect(L + 4, y0, R - 4, y1, C[0]); cv.hline(L + 4, R - 4, y0, C[1])
    metal(cv, L, y0, L + 3, y1, M); metal(cv, R - 3, y0, R, y1, M)

# ================= C1: THE KRAKEN'S CHEST (top tier) =================
def kraken(open_, tier=5, pose='sym'):
    """tier 1..5 = the ladder: sea-worn iron box -> brass -> gold -> gripped by the kraken -> the kraken's own chest.
    pose 'grip': one arm rises tall behind the chest and rolls into a curl, the other wraps OVER the lid's corner
    (asymmetric on purpose: two symmetric arms read as trophy handles)."""
    cv = Canvas(116, 112)
    L, R = 26, 89
    M = {1: IRONB, 2: BRASS}.get(tier, GOLD)
    W = WOOD_BROWN if tier <= 2 else WOOD_ABYSS
    lg = 'ruby' if tier >= 3 else None
    studs = 'ruby' if tier >= 4 else None
    yb_, bh = 75, 26
    yl, lh = (57, 18) if not open_ else (48, 14)
    C = ((L + R) / 2, yb_)
    if tier >= 4:
        if pose == 'sym':
            tentacle(cv, curl(bezier([(40, 92), (10, 90), (16, 62), (10, 44)], 50), 1.15, 5.0), 6.6, 1.0, toward=C)
            tentacle(cv, curl(bezier([(75, 92), (105, 90), (99, 62), (105, 44)], 50), 1.15, 5.0), 6.6, 1.0, toward=C)
        else:
            tentacle(cv, curl(bezier([(40, 94), (6, 92), (12, 56), (8, 36)], 54), 1.2, 5.0), 7.0, 1.0, toward=C)
    if tier >= 5 and open_:  # a third arm climbs behind the lid and cradles THE KRAKEN'S PEARL above the hoard
        tentacle(cv, bezier([(76, 60), (92, 46), (84, 30), (72, 36)], 40), 5.0, 3.0, toward=(58, 36))
    mid = lid(cv, L, R, yl, lh, M, W, lg if not open_ else None, bands=tier >= 2)
    if open_:
        cavity(cv, L, R, yl + lh, yb_ - 1, M)
        loot(cv, L, R, yb_, tier, mid, lid_bottom=yl + lh)
    body(cv, L, R, yb_, bh, M, W, bands=tier >= 2, studs=studs)
    if open_ and tier >= 3:
        drape(cv, L, R, yb_, tier)
    if tier >= 4 and pose != 'sym':   # the second arm comes round from behind and grips the lid's corner, tip curling on the lid
        tentacle(cv, curl(bezier([(80, 96), (112, 92), (108, yl - 6), (86, yl + 2)], 50), 0.9, 3.2, n=20), 7.0, 1.0, toward=(R - 6, yl + 8))
    if tier >= 5 and open_:
        px, py = 58, 36
        cv.disc(px, py, 11.5, GEM['aqua'][0]); cv.disc(px, py, 10.5, GEM['aqua'][1])   # a stepped sea-glow ring
        for r, c in ((9.0, OUT), (8.1, GEM['pearl'][0]), (6.0, GEM['pearl'][1])):
            cv.disc(px - (9.0 - r) * 0.3, py - (9.0 - r) * 0.3, r, c)
        cv.disc(px - 3.2, py - 3.2, 1.6, WHITE)
        tentacle(cv, curl(bezier([(72, 36), (70, 48), (60, 49), (51, 45)], 20), 0.45, 2.4, n=10), 3.0, 1.0, suckers=False)
        for (x, y, n) in ((42, 30, 2), (76, 26, 1), (22, 48, 2), (98, 74, 1)): sparkle(cv, x, y, n)
    elif tier >= 5:
        for (x, y, n) in ((24, 50, 2), (66, 48, 1), (72, 50, 1)): sparkle(cv, x, y, n)
    cv.outline()
    return cv

def trident(cv, x, ytop, ybot, P=GOLD):
    """A golden trident standing up out of the hoard: 2-px shaft, a crossbar, three barbed prongs. Outline drawn first."""
    def part(fn):
        fn(OUT, 1); fn(None, 0)
    def shaft(c, g):
        cv.rect(x - g, ytop + 8 - g, x + 1 + g, ybot + g, c or P['m'])
        if not c: cv.vline(x, ytop + 8, ybot, P['l']); cv.vline(x + 1, ytop + 8, ybot, P['s'])
    def head(c, g):
        cv.rect(x - 5 - g, ytop + 7 - g, x + 6 + g, ytop + 9 + g, c or P['m'])           # crossbar
        cv.rect(x - 5 - g, ytop + 2 - g, x - 4 + g, ytop + 8 + g, c or P['m'])           # left prong
        cv.rect(x + 5 - g, ytop + 2 - g, x + 6 + g, ytop + 8 + g, c or P['m'])           # right prong
        cv.rect(x - g, ytop - g, x + 1 + g, ytop + 8 + g, c or P['m'])                   # centre prong
        for (px, py) in ((x - 5, ytop + 1), (x + 6, ytop + 1), (x, ytop - 1), (x + 1, ytop - 1)):
            cv.rect(px - g, py - g, px + g, py + g, c or P['l'])                           # tips
        if not c:
            cv.hline(x - 5, x + 6, ytop + 7, P['l']); cv.hline(x - 5, x + 6, ytop + 9, P['s'])
            cv.vline(x - 5, ytop + 1, ytop + 8, P['l']); cv.vline(x, ytop - 1, ytop + 8, P['l']); cv.vline(x + 5, ytop + 2, ytop + 8, P['l'])
            cv.vline(x + 6, ytop + 2, ytop + 9, P['s']); cv.vline(x + 1, ytop, ytop + 6, P['s']); cv.vline(x - 4, ytop + 2, ytop + 6, P['s'])
            cv.set(x, ytop - 1, P['h']); cv.set(x - 5, ytop + 1, P['h'])
    part(shaft); part(head)
    gem(cv, x + 0.5, ytop + 12, 1.6, 'aqua')

def loot(cv, L, R, yb_, tier, mid, lid_bottom):
    """The hoard FILLS the open mouth and climbs over the lid's lower band; dark shows only between the jewels.
    Jewels are bedded along the crest in a deliberate rhythm of colour and size, a second row inside the mound."""
    rise = {1: 6, 2: 9, 3: 13, 4: 16, 5: 18}[tier]
    base = yb_ - 1
    if tier >= 5: trident(cv, L + 12, lid_bottom - 22, base - 8)
    cv.clip = lambda x, y: y < yb_
    pk = [(L + 4, base - 2), (L + 10, base - rise // 2), (L + 18, base - rise + 4), (mid - 3, base - rise), (mid + 6, base - rise + 1),
          (R - 17, base - rise + 4), (R - 10, base - rise // 2), (R - 4, base - 2)]
    top = heap(cv, L + 4, R - 4, base, pk, GOLD if tier >= 2 else BRASS)
    c = lambda x, d=0: top(x) + d
    if tier >= 2: coin_face(cv, L + 8, c(L + 8, 2), 3.5); coin_face(cv, R - 8, c(R - 8, 2), 3.5)
    if tier >= 3:
        gem(cv, L + 17, c(L + 17, 3), 3.6, 'emer')
        pearls(cv, [(R - 17, c(R - 17, 3))], 3.0)
        gem(cv, mid + 1, c(mid + 1, 3), 5.6, 'ruby')                        # THE big ruby, dead centre
    if tier >= 4:   # few BIG chunky pieces, not many small beads: big cut stones read as a hoard
        cut(cv, mid - 11, c(mid - 11, 2), 5, 'pearl')                      # a big white diamond
        cut(cv, mid + 13, c(mid + 13, 2), 4, 'sapph')
        gem(cv, L + 25, c(L + 25, 8), 2.8, 'aqua'); gem(cv, R - 25, c(R - 25, 8), 2.8, 'emer')
        coin_face(cv, mid - 3, c(mid, 13), 3); pearls(cv, [(mid + 7, c(mid, 12))], 2.4)
    cv.clip = None

def drape(cv, L, R, yb_, tier):
    """Pearl strings spill OVER the front rim and hang down the body: the hoard overflows."""
    pts = [(L + 8 + i * 3, yb_ + 2 + 4.5 * math.sin(math.pi * i / 6)) for i in range(7)]
    pearls(cv, pts, 1.3)
    if tier >= 4:
        pts = [(R - 26 + i * 3, yb_ + 2 + 5.5 * math.sin(math.pi * i / 6)) for i in range(7)]
        pearls(cv, pts, 1.3)
        cv.set(R - 26 + 9, yb_ + 9, OUT)
        gem(cv, R - 17, yb_ + 10, 1.8, 'ruby')

# ================= C2: THE MERMAID'S COFFER =================
def shell(cv, mid, ybase, Rf, P=GOLD, ribs=9, hinge=7, spread=78):
    """A frontal scallop-shell lid: a fan of ribs radiating from a hinge below its base line, a scalloped crown edge.
    Ribs are 3-tone stripes (lit / mid / shadow) by angle, so it reads as ridged metal at any size."""
    hx_, hy = mid + 0.5, ybase + hinge
    pts = []
    for y in range(int(hy - Rf - 3), ybase + 1):
        for x in range(int(hx_ - Rf - 3), int(hx_ + Rf + 4)):
            dx, dy = x + 0.5 - hx_, hy - (y + 0.5)
            th = math.degrees(math.atan2(dx, dy)); rho = math.hypot(dx, dy)
            if abs(th) > spread: continue
            ph = (th + spread) / (2 * spread) * ribs            # rib phase
            f = ph - math.floor(ph)
            edge = Rf + 1.6 * math.cos(f * 2 * math.pi - math.pi) * -1   # each rib bulges at the crown
            if rho > edge: continue
            pts.append((x, y, f, rho, edge))
    for x, y, f, rho, edge in pts: cv.set(x, y, OUT)
    for x, y, f, rho, edge in pts:
        if rho > edge - 1:  # outline ring
            continue
        c = P['l'] if f < 0.22 else P['m'] if f < 0.62 else P['s']
        if f < 0.08 and rho > edge - 4: c = P['h']
        if rho < hinge + 3: c = P['s']
        cv.set(x, y, c)
    for x, y, f, rho, edge in pts:
        if rho > edge - 1: cv.set(x, y, OUT)
        if 0.95 < f or f < 0.03:
            if rho <= edge - 1 and rho > hinge + 3: cv.set(x, y, P['d'])
    cv.hline(int(hx_ - Rf * math.sin(math.radians(spread))) - 1, int(hx_ + Rf * math.sin(math.radians(spread))) + 1, ybase + 1, OUT)

def mermaid(open_, tier=5):
    cv = Canvas(100, 110)
    L, R = 17, 80; mid = (L + R) // 2
    yb_, bh = 75, 26
    W = WOOD_CORAL
    if open_:
        ys = yb_ - 15
        shell(cv, mid, ys, 33)
        gem(cv, mid + 0.5, ys - 3, 3.6, 'pearl')
        cavity(cv, L, R, ys + 2, yb_ - 1, GOLD)
        mermaid_loot(cv, L, R, yb_, mid)
    else:
        shell(cv, mid, yb_ - 1, 33)
        gem(cv, mid + 0.5, yb_ - 5, 3.6, 'pearl')
    body(cv, L, R, yb_, bh, GOLD, W, bands=True, studs=None)
    for x in (L + 2, L + 15 - 0.5, R - 15 + 0.5, R - 2): pearls(cv, [(x, yb_ + bh - 4)], 1.6)
    if open_:
        # strings of pearls spill over the rim in two swags, one long strand hangs to the base
        pearls(cv, [(L + 6 + i * 3, yb_ + 2 + 5 * math.sin(math.pi * i / 8)) for i in range(9)], 1.4)
        pearls(cv, [(R - 30 + i * 3, yb_ + 2 + 4 * math.sin(math.pi * i / 7)) for i in range(8)], 1.4)
        pearls(cv, [(R - 8, yb_ + 2 + i * 3) for i in range(5)], 1.4)
        gem(cv, R - 8, yb_ + 19, 2.2, 'pink')
        for (x, y, n) in ((12, 52, 2), (86, 40, 2), (24, 30, 1)): sparkle(cv, x, y, n)
    else:
        for (x, y, n) in ((14, 64, 2), (84, 56, 1)): sparkle(cv, x, y, n)
    cv.outline()
    return cv

def mermaid_loot(cv, L, R, yb_, mid):
    base = yb_ - 1
    cv.clip = lambda x, y: y < yb_
    pk = [(L + 4, base - 3), (L + 10, base - 9), (L + 20, base - 12), (mid, base - 14), (R - 20, base - 12), (R - 10, base - 9), (R - 4, base - 3)]
    top = heap(cv, L + 4, R - 4, base, pk)
    # a mermaid's tiara stands on the crest: gold points, a pink pearl in the centre
    tx, ty = mid, top(mid) - 1
    for k, h in ((-8, 4), (-4, 7), (0, 10), (4, 7), (8, 4)):
        cv.rect(tx + k - 2, ty - h - 1, tx + k + 2, ty + 1, OUT)
    cv.rect(tx - 10, ty - 2, tx + 10, ty + 2, OUT)
    for k, h in ((-8, 4), (-4, 7), (0, 10), (4, 7), (8, 4)):
        cv.rect(tx + k - 1, ty - h, tx + k + 1, ty, GOLD['m']); cv.vline(tx + k - 1, ty - h, ty, GOLD['l']); cv.vline(tx + k + 1, ty - h + 1, ty, GOLD['s'])
    cv.rect(tx - 9, ty - 1, tx + 9, ty + 1, GOLD['m']); cv.hline(tx - 9, tx + 9, ty - 1, GOLD['l']); cv.hline(tx - 9, tx + 9, ty + 1, GOLD['s'])
    for k, h in ((-8, 4), (-4, 7), (0, 10), (4, 7), (8, 4)): pearls(cv, [(tx + k, ty - h - 1)], 1.0)
    gem(cv, tx, ty - 4, 2.4, 'pink')
    coin_face(cv, L + 9, top(L + 9) + 3, 3.5); coin_face(cv, R - 9, top(R - 9) + 3, 3.5)
    pearls(cv, [(L + 16, top(L + 16) + 2), (R - 16, top(R - 16) + 2), (mid - 6, top(mid) + 9), (mid + 7, top(mid) + 10)], 2.6)
    gem(cv, mid - 14, top(mid - 14) + 3, 3.0, 'aqua'); gem(cv, mid + 14, top(mid + 14) + 3, 3.0, 'sapph')
    pearls(cv, [(L + 24, top(L + 24) + 10), (R - 24, top(R - 24) + 10)], 2.0, 'pink')
    coin_face(cv, mid - 20, top(mid - 20) + 10, 2.6); coin_face(cv, mid + 20, top(mid + 20) + 10, 2.6)
    cv.clip = None

# ================= C3: THE ABYSS CHEST =================
def runes(cv, x0, y0, glyph, c):
    """A 2-px stroked glyph (bioluminescent rune) from a 3x3 stroke grid."""
    G = {'eye': ['.#.', '#.#', '.#.'], 'fork': ['#.#', '###', '.#.'], 'wave': ['#..', '.#.', '..#'], 'hook': ['.##', '.#.', '##.']}[glyph]
    for j, row in enumerate(G):
        for i, ch in enumerate(row):
            if ch == '#': cv.rect(x0 + i * 2, y0 + j * 2, x0 + i * 2 + 1, y0 + j * 2 + 1, c)

def abyss(open_, tier=5):
    cv = Canvas(110, 120)
    L, R = 23, 86; mid = (L + R) // 2
    yb_, bh = 84, 26
    yl, lh = (66, 18) if not open_ else (yb_ - 27, 14)
    # the anglerfish lure: a stalk from the lid's crown, arching forward, a glowing bulb
    ytop = yl
    stalk = bezier([(mid + 2, ytop + 2), (mid + 6, ytop - 16), (mid - 8, ytop - 24), (mid - 15, ytop - 13)], 40)
    for x, y in stalk: cv.disc(x, y, 2.2, OUT)
    for x, y in stalk: cv.disc(x, y, 1.2, GOLD['s']); cv.set(x - 0.5, y - 0.5, GOLD['m'])
    bx, by = mid - 15, ytop - 8
    cv.disc(bx, by, 7.5, TEAL[0]); cv.disc(bx, by, 6.4, TEAL[1])
    cv.disc(bx, by, 5.0, OUT); cv.disc(bx, by, 4.1, TEAL[2]); cv.disc(bx - 0.8, by - 0.8, 2.4, TEAL[3]); cv.set(bx - 2, by - 2, WHITE)
    lid(cv, L, R, yl, lh, GOLD, IRON_ABYSS, 'aqua', bands=True)
    if not open_:
        for (x, g) in ((L + 7, 'eye'), (R - 12, 'wave')): runes(cv, x, yl + 7, g, TEAL[2])
    if open_:
        cavity(cv, L, R, yl + lh, yb_ - 1, GOLD, C=(OUT, OUT))
        for k, c in enumerate((hx('062a36'), TEAL[0], TEAL[1])):     # the hoard glows: stepped teal light inside the mouth
            cv.rect(L + 4, yl + lh + 3 + k * 3, R - 4, yb_ - 1, c)
        base = yb_ - 1
        cv.clip = lambda x, y: y < yb_
        pk = [(L + 4, base - 3), (L + 11, base - 9), (L + 20, base - 12), (mid, base - 15), (R - 19, base - 12), (R - 10, base - 9), (R - 4, base - 3)]
        top = heap(cv, L + 4, R - 4, base, pk)
        for (x, r, d) in ((mid - 6, 4, 2), (mid + 5, 3, 4), (L + 13, 3, 3), (R - 13, 3, 3)):
            gem_shard(cv, x, top(x) + d, r)
        gem(cv, mid, top(mid) + 9, 4.4, 'sapph')
        gem(cv, L + 22, top(L + 22) + 5, 3.0, 'ruby'); gem(cv, R - 22, top(R - 22) + 5, 3.0, 'ruby')
        coin_face(cv, L + 8, top(L + 8) + 3, 3); coin_face(cv, R - 8, top(R - 8) + 3, 3)
        pearls(cv, [(mid + 13, top(mid + 13) + 6), (mid - 15, top(mid - 15) + 7)], 2.2)
        cv.clip = None
    body(cv, L, R, yb_, bh, GOLD, IRON_ABYSS, bands=True, studs='aqua')
    if not open_:
        for (x, g) in ((L + 7, 'fork'), (R - 12, 'hook')): runes(cv, x, yb_ + 9, g, TEAL[2])
    else:
        for (x, g) in ((L + 7, 'fork'), (R - 12, 'hook')): runes(cv, x, yb_ + 9, g, TEAL[3])
        for (x, y, n) in ((16, 56, 2), (94, 52, 2), (70, 34, 1)): sparkle(cv, x, y, n)
    cv.outline()
    return cv

def gem_shard(cv, x, ybot, r):
    """A tall glowing aquamarine crystal standing in the hoard (a sea-glass shard)."""
    h = r * 3
    poly = [(x - r, ybot), (x - r, ybot - h + r), (x, ybot - h - 1), (x + r + 1, ybot - h + r), (x + r + 1, ybot)]
    cv.poly([(px + (1 if px > x else -1), py + (-1 if py < ybot else 1)) for px, py in poly], OUT)
    cv.poly([(x - r - 1, ybot + 1), (x - r - 1, ybot - h + r), (x, ybot - h - 2), (x + 1, ybot - h - 2), (x + r + 2, ybot - h + r), (x + r + 2, ybot + 1)], OUT)
    cv.poly(poly, GEM['aqua'][0]); cv.poly([(x - r, ybot), (x - r, ybot - h + r), (x, ybot - h - 1), (x + 1, ybot - h), (x + 1, ybot)], GEM['aqua'][1])
    cv.vline(x - r + 1, ybot - h + r, ybot - 2, WHITE)

# ================= C4: THE SUNKEN CHEST (raised from the wreck) =================
def starfish(cv, cx, cy, r=6):
    pts = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5; rr = r if k % 2 == 0 else r * 0.45
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    big = [(cx + (px - cx) * 1.22, cy + (py - cy) * 1.22) for px, py in pts]
    cv.poly(big, OUT); cv.poly(pts, STAR['m'])
    cv.poly([(cx, cy)] + pts[6:9], STAR['s']); cv.poly([(cx, cy), pts[8], pts[9], pts[0]], STAR['s'])
    for k in range(0, 10, 2):
        a = -math.pi / 2 + k * math.pi / 5
        for t in (0.3, 0.55): cv.set(cx + r * t * math.cos(a), cy + r * t * math.sin(a), STAR['l'])
    cv.set(cx, cy, STAR['l'])

def coral(cv, x, y, s=1, P=CORAL):
    """A branching red coral: thick 2-px stems that fork, round lit tips."""
    branches = [((0, 0), (0, -8)), ((0, -5), (-5, -11)), ((0, -8), (3, -15)), ((-5, -11), (-6, -16)), ((-3, -9), (-9, -12)), ((3, -15), (6, -18)), ((1, -11), (6, -12))]
    for g, col in ((1.9, OUT), (1.0, P['s'])):
        for (a, b) in branches:
            for i in range(9):
                t = i / 8; cv.disc(x + s * (a[0] + (b[0] - a[0]) * t), y + a[1] + (b[1] - a[1]) * t, g, col)
    for (a, b) in branches:
        for i in range(9):
            t = i / 8; cv.set(x + s * (a[0] + (b[0] - a[0]) * t) - 1, y + a[1] + (b[1] - a[1]) * t, P['m'])
    for (a, b) in branches: cv.set(x + s * b[0] - 1, y + b[1], P['l'])

def barnacles(cv, pts):
    for x, y in pts: cv.disc(x, y, 2.2, OUT)
    for x, y in pts: cv.disc(x, y, 1.4, GEM['pearl'][1]); cv.set(x, y, GEM['pearl'][0]); cv.set(x - 1, y - 1, WHITE)

def sunken(open_, tier=5):
    cv = Canvas(100, 110)
    L, R = 18, 81; mid = (L + R) // 2
    yb_, bh = 75, 26
    yl, lh = (57, 18) if not open_ else (yb_ - 27, 14)
    lid(cv, L, R, yl, lh, GOLD, WOOD_BROWN, 'emer', bands=True)
    if open_:
        cavity(cv, L, R, yl + lh, yb_ - 1, GOLD)
        base = yb_ - 1
        cv.clip = lambda x, y: y < yb_
        pk = [(L + 4, base - 3), (L + 11, base - 10), (L + 20, base - 12), (mid, base - 15), (R - 19, base - 12), (R - 10, base - 10), (R - 4, base - 3)]
        top = heap(cv, L + 4, R - 4, base, pk)
        coral(cv, L + 14, top(L + 14) + 3)
        gem(cv, mid, top(mid) + 5, 5.0, 'ruby')
        cut(cv, mid + 11, top(mid + 11) + 2, 4, 'emer'); cut(cv, mid - 12, top(mid - 12) + 2, 5, 'pearl')
        coin_face(cv, R - 9, top(R - 9) + 2, 4); coin_face(cv, R - 19, top(R - 19) + 5, 3)
        pearls(cv, [(L + 24, top(L + 24) + 6), (mid + 4, top(mid) + 12), (R - 14, top(R - 14) + 10)], 2.2)
        cv.clip = None
        starfish(cv, R - 12, top(R - 12) - 1 if False else yl + lh + 3, 6)
    body(cv, L, R, yb_, bh, GOLD, WOOD_BROWN, bands=True, studs='emer')
    barnacles(cv, [(L + 2, yb_ + bh - 8), (L + 5, yb_ + bh - 5), (L + 1, yb_ + bh - 3), (R - 3, yb_ + 6), (R - 1, yb_ + 9)])
    if not open_:
        starfish(cv, L + 13, yl + 8, 6)
        coral(cv, R - 8, yb_ + bh - 4, -1)
    else:
        coral(cv, R - 4, yb_ + bh - 4, -1)
        pearls(cv, [(L + 8 + i * 3, yb_ + 2 + 4 * math.sin(math.pi * i / 7)) for i in range(8)], 1.4)
        for (x, y) in ((L - 4, yb_ + bh - 2), (L - 10, yb_ + bh - 1)): coin_face(cv, x, y - 2, 3)
        for (x, y, n) in ((12, 52, 2), (88, 44, 2), (62, 40, 1)): sparkle(cv, x, y, n)
    cv.outline()
    return cv

if __name__ == '__main__':
    for i, f in ((1, kraken), (2, mermaid), (3, abyss), (4, sunken)):
        f(False).save('c%d-closed.png' % i); f(True).save('c%d-open.png' % i)
    for t in range(1, 6): kraken(True, t).save('ladder-%d.png' % t)

# r2d: THE KRAKEN'S CHEST, round 2 (brief 136). Python 3 + PIL. Run: python3 make.py -> 1x PNGs next to this file.
# Exact shape code; each part is drawn on its own layer and gets its own 1-px dark outline, then the layers are stacked.
# Hard pixels only (no anti-aliasing, no blur); stepped bands; hue-shifted ramps; <= 24 colours per sprite (checked on save).
import os, math, sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
def hx(s): s = s.lstrip('#'); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)
def mix(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3)) + (255,)

OUT = hx('120c1e')                    # the one outline colour: deep navy-black, tinted toward the abyss planks
WHITE = hx('ffffff')
GOLD  = dict(s=hx('b4461a'), m=hx('f29a22'), l=hx('ffd447'), h=hx('fff4b8'))
BRASS = dict(s=hx('5e3a1c'), m=hx('9a6e34'), l=hx('c89a52'), h=hx('e8cf8e'))
IRON  = dict(s=hx('343a4e'), m=hx('59627c'), l=hx('8792ac'), h=hx('c2cadc'))
SILV  = dict(s=hx('5a6488'), m=hx('a4b0d0'), l=hx('dce6f6'), h=WHITE)
TEALW = dict(d=hx('07131f'), s=hx('0d2a3c'), m=hx('154457'), l=hx('216072'))      # abyss-teal planks
NAVYW = dict(d=hx('05081a'), s=hx('0b1026'), m=hx('141d44'), l=hx('1f2d62'))      # calamity: the deep itself
ARM   = dict(s=hx('4a1250'), m=hx('8c2a74'), l=hx('cc5896'), k=hx('ffc4dc'))      # kraken purple, pale suckers
ARM7  = dict(s=hx('0e2a4a'), m=hx('1d5f86'), l=hx('33a0b4'), k=hx('e8fff9'))      # calamity arm: abyss blue, glowing teal suckers
GEMS = {   # dark body, mid, light (white is the glint)
    'ruby':  (hx('8c0c28'), hx('e8243c'), hx('ffc4dc')),
    'emer':  (hx('0a6e40'), hx('2fd068'), hx('e8fff9')),
    'sapph': (hx('1a3cb4'), hx('3c8cff'), hx('b8e4ff')),
    'aqua':  (hx('0f7c86'), hx('19d3c5'), hx('e8fff9')),
    'pearl': (hx('a4b0d0'), hx('dce6f6'), WHITE),
}
RAR = [('COMMON', '#C8D0DC'), ('UNCOMMON', '#5CE06A'), ('RARE', '#4AA0FF'), ('EPIC', '#B060FF'),
       ('LEGENDARY', '#FFD23C'), ('MYTHICAL', '#FF2E63'), ('CALAMITY', '#19D3C5')]
def rar_ramp(i):
    c = hx(RAR[i][1])
    if i == 0: return (hx('6c7488'), c, hx('f4f8fc'))
    if i == 6: return (hx('0f7c86'), c, hx('e8fff9'))  # calamity: deep teal, teal, foam
    if i == 4: return (hx('b0640c'), c, hx('fff2b0'))
    return (mix(c, OUT, 0.5), c, mix(c, WHITE, 0.6))
FOAM = hx('e8fff9'); TEAL = hx('19d3c5'); NAVY = hx('0b1026')

# ---------------------------------------------------------------- layers
class L:
    """One drawing layer: a dict of pixels. outline() rings everything on this layer with OUT."""
    def __init__(s): s.px = {}
    def set(s, x, y, c):
        if c is None: return
        s.px[(int(round(x)), int(round(y)))] = c
    def rect(s, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1): s.px[(x, y)] = c
    def hline(s, x0, x1, y, c): s.rect(x0, y, x1, y, c)
    def vline(s, x, y0, y1, c): s.rect(x, y0, x, y1, c)
    def disc(s, cx, cy, r, c):
        for y in range(int(cy - r - 1), int(cy + r + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.35: s.px[(x, y)] = c
    def poly(s, pts, c):
        ys = [p[1] for p in pts]
        for y in range(int(math.floor(min(ys))), int(math.ceil(max(ys))) + 1):
            xs = []
            for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
                if (ay <= y + 0.5 < by) or (by <= y + 0.5 < ay):
                    xs.append(ax + (y + 0.5 - ay) * (bx - ax) / (by - ay))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(round(a)), int(round(b))): s.px[(x, y)] = c
    def outline(s, c=OUT, diag=False):
        nb = ((1, 0), (-1, 0), (0, 1), (0, -1)) + (((1, 1), (1, -1), (-1, 1), (-1, -1)) if diag else ())
        add = {(x + dx, y + dy) for (x, y) in s.px for dx, dy in nb if (x + dx, y + dy) not in s.px}
        for p in add: s.px[p] = c
        return s
    def recolor(s, src, dst):
        for k, v in s.px.items():
            if v == src: s.px[k] = dst
    def mirror(s, cx):   # copy the left half onto the right (x <= cx-1  ->  2cx-1-x)
        for (x, y), c in list(s.px.items()):
            if x < cx: s.px[(2 * cx - 1 - x, y)] = c

class Stack:
    def __init__(s, w=112, h=112): s.w, s.h = w, h; s.layers = []
    def add(s, layer): s.layers.append(layer); return layer
    def image(s):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); P = im.load()
        for lay in s.layers:
            for (x, y), c in lay.px.items():
                if 0 <= x < s.w and 0 <= y < s.h: P[x, y] = c
        return im
    def save(s, name):
        im = s.image(); b = im.getbbox(); im = im.crop(b)
        cols = {im.getpixel((x, y)) for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]}
        im.save(os.path.join(HERE, name))
        print('%-18s %3dx%-3d %2d colours%s' % (name, im.width, im.height, len(cols), '  <-- OVER 24' if len(cols) > 24 else ''))
        return im

# ---------------------------------------------------------------- pieces
def bevel(l, x0, y0, x1, y1, M, h=True):
    """A metal band: bright top edge, lit left edge, dark right and bottom edges, a hot glint at the top-left."""
    l.rect(x0, y0, x1, y1, M['m'])
    l.hline(x0, x1, y0, M['l']); l.vline(x0, y0, y1, M['l'])
    l.vline(x1, y0 + 1, y1, M['s']); l.hline(x0 + 1, x1, y1, M['s'])
    if h and x1 - x0 >= 3: l.set(x0, y0, M['h']); l.set(x0 + 1, y0, M['h'])

def cabochon(l, cx, cy, r, ramp, ring=True):
    """A round gem: OUT ring, dark body, lit cap up-left, a light crescent, one white glint (2 px when big)."""
    d, m, li = ramp
    if ring: l.disc(cx, cy, r + 1, OUT)
    l.disc(cx, cy, r, d)
    l.disc(cx - r * 0.2, cy - r * 0.2, r * 0.72, m)
    if r >= 3: l.disc(cx - r * 0.35, cy - r * 0.35, r * 0.32, li)
    gx, gy = int(round(cx - r * 0.5)), int(round(cy - r * 0.5))
    l.set(gx, gy, WHITE)
    if r >= 4: l.set(gx + 1, gy, WHITE); l.set(gx, gy + 1, WHITE)

def cutgem(l, cx, cy, r, ramp):
    """A brilliant-cut gem seen from the front: a flat crown on top, a pointed pavilion; lit left facets, dark right."""
    d, m, li = ramp
    top = cy - r + 1; mid = cy - r // 2 + 1; bot = cy + r + 1
    body = [(cx - r, mid), (cx - r + 2, top), (cx + r - 1, top), (cx + r + 1, mid), (cx + 0.5, bot)]
    o = L(); o.poly(body, d); o.outline(); l.px.update(o.px)
    l.poly([(cx - r, mid), (cx - r + 2, top), (cx + 0.5, top), (cx + 0.5, mid)], li)          # crown, left lit
    l.poly([(cx + 0.5, top), (cx + r - 1, top), (cx + r + 1, mid), (cx + 0.5, mid)], m)         # crown, right
    l.poly([(cx - r, mid), (cx + 0.5, mid), (cx + 0.5, bot)], m)                               # pavilion, left
    l.hline(cx - r + 1, cx + r, mid, li)                                                        # girdle catch-light
    l.set(cx - r + 2, top, WHITE); l.set(cx - r + 3, top, WHITE); l.set(cx - r + 2, top + 1, WHITE)

def coin(l, cx, cy, r, M=GOLD):
    l.disc(cx, cy, r + 1, OUT); l.disc(cx, cy, r, M['s']); l.disc(cx - 0.6, cy - 0.6, r - 0.8, M['m'])
    l.disc(cx - 0.6, cy - 0.6, max(0.5, r - 2.4), M['l']); l.set(cx - r + 1, cy - r + 1, M['h'])

def sparkle(l, x, y, n, c=WHITE, c2=None):
    """A 4-point star: arms of length n, a 1-px core."""
    for k in range(1, n + 1):
        cc = c if k < n or c2 is None else c2
        for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)): l.set(x + dx, y + dy, cc)
    l.set(x, y, c)

def catmull(pts, n=12):
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    out.append(pts[-1]); return out

def arm(x0, by, H, reach, A, side=-1, rings=0, ringM=GOLD, P=None, r0=5.0, absolute=False):
    """A kraken arm rising from behind the chest's side and rolling into a curl above the lid corner.
    reach 0..1 = how much of the full path is drawn (the arm 'wakes' as the rungs climb); the drawn part always tapers to a tip.
    side -1 = left arm (x0 = box left edge); the right arm is mirrored by the caller."""
    u = H / 46.0
    if P is None: P = [(6, -3), (-2, -9), (-6, -20), (-6.5, -32), (-5.5, -42), (-2.5, -49), (2.5, -52.5), (8, -52), (11.5, -48),
         (11.5, -43.5), (9, -41.5), (7, -43.5), (8, -45.5)]
    path = [(x0 + a, by + b * u) for a, b in P] if not absolute else list(P)
    pts = catmull(path, 10)
    n = max(2, int(len(pts) * reach)); pts = pts[:n]
    lay = L(); r0, r1 = r0 * min(1, u * 1.05) if not absolute else r0, 0.9
    rad = [r1 + (r0 - r1) * (1 - i / (n - 1)) ** 0.75 for i in range(n)]
    lit = (-0.9, -0.6)
    for (x, y), r in zip(pts, rad): lay.disc(x, y, r, A['s'])
    for (x, y), r in zip(pts, rad):
        if r > 1.3: lay.disc(x + lit[0], y + lit[1], r - 1.2, A['m'])
    for (x, y), r in zip(pts, rad):
        if r > 2.4: lay.disc(x + lit[0] * 2.2, y + lit[1] * 2.2, r - 2.6, A['l'])
    # suckers: pale pads on the arm's right-hand side of travel (toward the chest going up, the inside of the curl)
    for i in range(3, n - 2, 4):
        (x, y), (xa, ya) = pts[i], pts[i + 1]
        dx, dy = xa - x, ya - y; d = math.hypot(dx, dy) or 1
        tx, ty = dx / d, dy / d; nx, ny = -ty, tx
        r = rad[i]
        if r < 1.6: continue
        o = r - 1.0
        lay.set(x + nx * o, y + ny * o, A['k'])
        if r >= 2.8: lay.set(x + nx * o + tx, y + ny * o + ty, A['k']); lay.set(x + nx * (o - 1), y + ny * (o - 1), A['s'])
    for k in range(rings):                           # gold rings clamped round the arm (legendary and up)
        i = int(n * (0.32 + 0.16 * k))
        if i < n - 4:
            (x, y), r = pts[i], rad[i]
            for xx in range(int(round(x - r)), int(round(x + r)) + 1):
                if (xx, int(round(y))) in lay.px:
                    lay.set(xx, round(y), ringM['l']); lay.set(xx, round(y) + 1, ringM['s'])
            lay.set(round(x - r) + 1, round(y), ringM['h'])
    lay.outline()
    return lay

def mirror_layer(lay, cx):
    out = L()
    for (x, y), c in lay.px.items(): out.px[(2 * cx - 1 - x, y)] = c
    return out

# ---------------------------------------------------------------- the chest
def geom(BW, cx, by):
    BH = round(BW * 0.44); LH = round(BW * 0.30)
    x0 = cx - BW // 2; x1 = x0 + BW - 1
    ys = by - BH                     # seam row (between lid and body)
    yL = ys - LH                     # lid top row
    return dict(BW=BW, BH=BH, LH=LH, x0=x0, x1=x1, ys=ys, yL=yL, by=by, cx=cx)

def planks(l, x0, y0, x1, y1, W, pitch=5, glow=None):
    l.rect(x0, y0, x1, y1, W['m'])
    for y in range(y0, y1 + 1):
        k = (y - y0) % pitch
        if k == pitch - 1: l.hline(x0, x1, y, W['s'] if glow is None else glow)
        elif k == 0: l.hline(x0, x1, y, W['l'])
    l.hline(x0, x1, y0, W['s'])                       # shadow under the band above

def lid_shape(g, dy=0):
    """The lid's rows: a low dome (rounded top corners)."""
    inset = [5, 3, 2, 1, 1]
    rows = []
    for y in range(g['yL'], g['ys']):
        k = y - g['yL']; i = inset[k] if k < len(inset) else 0
        rows.append((y + dy, g['x0'] + i, g['x1'] - i))
    return rows

def draw_lid(g, M, W, T, dy=0):
    lay = L(); rows = lid_shape(g, dy)
    x0, x1 = g['x0'], g['x1']; yL = g['yL'] + dy; ys = g['ys'] + dy
    for y, a, b in rows: lay.hline(a, b, y, W['m'])
    planks(lay, x0 + 3, yL + 4, x1 - 3, ys - 4, W, glow=T.get('plankglow'))
    for y, a, b in rows: pass
    # domed top band (3 rows), side bands, lip band
    for y, a, b in rows[:4]:
        k = y - yL
        lay.hline(a, b, y, M['l'] if k == 0 else M['m'] if k < 3 else M['s'])
    lay.set(rows[0][1] + 2, yL, M['h']); lay.set(rows[0][1] + 3, yL, M['h']); lay.set(rows[0][1] + 4, yL, M['h'])
    for y, a, b in rows[1:]:
        lay.hline(a, a + 2, y, M['m']); lay.set(a, y, M['l']); lay.hline(b - 2, b, y, M['m']); lay.set(b, y, M['s'])
    bevel(lay, x0, ys - 4, x1, ys - 1, M)
    # straps
    for sx in T['straps']:
        for y, a, b in rows:
            if y < ys - 4: lay.hline(sx, sx + 3, y, M['m']); lay.set(sx, y, M['l']); lay.set(sx + 3, y, M['s'])
        lay.set(sx, yL + 0 if rows[0][1] <= sx else yL + 1, M['h'])
    return lay

def draw_body(g, M, W, T, front=True):
    lay = L(); x0, x1, ys, by = g['x0'], g['x1'], g['ys'], g['by']
    lay.rect(x0, ys + 1, x1, by, W['m'])
    planks(lay, x0 + 3, ys + 5, x1 - 3, by - 5, W, glow=T.get('plankglow'))
    bevel(lay, x0, ys + 1, x1, ys + 4, M)                       # top rim band
    bevel(lay, x0, by - 4, x1, by, M)                           # base band
    for y in range(ys + 5, by - 4):
        lay.hline(x0, x0 + 2, y, M['m']); lay.set(x0, y, M['l']); lay.hline(x1 - 2, x1, y, M['m']); lay.set(x1, y, M['s'])
    for sx in T['straps']:
        for y in range(ys + 5, by - 4): lay.hline(sx, sx + 3, y, M['m']); lay.set(sx, y, M['l']); lay.set(sx + 3, y, M['s'])
    # corner caps (L-brackets) on the base corners
    if T['caps']:
        for (a, s) in ((x0, 1), (x1, -1)):
            for k in range(7):
                lay.set(a + s * k, by - 5, M['l'] if s > 0 else M['m']); lay.set(a + s * 3, by - 5 - k, M['l'])
                lay.set(a + s * 4, by - 5 - k, M['s'])
    # feet
    for fx in (x0 + 2, x1 - 6):
        lay.rect(fx, by + 1, fx + 4, by + 2, M['s']); lay.hline(fx, fx + 4, by + 1, M['m']); lay.set(fx, by + 1, M['l'])
    return lay

def lock(g, M, T, ramp):
    lay = L(); cx = g['cx']; ys = g['ys']
    w = T['lockw']; top = ys - 5 if not T.get('open') else ys + 2; bot = ys + T['lockh'] - (0 if not T.get('open') else 3)
    hw = w // 2
    pts = [(cx - hw, top), (cx + hw, top), (cx + hw, bot - hw + 1), (cx + 0.5, bot + 1), (cx - hw + 1, bot - hw + 1)]
    pts = [(cx - hw, top), (cx + hw + 1, top), (cx + hw + 1, bot - hw + 2), (cx + 0.5, bot + 1.5), (cx - hw, bot - hw + 2)]
    lay.poly(pts, M['m'])
    # bevel: left/top lit, right dark
    for (x, y) in list(lay.px):
        if (x - 1, y) not in lay.px: lay.set(x, y, M['l'])
        elif (x + 1, y) not in lay.px or (x, y + 1) not in lay.px: lay.set(x, y, M['s'])
        elif (x, y - 1) not in lay.px: lay.set(x, y, M['l'])
    lay.set(cx - hw, top, M['h']); lay.set(cx - hw + 1, top, M['h'])
    lay.outline()
    # keyhole (glows in the rung's colour from RARE up)
    kc = T.get('keyglow') or OUT
    ky = top + T['gemr'] * 2 + 5
    lay.disc(cx + 0.5, ky, 1.0, kc); lay.rect(cx, ky, cx + 1, ky + 3, kc)
    if T.get('keyglow'): lay.set(cx, ky - 1, WHITE)
    # the lock gem, in a gold collet
    gr = T['gemr']; gy = top + gr + 1
    if T.get('collet'):
        lay.disc(cx + 0.5, gy, gr + 2, OUT); lay.disc(cx + 0.5, gy, gr + 1.4, M['l'])
    cabochon(lay, cx + 0.5, gy, gr, ramp)
    return lay

def crest(g, M, T, ramp, dy=0):
    """The lid's centre ornament: from a stud (RARE) to a gold scallop fan breaking the top edge (EPIC+) holding the
    rung's gem, and at CALAMITY the kraken's pearl."""
    lv = T['crest']; cx = g['cx']; yL = g['yL'] + dy
    lay = L()
    if lv == 0: return lay
    if lv == 1:
        cabochon(lay, cx + 0.5, yL + 7, 2, ramp); return lay
    R = {2: 6, 3: 8, 4: 9, 5: 10}[lv]
    cy = yL + 4
    # scallop fan: ribs alternate l/m, a dark rib between; upper half-disc
    for y in range(int(cy - R), cy + 3):
        for x in range(int(cx - R - 1), int(cx + R + 2)):
            dx, dy2 = x - cx - 0.5, y - cy
            if dx * dx + dy2 * dy2 <= R * R + 0.3 and y <= cy + 2:
                ang = math.atan2(dy2, dx); k = int((ang + math.pi) / (math.pi / (5 + lv))) % 2
                lay.set(x, y, M['l'] if k == 0 else M['m'])
    # scalloped rim: notch every rib end
    for i in range(0, 2 * (5 + lv) + 1):
        ang = -math.pi + i * math.pi / (5 + lv)
        lay.set(cx + 0.5 + math.cos(ang) * R, cy + math.sin(ang) * R, None)
        x, y = cx + 0.5 + math.cos(ang) * (R + 0.2), cy + math.sin(ang) * (R + 0.2)
        lay.px.pop((int(round(x)), int(round(y))), None)
    lay.hline(cx - R + 1, cx + R, cy + 2, M['s'])
    lay.outline()
    gr = {2: 2, 3: 3, 4: 3, 5: 4}[lv]
    if T.get('pearlcrest'):
        cabochon(lay, cx + 0.5, cy - 1, gr + 1, GEMS['pearl'])
        lay.set(cx + 2, cy + 1, TEAL); lay.set(cx + 3, cy, TEAL)
    else:
        lay.disc(cx + 0.5, cy - 0.5, gr + 2, OUT); lay.disc(cx + 0.5, cy - 0.5, gr + 1.3, M['h'])
        cabochon(lay, cx + 0.5, cy - 0.5, gr, ramp)
    return lay

def studs(g, ramp, T, up=0):
    """Rarity-coloured gem studs: base corners (UNCOMMON+), lid corners (EPIC+), strap rivets (MYTHICAL+)."""
    lay = L(); x0, x1, ys, by, yL = g['x0'], g['x1'], g['ys'], g['by'], g['yL']
    n = T['studs']
    pts = []
    if n >= 1: pts += [(x0 + 1.5, by - 2), (x1 - 1.5, by - 2)]
    if n >= 2: pts += [(x0 + 1.5, ys + 2.5), (x1 - 1.5, ys + 2.5)]
    if n >= 3: pts += [(x0 + 3, yL + 3 - up), (x1 - 3, yL + 3 - up)]
    if n >= 4: pts += [(sx + 1.5, ys - 2.5 - up) for sx in T['straps']] + [(sx + 1.5, by - 2) for sx in T['straps']]
    if T.get('lipgems'):   # MYTHICAL+: a row of small gems set into the lid's lip band
        for x in range(x0 + 6, g['cx'] - T['lockw'] // 2 - 2, 5):
            if all(abs(x - (sx + 1.5)) > 3 for sx in T['straps']): pts += [(x, ys - 2.5 - up), (2 * g['cx'] - 1 - x, ys - 2.5 - up)]
    r = T.get('studr', 1)
    for x, y in pts:
        lay.disc(x, y, r + 1, OUT); lay.disc(x, y, r, ramp[1]); lay.set(x - 0.5 if r > 1 else x, y - 0.5 if r > 1 else y, ramp[2])
        if r == 1: lay.set(x + 0.5, y + 0.5, ramp[0])
    return lay

def seam(g, T, ramp, dy=0):
    """Light leaking from the lid seam in the rung's colour: a line, then a bloom above and below, then beams."""
    lay = L(); lv = T['seam']
    if lv == 0: return lay
    x0, x1, ys = g['x0'], g['x1'], g['ys']
    lay.hline(x0 + 1, x1 - 1, ys, ramp[1] if lv >= 2 else ramp[0])
    if lv >= 2: lay.hline(g['cx'] - g['BW'] // 4, g['cx'] + g['BW'] // 4, ys, ramp[2])
    if lv >= 3:
        lay.hline(x0 + 1, x1 - 1, ys, ramp[2]); lay.hline(x0 + 4, x1 - 4, ys, WHITE)
    return lay

def rays(g, T, ramp, cx, cy, R, n=12, top_only=True):
    """Stepped light wedges fanning out behind the chest (LEGENDARY+): 2 tones, hard edges, never a gradient."""
    lay = L(); lv = T['rays']
    if lv == 0: return lay
    for y in range(int(cy - R), int(cy + R) + 1):
        for x in range(int(cx - R), int(cx + R) + 1):
            dx, dy = x - cx + 0.5, y - cy + 0.5; d = math.hypot(dx, dy)
            if d > R or d < 4: continue
            if top_only and dy > 2: continue
            a = (math.atan2(dy, dx) + math.pi) / (2 * math.pi) * n
            frac = a - math.floor(a)
            wide = 0.30 if int(math.floor(a)) % 2 == 0 else 0.18
            if abs(frac - 0.5) < wide:
                lay.set(x, y, ramp[2] if (lv >= 2 and d < R * 0.42) else ramp[1] if d < R * 0.68 else ramp[0])
    return lay

# rung table: everything that grows as the chest climbs
def rung(i):
    T = dict(
        BW=[52, 54, 54, 56, 56, 58, 58][i],
        M=[IRON, BRASS, GOLD, GOLD, GOLD, GOLD, GOLD][i],
        W=TEALW if i < 6 else NAVYW,
        gemr=[2, 2, 3, 3, 4, 4, 5][i], collet=i >= 3,
        crest=[0, 0, 1, 2, 3, 4, 5][i], pearlcrest=i >= 6,
        studs=[0, 1, 1, 3, 3, 4, 4][i], studr=[1, 1, 1, 1, 1, 1, 2][i],
        seam=[0, 1, 2, 3, 3, 3, 3][i], keyglow=None if i < 2 else rar_ramp(i)[2],
        reach=[0, 0.22, 0.42, 0.62, 0.80, 1.0, 1.0][i], rings=[0, 0, 0, 0, 1, 2, 2][i],
        rays=[0, 0, 0, 0, 1, 2, 3][i], sparkles=[0, 0, 0, 1, 2, 3, 4][i], caps=i >= 2, lipgems=i >= 5, spill=[0, 0, 0, 0, 1, 2, 2][i],
        A=ARM if i < 6 else ARM7, foam=i == 6, hero='pearl' if i < 6 else 'heart', gem2=GEMS['sapph'] if i < 6 else GEMS['ruby'],
        glow=(hx('0f7c86'), TEAL) if i < 6 else (NAVY, hx('0f7c86')), plankglow=hx('19d3c5') if i == 6 else None,
    )
    if i == 6: T['plankglow'] = TEAL
    return T

def straps_for(g): q = g['BW'] // 4; return [g['x0'] + q - 3, g['x1'] - q]

def chest_T(T, ramp, opened=False, W=112, H=112):
    M = T['M']; T = dict(T); T['open'] = opened
    cx, by = W // 2, H - 12
    g = geom(T['BW'], cx, by); T['straps'] = straps_for(g)
    T['lockw'] = 12 + 2 * (T['gemr'] - 2); T['lockh'] = 13 + T['gemr']
    S = Stack(W, H)
    up = T.get('up', 13) if opened else 0                            # the lid floats this far up when open
    if T['foam']: fb, ff = foam(g, up); S.add(fb)
    if T['rays']:
        S.add(rays(g, T, ramp, cx, g['yL'] - up + 6, T.get('rayR', 25 + 2 * (T['rays'] - 1)), n=12 + 2 * (T['rays'] - 1)))
    if T['reach'] > 0:
        la = arm(g['x0'], by, g['BH'] + g['LH'] + up, T['reach'], T['A'], rings=T['rings'])
        lb = mirror_layer(la, cx)
        # the arms come up from BEHIND the chest, but their tips grip OVER the lid's top corners (in front)
        hide = lambda p: g['x0'] - 1 <= p[0] <= g['x1'] + 1 and p[1] > g['yL'] - up + 7
        front_arms = L(); front_arms.px = {p: c for lay in (la, lb) for p, c in lay.px.items() if not hide(p)}
        S.add(la); S.add(lb)
    if opened: interior(S, g, T, up)
    S.add(draw_lid(g, M, T['W'], T, -up).outline())
    S.add(crest(g, M, T, ramp, -up))
    if T['reach'] > 0: S.add(front_arms)
    if opened: hoard(S, g, T, ramp, up)
    S.add(draw_body(g, M, T['W'], T).outline())
    if not opened: S.add(seam(g, T, ramp))
    S.add(studs(g, ramp, T, up))
    if not opened: spill(S, g, T)
    S.add(lock(g, M, T, ramp))
    if opened: drape(S, g, T)
    if T['foam']: S.add(ff)
    fx = L()
    spots = T.get('spots') or [(g['x1'] + 3, g['yL'] - 2), (g['x0'] - 2, g['ys'] + 6), (g['cx'] - 14, g['yL'] - 7), (g['x1'] - 4, g['by'] - 8)]
    for k in range(T['sparkles']):
        x, y = spots[k]; sparkle(fx, x, y - (up if k in (0, 2) else 0), 2 if k % 2 == 0 else 1, WHITE, ramp[2])
    S.add(fx)
    return S

def chest(i, opened=False): return chest_T(rung(i), rar_ramp(i), opened)

def foam(g, up=0):
    """CALAMITY = the sea breaking: the chest stands in surf (a foam-scalloped waterline across its foot), the sea
    splashes up its sides in two arcs of spray, and foam beads ride the teal light above. Returns (behind, front)."""
    x0, x1, by, cx, yL = g['x0'], g['x1'], g['by'], g['cx'], g['yL'] - up
    DEEP = hx('0f7c86')
    back = L()
    for (dx, dy, r) in [(-16, -9, 1.2), (15, -11, 1.2), (-7, -17, 0.8), (8, -19, 1.0), (-24, -3, 0.8), (23, -4, 0.8)]:
        back.disc(cx - 0.5 + dx, yL + dy, r + 1, OUT)
    for (dx, dy, r) in [(-16, -9, 1.2), (15, -11, 1.2), (-7, -17, 0.8), (8, -19, 1.0), (-24, -3, 0.8), (23, -4, 0.8)]:
        back.disc(cx - 0.5 + dx, yL + dy, r, FOAM)
    half = L()
    yw = by - 1                                   # water surface row (laps over the base band)
    for x in range(x0 - 8, cx + 1):
        k = (x - (x0 - 8)) % 6
        crest = yw - (1 if k in (1, 2, 3) else 0) - (1 if k == 2 else 0)
        for y in range(crest, by + 4):
            d = y - crest
            half.set(x, y, FOAM if d == 0 else TEAL if d < 2 else DEEP if y < by + 2 else NAVY)
        if k == 2: half.set(x - 1, crest, FOAM); half.set(x + 1, crest, FOAM)
    # splash: a rising arc of spray off each side, bigger beads low, smaller high
    for (dx, dy, r) in [(-11, -4, 2.0), (-12, -9, 1.6), (-13, -14, 1.2), (-12, -19, 0.9), (-9, -3, 1.4)]:
        half.disc(x0 + dx + 5, yw + dy, r, FOAM if r < 1.5 else TEAL)
        if r >= 1.5: half.disc(x0 + dx + 4.6, yw + dy - 0.5, r - 0.8, FOAM)
    half.outline()
    half.mirror(cx)
    return back, half

# ---------------------------------------------------------------- treasure (open)
def interior(S, g, T, up):
    """The chest's dark mouth: near-black back wall between the raised lid and the rim, so the treasure pops."""
    x0, x1, ys = g['x0'], g['x1'], g['ys']
    inner = L()
    inner.rect(x0 + 1, ys - up - 3, x1 - 1, ys + 3, T['W']['d'])
    inner.outline(); S.add(inner)

def hoard(S, g, T, ramp, up):
    """FEW, BIG pieces that FILL the mouth and bulge over the lid's lip: a hero on the centre axis, a big cut ruby, a
    second jewel, a tall silver goblet and a silver trident (silver/white against the gold), big coins in clusters, a
    gold bed under them; dark shows only in pockets at the top corners."""
    x0, x1, ys, cx = g['x0'], g['x1'], g['ys'], g['cx']; rim = ys + 1
    hero = T.get('hero', 'pearl')
    hy = rim - 13
    # gold bed: a full mound (its crest reaches the lid's lip at the middle)
    bed = L()
    def mound(x):
        t = abs(x - cx + 0.5) / (g['BW'] / 2 - 1)
        return int(round(rim - 10 + 7 * t ** 1.6))
    for x in range(x0 + 1, x1):
        for y in range(mound(x), rim + 3): bed.set(x, y, GOLD['m'])
        bed.set(x, mound(x), GOLD['l'])
    for x in range(x0 + 4, x1 - 3, 8): bed.set(x, mound(x), GOLD['h']); bed.set(x + 1, mound(x) + 2, GOLD['s']); bed.set(x + 2, mound(x) + 2, GOLD['s'])
    bed.outline(); S.add(bed)
    # silver trident: leans out of the hoard on the right and breaks the lid line
    tr = L(); tx, ty = cx + 14, rim - 6
    for k in range(0, 20):
        x, y = tx + k * 0.3, ty - k
        tr.set(x, y, SILV['l']); tr.set(x + 1, y, SILV['s'])
    hx0, hy0 = int(round(tx + 6)), ty - 20
    tr.rect(hx0 - 5, hy0, hx0 + 6, hy0 + 1, SILV['m']); tr.hline(hx0 - 5, hx0 + 6, hy0, SILV['l']); tr.hline(hx0 - 4, hx0 + 6, hy0 + 1, SILV['s'])
    for p in (hx0 - 5, hx0, hx0 + 5):
        tr.rect(p, hy0 - 6, p + 1, hy0 - 1, SILV['m']); tr.vline(p, hy0 - 6, hy0 - 1, SILV['l'])
        tr.set(p, hy0 - 7, WHITE); tr.set(p + 1, hy0 - 7, SILV['l'])
    tr.set(hx0 - 6, hy0 - 4, SILV['l']); tr.set(hx0 + 7, hy0 - 4, SILV['s']); tr.set(hx0 - 6, hy0 - 3, SILV['m']); tr.set(hx0 + 7, hy0 - 3, SILV['s'])
    tr.outline(); S.add(tr)
    # silver goblet, left, standing tall
    gob = L(); gx, gyb = cx - 17, rim - 5
    gob.rect(gx - 4, gyb - 1, gx + 4, gyb, SILV['s']); gob.hline(gx - 4, gx + 3, gyb - 1, SILV['m'])
    gob.rect(gx - 1, gyb - 5, gx + 1, gyb - 2, SILV['m']); gob.vline(gx - 1, gyb - 5, gyb - 2, SILV['l'])
    cup = [(gx - 6, gyb - 17), (gx + 7, gyb - 17), (gx + 6, gyb - 10), (gx + 3, gyb - 6), (gx - 2, gyb - 6), (gx - 5, gyb - 10)]
    gob.poly(cup, SILV['m'])
    gob.poly([(gx - 6, gyb - 17), (gx - 2, gyb - 17), (gx - 2, gyb - 6), (gx - 5, gyb - 10)], SILV['l'])
    gob.poly([(gx + 3, gyb - 17), (gx + 7, gyb - 17), (gx + 6, gyb - 10), (gx + 3, gyb - 6)], SILV['s'])
    gob.hline(gx - 6, gx + 6, gyb - 17, WHITE); gob.hline(gx - 5, gx + 6, gyb - 16, SILV['s'])
    gob.outline()
    cabochon(gob, gx + 0.5, gyb - 12, 1.6, T['gem2'])
    S.add(gob)
    # big coins: clusters at the flanks, some sliding over the rim
    cl = L()
    for (x, y, r, Mc) in [(x0 + 5, rim - 4, 3.2, GOLD), (x0 + 10, rim - 2, 3.2, SILV), (x1 - 5, rim - 4, 3.2, SILV),
                          (x1 - 10, rim - 3, 3.2, GOLD), (cx - 6, rim - 3, 3.4, GOLD), (cx + 6, rim - 3, 3.4, SILV),
                          (x0 + 3, rim + 3, 3, GOLD), (x1 - 2, rim + 4, 3, GOLD)]:
        coin(cl, x, y, r, Mc)
    S.add(cl)
    hl = L()
    if hero == 'pearl':
        hl.disc(cx - 0.5, hy, 9.2, T['glow'][1]); hl.disc(cx - 0.5, hy, 8.2, OUT)
        cabochon(hl, cx - 0.5, hy, 7, GEMS['pearl'], ring=False)
        hl.set(cx + 3, hy + 5, TEAL); hl.set(cx + 4, hy + 4, TEAL); hl.set(cx + 5, hy + 3, TEAL)
    else:   # the heart of the sea: a huge teal brilliant
        cutgem(hl, cx - 0.5, hy - 1, 7, (hx('0f7c86'), TEAL, FOAM))
    S.add(hl)
    big = L()
    cabochon(big, cx + 0.5, rim - 3, 2.6, GEMS['emer'])
    cutgem(big, cx - 10, rim - 6, 5, GEMS['ruby'])
    cutgem(big, cx + 10, rim - 5, 4, T['gem2'])
    S.add(big)
    sp = L(); sparkle(sp, cx - 5, hy - 5, 2, WHITE); sparkle(sp, cx - 12, rim - 13, 1, WHITE); S.add(sp)

def spill(S, g, T):
    """CLOSED but overstuffed: treasure caught in the shut lid. 1 = a pearl strand hangs from the seam (left of the lock);
    2 = + gold coins pinched in the seam on the right and a pearl tail."""
    lv = T.get('spill', 0)
    if not lv: return
    x0, x1, ys, cx = g['x0'], g['x1'], g['ys'], g['cx']
    lay = L()
    a0, a1 = x0 + 7, cx - T['lockw'] // 2 - 3
    beads = []
    for x in range(a0, a1 + 1, 3):
        t = (x - a0) / max(1, a1 - a0); beads.append((x, ys + 1 + round(7 * math.sin(t * math.pi))))
    beads += [(a0 - 1, ys + 4), (a0 - 1, ys + 7)]                 # a loose tail
    for x, y in beads: lay.disc(x, y, 1.6, OUT)
    for x, y in beads: lay.disc(x, y, 1.0, SILV['l']); lay.set(x - 1, y - 1, WHITE); lay.set(x + 1, y + 1, SILV['m'])
    S.add(lay)
    if lv >= 2:
        cl = L()
        for (x, y, r, Mc) in [(x1 - 8, ys, 2.6, GOLD), (x1 - 13, ys - 1, 3.2, SILV)]: coin(cl, x, y, r, Mc)
        S.add(cl)

def drape(S, g, T):
    """Pearl strands slung over the front rim either side of the lock: the treasure spills OUT of the box."""
    x0, x1, ys, cx = g['x0'], g['x1'], g['ys'], g['cx']; rim = ys + 1
    lay = L(); hw = T['lockw'] // 2 + 2
    beads = []
    a0, a1 = x0 + 4, cx - hw - 1
    for x in range(a0, a1 + 1, 3):
        t = (x - a0) / max(1, a1 - a0); beads.append((x, rim + 2 + round(6 * math.sin(t * math.pi))))
    beads += [(2 * cx - 1 - x, y) for (x, y) in beads]
    for x, y in beads: lay.disc(x, y, 1.6, OUT)
    for x, y in beads: lay.disc(x, y, 1.0, SILV['l']); lay.set(x - 1, y - 1, WHITE); lay.set(x + 1, y + 1, SILV['m'])
    lay.set(a0 + 1, rim + 9, SILV['l']); lay.set(a0 + 1, rim + 10, OUT)
    S.add(lay)

def c1_T():
    """c1, THE KRAKEN'S CHEST in its own colours (no rarity): ruby-eyed, gold on abyss teal, purple arms awake."""
    T = rung(5); T.update(rays=0, sparkles=3, studs=3, studr=1, seam=0, spill=2, keyglow=None, hero='pearl', gem2=GEMS['aqua'],
                          glow=(hx('0f7c86'), TEAL))
    return T, (GEMS['ruby'][0], GEMS['ruby'][1], GEMS['ruby'][2])

# ---------------------------------------------------------------- c2: THE KRAKEN'S GRIP (bolder alternative)
def crown(l, cx, by_, M=SILV, gem=None):
    """A silver crown, frontal: a band with three spikes tipped by pearls, a gem in the band."""
    gem = gem or GEMS['aqua']
    w = 8
    pts = [(cx - w, by_), (cx - w, by_ - 8), (cx - w + 3, by_ - 4), (cx, by_ - 10), (cx + 4, by_ - 4), (cx + w + 1, by_ - 8), (cx + w + 1, by_)]
    o = L(); o.poly(pts, M['m']); o.rect(cx - w, by_ - 3, cx + w, by_, M['m']); o.outline(); l.px.update(o.px)
    l.poly([(cx - w, by_ - 8), (cx - w + 3, by_ - 4), (cx - w + 3, by_ - 3), (cx - w, by_ - 3)], M['l'])
    l.hline(cx - w, cx + w, by_ - 3, M['l']); l.hline(cx - w, cx + w, by_, M['s']); l.vline(cx + w, by_ - 7, by_, M['s'])
    for (px_, py_) in [(cx - w + 0.5, by_ - 9), (cx + 0.5, by_ - 11), (cx + w + 0.5, by_ - 9)]:
        cabochon(l, px_, py_, 1.4, GEMS['pearl'])
    cabochon(l, cx + 0.5, by_ - 2, 1.6, gem)

def c2(opened):
    T, rr = c1_T(); T = dict(T); T['BW'] = 60; T['reach'] = 0; T['crest'] = 3; T['sparkles'] = 0; T['open'] = opened
    W, H = 112, 120; cx, by = W // 2, H - 12
    g = geom(T['BW'], cx, by); T['straps'] = straps_for(g); M = T['M']
    T['lockw'] = 12 + 2 * (T['gemr'] - 2); T['lockh'] = 13 + T['gemr']
    x0, x1, ys, yL = g['x0'], g['x1'], g['ys'], g['yL']
    S = Stack(W, H)
    up = 13 if opened else 0
    if not opened:
        # the arms come from behind the base, climb the sides, roll over the lid's top corners and cross its face
        # to grip the lock: the kraken holds its chest SHUT
        P = [(x0 + 5, ys + 8), (x0 - 2, ys + 1), (x0 - 4.5, yL + 8), (x0 - 2.5, yL - 1), (x0 + 3, yL - 5), (x0 + 10, yL - 4),
             (x0 + 15, yL + 1), (x0 + 19, yL + 8), (cx - 9, ys - 6), (cx - 6.5, ys - 2), (cx - 7, ys + 1), (cx - 9.5, ys + 0.5), (cx - 9.5, ys - 2)]
        la = arm(0, 0, 46, 1.0, ARM, P=P, absolute=True, r0=4.4)
    else:
        P = [(x0 + 5, ys + 8), (x0 - 2, ys + 1), (x0 - 5, ys - 12), (x0 - 5.5, ys - 26), (x0 - 4, ys - 38), (x0, ys - 46),
             (x0 + 5, ys - 49), (x0 + 9.5, ys - 47), (x0 + 10, ys - 42.5), (x0 + 7, ys - 41), (x0 + 5.5, ys - 43.5)]
        la = arm(0, 0, 46, 1.0, ARM, P=P, absolute=True, r0=4.4)
    lb = mirror_layer(la, cx)
    hide = lambda p: x0 - 1 <= p[0] <= x1 + 1 and p[1] > (ys + 2 if not opened else yL - up + 6)
    front = L(); front.px = {p: c for lay in (la, lb) for p, c in lay.px.items() if not hide(p)}
    S.add(la); S.add(lb)
    if opened: interior(S, g, T, up)
    S.add(draw_lid(g, M, T['W'], T, -up).outline())
    S.add(crest(g, M, T, rr, -up))
    if not opened: S.add(front)
    if opened:
        S.add(front)
        T2 = dict(T); hoard(S, g, T2, rr, up)
    S.add(draw_body(g, M, T['W'], T).outline())
    S.add(studs(g, rr, T, up))
    S.add(lock(g, M, T, rr))
    if opened:
        drape(S, g, T)
        held = L()
        # each arm presents a prize above the chest: a great ruby (left) and a silver crown (right)
        cutgem(held, x0 + 6, ys - 55, 6, GEMS['ruby'])
        crown(held, x1 - 7, ys - 50)
        sparkle(held, x0 + 0, ys - 62, 2); sparkle(held, x1 + 1, ys - 64, 2); sparkle(held, cx, ys - 40, 1)
        S.add(held)
    else:
        fx = L(); sparkle(fx, x1 + 2, yL - 4, 2); sparkle(fx, x0 - 1, ys + 8, 1); S.add(fx)
    return S

def strip(scale=4):
    """ladder-strip.png: the 7 closed rungs side by side, bottoms aligned, one integer scale, labelled."""
    ims = [Image.open(os.path.join(HERE, 'ladder-%d.png' % k)) for k in range(1, 8)]
    pad = 20; Hh = max(i.height for i in ims) * scale
    Wd = pad + sum(i.width * scale + pad for i in ims)
    out = Image.new('RGBA', (Wd, Hh + 60), (26, 22, 40, 255)); d = ImageDraw.Draw(out); x = pad
    for k, im in enumerate(ims):
        b = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
        out.alpha_composite(b, (x, 16 + Hh - b.height))
        name, col = RAR[k]
        if k == 6: col = '#19D3C5'
        d.rectangle([x, Hh + 26, x + 10, Hh + 36], fill=col)
        d.text((x + 16, Hh + 26), '%d %s  %dx%d px' % (k + 1, name, im.width, im.height), fill=(235, 235, 235))
        x += b.width + pad
    out.save(os.path.join(HERE, 'ladder-strip.png')); print('ladder-strip.png', out.size)

if __name__ == '__main__':
    T, rr = c1_T()
    chest_T(T, rr).save('c1-closed.png'); chest_T(T, rr, True).save('c1-open.png')
    c2(False).save('c2-closed.png'); c2(True).save('c2-open.png')
    for i in range(7):
        chest(i).save('ladder-%d.png' % (i + 1))
    chest(6, True).save('ladder-open-7.png')
    strip()

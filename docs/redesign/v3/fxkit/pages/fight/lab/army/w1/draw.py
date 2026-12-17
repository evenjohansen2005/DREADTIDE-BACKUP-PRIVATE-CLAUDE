# w1 WEAPONS: seven pirate weapons, one per rarity, code-drawn pixel by pixel (no image AI). Opus 5.5, army weapon artist w1, 2026-12-16.
# Run: python3 draw.py  -> weapons/<tier>.png (1 px per art px), weapons/<tier>-fill.png (the temper mask: grey = fill order 1..255, alpha 0 = never filled),
#                          weapons/meta.json (grip pixel, length grip->tip), plus the variants (mythical-b, calamity-b ...).
# Every weapon is drawn TIP UP, the hand's grip pixel at (gx, gy). Light from the upper left. 1 px dark outline added last.
import math, json, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'weapons')
INK = (20, 12, 28)

def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def ramp(*hs): return [hx(h) for h in hs]

# hue-shifted ramps (dark -> light): shadows lean purple/blue, lights lean warm
R = {
    'steel':  ramp('#262838', '#454B62', '#737C96', '#A6B0C4', '#C8D0DC', '#EEF2F6'),   # COMMON's colour is steel's 4th step
    'iron':   ramp('#1E1C28', '#363444', '#58566A', '#7E7C90'),
    'rust':   ramp('#3A1C1A', '#6A3424', '#985034', '#B8743E'),
    'wood':   ramp('#2A1612', '#4E2C1C', '#7A4828', '#A26A3A', '#C48C54'),
    'dwood':  ramp('#1C1018', '#34202A', '#503238', '#6E4A48'),
    'wrap':   ramp('#24141E', '#40242C', '#62383A', '#86564A'),
    'rope':   ramp('#3A2A1C', '#6A5034', '#9C7E52', '#C8AA74', '#E8D29C'),
    'brass':  ramp('#3A2208', '#7A4A10', '#B47A1C', '#E0AE3A', '#FFE08A'),
    'gold':   ramp('#4A2606', '#94540C', '#D89018', '#FFD23C', '#FFF2A8', '#FFFCE8'),
    'green':  ramp('#0E3426', '#1C6A3E', '#30A452', '#5CE06A', '#B4FFB0', '#EAFFE4'),
    'blue':   ramp('#0C1E44', '#163C84', '#2468C8', '#4AA0FF', '#A8DCFF', '#E8F6FF'),
    'bsteel': ramp('#1A2238', '#2C3E62', '#4A6690', '#7A9CC4', '#B4CCE8', '#E4F0FC'),   # blued steel (RARE)
    'purple': ramp('#1E0C3A', '#3E1A74', '#6E2EBC', '#B060FF', '#DCB4FF', '#F6EAFF'),
    'diron':  ramp('#140E24', '#261E3E', '#3E345C', '#5E5480', '#8478A6'),          # drowned iron (EPIC)
    'chain':  ramp('#18141E', '#302A3A', '#4E4858', '#76707E'),
    'bone':   ramp('#2E1420', '#5E2E38', '#9A6A62', '#CCAA90', '#ECDCC2', '#FFF6E8'),   # fang ivory, shadows toward blood
    'red':    ramp('#3A0618', '#7A0E2E', '#C81E4A', '#FF2E63', '#FF9AB4', '#FFE4EC'),
    'abyss':  ramp('#10060E', '#200A18', '#341026', '#4E1836', '#6C2448', '#90385E'),  # the dark fang (MYTHICAL)
    'flesh':  ramp('#1E0818', '#3E1028', '#6A1C3A', '#A0304E', '#D2587A'),            # tentacle / eye socket
    'navy':   ramp('#04060F', '#0B1026', '#14204A', '#1E3468', '#2C4C88', '#46709E'),
    'teal':   ramp('#063A40', '#0A7A78', '#19D3C5', '#7AF2E6', '#C8FFF8'),
    'foam':   ramp('#7AB8C0', '#B4E4E6', '#E8FFF9', '#FFFFFF'),
    'ink':    [INK],
    'black':  ramp('#0A0610'),
}

class Spr:
    def __init__(s, name, W, H, gx, gy):
        s.name, s.W, s.H, s.gx, s.gy = name, W, H, gx, gy
        s.mat = {}      # (x,y) -> material
        s.tone = {}     # (x,y) -> ramp index (None = auto bevel)
        s.mask = {}     # (x,y) -> fill order (float, larger = later)
    # ---- primitives (pixel centres) ----
    def put(s, x, y, m, t=None):
        x, y = int(x), int(y)
        if 0 <= x < s.W and 0 <= y < s.H:
            s.mat[(x, y)] = m; s.tone[(x, y)] = t
    def erase(s, x, y):
        s.mat.pop((x, y), None); s.tone.pop((x, y), None); s.mask.pop((x, y), None)
    def fill(s, f, m, t=None, box=None):
        x0, y0, x1, y1 = box or (0, 0, s.W, s.H)
        for y in range(max(0, y0), min(s.H, y1)):
            for x in range(max(0, x0), min(s.W, x1)):
                r = f(x + 0.5, y + 0.5)
                if r: s.put(x, y, m, t if r is True else r)
    def poly(s, pts, m, t=None):
        def inside(px, py):
            c = False; n = len(pts)
            for i in range(n):
                ax, ay = pts[i]; bx, by = pts[(i + 1) % n]
                if (ay > py) != (by > py) and px < ax + (py - ay) / (by - ay) * (bx - ax): c = not c
            return c
        s.fill(inside, m, t)
    def disc(s, cx, cy, r, m, t=None):
        s.fill(lambda x, y: (x - cx) ** 2 + (y - cy) ** 2 <= r * r, m, t)
    def ring(s, cx, cy, r0, r1, m, t=None):
        s.fill(lambda x, y: r0 * r0 <= (x - cx) ** 2 + (y - cy) ** 2 <= r1 * r1, m, t)
    def line(s, x0, y0, x1, y1, m, t=None):
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))
        dx, dy = abs(x1 - x0), -abs(y1 - y0); sx = 1 if x0 < x1 else -1; sy = 1 if y0 < y1 else -1; e = dx + dy
        while True:
            s.put(x0, y0, m, t)
            if x0 == x1 and y0 == y1: break
            e2 = 2 * e
            if e2 >= dy: e += dy; x0 += sx
            if e2 <= dx: e += dx; y0 += sy
    def path(s, pts, m, t=None):
        for i in range(len(pts) - 1): s.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], m, t)
    # ---- mask ----
    def mark(s, mats=None, where=None, order=None):
        for (x, y), m in list(s.mat.items()):
            if mats and m not in mats: continue
            if where and not where(x, y): continue
            s.mask[(x, y)] = order(x, y) if order else (s.gy - y)
    # ---- shading: auto bevel for pixels with no explicit tone ----
    def shade(s, base=None):
        out = {}
        for (x, y), m in s.mat.items():
            t = s.tone[(x, y)]
            if t is None:
                rp = R[m]; b = (base or {}).get(m, len(rp) // 2)
                same = lambda a, c: s.mat.get((a, c)) == m
                lit = (not same(x - 1, y)) or (not same(x, y - 1))
                dark = (not same(x + 1, y)) or (not same(x, y + 1))
                t = b + (1 if lit and not dark else -1 if dark and not lit else 0)
            rp = R[m]; t = max(0, min(len(rp) - 1, t))
            out[(x, y)] = rp[t]
        return out
    def render(s, base=None):
        col = s.shade(base)
        im = Image.new('RGBA', (s.W, s.H), (0, 0, 0, 0)); P = im.load()
        for (x, y), c in col.items(): P[x, y] = c + (255,)
        # 1 px dark outline (4-neighbour)
        for y in range(s.H):
            for x in range(s.W):
                if (x, y) in col: continue
                if any((x + a, y + b) in col for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): P[x, y] = INK + (255,)
        # the fill mask: grey = order (1..255), normalised over the mask
        mk = Image.new('RGBA', (s.W, s.H), (0, 0, 0, 0)); M = mk.load()
        if s.mask:
            lo, hi = min(s.mask.values()), max(s.mask.values())
            for (x, y), o in s.mask.items():
                v = 1 + int(round(254 * (o - lo) / max(1e-6, hi - lo))); M[x, y] = (v, v, v, 255)
        # tip = the highest pixel; length = grip -> farthest pixel along "up"
        top = min(y for (x, y) in col) - 1
        return im, mk, {'gx': s.gx, 'gy': s.gy, 'len': s.gy - top, 'w': s.W, 'h': s.H}

def bevel(s, mat, x0, y0, x1, y1, base, lo=None, hi=None, grad=None):
    """hand-style shading for a flat region: top/left rim lit (+1/+2), bottom/right rim dark (-1/-2), optional gradient grad(x,y)->int."""
    rp = R[mat]; hi = len(rp) - 1 if hi is None else hi; lo = 0 if lo is None else lo
    for (x, y), m in list(s.mat.items()):
        if m != mat or not (x0 <= x <= x1 and y0 <= y <= y1): continue
        if s.tone[(x, y)] is not None: continue
        t = base + (grad(x, y) if grad else 0)
        if s.mat.get((x - 1, y)) != mat or s.mat.get((x, y - 1)) != mat: t += 1
        if s.mat.get((x - 1, y - 1)) != mat and s.mat.get((x - 1, y)) != mat: t += 1
        if s.mat.get((x + 1, y)) != mat or s.mat.get((x, y + 1)) != mat: t -= 1
        if s.mat.get((x + 1, y + 1)) != mat and s.mat.get((x, y + 1)) != mat: t -= 1
        s.tone[(x, y)] = max(lo, min(hi, t))

def sm(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)

# ======================================================================= COMMON: THE BILGE CUTLASS
# a sailor's worn cutlass: one curved blade, a plain iron shell guard and knuckle bow, a cord-wrapped wooden grip. Nicks in the edge, rust on the spine.
def common():
    s = Spr('common', 22, 62, 9, 54); cx, gy = 9.5, 54
    B0, B1 = gy - 5, gy - 47          # blade base row, tip row
    def blade(x, y):
        u = (B0 - y) / (B0 - B1)
        if u < 0 or u > 1: return False
        c = cx + 3.2 * u * u
        hw = 2.1 + 0.55 * math.sin(math.pi * min(1, u / 0.85))
        l, r = c - hw, c + hw
        if u > 0.80:   # the clip point: the edge sweeps up to meet the spine
            k = (u - 0.80) / 0.20; l = l + (r - l) * k ** 0.8
        return l <= x <= r
    s.fill(blade, 'steel')
    # tone by position across the row: edge (left) bright, body, spine (right) dark
    for y in range(s.H):
        xs = sorted(x for (x, yy), m in s.mat.items() if yy == y and m == 'steel')
        for i, x in enumerate(xs):
            n = len(xs); t = 5 if i == 0 else 4 if i == 1 and n > 3 else 1 if i == n - 1 else 3 if i < n / 2 else 2
            s.tone[(x, y)] = t
    for (nx, ny) in ((s.gx - 1, gy - 19), (s.gx - 1, gy - 20), (s.gx, gy - 33)):   # nicks in the edge
        xs = sorted(x for (x, yy) in s.mat if yy == ny)
        if xs: s.erase(xs[0], ny)
    for y in range(B1 + 6, B0, 1):   # rust creeping along the spine
        xs = sorted(x for (x, yy) in s.mat if yy == y)
        h = (y * 7919) % 13
        if xs and h < 3: s.put(xs[-1], y, 'rust', 1 + h % 2)
        if xs and h == 5 and len(xs) > 3: s.put(xs[-2], y, 'rust', 2)
    s.mark({'steel', 'rust'})
    # shell guard: a curved iron bar, the left quillon curls down into the knuckle bow
    s.fill(lambda x, y: gy - 6 <= y <= gy - 4 and 5 <= x <= 15 and not (x >= 14.5 and y < gy - 5), 'iron')
    s.put(15, gy - 4, 'iron'); s.put(16, gy - 5, 'iron')   # right quillon tip turns up
    s.path([(5, gy - 4), (4, gy - 2), (4, gy + 2), (5, gy + 4), (7, gy + 5)], 'iron', 1)   # the knuckle bow
    # grip: wood with a cord wrap
    for y in range(gy - 3, gy + 4):
        for x in range(8, 11):
            s.put(x, y, 'wood', (3 if x == 8 else 2 if x == 9 else 1) - (1 if (x + y) % 3 == 0 else 0))
    s.fill(lambda x, y: gy + 4 <= y <= gy + 5 and 7.5 <= x <= 11.5, 'iron')
    s.put(9, gy + 6, 'iron', 1)
    return s

# ======================================================================= UNCOMMON: THE BOARDING AXE
# a long-hafted boarding axe: bearded head with a sea-glass green edge, a back spike, iron langets down the haft (the temper climbs them), green rope grip.
def uncommon():
    s = Spr('uncommon', 26, 64, 14, 55); cx, gy = 14, 55
    # haft
    for y in range(gy - 44, gy + 7):
        for x in range(cx - 1, cx + 2):
            s.put(x, y, 'wood', 3 if x == cx - 1 else 2 if x == cx else 1)
    for y in range(gy - 44, gy + 7, 5):   # grain
        s.put(cx, y, 'wood', 1)
    # green rope grip
    for y in range(gy - 4, gy + 5):
        for x in range(cx - 1, cx + 2):
            s.put(x, y, 'green', (2 if (x + y) % 2 else 1) + (1 if x == cx - 1 else 0))
    s.fill(lambda x, y: gy + 6 <= y <= gy + 8 and cx - 1.5 <= x <= cx + 2.5, 'iron')   # butt cap
    s.put(cx, gy + 9, 'iron', 1)
    # langets: steel strips down both sides of the haft, riveted
    for y in range(gy - 34, gy - 8):
        s.put(cx - 1, y, 'steel', 4); s.put(cx + 1, y, 'steel', 2)
    for y in range(gy - 32, gy - 8, 6): s.put(cx, y, 'brass', 3)
    s.fill(lambda x, y: gy - 9 <= y <= gy - 8 and cx - 2 <= x <= cx + 3, 'steel', 2)   # the langets' foot collar
    # the head: socket + bearded blade on the left
    s.fill(lambda x, y: gy - 45 <= y <= gy - 33 and cx - 2 <= x <= cx + 3, 'steel')
    head = [(cx - 1.5, gy - 44), (cx - 6, gy - 46.5), (cx - 10.5, gy - 46), (cx - 12.5, gy - 42), (cx - 12.8, gy - 37),
            (cx - 11.6, gy - 31.5), (cx - 9.5, gy - 27), (cx - 7.5, gy - 29.5), (cx - 4, gy - 33), (cx - 1.5, gy - 34)]
    s.poly(head, 'steel')
    # back spike and top spike
    s.poly([(cx + 2, gy - 43), (cx + 9.5, gy - 40.5), (cx + 2, gy - 37.5)], 'steel')
    s.poly([(cx - 1.2, gy - 45), (cx + 0.5, gy - 50.5), (cx + 2.2, gy - 45)], 'steel')
    # tones on the head: bevel, then the sea-glass edge (left 2 px of every row of the bit)
    for y in range(gy - 48, gy - 26):
        xs = sorted(x for (x, yy), m in s.mat.items() if yy == y and m == 'steel' and x < cx - 2)
        for i, x in enumerate(xs):
            s.tone[(x, y)] = None
            if i == 0: s.put(x, y, 'green', 5 if y < gy - 40 else 4)
            elif i == 1: s.put(x, y, 'green', 3)
            elif i == 2: s.put(x, y, 'green', 2)
    for y in range(gy - 45, gy - 33): s.put(cx - 2, y, 'steel', 1)          # the seam between bit and socket
    for y in range(gy - 44, gy - 34, 3): s.put(cx, y, 'brass', 3)          # the socket's rivets
    bevel(s, 'steel', cx - 13, gy - 51, cx + 10, gy - 27, 3, lo=1, hi=5, grad=lambda x, y: -1 if y > gy - 37 else 0)
    # an eye hole in the beard (a real boarding-axe detail, and it lightens the silhouette)
    for (x, y) in ((cx - 7, gy - 33), (cx - 6, gy - 33), (cx - 7, gy - 34)): s.erase(x, y)
    for (x, y) in ((cx - 7, gy - 32), (cx - 6, gy - 32), (cx - 5, gy - 33), (cx - 5, gy - 34)): s.put(x, y, 'steel', 1)
    s.mark({'steel', 'green', 'brass'}, where=lambda x, y: y <= gy - 8)
    return s

# ======================================================================= RARE: THE WHALER'S HARPOON
# a long whaling harpoon: two-flued blued-steel head with a glowing blue channel, an iron shank, a brass ferrule, a coil of line looped off the shaft.
def rare():
    s = Spr('rare', 24, 66, 11, 57); cx, gy = 11, 57
    # shaft (wood) and grip (wrap)
    for y in range(gy - 26, gy + 8):
        s.put(cx - 1, y, 'wood', 3); s.put(cx, y, 'wood', 2); s.put(cx + 1, y, 'wood', 1)
    for y in range(gy - 4, gy + 4):
        for x in range(cx - 1, cx + 2): s.put(x, y, 'wrap', (2 if (x + y) % 2 else 1) + (1 if x == cx - 1 else 0))
    s.fill(lambda x, y: gy + 8 <= y <= gy + 9 and cx - 1 <= x <= cx + 2, 'iron')
    # brass ferrule
    s.fill(lambda x, y: gy - 29 <= y <= gy - 26 and cx - 2 <= x <= cx + 3, 'brass')
    # the iron shank with a blue channel in it
    for y in range(gy - 41, gy - 29):
        s.put(cx - 1, y, 'bsteel', 4); s.put(cx, y, 'blue', 3 if y % 3 else 4); s.put(cx + 1, y, 'bsteel', 1)
    # the head: two flues, the left one bigger (a whaler's iron is not symmetric)
    T = gy - 54   # the tip row
    head = [(cx + 0.5, T), (cx + 4.2, T + 7), (cx + 6.2, T + 12.5), (cx + 7.4, T + 17.5),   # right shoulder sweeping out to the barb point
            (cx + 4.6, T + 14.2), (cx + 2.3, T + 13.2), (cx + 2.2, T + 14.5),                     # under the right barb, back to the socket
            (cx - 1.2, T + 14.5), (cx - 1.3, T + 13.2), (cx - 3.6, T + 14.2), (cx - 6.4, T + 17.5),
            (cx - 5.2, T + 12.5), (cx - 3.2, T + 7)]
    s.poly(head, 'bsteel')
    for (x, y), m in list(s.mat.items()):   # two faces: left lit, right shaded; the rims a step further
        if m != 'bsteel' or y > T + 18: continue
        s.tone[(x, y)] = None
    bevel(s, 'bsteel', 0, T - 1, s.W, T + 18, 3, lo=1, grad=lambda x, y: 0 if x <= cx else -1)
    for y in range(T + 2, T + 15): s.put(cx, y, 'blue', 4 if y < T + 8 else 3)   # the blue channel up the ridge
    for y in range(T + 4, T + 13): s.put(cx + 1, y, 'blue', 2)
    s.put(cx, T + 1, 'blue', 5); s.put(cx, T, 'bsteel', 5)
    for k in range(4):   # the barbs' cutting edges catch the light
        s.put(cx - 3 - k, T + 13 + k, 'bsteel', 5 if k < 3 else 4); s.put(cx + 4 + k, T + 12 + k, 'bsteel', 3)
    # a coil of line: two turns around the shaft, then a loop hanging off to the right
    for y in (gy - 24, gy - 22, gy - 20):
        for x in range(cx - 2, cx + 3): s.put(x, y, 'rope', 3 if x < cx else 2)
    loop = [(cx + 2, gy - 22)]
    for i in range(1, 26):
        a = i / 25.0 * math.pi * 1.6
        loop.append((cx + 2 + 6.5 * math.sin(a) * (1 - 0.1 * i / 25), gy - 22 + 7.5 * (1 - math.cos(a))))
    loop.append((cx + 1.5, gy - 10))
    s.path(loop, 'rope', 3)
    s.path([(cx + 2, gy - 21), (cx + 7, gy - 17)], 'rope', 2)
    s.mark({'bsteel', 'blue', 'brass'}, where=lambda x, y: y <= gy - 26)
    return s

# ======================================================================= EPIC: THE DROWNED ANCHOR
# a ship's anchor carried like a war-maul, upside down: the ring is the pommel, the stock is the guard, the arms arch over the top.
# Purple light runs up the shank's rune slot, reaches the crown, then pours down both arms into the flukes (the fill path forks).
def epic():
    s = Spr('epic', 32, 66, 16, 54); cx, gy = 16, 54
    # ring pommel
    s.ring(cx + 0.5, gy + 6.5, 1.6, 3.6, 'diron')
    # shank, 4 px, with a rune slot
    for y in range(gy - 41, gy + 3):
        s.put(cx - 1, y, 'diron', 3); s.put(cx, y, 'purple', 3 if (y % 5) else 4); s.put(cx + 1, y, 'diron', 2); s.put(cx + 2, y, 'diron', 1)
    for y in range(gy - 38, gy - 6, 5):     # rune notches cut across the slot
        s.put(cx + 1, y, 'purple', 2)
    # the wooden stock (the guard), iron-banded, with ball ends
    s.fill(lambda x, y: gy - 8 <= y <= gy - 6 and cx - 7 <= x <= cx + 8, 'dwood')
    for x in (cx - 7, cx + 8): s.disc(x + 0.5, gy - 6.5, 1.8, 'diron')
    for x in (cx - 3, cx + 4): s.fill(lambda X, Y, x=x: x <= X < x + 1 and gy - 9 <= Y <= gy - 5, 'diron', 1)
    # chain wound around the shank
    for k, y in enumerate(range(gy - 34, gy - 12, 4)):
        x0 = cx - 2 if k % 2 == 0 else cx + 1
        s.fill(lambda X, Y, x0=x0, y=y: (X - x0 - 1) ** 2 / 2.3 + (Y - y - 1) ** 2 / 1.2 <= 1.0 and not ((X - x0 - 1) ** 2 / 0.6 + (Y - y - 1) ** 2 / 0.25 <= 1), 'chain')
    # the crown and the arms: an arch of radius 11 over the top
    acx, acy = cx + 0.5, gy - 35.0
    def arm(x, y):
        dx, dy = x - acx, y - acy; r = math.hypot(dx, dy); a = math.degrees(math.atan2(dy, dx))   # -90 = straight up
        if not (-182 <= a <= 2 or a >= 178): return False
        th = 2.4 if abs(a + 90) > 25 else 3.0
        return 11.5 - th <= r <= 11.5 + 0.6
    s.fill(arm, 'diron')
    s.poly([(cx - 1.5, gy - 45), (cx + 0.5, gy - 50.5), (cx + 2.5, gy - 45)], 'diron')    # the crown point
    # flukes: spade heads at both arm ends, points down toward the hand
    for sgn in (-1, 1):
        ex = acx + sgn * 10.2
        s.poly([(ex - 3.8 * sgn, gy - 36.5), (ex + 3.8 * sgn, gy - 38.5), (ex + 3.2 * sgn, gy - 31), (ex + 0.4 * sgn, gy - 26)], 'diron')
    # purple: the inner edge of the arch and the flukes' cutting edges glow
    for (x, y), m in list(s.mat.items()):
        if m != 'diron' or y > gy - 24: continue
        dx, dy = x + 0.5 - acx, y + 0.5 - acy; r = math.hypot(dx, dy)
        if 8.6 <= r <= 9.6 and y < gy - 33: s.put(x, y, 'purple', 3)
    for sgn in (-1, 1):
        ex = acx + sgn * 10.2
        s.path([(ex + 3.0 * sgn, gy - 32), (ex + 0.5 * sgn, gy - 27)], 'purple', 4)
    s.put(cx, gy - 47, 'purple', 4); s.put(cx, gy - 48, 'purple', 5)
    # fill order: up the shank, then out along the arch, then into the flukes
    def order(x, y):
        if abs(x + 0.5 - acx) <= 2.5 and y > gy - 44: return gy - y
        a = math.atan2(y + 0.5 - acy, x + 0.5 - acx); along = abs(a + math.pi / 2) if a <= 0.2 else abs(a - 1.5 * math.pi)
        return (gy - (gy - 44)) + along * 11.5 + (0 if y < gy - 33 else (y - (gy - 33)) * 1.2)
    s.mark({'purple', 'diron', 'chain'}, where=lambda x, y: y <= gy - 9, order=order)
    return s

# ======================================================================= LEGENDARY: THE HELMSMAN'S GREATSWORD
# a broad straight greatsword whose guard is a SHIP'S WHEEL (its two side handles are the cross-guard); a gold fuller runs the blade; a gold crown pommel.
def legendary():
    s = Spr('legendary', 30, 68, 15, 56); cx, gy = 15, 56
    wcx, wcy = cx + 0.5, gy - 8.5
    # the wheel first; the blade and the grip are drawn over it
    s.ring(wcx, wcy, 7.2, 8.9, 'brass')
    bevel(s, 'brass', 0, 0, s.W, s.H, 3, lo=1, hi=4, grad=lambda x, y: 0 if y < wcy else -1)
    for i in range(8):
        a = i * math.pi / 4
        ca, sa = math.cos(a), math.sin(a)
        s.line(wcx + ca * 2.6, wcy + sa * 2.6, wcx + ca * 7.1, wcy + sa * 7.1, 'wood', 2)
        s.line(wcx + ca * 9.2, wcy + sa * 9.2, wcx + ca * 11.4, wcy + sa * 11.4, 'wood', 3)
        s.disc(wcx + ca * 12.1, wcy + sa * 12.1, 1.0, 'wood', 4)
    s.disc(wcx, wcy, 2.6, 'gold'); s.put(int(wcx) - 1, int(wcy) - 1, 'gold', 5)
    # the blade, 7 px, over the wheel's top half
    B0, B1 = int(wcy) - 2, gy - 47
    for y in range(B1, B0 + 1):
        for x in range(cx - 3, cx + 4):
            t = 5 if x == cx - 3 else 4 if x == cx - 2 else 3 if x <= cx else 2 if x == cx + 1 else 1
            s.put(x, y, 'steel', t)
    for y in range(B1 - 7, B1):   # the point
        k = (B1 - y) / 7.0; hw = 3.5 * (1 - k) ** 0.9
        for x in range(cx - 3, cx + 4):
            if abs(x + 0.5 - (cx + 0.5)) <= hw: s.put(x, y, 'steel', 5 if x < cx else 4 if x == cx else 1)
    for y in range(B1 - 3, B0 - 5):   # the gold fuller
        s.put(cx, y, 'gold', 4 if y % 6 else 5); s.put(cx + 1, y, 'gold', 2)
    s.fill(lambda x, y: B0 - 3 <= y <= B0 - 2 and cx - 4 <= x <= cx + 5, 'gold', 3)   # a gold collar where blade meets wheel
    for x in range(cx - 4, cx + 6): s.put(x, B0 - 1, 'gold', 1)
    s.mark({'steel', 'gold'}, where=lambda x, y: y <= B0 - 4)
    # grip: gold wire over dark wrap, over the wheel's bottom half
    for y in range(int(wcy) + 2, gy + 5):
        for x in range(cx - 1, cx + 2): s.put(x, y, 'wrap' if (y % 2) else 'gold', (2 if x == cx - 1 else 1) if (y % 2) else (3 if x < cx + 1 else 2))
    # the crown pommel
    s.fill(lambda x, y: gy + 5 <= y <= gy + 7 and cx - 2 <= x <= cx + 3, 'gold')
    for x in (cx - 2, cx, cx + 3): s.put(x, gy + 8, 'gold', 4)
    s.put(cx, gy + 6, 'red', 3); s.put(cx + 1, gy + 6, 'red', 2)
    return s

# ======================================================================= MYTHICAL A: THE KRAKEN'S FANG
# a sea monster's tooth made a blade: broad, hooked, saw-backed ivory with red veins of light; two tentacles curl out as the guard; a slit eye is the pommel.
def mythical_a(dark=True):
    s = Spr('mythical' if dark else 'mythical-ivory', 32, 68, 15, 57); cx, gy = 15.5, 57
    BONE = 'abyss' if dark else 'bone'
    B0, B1 = gy - 8, gy - 56
    def geo(y):
        u = (B0 - y) / (B0 - B1); c = cx + 0.5 + 1.8 * u - 5.2 * u * u; hw = 4.8 * (1 - u) ** 0.8 + 0.5
        return u, c, hw
    def blade(x, y):
        u, c, hw = geo(y)
        if u < 0 or u > 1: return False
        l, r = c - hw, c + hw
        if 0.05 < u < 0.80: r += 3.2 * (((B0 - y) % 6) / 5.0) * (1 - u * 0.55)   # the saw back: teeth that point at the tip
        return l <= x <= r
    s.fill(blade, BONE)
    for y in range(B1, B0 + 1):
        u, c, hw = geo(y)
        xs = sorted(x for (x, yy), m in s.mat.items() if yy == y and m == BONE)
        body = [x for x in xs if x + 0.5 <= c + hw + 0.5]; n = len(body)
        for i, x in enumerate(xs):
            if x + 0.5 > c + hw + 0.5:   # a tooth
                s.tone[(x, y)] = (4 if (x, y - 1) not in s.mat else 2 if (x + 1, y) not in s.mat else 3) - (1 if dark else 0)
            elif dark:   # two flat faces, the way a tooth catches light: a lit bevel and a shadow face
                s.tone[(x, y)] = 4 if x + 0.5 < c - 0.5 else 3 if x + 0.5 < c + hw - 1 else 2
            else:
                s.tone[(x, y)] = 5 if i == 0 else 4 if i <= max(1, n // 3) else 3 if i < n * 0.7 else 2
        if dark and xs:   # the dark fang: its cutting edge burns red, its tooth tips catch red
            s.put(xs[0], y, 'red', 4 if y % 7 else 5)
            if len(xs) > 3: s.put(xs[1], y, 'red', 2)
            for x in xs:
                if x + 0.5 > c + hw + 0.5 and (x, y - 1) not in s.mat: s.put(x, y, 'red', 3)
    # the red vein: a crooked channel up the middle, branches toward the cutting edge
    vy = {}
    for y in range(B1 + 3, B0 + 1):
        u, c, hw = geo(y); x = int(round(c - 0.2 + (0 if dark else 0.9 * math.sin(y * 0.55))))
        vy[y] = x; s.put(x, y, 'red', (5 if y % 9 == 0 else 4) if dark else (4 if y % 3 == 0 else 3))
        if y > B1 + 12: s.put(x + 1, y, 'red', 2 if dark else 2)
    for y in range(B1 + 10, B0 - 2, 9 if dark else 6):
        x = vy[y]
        for k in range(1, 4):
            if (x - k, y - k) in s.mat and s.mat[(x - k, y - k)] != 'red': s.put(x - k, y - k, 'red', 3 if k < 2 else 2)
    s.put(vy[B1 + 3], B1 + 2, 'red', 5)
    s.mark({BONE, 'red'}, where=lambda x, y: y <= B0)
    # the tentacle guard: out from the root and curled down and in, suckers on the inside of the curl
    for sgn in (-1, 1):
        ox, oy = cx + 0.5 + sgn * 6.6, gy - 4.0
        n = 60
        for i in range(n + 1):
            k = i / float(n); th = math.pi + 1.3 * math.pi * k; r = 5.4 * (1 - 0.55 * k); w = 1.7 * (1 - k) + 0.5
            x = ox + sgn * r * math.cos(th); y = oy + r * math.sin(th)
            s.disc(x, y, w, 'flesh')
        for i in range(6, n - 10, 9):
            k = i / float(n); th = math.pi + 1.3 * math.pi * k; r = 5.4 * (1 - 0.55 * k) - 1.4
            s.put(int(ox + sgn * r * math.cos(th)), int(oy + r * math.sin(th)), 'red', 4)
    bevel(s, 'flesh', 0, gy - 14, s.W, gy + 2, 2, lo=0, hi=4)
    s.fill(lambda x, y: gy - 9 <= y <= gy - 7 and cx - 3 <= x <= cx + 3.5, 'flesh', 3)
    # grip: black wrap with a red stitch
    for y in range(gy - 6, gy + 5):
        for x in range(int(cx) - 1, int(cx) + 2):
            s.put(x, y, 'wrap', (1 if (x + y) % 2 else 0) + (1 if x == int(cx) - 1 else 0))
        if y % 3 == 0: s.put(int(cx), y, 'red', 1)
    # the eye pommel
    ex, ey = cx + 0.5, gy + 7.5
    s.disc(ex, ey, 3.3, 'flesh', 2)
    s.disc(ex, ey, 2.2, 'red', 3)
    for y in range(int(ey) - 2, int(ey) + 2): s.put(int(ex), y, 'black', 0)
    s.put(int(ex) - 1, int(ey) - 1, 'red', 5)
    return s

# ======================================================================= MYTHICAL B: THE BLOOD-TIDE TRIDENT
# a sea king's trident: three barbed red-glass tines out of a black iron fork with a red eye; the fill splits into the three tines.
def mythical_b():
    s = Spr('mythical-b', 30, 68, 15, 57); cx, gy = 15, 57
    for y in range(gy - 34, gy + 8):
        s.put(cx - 1, y, 'diron', 3); s.put(cx, y, 'red', 2 if y % 4 else 3); s.put(cx + 1, y, 'diron', 1)
    for y in range(gy - 4, gy + 5):
        for x in range(cx - 1, cx + 2): s.put(x, y, 'wrap', (1 if (x + y) % 2 else 0) + (1 if x == cx - 1 else 0))
    s.disc(cx + 0.5, gy + 8.5, 2, 'diron')
    def fork(x, y):
        dx = x - (cx + 0.5); top = gy - 41
        return top <= y <= top + 7 and abs(dx) <= 9.6 - (y - top) * 1.05
    s.fill(fork, 'diron')
    bevel(s, 'diron', 0, gy - 42, s.W, gy - 33, 2, lo=1)
    def tine(x0, ybot, ytop, lean):
        d = 1 if lean <= 0 else -1
        for y in range(ytop, ybot + 1):
            k = (ybot - y) / float(ybot - ytop); xc = x0 + lean * k * k
            w = 1.9 if k < 0.8 else 1.9 * (1 - (k - 0.8) / 0.2) + 0.3
            for x in range(int(xc - 3), int(xc + 4)):
                if abs(x + 0.5 - xc) <= w: s.put(x, y, 'red', 4 if x + 0.5 < xc - 0.5 else 3 if x + 0.5 < xc + 0.6 else 2)
        bx = x0 + lean * 0.3; by = ybot - (ybot - ytop) * 0.6
        s.poly([(bx - 0.5 * d, by - 1), (bx - 4.5 * d, by + 5.5), (bx + 0.2 * d, by + 2.5)], 'red', 3)
    tine(cx + 0.5, gy - 41, gy - 59, 0)
    tine(cx - 6.5, gy - 38, gy - 53, -2.4)
    tine(cx + 7.5, gy - 38, gy - 53, 2.4)
    for y in range(gy - 58, gy - 42):
        if (cx, y) in s.mat: s.tone[(cx, y)] = 5 if y % 5 == 0 else 4
    s.disc(cx + 0.5, gy - 37.5, 2.1, 'bone', 4); s.put(cx, gy - 38, 'red', 3); s.put(cx, gy - 37, 'black', 0)
    def order(x, y):
        if y >= gy - 39: return gy - y
        return 39 + math.hypot(x + 0.5 - (cx + 0.5), y - (gy - 39))
    s.mark({'red', 'diron', 'bone', 'black'}, where=lambda x, y: y <= gy - 6, order=order)
    return s

# ======================================================================= CALAMITY A: THE MAELSTROM EDGE
# a blade made of the sea itself: navy deep inside, three breaking crests up its cutting edge and a fourth as the tip, foam on every lip,
# a teal current up the core. The guard is a trough of water with spray.
CREST = [   # one breaking wave, curling LEFT (its right side joins the blade). # navy, F/f foam, t teal
    "....FFf...",
    "..fF###f..",
    ".fF##tt##.",
    "F##t...##.",
    "Ff#.....##",
    ".F......##",
    "........t#",
    ".......t##",
    "......t###",
    "....tt####",
    "..t#######",
]
def stamp(s, art, x0, y0, flip=False):
    for j, row in enumerate(art):
        for i, ch in enumerate(row):
            if ch == '.': continue
            x = x0 + ((len(row) - 1 - i) if flip else i); y = y0 + j
            if ch == '#': s.put(x, y, 'navy')
            elif ch == 'F': s.put(x, y, 'foam', 3)
            elif ch == 'f': s.put(x, y, 'foam', 1)
            elif ch == 't': s.put(x, y, 'teal', 2)
def calamity_a():
    s = Spr('calamity', 32, 68, 17, 57); cx, gy = 17, 57
    B0, B1 = gy - 7, gy - 46
    def edge(y):
        u = (B0 - y) / float(B0 - B1); return cx + 3 - (5.2 * (1 - u) ** 0.5 + 1.6)
    s.fill(lambda x, y: B1 <= y <= B0 and edge(y) <= x <= cx + 3.5, 'navy')
    for (yb, flip) in ((gy - 9, False), (gy - 20, False), (gy - 31, False)):
        stamp(s, CREST, int(round(edge(yb))) - 8, yb - 10)
    stamp(s, CREST, int(round(edge(B1))) - 6, B1 - 10)     # the tip: one last wave breaking over the point
    bevel(s, 'navy', 0, 0, s.W, B0 + 1, 2, lo=1, hi=4, grad=lambda x, y: 0 if x < cx else -1)
    for y in range(B1, B0 + 1):   # the teal current up the core
        x = int(round((edge(y) + cx + 3) / 2 + 1.3 * math.sin(y * 0.45)))
        if s.mat.get((x, y)) == 'navy': s.put(x, y, 'teal', 3 if y % 6 == 0 else 2)
    for (x, y) in ((cx + 3, B1 - 2), (cx + 4, B1 - 1)): s.put(x, y, 'foam', 1)
    s.mark({'navy', 'teal', 'foam'}, where=lambda x, y: y <= B0)
    # the guard: a flat trough of water with a crest flung out each side
    s.fill(lambda x, y: gy - 7 <= y <= gy - 5 and cx - 6 <= x <= cx + 7, 'navy', 2)
    for x in range(cx - 6, cx + 8): s.put(x, gy - 7, 'teal', 2 if x % 3 else 3)
    for sgn in (-1, 1):
        bx = cx + 0.5 + sgn * 7
        s.put(int(bx), gy - 8, 'navy', 3); s.put(int(bx + sgn), gy - 9, 'foam', 2); s.put(int(bx + sgn * 2), gy - 9, 'foam', 1); s.put(int(bx + sgn * 2), gy - 10, 'foam', 3)
    for y in range(gy - 4, gy + 5):
        for x in range(cx - 1, cx + 2): s.put(x, y, 'navy', (2 if (x + y) % 2 else 1) + (1 if x == cx - 1 else 0))
        if y % 3 == 1: s.put(cx, y, 'teal', 1)
    s.disc(cx + 0.5, gy + 7, 2.2, 'teal', 2); s.put(cx, gy + 6, 'foam', 2)
    return s

# ======================================================================= CALAMITY B: THE LEVIATHAN'S SPINE
# the backbone of the thing in the maelstrom: vertebrae stacked into a blade, spined both sides, teal light in every joint; the tip is a foam-white fang;
# the guard two dorsal fins. The temper lights it JOINT BY JOINT.
def calamity_b():
    s = Spr('calamity-b', 32, 66, 15, 56); cx, gy = 15, 56
    y = gy - 8; i = 0
    while y > gy - 50:
        h = 5 if i < 4 else 4; w = 3.2 - i * 0.18; k = i / 8.0
        for yy in range(y - h + 1, y + 1):
            for xx in range(cx - 4, cx + 6):
                if abs(xx + 0.5 - (cx + 0.5)) <= w + (0.6 if yy == y - h // 2 else 0):
                    s.put(xx, yy, 'navy', 4 if xx < cx else 3 if xx == cx else 2 if xx < cx + 2 else 1)
        # spines (transverse processes) both sides, leaning up
        L = 6.5 - i * 0.55
        for sgn in (-1, 1):
            x0 = cx + 0.5 + sgn * (w + 0.3); y0 = y - h + 2
            s.line(x0, y0, x0 + sgn * L, y0 - L * 0.7, 'navy', 4 if sgn < 0 else 2)
            s.line(x0, y0 + 1, x0 + sgn * (L - 1.5), y0 - L * 0.7 + 1.2, 'navy', 3 if sgn < 0 else 1)
            s.put(int(round(x0 + sgn * L)), int(round(y0 - L * 0.7)), 'foam', 1)
        # the joint: a teal gap with the cord showing
        for xx in range(cx - 2, cx + 3): s.put(xx, y - h, 'teal', 2 if abs(xx - cx) < 2 else 1)
        s.put(cx, y - h, 'teal', 3)
        y -= h + 1; i += 1
    top = y + 1
    # the fang tip
    s.poly([(cx - 2.2, top + 1), (cx + 0.5, top - 8.5), (cx + 3.2, top + 1)], 'foam')
    for yy in range(top - 8, top + 2):
        for xx in range(cx - 3, cx + 4):
            if (xx, yy) in s.mat and s.mat[(xx, yy)] == 'foam': s.tone[(xx, yy)] = 3 if xx < cx else 2 if xx == cx else 0
    # the spinal cord: teal down the middle of every vertebra (1 px)
    for yy in range(top, gy - 8):
        if (cx, yy) in s.mat and s.mat[(cx, yy)] == 'navy' and yy % 2 == 0: s.put(cx, yy, 'teal', 0)
    s.mark({'navy', 'teal', 'foam'}, where=lambda x, y: y <= gy - 8)
    # dorsal-fin guard
    for sgn in (-1, 1):
        s.poly([(cx + 0.5 + sgn * 1, gy - 5), (cx + 0.5 + sgn * 9, gy - 12), (cx + 0.5 + sgn * 7, gy - 6.5), (cx + 0.5 + sgn * 4, gy - 4)], 'navy')
        s.path([(cx + 0.5 + sgn * 2, gy - 6), (cx + 0.5 + sgn * 7.5, gy - 10.5)], 'teal', 1)
    for yy in range(gy - 5, gy + 5):
        for xx in range(cx - 1, cx + 2): s.put(xx, yy, 'navy', (2 if (xx + yy) % 2 else 1) + (1 if xx == cx - 1 else 0))
    s.disc(cx + 0.5, gy + 6.5, 2.2, 'teal', 2); s.put(cx, gy + 6, 'foam', 2)
    return s

ALL = [('common', common), ('uncommon', uncommon), ('rare', rare), ('epic', epic), ('legendary', legendary),
       ('mythical', mythical_a), ('mythical-ivory', lambda: mythical_a(False)), ('mythical-b', mythical_b), ('calamity', calamity_a), ('calamity-b', calamity_b)]

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); meta = {}
    for name, fn in ALL:
        s = fn(); im, mk, m = s.render(); im.save(os.path.join(OUT, name + '.png')); mk.save(os.path.join(OUT, name + '-fill.png')); meta[name] = m
        print(name, m)
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)

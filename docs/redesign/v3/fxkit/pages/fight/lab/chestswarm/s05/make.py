# s05 MAGIC LIGHT chests (brief 132). Opus 5.5, 2026-12-16. Flat frontal pixel chests whose treasure glows from inside.
# python3 make.py  -> c1..c4 closed/open, ladder-1..6 (closed, the same chest climbing), all at 1x on transparent.
import os, math, random
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))

def hx(s): s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
OUT = hx('1a0b14')

class C:
    def __init__(s, w, h): s.w, s.h, s.p = w, h, {}
    def put(s, x, y, c, over=True):
        if 0 <= x < s.w and 0 <= y < s.h and (over or (x, y) not in s.p): s.p[(x, y)] = c
    def rect(s, x0, y0, x1, y1, c, over=True):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.put(x, y, c, over)
    def grid(s, x0, y0, rows, pal, over=True):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch != '.': s.put(x0 + i, y0 + j, pal[ch], over)
    def outline(s, c=OUT):
        add = []
        for (x, y) in list(s.p):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in s.p: add.append(q)
        for q in add: s.put(q[0], q[1], c)
    def img(s, maxc=24):
        # palette discipline: merge the two closest colours (rarer one into commoner) until <= 24 colours
        from collections import Counter
        while True:
            cnt = Counter(s.p.values())
            if len(cnt) <= maxc: break
            cs = list(cnt); best = None
            for i in range(len(cs)):
                for j in range(i + 1, len(cs)):
                    a, b = cs[i], cs[j]
                    d = 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2
                    if best is None or d < best[0]: best = (d, a, b)
            _, a, b = best
            if a == OUT or (cnt[a] > cnt[b] and b != OUT): a, b = b, a
            s.p = {k: (b if v == a else v) for k, v in s.p.items()}
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.p.items(): im.putpixel((x, y), c)
        b = im.getbbox(); return im.crop(b)

# ---- palettes (hue shifted: shadows redder/cooler, highlights warmer) ----
def ramp(*a): return [hx(c) for c in a]          # dark .. light
GOLD = ramp('6a2a14', 'a8501a', 'e0902a', 'f8c840', 'fff2a0')
IRON = ramp('2a2838', '4a4a60', '74788e', 'a4aabc', 'e0e6f0')
BRASS = ramp('4a2a18', '7a5020', 'b08030', 'd8b050', 'f0e0a0')
SILVER = ramp('3a3a5a', '6a6e92', 'a0a8c8', 'd0d8ec', 'ffffff')
WOOD = ramp('2a1420', '4a2226', '6e3a2c', '8e5434', 'a86e40')
EBONY = ramp('140a1c', '24142e', '3a2040', '52304e', '6a4058')
INDIGO = ramp('0e0e2a', '1a1a46', '2a2a66', '3c3a86', '5050a0')
GEMS = {
    'ruby': ramp('5a0a22', 'b0122e', 'ff3a4a', 'ffb8b0'),
    'emerald': ramp('0a3a2a', '15904a', '5ce06a', 'e0ffd8'),
    'sapphire': ramp('0a1e5a', '1e5ad0', '4aa0ff', 'e0f2ff'),
    'diamond': ramp('4a5a86', '9ab4dc', 'e0f0ff', 'ffffff'),
    'amethyst': ramp('34105a', '7a2ab0', 'b868ff', 'f4e0ff'),
    'cyan': ramp('0a3a4a', '10a0b0', '50f0f0', 'f0ffff'),
}
GLOWS = {   # 5 steps: dark interior .. white-hot core
    'gold': ramp('24101c', '5a2222', 'd07020', 'ffe070', 'fffce8'),
    'cyan': ramp('0e1024', '0e3a50', '1890a8', '50e8f0', 'e8ffff'),
    'violet': ramp('140a24', '3a1460', '7a30c0', 'c070ff', 'f8e8ff'),
    'crimson': ramp('1e0812', '5a0a24', 'b0142e', 'ff4a5a', 'fff0d8'),
    'green': ramp('0e1a14', '144a26', '20a040', '70f070', 'f0ffe0'),
    'blue': ramp('0c1024', '12306a', '2060d0', '60b0ff', 'f0f8ff'),
    'none': ramp('1e0e16', '2a1420', '2a1420', '2a1420', '2a1420'),
}

GEM_ROUND = ["..ooo..", ".ohllo.", "ohllmmo", "ollmmmo", "olmmmdo", ".ommddo.", "..ooo.."]
GEM_ROUND = ["..ooo..", ".ohllo.", "ohllmmo", "ollmmmo", "olmmmdo", ".ommdo.", "..ooo.."]
GEM_BIG = ["...ooooo...", "..ohhllmo..", ".ohllllmmo.", "ohlllllmmmo", "ollllmmmmdo", "olllmmmmmdo",
           "ollmmmmmddo", "olmmmmmmddo", ".ommmmmddo.", "..ommdddo..", "...ooooo..."]
GEM_CUT = [".oooo.", "ohllmo", "olmmdo", ".omdo.", "..oo.."]
GEM_KITE = ["..o..", ".oho.", "ohlmo", "olmdo", ".omo.", "..o.."]
GEM_SMALL = [".oo.", "ohlo", "olmo", ".oo."]
COIN = [".ooo.", "ohllo", "olmdo", ".ooo."]
COIN_FACE = [".ooo.", "ohlmo", "omddo", ".ooo."]
STAR = ["..a..", "..b..", "abwba", "..b..", "..a.."]
STAR_S = [".a.", "awa", ".a."]

def gpal(name, o=OUT):
    d, m, l, h = GEMS[name]; return {'o': o, 'd': d, 'm': m, 'l': l, 'h': h}
def cpal(M): return {'o': M[0], 'd': M[1], 'm': M[2], 'l': M[3], 'h': M[4]}

def hband(c, x0, x1, y0, y1, M):         # horizontal metal band: bright top edge, darker orange bottom edge
    c.rect(x0, y0, x1, y1, M[2]); c.rect(x0, y0, x1, y0, M[3])
    if y1 - y0 >= 2: c.rect(x0, y0, x1, y0, M[4] if y1 - y0 >= 3 else M[3]); c.rect(x0, y0 + 1, x1, y0 + 1, M[3])
    c.rect(x0, y1, x1, y1, M[1])
def vband(c, x0, x1, y0, y1, M):
    c.rect(x0, y0, x1, y1, M[2]); c.rect(x0, y0, x0, y1, M[3]); c.rect(x1, y0, x1, y1, M[1])
    c.rect(x0, y0, x1, y0, M[3])
def panel(c, x0, x1, y0, y1, Wd, plank=4):  # recessed wood: shadow top row, planks
    c.rect(x0, y0, x1, y1, Wd[2])
    for y in range(y0, y1 + 1):
        k = (y - y0) % plank
        if k == plank - 1: c.rect(x0, y, x1, y, Wd[1])
        elif k == 0: c.rect(x0, y, x1, y, Wd[3])
    c.rect(x0, y0, x1, y0, Wd[0]); c.rect(x0, y0, x0, y1, Wd[1])

def draw_star(c, x, y, G, small=False):
    pal = {'a': G[3], 'b': G[4], 'w': hx('ffffff')}
    if small: c.grid(x - 1, y - 1, STAR_S, pal)
    else: c.grid(x - 2, y - 2, STAR, pal)

# ------------------------------------------------------------------ the chest
GEM_SQ = [".oooooo.", "ohhllmmo", "ohlllmdo", "ollmmmdo", "olmmmddo", "ommmdddo", ".oooooo."]

def gem_grid(kind, n):
    """procedural chunky gems: dark outline, highlight upper-left, shade lower-right (stepped, no AA)."""
    g = [['.'] * n for _ in range(n if kind != 'cut' else n - n // 4)]
    H = len(g); r = (n - 1) / 2
    for y in range(H):
        for x in range(n):
            if kind == 'round':
                d = math.hypot(x - r, y - r)
                if d > r + 0.35: continue
                edge = d > r - 0.55
                u = ((x - r) + (y - r)) / max(r, 1)
                g[y][x] = 'o' if edge else 'l' if u < -0.55 else 'm' if u < 0.45 else 'd'
            else:   # faceted cut: octagon top table, pointed bottom
                top = int(n * 0.3); cut = max(1, n // 4)
                if y < top:
                    ins = max(0, cut - y)
                else:
                    ins = int((y - top) * (r + 0.5) / max(H - top, 1))
                if x < ins or x > n - 1 - ins: continue
                edge = x == ins or x == n - 1 - ins or y == 0 or y == H - 1
                if y < top: g[y][x] = 'o' if edge else ('h' if x < n * 0.45 and y == 1 else 'l')
                else: g[y][x] = 'o' if edge else ('m' if x < n / 2 else 'd')
    if kind == 'round':
        hx_, hy_ = int(r * 0.45), int(r * 0.45)
        for (a, b) in ((0, 0), (1, 0), (0, 1)) if n >= 9 else ((0, 0),):
            if g[hy_ + b][hx_ + a] != 'o': g[hy_ + b][hx_ + a] = 'h'
        if n >= 9: g[int(r * 1.5)][int(r * 1.5)] = 'l'
    return [''.join(row) for row in g]

def build_lit(M, Wd, G):
    lit = {}
    for i in range(5): lit[M[i]] = M[min(i + 1, 4)] if i < 3 else G[4]
    for i in range(5): lit[Wd[i]] = G[1] if i < 2 else G[2]
    lit[OUT] = OUT
    return lit

def chest(sp, opened):
    W = sp.get('W', 56); LH = sp.get('LH', 20); BH = sp.get('BH', 27); GAP = sp.get('GAP', 17) if opened else 0
    M, Wd, G = sp['metal'], sp['wood'], GLOWS[sp['glow']]
    rays = sp.get('rays', 0) if opened else sp.get('closedrays', 0)
    rlen = sp.get('rlen', 12) if opened else sp.get('crlen', 8)
    PADX, PADT = 10, (rlen if rays else 0) + 6
    cw, ch = W + 2 * PADX + 2, LH + GAP + BH + PADT + 6
    X0 = PADX + 1; X1 = X0 + W - 1; LY = PADT; BY = LY + LH + GAP; cx = X0 + W // 2
    dome = sp.get('dome', 0); rnd = random.Random(sp.get('seed', 5))
    def inset(y):
        k = y - LY
        if dome:
            if k >= dome: return 0
            t = (dome - k) / dome
            return int(round((W / 2 - 2) * (1 - math.sqrt(max(0.0, 1 - t * t))) ))
        return {0: 5, 1: 3, 2: 1, 3: 1}.get(k, 0)
    straps = sp.get('straps', [0.27, 0.73])
    sxs = [X0 + int(round(f * (W - 1))) for f in straps]
    # ---------------- lid front
    lid = C(cw, ch)
    def inlid(x, y): return LY <= y < LY + LH and X0 + inset(y) <= x <= X1 - inset(y)
    for y in range(LY, LY + LH):
        k = (y - LY - 4) % 4
        col = Wd[3] if k == 0 else Wd[1] if k == 3 else Wd[2]
        lid.rect(X0 + inset(y), y, X1 - inset(y), y, col)
    def vb(cv, xa, xb, ya, yb, test):
        for y in range(ya, yb + 1):
            for x in range(xa, xb + 1):
                if test(x, y): cv.put(x, y, M[3] if x == xa else M[1] if x == xb else M[2])
    vb(lid, X0, X0 + 4, LY, LY + LH - 1, inlid); vb(lid, X1 - 4, X1, LY, LY + LH - 1, inlid)
    for xm in sxs: vb(lid, xm - 1, xm + 2, LY, LY + LH - 1, inlid)
    vb(lid, cx - 4, cx + 3, LY, LY + LH - 1, inlid)
    for x in range(X0, X1 + 1):           # top frame follows the silhouette
        ys = [y for y in range(LY, LY + LH) if inlid(x, y)]
        if not ys: continue
        t = ys[0]
        for d, col in enumerate((M[4], M[3], M[2], M[1])):
            if inlid(x, t + d): lid.put(x, t + d, col)
    hband(lid, X0, X1, LY + LH - 4, LY + LH - 1, M)
    lid.rect(X0, LY + LH - 5, X1, LY + LH - 5, Wd[0])   # shadow line above rim
    for x in range(X0, X1 + 1):
        if lid.p.get((x, LY + LH - 5)) == Wd[0] and any(abs(x - s) <= 2 for s in sxs + [X0 + 2, X1 - 2]) : pass
    # lid jewel: big gem in a gold setting
    jy = LY + LH - 13 if not dome else LY + LH - 12
    lg = sp.get('lidgem')
    if lg and sp.get('biglid'):
        lid.grid(cx - 6, jy - 3, GEM_BIG, gpal(lg))
    elif lg:
        lid.grid(cx - 5, jy - 1, ["..oooooo..", ".ommmmmmo.", "ommmmmmmmo", "ommmmmmmmo", "ommmmmmmmo", "ommmmmmmmo",
                                  "ommmmmmmmo", ".ommmmmmo.", "..oooooo.."], {'o': M[0], 'm': M[3]})
        lid.grid(cx - 4, jy, GEM_ROUND, gpal(lg))
    for fx in sp.get('lidstars', []):       # star-shaped holes: the light inside shines through, open or shut
        sx = X0 + int(fx * (W - 1)); sy2 = LY + 9
        lid.grid(sx - 3, sy2 - 3, ["...o...", "..oao..", ".oabao.", "oabwbao", ".oabao.", "..oao..", "...o..."],
                 {'o': OUT, 'a': G[2], 'b': G[3], 'w': G[4]})
    # ---------------- body
    body = C(cw, ch)
    def inbody(x, y): return X0 <= x <= X1 and BY <= y < BY + BH
    panel(body, X0, X1, BY, BY + BH - 1, Wd)
    vb(body, X0, X0 + 4, BY, BY + BH - 1, inbody); vb(body, X1 - 4, X1, BY, BY + BH - 1, inbody)
    for xm in sxs: vb(body, xm - 1, xm + 2, BY, BY + BH - 1, inbody)
    hband(body, X0, X1, BY, BY + 3, M)
    hband(body, X0, X1, BY + BH - 5, BY + BH - 1, M)
    body.rect(X0, BY + BH - 6, X1, BY + BH - 6, Wd[0]) if False else None
    plate = ["oooooooooooo", "ohhhhhhhhhmo", "ohllllllllmo", "ollllllllldo", "ollllllllldo", "ollllllllldo",
             ".ommmmmmmmo.", "..oddddddo..", "...oooooo..."]
    body.grid(cx - 6, BY + 2, plate, {'o': OUT, 'h': M[4], 'l': M[3], 'm': M[2], 'd': M[1]})
    kg = sp.get('keyglow')
    body.grid(cx - 1, BY + 4, ["kk", "KK", "KK", "kk", "kk"], {'k': G[3] if kg else OUT, 'K': G[4] if kg else OUT})
    sc = GEMS[sp.get('studs', 'ruby')]
    def stud(x, y): body.grid(x, y, ["hl", "lm"], {'h': sc[3], 'l': sc[2], 'm': sc[1]})
    for sx in (X0 + 1, X1 - 2): stud(sx, BY + 6); stud(sx, BY + BH - 4)
    for xm in sxs: stud(xm, BY + BH - 4)
    if sp.get('runes'):
        RUNES = [["..a..", ".a.a.", "a.b.a", ".a.a.", "..a.."], ["..a..", "..a..", "abbba", "..a..", "..a.."],
                 [".aaa.", "a...a", "a.b.a", "a...a", ".aaa."], ["a...a", ".a.a.", "..b..", ".a.a.", "a...a"]]
        cols = [(X0 + 5 + sxs[0] - 1) // 2, (sxs[0] + 2 + cx - 6) // 2, (cx + 6 + sxs[1] - 1) // 2, (sxs[1] + 2 + X1 - 4) // 2]
        for n, px in enumerate(cols):
            body.rect(px - 3, BY + 7, px + 3, BY + 13, Wd[0])
            body.grid(px - 2, BY + 8, RUNES[n], {'a': G[3], 'b': G[4]})
    for (cv, pts) in ((lid, sp.get('lidcracks', [])), (body, sp.get('bodycracks', []))):
        for poly in pts:
            for (ax, ay), (bx, by) in zip(poly, poly[1:]):
                n = max(abs(bx - ax), abs(by - ay))
                for k in range(n + 1):
                    x = X0 + round(ax + (bx - ax) * k / n); y = (LY if cv is lid else BY) + round(ay + (by - ay) * k / n)
                    if (x, y) in cv.p:
                        cv.put(x, y, G[4])
                        for q in ((x + 1, y), (x, y + 1)):
                            if q in cv.p and cv.p[q] != G[4]: cv.put(q[0], q[1], G[2])
    if sp.get('glowseams'):     # the light inside leaks through every gap between the planks
        for cv in (lid, body):
            for (x, y), col in list(cv.p.items()):
                if col == Wd[1] and x > X0 + 1: cv.p[(x, y)] = G[4] if abs(x - cx) < W // 6 else G[3] if abs(x - cx) < W // 3 else G[2]
    lit = build_lit(M, Wd, G)
    # ---------------- closed
    if not opened:
        c = C(cw, ch); c.p.update(body.p); c.p.update(lid.p)
        sy = BY - 1
        c.rect(X0, sy, X1, sy, OUT)
        if sp.get('seam'):
            c.rect(X0 + 5, sy, X1 - 5, sy, G[3]); c.rect(cx - 10, sy, cx + 9, sy, G[4])
            for x in range(X0 + 5, X1 - 4):          # light spills onto the rims next to the seam
                for y in (sy - 1, sy + 1):
                    if (x, y) in c.p and abs(x - cx) < 18: c.p[(x, y)] = lit.get(c.p[(x, y)], c.p[(x, y)])
        c.outline()
        if rays: add_rays(c, cx, sy, G, rays, rlen, X0, X1, lit, lid)
        if lg and sp.get('lidglow'): glint(c, cx + 2, jy + 1, G)
        for (x, y, small) in sp.get('sparks_closed', []): draw_star(c, X0 + x, LY + y, G, small)
        return c.img()
    # ---------------- open: lid raised, glowing hoard between
    c = C(cw, ch)
    IY0 = LY + LH
    peak = sp.get('peak', GAP + 1)
    def top_at(x):
        t = abs(x - cx) / (W / 2 - 1)
        return BY + 2 - peak * max(0.0, 1 - t ** 3) + (1 if ((x - X0) // 5) % 2 else 0)
    # interior: dark at the walls, light rising from the hoard (stepped)
    gx, gy = cx - 0.5, top_at(cx) + 2
    for y in range(IY0, BY + 2):
        for x in range(X0, X1 + 1):
            d = math.hypot((x - gx) / 2.6, (y - gy) / 1.0)
            k = 2 if d < 7 else 1 if d < 12 else 0
            c.put(x, y, G[k])
    c.rect(X0, IY0, X1, IY0 + 1, G[0])
    heap = C(cw, ch)
    for x in range(X0 + 1, X1):
        t0 = int(top_at(x))
        for y in range(t0, BY + 4):
            d = y - t0
            heap.put(x, y, GOLD[0] if d == 0 else GOLD[4] if d == 1 else GOLD[3] if d < 6 else GOLD[2] if d < 12 else GOLD[1])
    cpf = cpal(GOLD); cpf['o'] = GOLD[1]; cpf['d'] = GOLD[2]
    COIN6 = [".oooo.", "ohhllo", "olmmdo", ".oooo."]
    coins = []
    for r_i, yy in enumerate(range(int(top_at(cx)) - 1, BY + 4, 3)):
        for xx in range(X0 + (3 if r_i % 2 else 0), X1 - 4, 6):
            if yy >= top_at(xx + 3) - 1 and rnd.random() < 0.85:
                coins.append((yy + rnd.randint(0, 1), xx + rnd.randint(-1, 1)))
    for y, x in sorted(coins):
        heap.grid(x, y, COIN6, cpf)
    for name, shape, fx, dy in sp['gems']:
        x = X0 + int(fx * (W - 1)); y = int(top_at(x)) + dy
        grid = gem_grid(shape[0], shape[1]) if isinstance(shape, tuple) else {'round': GEM_ROUND, 'cut': GEM_CUT, 'kite': GEM_KITE, 'small': GEM_SMALL, 'big': GEM_BIG, 'sq': GEM_SQ}[shape]
        heap.grid(x - len(grid[0]) // 2, y, grid, gpal(name))
    if sp.get('extra'): sp['extra'](heap, cx, top_at, G)
    # halo hugging the hoard's top
    ring = {}
    hp = heap.p
    for (x, y) in hp:
        for dx in range(-3, 4):
            for dy in range(-3, 1):
                q = (x + dx, y + dy)
                if q in hp: continue
                dd = max(abs(dx), abs(dy))
                if q not in ring or ring[q] > dd: ring[q] = dd
    for q, dd in ring.items():
        if X0 <= q[0] <= X1 and IY0 + 2 <= q[1] < BY: c.put(q[0], q[1], G[4] if dd == 1 else G[3] if dd == 2 else G[2])
    c.p.update(lid.p)
    c.rect(X0, IY0, X1, IY0, OUT)
    c.p.update(heap.p)
    c.p.update(body.p)
    # spill coins over the rim
    for (fx, dy) in sp.get('spill', [(0.18, 1), (0.36, 0), (0.66, 1), (0.82, 0)]):
        x = X0 + int(fx * (W - 1)); c.grid(x, BY + dy, COIN, dict(cpf, o=OUT, d=GOLD[1]))
    c.outline()
    if rays: add_rays(c, cx, int(top_at(cx)) + 3, G, rays, rlen, X0, X1, lit, lid)
    if lg: glint(c, cx + 2, jy + 1, G)
    for (x, y, small) in sp.get('sparks', []): draw_star(c, X0 + x, LY + y, G, small)
    return c.img()

def glint(c, x, y, G):
    for p, col in (((x, y), hx('ffffff')),):
        c.put(*p, col)

sp_span_g = 120
def add_rays(c, cx, cy, G, n, length, X0, X1, lit, lid):
    # 3-tone wedge rays fanning up from the treasure: they brighten the lid where they cross it, then shine past it
    top = min(y for (x, y) in lid.p)
    span = sp_span = sp_span_g
    ang = [math.radians(-90 + (i - (n - 1) / 2) * (sp_span / max(n - 1, 1))) for i in range(n)]
    reach = (cy - top) + length
    new = {}
    for a_i, a in enumerate(ang):
        side = abs(math.cos(a))
        R = reach * (1.0 if a_i % 2 == 0 else 0.82) + side * 6
        half = math.radians(7 if a_i % 2 == 0 else 4.5)
        for y in range(0, c.h):
            for x in range(0, c.w):
                dx, dy = x - cx + 0.5, y - cy
                r = math.hypot(dx, dy)
                if r < 3 or r > R: continue
                da = abs((math.atan2(dy, dx) - a + math.pi) % (2 * math.pi) - math.pi)
                if da > half: continue
                core = da < half * 0.4
                if (x, y) in c.p:
                    continue
                f = r / R
                new[(x, y)] = G[4] if (da < half * 0.3 and f < 0.9) else G[3]
    edge = {}
    for (x, y), col in new.items():
        if any((x + a, y + b) not in new and (x + a, y + b) not in c.p for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            edge[(x, y)] = G[2] if col != G[4] else G[3]
    new.update(edge)
    c.p.update(new)

# ------------------------------------------------------------------ specs
def crown(heap, cx, top_at, G):
    y = int(top_at(cx - 13)) - 4
    heap.grid(cx - 19, y, ["o...o...o..", "oho.ohoo.oho"[:11], "ollolllolmo", "olllllllmmo", "ohhhhhhhhho", "omrmmmmgmdo", "ooooooooooo"],
              {'o': OUT, 'h': GOLD[4], 'l': GOLD[3], 'm': GOLD[2], 'd': GOLD[1], 'r': GEMS['ruby'][2], 'g': GEMS['emerald'][2]})

HOARD = [('emerald', ('cut', 9), 0.17, 1), ('sapphire', ('round', 9), 0.83, 1), ('diamond', ('cut', 10), 0.31, -3), ('amethyst', ('cut', 9), 0.69, -3),
          ('diamond', ('round', 6), 0.06, 5), ('emerald', ('round', 6), 0.94, 5), ('ruby', ('round', 7), 0.24, 8), ('diamond', ('cut', 7), 0.76, 7),
          ('sapphire', ('round', 6), 0.4, 7), ('emerald', ('cut', 7), 0.6, 6), ('diamond', ('round', 8), 0.13, 11), ('ruby', ('cut', 8), 0.87, 11), ('emerald', ('cut', 8), 0.35, 12), ('amethyst', ('round', 8), 0.65, 12), ('ruby', ('round', 13), 0.5, -6)]

SPECS = {
 'c1': dict(  # SUNBURST HOARD: warm gold light pours out of the hoard, rays fan up through and past the lid
    metal=GOLD, wood=WOOD, glow='gold', rays=7, rlen=13, lidgem='ruby', lidglow=1, seam=True, keyglow=True, closedrays=7, crlen=12,
    gems=HOARD, seed=3,
    sparks=[(-5, 22, False), (63, 18, False), (2, 2, True), (57, 4, True)], sparks_closed=[(-4, 14, True), (63, 12, True)]),
 'c2': dict(  # RUNE COFFER: domed indigo coffer, gold straps, cyan runes; cold light and a big glowing crystal
    metal=GOLD, wood=INDIGO, glow='cyan', rays=7, rlen=12, lidgem='sapphire', lidglow=1, seam=True, keyglow=True, runes=True, dome=8,
    LH=19, studs='sapphire', seed=7,
    gems=[('sapphire', ('cut', 9), 0.17, 1), ('amethyst', ('round', 9), 0.83, 1), ('diamond', ('cut', 10), 0.31, -3), ('cyan', ('cut', 9), 0.69, -3),
          ('cyan', ('round', 6), 0.06, 5), ('sapphire', ('round', 6), 0.94, 5), ('amethyst', ('round', 7), 0.24, 8), ('diamond', ('cut', 7), 0.76, 7),
          ('cyan', ('round', 6), 0.4, 7), ('emerald', ('cut', 7), 0.6, 6), ('amethyst', ('round', 8), 0.13, 11), ('cyan', ('cut', 8), 0.87, 11), ('diamond', ('cut', 8), 0.35, 12), ('sapphire', ('round', 8), 0.65, 12), ('cyan', ('round', 13), 0.5, -6)],
    sparks=[(-5, 22, False), (63, 18, False)], sparks_closed=[(-4, 20, True), (63, 18, True)]),
 'c3': dict(  # EMBER HEART: ebony + gold, red light already bleeds through every plank gap; a huge crimson heart-stone rises out
    metal=GOLD, wood=EBONY, glow='crimson', rays=9, rlen=13, lidgem='ruby', lidglow=1, seam=True, keyglow=True, studs='ruby', seed=11,
    glowseams=True,
    gems=[('ruby', ('cut', 9), 0.17, 1), ('diamond', ('round', 9), 0.83, 1), ('diamond', ('cut', 10), 0.31, -3), ('ruby', ('cut', 9), 0.69, -3),
          ('amethyst', ('round', 6), 0.06, 5), ('ruby', ('round', 6), 0.94, 5), ('diamond', ('round', 7), 0.24, 8), ('ruby', ('cut', 7), 0.76, 7),
          ('ruby', ('round', 6), 0.4, 7), ('diamond', ('cut', 7), 0.6, 6), ('ruby', ('round', 8), 0.13, 11), ('diamond', ('cut', 8), 0.87, 11), ('ruby', ('cut', 8), 0.35, 12), ('diamond', ('round', 8), 0.65, 12), ('ruby', ('round', 15), 0.5, -6)],
    sparks=[(-5, 20, False), (63, 16, False), (4, 0, True), (55, 0, True)], sparks_closed=[(-4, 14, True), (63, 12, True)]),
 'c4': dict(  # STARLIGHT CHEST: violet light leaks through star holes in the lid even when shut
    metal=GOLD, wood=WOOD, glow='violet', rays=7, rlen=12, lidgem='amethyst', lidglow=1, seam=True, keyglow=True,
    lidstars=[0.14, 0.86], studs='amethyst', seed=21,
    gems=[('sapphire', ('cut', 9), 0.17, 1), ('diamond', ('round', 9), 0.83, 1), ('diamond', ('cut', 10), 0.31, -3), ('amethyst', ('cut', 9), 0.69, -3),
          ('emerald', ('round', 6), 0.06, 5), ('amethyst', ('round', 6), 0.94, 5), ('ruby', ('round', 7), 0.24, 8), ('diamond', ('cut', 7), 0.76, 7),
          ('amethyst', ('round', 6), 0.4, 7), ('sapphire', ('cut', 7), 0.6, 6), ('emerald', ('round', 8), 0.13, 11), ('amethyst', ('cut', 8), 0.87, 11), ('diamond', ('cut', 8), 0.35, 12), ('ruby', ('round', 8), 0.65, 12), ('amethyst', ('round', 13), 0.5, -6)],
    sparks=[(-5, 22, False), (61, 18, False), (4, 2, True), (52, 0, True), (-3, 40, True), (59, 38, True)],
    sparks_closed=[(-4, 14, True), (60, 12, True)]),
}

LADDER = [  # the c1 chest climbing while still CLOSED: common -> mythical
  dict(metal=IRON, wood=WOOD, glow='none', lidgem=None, studs='diamond', gems=[]),
  dict(metal=BRASS, wood=WOOD, glow='green', lidgem='emerald', seam=True, keyglow=True, studs='emerald', gems=[]),
  dict(metal=SILVER, wood=WOOD, glow='blue', lidgem='sapphire', seam=True, keyglow=True, studs='sapphire', gems=[],
       sparks_closed=[(-4, 14, True)]),
  dict(metal=GOLD, wood=WOOD, glow='violet', lidgem='amethyst', seam=True, keyglow=True, studs='amethyst', gems=[],
       closedrays=5, crlen=9, sparks_closed=[(-4, 14, True), (63, 12, True)]),
  dict(metal=GOLD, wood=WOOD, glow='gold', lidgem='ruby', seam=True, keyglow=True, studs='ruby', gems=[],
       closedrays=9, crlen=10, sparks_closed=[(-4, 14, False), (63, 12, False)]),
  dict(metal=GOLD, wood=EBONY, glow='crimson', lidgem='ruby', seam=True, keyglow=True, studs='ruby', gems=[],
       closedrays=11, crlen=14, glowseams=True, sparks_closed=[(-5, 12, False), (64, 10, False), (4, -4, True), (56, -4, True)]),
]

if __name__ == '__main__':
    for k, sp in SPECS.items():
        chest(sp, False).save(os.path.join(HERE, k + '-closed.png')); chest(sp, True).save(os.path.join(HERE, k + '-open.png'))
    for i, sp in enumerate(LADDER, 1):
        chest(sp, False).save(os.path.join(HERE, 'ladder-%d.png' % i))
    print('ok')

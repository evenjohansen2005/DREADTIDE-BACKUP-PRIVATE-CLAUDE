# s10 THE OPEN MOMENT (brief 132). Flat frontal pixel chests; focus on the OPEN state bursting.
# Run: python3 make.py  (writes c1..c4 closed/open + ladder-1..4 at 1x, transparent)
import os, random
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))

P = {
 'o': (36, 18, 30),      # outline (purple-brown)
 'd': (118, 48, 22),     # gold dark (red-orange)
 'm': (190, 96, 22),     # gold mid-dark
 'g': (236, 156, 30),    # gold
 'y': (255, 210, 62),    # gold light
 'w': (255, 246, 172),   # gold highlight (warm)
 'k': (255, 255, 255),   # white sparkle
 '1': (60, 30, 36),      # wood darkest
 '2': (104, 54, 38),     # wood dark
 '3': (146, 82, 46),     # wood
 '4': (182, 112, 60),    # wood light
 'i': (22, 12, 26),      # interior darkest
 'j': (54, 28, 42),      # interior
 'R': (110, 8, 44),      # ruby dark
 'r': (214, 26, 56),     # ruby
 'p': (255, 104, 104),   # ruby light
 'E': (12, 84, 70),      # emerald dark
 'e': (36, 178, 84),     # emerald
 'f': (150, 244, 120),   # emerald light
 'B': (32, 42, 130),     # sapphire dark
 'b': (56, 120, 240),    # sapphire
 'c': (140, 210, 255),   # sapphire light
 's': (176, 188, 214),   # silver / pearl
 'S': (98, 104, 140),    # silver dark
 'u': (34, 36, 56), 'v': (68, 72, 98), 'x': (110, 116, 144), 'z': (158, 166, 192), 'Z': (214, 222, 238),   # iron
 'L': (255, 244, 206), 'l': (255, 222, 132),   # ray tones
}
IRONMAP = {'d': 'u', 'm': 'v', 'g': 'x', 'y': 'z', 'w': 'Z'}
BRASS_PAL = {'u': (84, 46, 24), 'v': (130, 84, 34), 'x': (170, 126, 50), 'z': (206, 168, 82), 'Z': (238, 216, 146)}
REDWOOD = {'1': (64, 12, 30), '2': (112, 22, 42), '3': (158, 36, 50), '4': (198, 70, 62)}
NAVY = {'1': (14, 18, 44), '2': (26, 36, 78), '3': (40, 58, 112), '4': (64, 88, 150)}
DARKWOOD = {'1': (36, 20, 26), '2': (62, 36, 34), '3': (88, 54, 42), '4': (114, 74, 52)}
IRON = {'d': (40, 40, 58), 'm': (70, 72, 92), 'g': (108, 112, 134), 'y': (150, 156, 176), 'w': (196, 204, 220)}
BRASS = {'d': (92, 52, 26), 'm': (138, 90, 36), 'g': (176, 130, 52), 'y': (208, 170, 80), 'w': (236, 214, 140)}

class C:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.a = [[None] * w for _ in range(h)]
    def px(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h and c is not None: s.a[y][x] = c
    def get(s, x, y):
        return s.a[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.px(x, y, c)
    def hline(s, x0, x1, y, c): s.rect(x0, y, x1, y, c)
    def vline(s, x, y0, y1, c): s.rect(x, y0, x, y1, c)
    def spr(s, rows, x, y):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch not in '. ': s.px(x + i, y + j, ch)
    def layer(s, fn, remap=None):
        t = C(s.w, s.h); fn(t)
        for y in range(s.h):
            for x in range(s.w):
                c = t.a[y][x]
                if c is not None: s.a[y][x] = (remap or {}).get(c, c)
    def outline(s, c='o'):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.a[y][x] is None and any(s.get(x + dx, y + dy) not in (None,) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    add.append((x, y))
        for x, y in add: s.a[y][x] = c
    def save(s, name, pal_over=None):
        pal = dict(P); pal.update(pal_over or {})
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for y in range(s.h):
            for x in range(s.w):
                c = s.a[y][x]
                if c is not None: im.putpixel((x, y), pal[c] + (255,))
        im = im.crop(im.getbbox())
        im.save(os.path.join(HERE, name))
        n = len(set(im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata())) - 1
        print(name, im.size, n, 'colours')

# ---------------- sprites ----------------
COIN = ["..ooo..",
        ".owwyo.",
        "owyyygo",
        "oyyyggo",
        "oyggmmo",
        ".ogmmo.",
        "..ooo.."]
COIN_S = ["oooo", "owyo", "oygo", "oooo"]  # tiny 4x4 (still 2px face)
COIN_E = [".o.", "owo", "oyo", "oyo", "ogo", "omo", ".o."]           # edge-on
COIN_T = [".ooo.", "owyyo", "oyygo", "oggmo", ".ooo."]               # tilted
RUBY = ["..oooo..",
        ".oprrro.",
        "opkprrRo",
        "orprrrRo",
        "orrrrRRo",
        "orrrRRRo",
        ".oRRRRo.",
        "..oooo.."]
RUBY_S = [".oo.", "okro", "orRo", ".oo."]
EMER = [".oooo.",
        "ofkeeo",
        "ofeeEo",
        "oeeeEo",
        "oeeEEo",
        ".oooo."]
SAPH = ["..oo..",
        ".ockb.",
        "ocbbbo",
        "obbbBo",
        ".obBo.",
        "..oo.."]
DIAM = ["oooooo",
        "okkscs",
        ".oscso",
        "..oso.",
        "...o.."]
DIAM = ["ooooooo",
        "okkkcso",
        ".okscso",
        "..ocso.",
        "...oo.."]
PEARL = [".oo.", "okso", "osSo", ".oo."]
SPARK = ["..k..", "..w..", "kwkwk", "..w..", "..k.."]
SPARK_B = ["...k...", "...w...", "...w...", "kwwkwwk", "...w...", "...w...", "...k..."]
SPARK_S = [".k.", "kwk", ".k."]
CROWN = ["o...oo...o",
         "oyo.oyo.oy"[0:10],
         ]
CROWN = ["o...o...o.",
         "owoowoowo.",
         "oyyyyyyyo.",
         "oyrgyegyo.",
         "ogggggggo.",
         "ommmmmmmo.",
         ".ooooooo.."]
CROWN = [r[:9] for r in CROWN]
GOBLET = [".ooooo.",
          "owyyygo",
          "oyyrgmo",
          ".ogggo.",
          "..omo..",
          "..ogo..",
          ".ommmo.",
          ".ooooo."]


# ---------------- chest parts ----------------
def band(cv, x0, y0, x1, y1):
    """vertical gold band, lit from left/top: stepped columns."""
    cv.rect(x0, y0, x1, y1, 'g')
    cv.vline(x0, y0, y1, 'y')
    if x1 - x0 >= 3: cv.vline(x0 + 1, y0, y1, 'y')
    cv.vline(x1, y0, y1, 'm')
def hband(cv, x0, y0, x1, y1, top='w'):
    cv.rect(x0, y0, x1, y1, 'g')
    cv.hline(x0, x1, y0, top)
    if y1 - y0 >= 3: cv.hline(x0, x1, y0 + 1, 'y')
    cv.hline(x0, x1, y1, 'm')
    if y1 - y0 >= 4: cv.hline(x0, x1, y1 - 1, 'g')
def wood(cv, x0, y0, x1, y1, planks=2):
    cv.rect(x0, y0, x1, y1, '3')
    h = y1 - y0 + 1
    cv.hline(x0, x1, y0, '2')                 # shadow under band above
    for k in range(1, planks):
        yy = y0 + h * k // planks
        cv.hline(x0, x1, yy, '1'); cv.hline(x0, x1, yy + 1, '4')
    cv.vline(x0, y0, y1, '2')

def box(cv, x0, y0, W, H, st):
    """front of the box body. st: dict(gems, studs)"""
    x1, y1 = x0 + W - 1, y0 + H - 1
    cv.rect(x0, y0, x1, y1, 'o')
    ix0, iy0, ix1, iy1 = x0 + 1, y0 + 1, x1 - 1, y1 - 1
    wood(cv, ix0, iy0 + 5, ix1, iy1 - 5, 2)
    hband(cv, ix0, iy0, ix1, iy0 + 4)            # top rim
    hband(cv, ix0, iy1 - 4, ix1, iy1, top='y')   # base
    cv.hline(ix0, ix1, iy0 + 5, 'o'); cv.hline(ix0, ix1, iy1 - 5, 'o')
    bw = 6
    for bx in (ix0, ix1 - bw + 1):
        band(cv, bx, iy0 + 5, bx + bw - 1, iy1 - 5)
        cv.vline(bx + bw if bx == ix0 else bx - 1, iy0 + 5, iy1 - 5, 'o')
    q = (ix0 + ix1) // 2
    for bx in (q - 13, q + 10):
        band(cv, bx, iy0 + 5, bx + 3, iy1 - 5); cv.vline(bx - 1, iy0 + 5, iy1 - 5, 'o'); cv.vline(bx + 4, iy0 + 5, iy1 - 5, 'o')
    # lock plate
    lx0, lx1 = q - 5, q + 6
    cv.rect(lx0 - 1, iy0 + 2, lx1 + 1, iy0 + 15, 'o')
    cv.rect(lx0, iy0 + 3, lx1, iy0 + 14, 'g'); cv.hline(lx0, lx1, iy0 + 3, 'w'); cv.vline(lx0, iy0 + 3, iy0 + 14, 'y')
    cv.hline(lx0, lx1, iy0 + 14, 'd'); cv.vline(lx1, iy0 + 3, iy0 + 14, 'm')
    cv.px(lx0 - 1, iy0 + 15, None); cv.px(lx1 + 1, iy0 + 15, None)
    cv.px(lx0 - 1, iy0 + 15, 'o')
    if st.get('lockgem'):
        cv.spr(RUBY_S, q - 1, iy0 + 5)
        cv.rect(q, iy0 + 10, q + 1, iy0 + 12, 'i')
    else:
        cv.rect(q, iy0 + 6, q + 1, iy0 + 8, 'i'); cv.rect(q, iy0 + 9, q + 1, iy0 + 11, 'i'); cv.px(q - 1, iy0 + 7, 'i'); cv.px(q + 2, iy0 + 7, 'i')
    # corner studs
    if st.get('studs'):
        for sx in (ix0 + 1, ix1 - 4, q - 13, q + 10):
            cv.spr(RUBY_S if st['studs'] == 'ruby' else ["oooo", "owyo", "oygo", "oooo"], sx, iy1 - 3)

def lid(cv, x0, y0, W, H, st, closed=True):
    """front face of the domed lid; y0 = top of dome."""
    x1, y1 = x0 + W - 1, y0 + H - 1
    insets = [5, 3, 2, 1, 1]
    for y in range(y0, y1 + 1):
        k = y - y0; ins = insets[k] if k < len(insets) else 0
        cv.hline(x0 + ins, x1 - ins, y, 'o')
    for y in range(y0 + 1, y1):
        k = y - y0; ins = (insets[k] if k < len(insets) else 0) + 1
        cv.hline(x0 + ins, x1 - ins, y, '3')
    # dome top sliver (lighter wood band) and plank lines
    for y in range(y0 + 1, y0 + 4):
        k = y - y0; ins = insets[k] + 1
        cv.hline(x0 + ins, x1 - ins, y, '4' if k < 3 else '3')
    cv.hline(x0 + 2, x1 - 2, y0 + 5, '2')
    cv.hline(x0 + 1, x1 - 1, y0 + (H - 5) // 2 + 3, '1')
    # bottom rim band
    hband(cv, x0 + 1, y1 - 4, x1 - 1, y1 - 1, top='w'); cv.hline(x0 + 1, x1 - 1, y1 - 5, 'o')
    q = (x0 + x1) // 2
    bw = 6
    for bx in (x0 + 1, x1 - bw):
        ys = y0 + 3 if bx == x0 + 1 else y0 + 3
        band(cv, bx, ys, bx + bw - 1, y1 - 5)
    cv.vline(x0 + 1 + bw, y0 + 3, y1 - 5, 'o'); cv.vline(x1 - bw - 1, y0 + 3, y1 - 5, 'o')
    for bx in (q - 13, q + 10):
        band(cv, bx, y0 + 1, bx + 3, y1 - 5); cv.vline(bx - 1, y0 + 1, y1 - 5, 'o'); cv.vline(bx + 4, y0 + 1, y1 - 5, 'o')
    # centre strap with gem
    band(cv, q - 2, y0 + 1, q + 3, y1 - 1); cv.vline(q - 3, y0 + 1, y1 - 5, 'o'); cv.vline(q + 4, y0 + 1, y1 - 5, 'o')
    g = st.get('lidgem', 'ruby')
    if g == 'none': cv.spr(["oooo", "owyo", "oygo", "oooo"], q - 1, y1 - 8)
    if g == 'ruby': cv.spr(RUBY_L if H >= 19 else RUBY, q - 4 if H >= 19 else q - 3, y1 - 12 if H >= 19 else y1 - 10)
    elif g == 'small': cv.spr(RUBY_S, q - 1, y1 - 8)
    elif g == 'jewels':
        cv.spr(RUBY, q - 3, y1 - 10)
        cv.spr(SAPH, q - 13, y0 + 6); cv.spr(EMER, q + 9, y0 + 6)
    # top cap of centre strap
    cv.hline(q - 2, q + 3, y0, 'o')

def interior(cv, x0, y0, W, H):
    cv.rect(x0, y0, x0 + W - 1, y0 + H - 1, 'o')
    cv.rect(x0 + 1, y0, x0 + W - 2, y0 + H - 1, 'i')
    cv.hline(x0 + 2, x0 + W - 3, y0, 'j')       # underside of lid catching a little light
    cv.hline(x0 + 1, x0 + W - 2, y0 + 1, 'j')

# ---------------- treasure ----------------
RUBY_L = ["..oooooo..",
          ".oppprrro.",
          "opkkprrrRo",
          "opkprrrrRo",
          "oprrrrrRRo",
          "orrrrrrRRo",
          "orrrrrRRRo",
          "orrRRRRRRo",
          ".oRRRRRRo.",
          "..oooooo.."]
EMER_L = ["..oooo..",
          ".offeeo.",
          "ofkfeeEo",
          "ofeeeeEo",
          "oeeeeEEo",
          "oeeeEEEo",
          ".oEEEEo.",
          "..oooo.."]
SAPH_L = ["...oo...",
          "..ocbo..",
          ".ockbbo.",
          "ocbbbbBo",
          "obbbbBBo",
          ".obbBBo.",
          "..oBBo..",
          "...oo..."]
DIAM_L = ["ooooooooo",
          "okkkscsSo",
          ".okscsSo.",
          "..oscSo..",
          "...oSo...",
          "....o...."]

def heap2(cv, x0, x1, base_y, peak, rng, shape=0.7):
    cx = (x0 + x1) / 2; half = (x1 - x0) / 2
    tops = {}
    for x in range(x0, x1 + 1):
        t = max(0, 1 - ((x - cx) / half) ** 2)
        tops[x] = base_y - max(1, int(round(peak * t ** shape)))
    for x in range(x0, x1 + 1):
        for y in range(tops[x], base_y + 1):
            cv.px(x, y, 'd' if y - tops[x] > 9 else 'm')
    row = 0
    for y in range(base_y - peak - 3, base_y + 3, 3):
        off = 3 if row % 2 else 0; row += 1
        for x in range(x0 - 3 + off + rng.choice([0, 1]), x1 + 2, 6):
            xc = min(max(x + 2, x0), x1)
            if y < tops[xc] - 2: continue
            dk = (y - tops[xc]) > 9
            if dk:
                cv.spr(["  gg ", " gggm", "  mm "], x - 1, y)
            else:
                cv.spr([" wyy ", "yyygg", " ggm "], x - 1, y)
    return tops

def sprinkle(cv, tops, x0, x1, base, rng, n):
    pats = [["kr", "rR"], ["fe", "eE"], ["cb", "bB"], ["ks", "sS"]]
    done = 0; tries = 0
    while done < n and tries < 500:
        tries += 1
        x = rng.randint(x0 + 2, x1 - 3)
        if tops[x] + 2 > base - 3: continue
        y = rng.randint(tops[x] + 2, base - 3)
        if y > tops[x] + 9: continue
        cv.spr(pats[done % 4], x, y); done += 1

def star_flash(cv, cx, cy, A, B):
    for y in range(cy - B, cy + B + 1):
        for x in range(cx - A, cx + A + 1):
            u = (abs(x - cx) / A) ** 0.62 + (abs(y - cy) / B) ** 0.62
            if u <= 1: cv.px(x, y, 'L' if u < 0.6 else 'l')

def place(cv, spr, cx, cy):
    cv.spr(spr, cx - len(spr[0]) // 2, cy - len(spr) // 2)

# ================= CHESTS =================
W = 64
def closed_chest(st, name, extra=None, pal=None):
    cv = C(W + 30, 80)
    X = 14
    box(cv, X, 40, W, 30, st)
    lid(cv, X, 22, W, 19, st)
    if extra: extra(cv, X)
    cv.outline()
    cv.save(name, pal)
    return cv

def open_frame(cv, X, LY, BY, gap):
    """lid raised (front face), dark gap, returns base y for treasure"""
    lid(cv, X, LY, W, 19, {'lidgem': 'ruby'})
    interior(cv, X + 1, LY + 18, W - 2, BY - (LY + 18) + 2)

def lid_back(cv, x0, y0, W, H):
    """lid flung back: we see its dark INSIDE, framed by a metal rim."""
    x1, y1 = x0 + W - 1, y0 + H - 1
    ins = [5, 3, 2, 1, 1]
    for y in range(y0, y1 + 1):
        k = y - y0; i = ins[k] if k < len(ins) else 0
        cv.hline(x0 + i, x1 - i, y, 'o')
    for y in range(y0 + 1, y1 + 1):
        k = y - y0; i = (ins[k] if k < len(ins) else 0) + 1
        cv.hline(x0 + i, x1 - i, y, 'g')
        cv.px(x0 + i, y, 'y'); cv.px(x1 - i, y, 'm')
    for y in range(y0 + 3, y1 + 1):
        k = y - y0; i = (ins[k] if k < len(ins) else 0) + 3
        cv.hline(x0 + i, x1 - i, y, 'o')
    for y in range(y0 + 4, y1 + 1):
        k = y - y0; i = (ins[k] if k < len(ins) else 0) + 4
        cv.hline(x0 + i, x1 - i, y, 'j')
        cv.px(x0 + i, y, 'i'); cv.px(x1 - i, y, 'i')
    for yy in range(y0 + 8, y1, 5): cv.hline(x0 + 5, x1 - 5, yy, 'i')
    cv.hline(x0 + 1, x1 - 1, y1, 'g')

def c1_closed(): closed_chest({'studs': 'ruby', 'lidgem': 'ruby'}, 'c1-closed.png')

# --- c2 GEYSER: dark iron-bound chest, lid thrown back, a tall fountain of gold with a crown on top
def c2_body(X, BY):
    return lambda t: box(t, X, BY, W, 30, {'studs': 'gold'})
def c2_closed():
    cv = C(W + 30, 80); X = 14
    cv.layer(lambda t: (box(t, X, 40, W, 30, {'studs': 'gold'}), lid(t, X, 22, W, 19, {'lidgem': 'none'})), IRONMAP)
    cv.spr(RUBY, X + 29, 30)
    cv.outline(); cv.save('c2-closed.png', DARKWOOD)
# --- c3 CASCADE: red lacquer coffer; gold pours over the lip in two streams onto piles at its feet, pearl strand draped
def c3_closed():
    cv = C(W + 30, 80); X = 14
    box(cv, X, 40, W, 30, {'studs': 'ruby', 'lockgem': True}); lid(cv, X, 22, W, 19, {'lidgem': 'ruby'})
    cv.outline(); cv.save('c3-closed.png', REDWOOD)
def ground_pile(cv, x0, x1, gy, peak, rng):
    tops = heap2(cv, x0, x1, gy, peak, rng, shape=0.9)
    return tops
# --- c4 BURST: navy-and-gold chest, the open moment as an explosion: stepped light wedges, gold blasting up and out
RAY_DIRS = [(-1.0, -0.35), (-0.55, -1.0), (0.0, -1.0), (0.55, -1.0), (1.0, -0.35)]
def rays(cv, cx, cy, length, width):
    import math
    for k, (dx, dy) in enumerate(RAY_DIRS):
        n = math.hypot(dx, dy); dx /= n; dy /= n
        for t in range(6, length):
            half = width * t / length
            col = 'L' if t < length * 0.55 else 'l'
            for w_ in range(-int(half), int(half) + 1):
                cv.px(int(round(cx + dx * t - dy * w_)), int(round(cy + dy * t + dx * w_)), col)
def c4_closed():
    cv = C(W + 30, 80); X = 14
    box(cv, X, 40, W, 30, {'studs': 'ruby'}); lid(cv, X, 22, W, 19, {'lidgem': 'jewels'})
    cv.outline(); cv.save('c4-closed.png', NAVY)
# --- LADDER: c1 getting richer (closed, as it climbs before opening)

# ---------------- big treasure sprites (the heroes of the open moment) ----------------
RUBY_XL = ["...oooooo...",
           "..opppprro..",
           ".oppkkprrRo.",
           "oppkkprrrrRo",
           "opkpprrrrRRo",
           "oprrrrrrrRRo",
           "orrrrrrrRRRo",
           "orrrrrrRRRRo",
           ".orrRRRRRRo.",
           "..oRRRRRRo..",
           "...oooooo..."]
EMER_XL = ["..oooooo..",
           ".offffeeo.",
           "offkkfeeEo",
           "ofkffeeeEo",
           "ofeeeeeeEo",
           "oeeeeeeEEo",
           "oeeeeeEEEo",
           ".oEEEEEEo.",
           "..oooooo.."]
SAPH_XL = ["....oo....",
           "...ocbo...",
           "..ockbbo..",
           ".ocbkbbbo.",
           "ocbbbbbbBo",
           "obbbbbbBBo",
           ".obbbbBBo.",
           "..obbBBo..",
           "...oBBo...",
           "....oo...."]
DIAM_XL = ["..ooooooo..",
           ".okkkscsSo.",
           "okkkssccsSo",
           "occcccccccS"[:10] + "o",
           ".okscsscSo.",
           "..okscsSo..",
           "...oscSo...",
           "....oSo....",
           ".....o....."]
CROWN_XL = ["o....o....o",
            "ow..owo..wo",
            "oyo.oyo.oyo",
            "oyyoyyyoyyo",
            "oyyyyyyyygo",
            "oyrryeeybbo",
            "ogrrgeegbbo",
            "ogggggggggo",
            "ommmmmmmmmo",
            ".ooooooooo."]
CHALICE = [".ooooooo.",
           "oksssssSo",
           "osskssSSo",
           ".osssSSo.",
           "..osSSo..",
           "...oso...",
           "...oSo...",
           "..osssSo.",
           ".ooooooo."]
CHALICE = [r[:9] for r in CHALICE]
COIN_XL = ["..ooooo..",
           ".owwwyyo.",
           "owwyyyygo",
           "owyyyyggo",
           "oyyyyyggo",
           "oyyygggmo",
           "oygggggmo",
           ".ogmmmmo.",
           "..ooooo.."]

def heap3(cv, x0, x1, base_y, peak, rng, shape=0.7):
    """coin mound: big readable coin lenses separated by dark gaps; darker toward the base."""
    cx = (x0 + x1) / 2; half = (x1 - x0) / 2
    tops = {}
    for x in range(x0, x1 + 1):
        t = max(0, 1 - ((x - cx) / half) ** 2)
        tops[x] = base_y - max(1, int(round(peak * t ** shape)))
    for x in range(x0, x1 + 1):
        for y in range(tops[x], base_y + 1):
            cv.px(x, y, 'd' if y - tops[x] > 8 else 'm')
    row = 0
    for y in range(base_y - peak - 3, base_y + 3, 4):
        off = 3 if row % 2 else 0; row += 1
        for x in range(x0 - 4 + off + rng.choice([0, 1]), x1 + 3, 7):
            xc = min(max(x + 3, x0), x1)
            if y < tops[xc] - 3: continue
            if (y - tops[xc]) > 8:
                cv.spr(["  ggg  ", " ggggm ", "  mmm  "], x - 1, y)
            else:
                cv.spr(["  wyy  ", " yyyygg", "  ggmm "], x - 1, y)
    return tops

def place(cv, spr, cx, cy):
    cv.spr(spr, cx - len(spr[0]) // 2, cy - len(spr) // 2)

def on(cv, tops, spr, x, sink=0):
    """seat a sprite on the heap surface at column x (sink = px buried)."""
    t = min(tops.get(xx, 999) for xx in range(x - 1, x + 2))
    place(cv, spr, x, t - len(spr) // 2 + 1 + sink)

def fx(cv, items):
    for s_, x, y in items: place(cv, s_, x, y)

# ================= OPEN CHESTS (the lens) =================
# All open chests keep the whole picture <= ~86 art px tall so the CHEST stays big; the spray fans SIDEWAYS, low and close.

def classic_open(name):
    rng = random.Random(5)
    cv = C(140, 100); X = 38; LY = 20; BY = 56; q = X + W // 2
    lid(cv, X, LY, W, 15, {'lidgem': 'ruby'})
    interior(cv, X + 1, LY + 14, W - 2, BY - (LY + 14) + 2)
    tops = heap3(cv, X + 2, X + W - 3, BY + 5, 19, rng, 0.6)
    sprinkle(cv, tops, X + 2, X + W - 3, BY + 5, rng, 10)
    on(cv, tops, CHALICE, q - 22, 3); on(cv, tops, SAPH_XL, q - 13, 3); on(cv, tops, EMER_XL, q + 12, 3)
    on(cv, tops, DIAM_XL, q + 23, 3); on(cv, tops, RUBY_XL, q, 3)
    on(cv, tops, COIN, q - 28, 2); on(cv, tops, COIN_T, q + 28, 2)
    box(cv, X, BY, W, 30, {'studs': 'ruby', 'lockgem': True})
    fx(cv, [(COIN, X + 6, BY + 4), (COIN_T, X + 13, BY + 6), (COIN, X + W - 8, BY + 5), (COIN_E, X + W - 14, BY + 9)])
    # the spray: two low arcs leaving the mouth
    fx(cv, [(COIN_XL, X - 6, LY + 8), (EMER_L, X - 16, LY + 22), (COIN_E, X - 20, LY + 38), (COIN_T, X - 14, BY + 20),
            (COIN_XL, X + W + 5, LY + 6), (RUBY_L, X + W + 15, LY + 20), (COIN, X + W + 19, LY + 36), (COIN_E, X + W + 13, BY + 22),
            (COIN, q - 12, LY - 8), (COIN_E, q + 13, LY - 10), (RUBY_S, q - 2, LY - 13)])
    fx(cv, [(SPARK_B, q - 24, LY - 8), (SPARK_B, q + 27, LY - 6), (SPARK, X - 22, LY + 2), (SPARK, X + W + 22, BY + 4),
            (SPARK_S, q + 6, tops[q + 6] - 2), (SPARK_S, q - 9, tops[q - 9] - 1), (SPARK_S, X - 5, BY + 26)])
    cv.outline(); cv.save(name)

def c2_open(metal=IRONMAP, name='c2-open.png', pal=DARKWOOD):
    rng = random.Random(11)
    cv = C(140, 100); X = 38; BY = 58; q = X + W // 2
    cv.layer(lambda t: lid_back(t, X, BY - 32, W, 34), metal)
    tops = heap3(cv, X + 2, X + W - 3, BY + 5, 40, rng, shape=1.25)
    sprinkle(cv, tops, X + 2, X + W - 3, BY + 5, rng, 14)
    on(cv, tops, CROWN_XL, q, 2)
    on(cv, tops, RUBY_XL, q - 7, 9); on(cv, tops, EMER_XL, q + 8, 8)
    on(cv, tops, SAPH_XL, q - 16, 4); on(cv, tops, DIAM_XL, q + 18, 4)
    on(cv, tops, CHALICE, q - 25, 3); on(cv, tops, COIN_XL, q + 26, 3)
    cv.layer(lambda t: box(t, X, BY, W, 30, {'studs': 'ruby' if not metal else 'gold'}), metal)
    fx(cv, [(COIN, X + 5, BY + 4), (COIN_T, X + 12, BY + 6), (COIN, X + W - 8, BY + 4), (COIN_E, X + W - 14, BY + 8)])
    fx(cv, [(COIN_XL, q - 18, BY - 46), (COIN_E, q - 30, BY - 36), (EMER_L, X - 8, BY - 22), (COIN, X - 14, BY - 6), (COIN_T, X - 10, BY + 12),
            (COIN_T, q + 18, BY - 48), (COIN_XL, q + 31, BY - 36), (SAPH_L, X + W + 7, BY - 20), (COIN_E, X + W + 13, BY - 4), (COIN, X + W + 10, BY + 14)])
    fx(cv, [(SPARK_B, q + 1, BY - 56), (SPARK, q - 26, BY - 52), (SPARK, q + 24, BY - 58), (SPARK_S, X - 20, BY - 30), (SPARK_S, X + W + 18, BY - 28),
            (SPARK_S, q + 5, tops[q + 5] + 14), (SPARK, X - 4, BY + 26)])
    cv.outline(); cv.save(name, pal)

def c3_open():
    rng = random.Random(7)
    cv = C(150, 100); X = 43; LY = 18; BY = 54; q = X + W // 2
    lid(cv, X, LY, W, 15, {'lidgem': 'ruby'})
    interior(cv, X + 1, LY + 14, W - 2, BY - (LY + 14) + 2)
    tops = heap3(cv, X + 2, X + W - 3, BY + 5, 16, rng, 0.5)
    sprinkle(cv, tops, X + 2, X + W - 3, BY + 5, rng, 8)
    on(cv, tops, RUBY_XL, q, 3); on(cv, tops, EMER_XL, q - 13, 3); on(cv, tops, SAPH_XL, q + 13, 3)
    on(cv, tops, DIAM_XL, q + 24, 3); on(cv, tops, CHALICE, q - 24, 2)
    box(cv, X, BY, W, 30, {'studs': 'ruby', 'lockgem': True})
    for k in range(0, 25, 3):
        x = X + 3 + k; y = BY + 1 + int(7 * (1 - ((k - 12) / 12) ** 2)); cv.spr(PEARL, x, y)
    for k in range(0, 19, 3):
        x = X + 44 + k; y = BY + 1 + int(5 * (1 - ((k - 9) / 9) ** 2)); cv.spr(PEARL, x, y)
    # two gold waterfalls down the front corners
    for sx, seq in ((X + 2, [COIN_XL, COIN_E, COIN_T, COIN]), (X + W - 10, [COIN_T, COIN_XL, COIN_E, COIN])):
        y = BY - 3
        for s_ in seq:
            cv.spr(s_, sx + (3 if s_ is COIN_E else (1 if s_ is COIN_T else 0)), y); y += 7
    gy = BY + 30
    heap3(cv, X - 18, X + 12, gy, 10, rng, 0.9); heap3(cv, X + W - 13, X + W + 17, gy, 9, rng, 0.9)
    fx(cv, [(EMER_L, X - 7, gy - 10), (RUBY_L, X + W + 5, gy - 10), (COIN_T, X - 20, gy - 3), (COIN_XL, X + W + 18, gy - 4), (COIN, X - 26, gy - 1)])
    fx(cv, [(COIN_XL, X - 8, LY + 4), (COIN_E, X - 17, LY + 18), (COIN_T, X + W + 6, LY + 2), (SAPH_L, X + W + 15, LY + 16),
            (COIN, q - 10, LY - 8), (COIN_E, q + 12, LY - 9)])
    fx(cv, [(SPARK_B, q - 26, LY - 6), (SPARK_B, q + 28, LY - 8), (SPARK, X - 22, BY - 4), (SPARK, X + W + 24, BY + 2), (SPARK_S, q + 6, tops[q + 6] - 2)])
    cv.outline(); cv.save('c3-open.png', REDWOOD)

def c4_open():
    """JEWEL BURST: navy-and-gold chest whose treasure is GEMS, not gold: a packed heap of every colour, gems flying."""
    rng = random.Random(21)
    cv = C(150, 100); X = 43; LY = 20; BY = 56; q = X + W // 2
    lid(cv, X, LY, W, 15, {'lidgem': 'jewels'})
    interior(cv, X + 1, LY + 14, W - 2, BY - (LY + 14) + 2)
    tops = heap3(cv, X + 2, X + W - 3, BY + 5, 19, rng, 0.6)
    sprinkle(cv, tops, X + 2, X + W - 3, BY + 5, rng, 10)
    mids = [RUBY, EMER, SAPH, DIAM, RUBY, EMER_L, SAPH_L, PEARL, RUBY_L]
    peak = 21; half = (W - 6) / 2
    for y in range(BY - 2, BY - peak, -6):
        off = rng.randint(0, 4)
        for x in range(X + 4 + off, X + W - 5, 12):
            t = max(0, 1 - ((x - q) / half) ** 2)
            if BY + 5 - y > peak * t ** 0.6: continue
            place(cv, rng.choice(mids), x + rng.randint(-1, 1), y)
    for s_, x, dy in [(CHALICE, q - 23, -11), (EMER_XL, q - 12, -16), (SAPH_XL, q + 12, -16), (DIAM_XL, q + 23, -11), (RUBY_XL, q, -20)]:
        place(cv, s_, x, BY + 2 + dy)
    box(cv, X, BY, W, 30, {'studs': 'ruby', 'lockgem': True})
    for k in range(0, 22, 3):
        x = X + W - 27 + k; y = BY + 1 + int(6 * (1 - ((k - 11) / 11) ** 2)); cv.spr(PEARL, x, y)
    fx(cv, [(EMER_L, X - 6, LY + 6), (RUBY, X - 17, LY + 20), (DIAM, X - 21, LY + 36), (PEARL, X - 14, BY + 20), (SAPH, X - 4, LY - 4),
            (SAPH_L, X + W + 5, LY + 4), (RUBY_L, X + W + 16, LY + 18), (EMER, X + W + 20, LY + 34), (PEARL, X + W + 14, BY + 22), (DIAM, X + W + 3, LY - 6),
            (RUBY_S, q - 12, LY - 8), (EMER, q + 12, LY - 10), (COIN, q, LY - 12)])
    fx(cv, [(SPARK_B, q - 26, LY - 8), (SPARK_B, q + 28, LY - 4), (SPARK, X - 24, LY + 2), (SPARK, X + W + 24, BY + 2),
            (SPARK_S, q + 6, BY - 20), (SPARK_S, q - 16, BY - 12), (SPARK_S, X - 6, BY + 28)])
    cv.outline(); cv.save('c4-open.png', NAVY)

def ladder():
    def l1():
        cv = C(W + 30, 80); X = 14
        cv.layer(lambda t: (box(t, X, 40, W, 30, {}), lid(t, X, 22, W, 19, {'lidgem': 'none'})), IRONMAP)
        cv.outline(); cv.save('ladder-1.png', DARKWOOD)
    def l2():
        cv = C(W + 30, 80); X = 14
        cv.layer(lambda t: (box(t, X, 40, W, 30, {'studs': 'gold'}), lid(t, X, 22, W, 19, {'lidgem': 'small'})), IRONMAP)
        cv.outline(); cv.save('ladder-2.png', dict(DARKWOOD, **BRASS_PAL))
    def l3():
        closed_chest({'studs': 'ruby', 'lidgem': 'ruby'}, 'ladder-3.png', pal=DARKWOOD)
    def l4():
        def ex(cv, X):
            for x, s_ in [(X + 8, COIN_T), (X + 18, COIN), (X + 40, COIN), (X + 50, COIN_T)]:
                cv.spr(s_, x, 36)
            for s_, x, y in [(SPARK_B, X - 6, 18), (SPARK_B, X + W + 4, 14), (SPARK_S, X + 20, 16), (SPARK_S, X + W + 6, 50), (SPARK, X - 8, 58)]:
                place(cv, s_, x, y)
        def ex2(cv, X):
            ex(cv, X)
            place(cv, RUBY_XL, X + 32, 31)
            place(cv, SAPH_L, X + 10, 56); place(cv, EMER_L, X + 54, 56)
            place(cv, SAPH, X + 22, 30); place(cv, EMER, X + 42, 30)
        closed_chest({'studs': 'ruby', 'lidgem': 'jewels', 'lockgem': True}, 'ladder-4.png', ex2, pal=DARKWOOD)
    l1(); l2(); l3(); l4()

if __name__ == '__main__':
    # c1 = GOLD GEYSER (best): dark wood, gold bands, lid thrown back, a mountain of gold crowned
    closed_chest({'studs': 'ruby', 'lidgem': 'ruby'}, 'c1-closed.png', pal=DARKWOOD); c2_open({}, 'c1-open.png', DARKWOOD)
    # c2 = CLASSIC OVERFLOW (his layout, bigger, with the spray)
    closed_chest({'studs': 'ruby', 'lidgem': 'ruby', 'lockgem': True}, 'c2-closed.png'); classic_open('c2-open.png')
    c3_closed(); c3_open(); c4_closed(); c4_open(); ladder()

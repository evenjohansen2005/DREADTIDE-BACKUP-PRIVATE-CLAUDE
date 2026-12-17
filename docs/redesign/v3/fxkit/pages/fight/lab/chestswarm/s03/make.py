# s03 ROYAL HOARD chests (brief 132). Flat 2D, frontal, 1x art px, transparent bg. python3 make.py
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))

def hx(s): s = s.lstrip('#'); return tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)

# ---------- shared ramps (hue-shifted: shadows redder/cooler, highlights warmer) ----------
OUT = hx('1c0b10')            # silhouette + inner separators
GOLD = [hx('6e2a14'), hx('b45a18'), hx('e89a22'), hx('ffcf3a'), hx('fff4a8')]   # g0 dark .. g4 highlight
WHITE = hx('ffffff')
RUBY = [hx('5c0a26'), hx('c8183c'), hx('ff5a6e')]
EMER = [hx('0c3e3a'), hx('18a656'), hx('7cf08a')]
SAPH = [hx('141c6a'), hx('2c64e8'), hx('7cc8ff')]
AMET = SAPH
PEARL = [hx('5a6a9a'), hx('dcd8ec')]
VOID = hx('2a0f1e')           # chest interior (dark, so treasure pops)
VOID2 = hx('431a2a')
DIAM = [PEARL[0], PEARL[1], WHITE]

class C:
    def __init__(s, w, h): s.w, s.h = w, h; s.p = [[None] * w for _ in range(h)]
    def px(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h and c is not None: s.p[y][x] = c
    def get(s, x, y): return s.p[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.px(x, y, c)
    def spr(s, x, y, rows, m):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch != ' ' and ch != '.': s.px(x + i, y + j, m[ch])
    def outline(s, c=OUT):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.p[y][x] is None and any(s.get(x + dx, y + dy) is not None for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): add.append((x, y))
        for x, y in add: s.p[y][x] = c
    def save(s, name):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        cols = set()
        for y in range(s.h):
            for x in range(s.w):
                if s.p[y][x]: im.putpixel((x, y), s.p[y][x]); cols.add(s.p[y][x])
        im = im.crop(im.getbbox()); im.save(os.path.join(HERE, name))
        return len(cols)

# ---------- parts ----------
def gold(cv, x0, y0, x1, y1, ring=True, G=GOLD):
    """bevelled gold bar with a dark separator ring"""
    if ring: cv.rect(x0 - 1, y0 - 1, x1 + 1, y1 + 1, OUT)
    cv.rect(x0, y0, x1, y1, G[3])
    cv.rect(x0, y0, x1, y0, G[4])
    if y1 - y0 >= 2: cv.rect(x0, y1, x1, y1, G[1])
    if x1 - x0 >= 3:
        cv.rect(x1, y0 + 1, x1, y1, G[2])
        cv.rect(x0, y0 + 1, x0, y1 - 1, G[4] if y1 - y0 < 3 else G[3])

def panel(cv, x0, y0, x1, y1, P, planks=True):
    """recessed panel: P=[dark, mid, light]; top shadow row (recess), plank lines"""
    cv.rect(x0, y0, x1, y1, P[1])
    cv.rect(x0, y0, x1, y0, P[0])
    if planks:
        y = y0 + 1; k = 0
        while y <= y1:
            cv.rect(x0, y, x1, y, P[2]);       # plank top lit
            y2 = y + 3
            if y2 <= y1: cv.rect(x0, y2, x1, y2, P[0])
            y = y2 + 1; k += 1

GEM = {  # gem sprites: O = gem dark, M = mid, L = light, W = white sparkle
    'round7': [" OOO ", "OMMLO", "OMWLO", "OMMMO", " OOO "],
    'big9': ["  OOOOO  ", " OMMMLLO ", "OMMMMLWLO", "OMMMMMLLO", "OMMMMMMMO", "OOMMMMMOO", " OOMMMOO ", "   OOO   "],
    'oval': [" OOO ", "OMLWO", "OMMLO", "OMMMO", "OMMMO", " OOO "],
    'dia': ["  O  ", " OLO ", "OMWLO", " OMO ", "  O  "],
    'sq4': ["OOOO", "OLWO", "OMMO", "OOOO"],
    'stud3': ["OMO", "MWM", "OMO"],
    'tear': ["  O  ", " OLO ", "OMWLO", "OMMMO", " OOO "],
    'gem7': ["  OOO  ", " OMMLO ", "OMMMLWO", "OMMMMLO", "OMMMMMO", " OOMOO ", "   O   "],
    'emer6': ["OOOOOO", "OMLLWO", "OMMMLO", "OMMMMO", "OMMMMO", "OOOOOO"],
    'big13': ["    OOOOO    ", "  OOMMMMLOO  ", " OMMMMMMLWLO ", " OMMMMMMMLWO ", "OMMMMMMMMLLLO", "OMMMMMMMMMLLO", "OMMMMMMMMMMLO", "OOMMMMMMMMMMO", " OOMMMMMMMMO ", " OOOMMMMMMOO ", "   OOOOOOO   "],
    'gem9': ["OOOOOOOOO", "OLLLLLLWO", "OLMMMMMLO", "OLMMMMMLO", "OMMMMMMMO", "OMMMMMMMO", "OOMMMMMOO", "OOOOOOOOO"],
    'dia9': ["  OOOOO  ", " OLWLLMO ", "OLLLLMMMO", "OOOOOOOOO", " OLLMMMO ", "  OLMMO  ", "   OMO   ", "    O    "],
    'cab': [" OOOO ", "OMMLWO", "OMMMLO", " OOOO "],
}
def gem(cv, x, y, shape, R):
    cv.spr(x, y, GEM[shape], {'O': R[0], 'M': R[1], 'L': R[2], 'W': WHITE})

def coin(cv, x, y, G=GOLD):
    cv.spr(x, y, [" 3444 ", "334443", "233332", " 2222 "], {'2': G[1], '3': G[2], '4': G[4] if False else G[3], '5': G[4]})
    cv.px(x + 2, y + 1, G[4])

def pearl_string(cv, xa, xb, ya, sag, P=PEARL):
    """pearls (2x2) hanging between two points, every 3 px, with a sag"""
    n = xb - xa
    x = xa
    while x <= xb:
        t = (x - xa) / max(1, n)
        y = ya + round(sag * 4 * t * (1 - t))
        cv.rect(x, y, x + 1, y + 1, P[1]); cv.px(x + 1, y + 1, P[0]); cv.px(x, y, WHITE)
        cv.px(x - 1, y + 1, OUT) if cv.get(x - 1, y + 1) not in (P[1], WHITE, P[0]) else None
        x += 3

def crown(cv, x, y, G=GOLD, jewel=RUBY, big=True):
    """crown 17x11, points + band with jewels"""
    rows = [
        "O.......O.......O",
        "OO.....OWO.....OO",
        "O4O...O444O...O4O",
        "O44O.O43334O.O43O",
        "O443O4433344O433O",
        "O44333433333433 O",
        "OOOOOOOOOOOOOOOOO",
        "O444444444444444O",
        "O3RR33SS3RR3SS33O",
        "O222222222222222O",
        "OOOOOOOOOOOOOOOOO",
    ]
    rows = [r.replace(' ', '3') for r in rows]
    cv.spr(x, y, rows, {'O': OUT, '4': G[4], '3': G[3], '2': G[1], 'W': WHITE, 'R': jewel[1], 'S': SAPH[1]})
    # point orbs
    for px_ in (0, 8, 16): cv.px(x + px_, y - 1, OUT)
    gem(cv, x + 7, y - 3, 'stud3', PEARL + [WHITE])

# ---------- chest builder ----------
def chest(W, opn, style):
    LH, BH = style.get('LH', 17), style.get('BH', 26)
    gap = style.get('gap', 20) if opn else 0
    top_pad = style.get('tp', 16) if opn else (8 if style.get('crest') else 2)
    H = top_pad + LH + gap + BH + 8
    cv = C(W + 8, H)
    ox = 4; ly = top_pad; by = ly + LH + gap
    P = style['panel']; G = style.get('gold', GOLD); A = style['accent']
    # --- lid ---
    shape = style.get('lid', 'barrel')
    for y in range(LH):
        for x in range(W):
            if shape == 'barrel':
                r = 4 - y
                inset = {0: 4, 1: 2, 2: 1}.get(y, 0)
            elif shape == 'dome':
                import math
                inset = 0
                R_ = 11
                if y < R_: inset = int(round((W / 2 - 2) * (1 - math.sqrt(max(0, 1 - ((R_ - y) / (R_ + 0.5)) ** 2)))))
            else: inset = 0
            if inset <= x < W - inset: cv.px(ox + x, ly + y, P[1])
    panel_rows = (ly + 2, ly + LH - 5)
    # wood planks of lid
    for x in range(W):
        for y in range(panel_rows[0], panel_rows[1] + 1):
            if cv.get(ox + x, y) is not None:
                k = (y - panel_rows[0]) % 5
                cv.px(ox + x, y, P[2] if k == 0 else (P[0] if k == 4 else P[1]))
    # lid frame: top edge gold for barrel, lip at bottom
    gold(cv, ox + 1, ly + LH - 4, ox + W - 2, ly + LH - 1, G=G)
    # side frames
    if shape != 'dome':
        gold(cv, ox + 1, ly + 3, ox + 3, ly + LH - 4, G=G)
        gold(cv, ox + W - 4, ly + 3, ox + W - 2, ly + LH - 4, G=G)
    # bands
    for bx in style['bands']:
        x0 = ox + bx; x1 = x0 + style.get('bandw', 4) - 1
        top = ly + 0
        while cv.get(x0, top) is None and top < ly + 8: top += 1
        gold(cv, x0, max(ly, top - (1 if shape == 'barrel' else 0)), x1, ly + LH - 4, G=G)
    # gem encrusting on lid bands
    for (gx, gy, shp, R) in style.get('lidgems', []):
        gem(cv, ox + gx, ly + gy, shp, R)
    # --- interior & treasure (open) ---
    if opn:
        cv.rect(ox + 1, ly + LH, ox + W - 2, by + 2, VOID)
        cv.rect(ox + 1, ly + LH, ox + W - 2, ly + LH + 1, OUT)        # lid underside shadow
        cv.rect(ox + 1, ly + LH + 2, ox + W - 2, ly + LH + 3, VOID2)
        # back corner posts
        for x0 in (ox + 1, ox + W - 4):
            gold(cv, x0, ly + LH, x0 + 2, by, ring=True, G=[G[0], G[0], G[1], G[2], G[3]])
        style['heap'](cv, ox, ly, by, W)
    # --- body ---
    for y in range(by, by + BH):
        for x in range(W):
            if y == by + BH - 1 and (x == 0 or x == W - 1): continue
            cv.px(ox + x, y, P[1])
    panel(cv, ox + 4, by + 5, ox + W - 5, by + BH - 6, P)
    gold(cv, ox + 0, by, ox + W - 1, by + 3, G=G)                       # top rim
    gold(cv, ox + 0, by + BH - 5, ox + W - 1, by + BH - 1, G=G)          # base
    gold(cv, ox + 0, by + 4, ox + 3, by + BH - 6, G=G)
    gold(cv, ox + W - 4, by + 4, ox + W - 1, by + BH - 6, G=G)
    for bx in style['bands']:
        x0 = ox + bx; gold(cv, x0, by + 4, x0 + style.get('bandw', 4) - 1, by + BH - 6, G=G)
    # lock plate
    cx = ox + W // 2
    lw = style.get('lockw', 6)
    ty = by - (0 if opn else 4)
    cv.rect(cx - lw - 1, ty - 1, cx + lw, by + 12, OUT)
    cv.rect(cx - lw, ty, cx + lw - 1, by + 11, G[3])
    cv.rect(cx - lw, ty, cx + lw - 1, ty, G[4]); cv.rect(cx + lw - 1, ty + 1, cx + lw - 1, by + 11, G[2])
    cv.rect(cx - lw, by + 11, cx + lw - 1, by + 11, G[1])
    # rounded bottom of lock plate
    cv.px(cx - lw, by + 11, OUT); cv.px(cx + lw - 1, by + 11, OUT); cv.px(cx - lw - 1, by + 12, None)
    if style.get('lockgem'):
        gem(cv, cx - 3, ty + 1, 'round7', A) if False else gem(cv, cx - 3, by + 2, 'round7', A)
        cv.rect(cx - 1, by + 8, cx, by + 9, OUT)
    else:
        cv.rect(cx - 1, by + 3, cx, by + 5, OUT); cv.rect(cx - 2, by + 4, cx + 1, by + 4, OUT); cv.rect(cx - 1, by + 6, cx, by + 9, OUT)
    # corner studs on base
    for sx in style.get('studs', []):
        gem(cv, ox + sx, by + BH - 4, 'stud3', A)
    # lid centre jewel
    if style.get('lidjewel'):
        jx, jy, shp, R = style['lidjewel']; gem(cv, ox + jx, ly + jy, shp, R)
    if opn and style.get('front'): style['front'](cv, ox, ly, by, W)
    if opn and style.get('tumble'): tumble(cv, ox, by, style['tumble'])
    if not opn and style.get('closedfront'): style['closedfront'](cv, ox, ly, by, W)
    if style.get('crest') and not opn: style['crest'](cv, ox, ly, W)
    cv.outline()
    if opn and style.get('spill'): style['spill'](cv, ox, by, BH, W)
    return cv

# ---------- treasure heaps ----------
COIN = [" 3443  ", "3333332", "2222221", " 11111 "]
def coin_mass(cv, ox, base, W, peak, bumps, G=GOLD, seed=3):
    """heap of overlapping coins: mask from a bump profile, filled with dark crevice gold, coins drawn back-to-front"""
    n = len(bumps); tops = {}
    for x in range(1, W - 1):
        t = (x - 1) / (W - 3)
        h = peak * (1 - abs(2 * t - 1) ** 1.6) + bumps[int(round(t * (n - 1)))]
        tops[x] = base - max(1, int(round(h)))
    mask = set()
    for x, t in tops.items():
        for y in range(t, base + 1): mask.add((x, y)); cv.px(ox + x, y, G[0])
    m = {'4': G[4], '3': G[3], '2': G[2], '1': G[1]}
    top = min(tops.values())
    r = 0
    for y in range(top - 1, base + 1, 3):
        off = (r * 3 + seed) % 6; r += 1
        for x in range(-6 + off, W, 6):
            # place coin only if its centre lies in the mask
            if (x + 3, y + 1) in mask or (x + 3, y + 2) in mask:
                for j, row in enumerate(COIN):
                    for i, ch in enumerate(row):
                        if ch != ' ':
                            X, Y = x + i, y + j
                            if (X, Y) in mask or (X, Y + 1) in mask or (X, Y + 2) in mask:
                                deep = Y - tops.get(X, Y)
                                c = ch if deep < 9 else {'4': '3', '3': '2', '2': '1', '1': '1'}[ch]
                                cv.px(ox + X, Y, m[c])
    return tops

def pearl(cv, x, y, P=PEARL):
    cv.spr(x, y, [".W.", "WMM", ".MS"], {'W': WHITE, 'M': P[1], 'S': P[0]})

def pearl_string(cv, xa, xb, ya, sag, P=PEARL, step=3):
    n = xb - xa; x = xa; pts = []
    while x <= xb:
        t = (x - xa) / max(1, n)
        pts.append((x, ya + round(sag * 4 * t * (1 - t)))); x += step
    for (x, y) in pts:   # dark backing so pearls separate from gold
        cv.rect(x - 1, y - 1, x + 3, y + 3, OUT) if False else None
        for dx, dy in ((0, -1), (1, -1), (-1, 0), (-1, 1), (3, 0), (3, 1), (0, 3), (1, 3), (2, 2)):
            if cv.get(x + dx, y + dy) not in (WHITE, P[1], P[0]): cv.px(x + dx, y + dy, OUT)
    for (x, y) in pts: pearl(cv, x, y, P)

def crown(cv, x, y, G=GOLD, jewel=RUBY, side=SAPH, fill=False):
    rows = [
        "..O.......O.......O..",
        ".OPO.....OPO.....OPO.",
        "..O4O...O444O...O4O..",
        "..O44O.O43334O.O443O.",
        "..O443O4433344O4433O.",
        "..O4433443R3344334 O.",
        "..O443344RRR4433433O.",
        "..OOOOOOOOOOOOOOOOOO.",
        "..O4444444444444444O.",
        "..O3SS33RR333RR33SSO.",
        "..O2222222222222222O.",
        "..OOOOOOOOOOOOOOOOOO.",
    ]
    rows = [r.replace(' ', '3') for r in rows]
    if fill:
        rows = [r[:2] + r[2:19].replace('.', 'V') + r[19:] if 2 <= j <= 6 else r for j, r in enumerate(rows)]
    cv.spr(x, y, rows, {'O': OUT, '4': G[4], '3': G[3], '2': G[1], 'W': WHITE, 'R': jewel[1], 'S': side[1], 'P': PEARL[1], 'V': VOID})
    for px_ in (2, 10, 18): cv.px(x + px_, y + 1, WHITE)
    cv.px(x + 11, y + 5, WHITE)

def tumble(cv, ox, by, xs):
    """coins tumbling over the front rim (breaks the rim line)"""
    m = {'4': GOLD[4], '3': GOLD[3], '2': GOLD[2], '1': GOLD[1]}
    for (x, dy) in xs:
        cv.spr(ox + x - 1, by + dy - 1, ["OOOOOOO", "O34433O", "O33332O", "O22221O", "OOOOOOO"], {'O': OUT, **m})

def heap_c1(cv, ox, ly, by, W):
    gap = by - ly - 17
    tops = coin_mass(cv, ox, by + 2, W, gap + 4, [0, 2, 1, 3, 2, 4, 3, 1, 4, 2, 3, 1, 0])
    T = lambda x: tops[max(1, min(W - 2, x))]
    gem(cv, ox + 2, T(6) + 3, 'gem9', EMER)
    gem(cv, ox + W - 11, T(W - 7) + 2, 'dia9', DIAM)
    gem(cv, ox + 11, T(15) + 0, 'dia9', DIAM)
    gem(cv, ox + W - 20, T(W - 16) + 0, 'gem7', SAPH)
    gem(cv, ox + 11, T(14) + 10, 'gem7', SAPH)
    gem(cv, ox + W - 19, T(W - 15) + 8, 'gem9', EMER)
    gem(cv, ox + 4, T(7) + 12, 'tear', RUBY)
    gem(cv, ox + W - 9, T(W - 7) + 11, 'tear', RUBY)
    crown(cv, ox + W // 2 - 10, ly + 17 + 2, fill=True)
    gem(cv, ox + W // 2 - 6, by - 9, 'big13', RUBY)

def front_c1(cv, ox, ly, by, W):
    pearl_string(cv, ox + 2, ox + W // 2 - 8, by + 0, 6)
    pearl_string(cv, ox + W // 2 + 6, ox + W - 5, by + 0, 6)
    # dangling end strands
    for x in (ox + 2, ox + W - 5):
        for k in range(3): pearl(cv, x, by + 3 + 3 * k)

def spill_c1(cv, ox, by, BH, W):
    y = by + BH - 3
    m = {'4': GOLD[4], '3': GOLD[3], '2': GOLD[2], '1': GOLD[1]}
    for (x, dy) in ((-4, 0), (-3, -3), (W - 2, 0), (W - 3, -3), (W + 2, 1)):
        cv.spr(ox + x, y + dy, COIN, m)

WOOD = [hx('3e1a1a'), hx('6a3226'), hx('91503a')]
VELVET = [hx('3c0a2a'), hx('7a1448'), hx('a8285e')]
NAVY = [hx('10163e'), hx('1f2e6e'), hx('34509a')]
EBONY = [hx('1e1624'), hx('3a2c42'), hx('564460')]

def crest_crown(cv, ox, ly, W):
    crown(cv, ox + W // 2 - 10, ly - 9)

STYLES = {}
STYLES['c1'] = dict(panel=WOOD, accent=RUBY, bands=[14, 46 - 4], bandw=4,
    lidjewel=(29, 6, 'oval', RUBY), lockgem=False, studs=[1, 60 - 4],
    lidgems=[(15, 4, 'stud3', SAPH), (43, 4, 'stud3', EMER)],
    heap=heap_c1, front=front_c1, spill=spill_c1, crest=crest_crown,
    closedfront=front_c1)


# ---------- c2 QUEEN'S RELIQUARY: dome lid, crimson velvet, gem-encrusted lid, sceptre bursting out ----------
def sceptre(cv, x, y, n, G=GOLD):
    """rod rising up-right from (x,y) for n steps, orb on top"""
    for k in range(n):
        X, Y = x + k // 2, y - k
        cv.px(X - 1, Y, OUT); cv.px(X, Y, G[4]); cv.px(X + 1, Y, G[3]); cv.px(X + 2, Y, G[2]); cv.px(X + 3, Y, OUT)
        if k % 6 == 3: cv.rect(X - 1, Y, X + 2, Y, G[3]); cv.px(X - 2, Y, OUT); cv.px(X + 3, Y, OUT)
    X, Y = x + n // 2, y - n
    cv.spr(X - 4, Y - 7, ["  OOOO  ", " OMMMLO ", "OMMMMLWO", "OMMMMMLO", "OMMMMMMO", " OMMMMO ", "  OOOO  "], {'O': RUBY[0], 'M': RUBY[1], 'L': RUBY[2], 'W': WHITE})
    cv.rect(X - 3, Y, X + 2, Y + 1, G[3]); cv.rect(X - 3, Y, X + 2, Y, G[4])
    cv.px(X - 4, Y, OUT); cv.px(X + 3, Y, OUT); cv.px(X - 4, Y + 1, OUT); cv.px(X + 3, Y + 1, OUT)
    cv.px(X - 1, Y - 9, WHITE); cv.px(X - 1, Y - 8, OUT)

def heap_c2(cv, ox, ly, by, W):
    sceptre(cv, ox + 12, by - 4, 34)
    tops = coin_mass(cv, ox, by + 2, W, by - ly - 22 + 3, [1, 3, 0, 4, 2, 3, 1, 4, 0, 3, 1])
    T = lambda x: tops[max(1, min(W - 2, x))]
    # jewel heap: big gems in a row across the top, more gems below
    for (x, sh, R, dy) in ((2, 'gem9', SAPH, 3), (W - 20, 'dia9', DIAM, 0), (W - 11, 'gem9', EMER, 3),
                           (5, 'tear', RUBY, 11), (W - 14, 'tear', RUBY, 10), (18, 'gem7', EMER, 7), (W - 26, 'cab', SAPH, 9)):
        gem(cv, ox + x, T(x + 3) + dy, sh, R)
    for (a, b, sag, dy) in ((5, 20, 4, 4), (W - 22, W - 6, 4, 4)):
        pearl_string(cv, ox + a, ox + b, T((a + b) // 2) + dy, sag)
    gem(cv, ox + W // 2 - 6, by - 9, 'big13', SAPH)

def lidgems_grid(W, LH):
    out = []
    for i, x in enumerate(range(7, W - 9, 7)):
        R = (RUBY, SAPH, EMER)[i % 3]
        out.append((x, 8, 'sq4', R))
    return out

STYLES['c2'] = dict(tumble=[(9, 1)], W=58, LH=22, lid='dome', panel=VELVET, accent=RUBY, bands=[11, 58 - 15], bandw=4, gap=20,
    lockgem=True, studs=[1, 58 - 4],
    lidgems=[(5, 12, 'stud3', RUBY), (19, 10, 'sq4', EMER), (35, 10, 'sq4', EMER), (50, 12, 'stud3', RUBY)],
    heap=heap_c2, front=front_c1, closedfront=front_c1, spill=spill_c1)

# ---------- c3 SULTAN'S TREASURY: wide, flat lid with a permanent crown crest, sapphire panels, chalice on top ----------
def chalice(cv, x, y, G=GOLD):
    rows = [
        "OOOOOOOOOOOOO",
        "O44444444443O",
        "O3RR33SS33RRO",
        "O33333333332O",
        ".O333333332O.",
        "..O2333332O..",
        "...OO332OO...",
        ".....O3O.....",
        ".....O4O.....",
        "....O332O....",
        "..OO43332OO..",
        "..O22222221O.",
        "..OOOOOOOOOO.",
    ]
    cv.spr(x, y, rows, {'O': OUT, '4': G[4], '3': G[3], '2': G[2], '1': G[1], 'R': RUBY[1], 'S': SAPH[2]})
    cv.px(x + 2, y + 3, WHITE)

def heap_c3(cv, ox, ly, by, W):
    tops = coin_mass(cv, ox, by + 2, W, by - ly - 15 + 3, [0, 2, 4, 1, 3, 2, 5, 2, 3, 1, 4, 2, 0])
    T = lambda x: tops[max(1, min(W - 2, x))]
    chalice(cv, ox + 11, T(17) - 9)
    crown(cv, ox + W - 30, T(W - 20) - 7, fill=True)
    for (x, sh, R, dy) in ((2, 'gem9', EMER, 3), (W - 11, 'gem9', SAPH, 3), (W // 2 - 4, 'dia9', DIAM, 1), (24, 'gem7', RUBY, 9),
                           (W - 24, 'dia9', DIAM, 10), (5, 'tear', SAPH, 13), (W - 9, 'tear', RUBY, 12)):
        gem(cv, ox + x, T(x + 3) + dy, sh, R)
    gem(cv, ox + W // 2 - 6, by - 9, 'big13', RUBY)

def crest_big(cv, ox, ly, W):
    crown(cv, ox + W // 2 - 10, ly - 9, jewel=SAPH, side=RUBY)

def front_c3(cv, ox, ly, by, W):
    for (a, b) in ((2, 14), (14, 26), (W - 27, W - 15), (W - 15, W - 3)):
        pearl_string(cv, ox + a, ox + b, by + 0, 4)

STYLES['c3'] = dict(tumble=[(11, 1), (56, 2)], W=70, LH=15, lid='flat', panel=NAVY, accent=SAPH, bands=[16, 70 - 20], bandw=4, gap=20, tp=10,
    lidjewel=(32, 4, 'oval', SAPH), lockgem=True, lockw=7, studs=[1, 23, 70 - 26, 70 - 4],
    lidgems=[(6, 5, 'stud3', RUBY), (24, 5, 'stud3', EMER), (43, 5, 'stud3', EMER), (61, 5, 'stud3', RUBY)],
    heap=heap_c3, front=front_c3, closedfront=front_c3, spill=spill_c1, crest=crest_big)

# ---------- c4 EBONY EMPEROR: black-and-gold, emerald accents, one giant egg-jewel as the hero ----------
def egg(cv, x, y):
    rows = [
        "....OOOO....",
        "...OMMMLO...",
        "..OMMMLLWO..",
        ".OMMMMMLWLO.",
        ".OMMMMMMLLO.",
        "OYYYYYYYYYYO",
        "OMMRMMMRMMMO",
        "OYYYYYYYYYYO",
        "OMMMMMMMMMMO",
        ".OMMMMMMMMO.",
        ".ODMMMMMMDO.",
        "..ODDMMDDO..",
        "...OOOOOO...",
    ]
    cv.spr(x, y, rows, {'O': EMER[0], 'M': EMER[1], 'L': EMER[2], 'W': WHITE, 'Y': GOLD[3], 'R': RUBY[1], 'D': EMER[0]})
    cv.px(x + 5, y + 6, WHITE)

def heap_c4(cv, ox, ly, by, W):
    tops = coin_mass(cv, ox, by + 2, W, by - ly - 17 - 4, [0, 3, 1, 3, 1, 2, 0, 2, 1, 3, 1, 3, 0])
    T = lambda x: tops[max(1, min(W - 2, x))]
    for (x, sh, R, dy) in ((2, 'gem9', RUBY, 3), (W - 11, 'dia9', DIAM, 2), (11, 'dia9', DIAM, 6), (W - 19, 'gem7', SAPH, 6),
                           (3, 'tear', SAPH, 12), (W - 8, 'tear', RUBY, 11)):
        gem(cv, ox + x, T(x + 3) + dy, sh, R)
    pearl_string(cv, ox + 10, ox + W - 12, T(W // 2) + 9, 5)
    egg(cv, ox + W // 2 - 6, T(W // 2) - 11)
    cv.spr(ox + W // 2 - 5, T(W // 2) + 1, ["OOOOOOOOOO", "O44444443O", "OO222222OO", ".OOOOOOOO."], {'O': OUT, '4': GOLD[4], '3': GOLD[2], '2': GOLD[1]})

STYLES['c4'] = dict(W=56, LH=17, lid='barrel', panel=EBONY, accent=EMER, bands=[10, 56 - 14], bandw=4, gap=20,
    lockgem=True, studs=[1, 56 - 4],
    lidgems=[(11, 4, 'stud3', RUBY), (43, 4, 'stud3', RUBY), (11, 9, 'stud3', EMER), (43, 9, 'stud3', EMER), (4, 8, 'sq4', EMER), (48, 8, 'sq4', EMER)],
    heap=heap_c4, front=front_c1, closedfront=front_c1, spill=spill_c1)

IRON = [hx('22202e'), hx('3e3c52'), hx('62647e'), hx('8e94ac'), hx('c4cad8')]
BRASS = [hx('3a2012'), hx('6a4420'), hx('9a7034'), hx('c49a4c'), hx('e6c67e')]
def ladder():
    base = dict(STYLES['c1']); base.pop('crest'); base.pop('closedfront'); base.pop('lidjewel'); base.pop('lidgems'); base.pop('studs')
    steps = [
        dict(base, gold=IRON, panel=[hx('3a2018'), hx('5e3424'), hx('7e4a32')]),
        dict(base, gold=BRASS, studs=[1, 56]),
        dict(base, studs=[1, 56], lidjewel=(29, 6, 'oval', RUBY)),
        dict(base, studs=[1, 56], lidjewel=(29, 6, 'oval', RUBY), lidgems=STYLES['c1']['lidgems'], closedfront=front_c1),
        dict(STYLES['c1'], lockgem=True, lidgems=[(15, 4, 'stud3', SAPH), (43, 4, 'stud3', EMER), (15, 9, 'stud3', RUBY), (43, 9, 'stud3', RUBY),
             (1, 7, 'stud3', EMER), (56, 7, 'stud3', SAPH)]),
    ]
    for i, st in enumerate(steps):
        n = chest(60, False, st).save('ladder-%d.png' % (i + 1)); print('ladder', i + 1, n, 'colours')

def build_all():
    for k, st in STYLES.items():
        W = st.get('W', 60)
        for opn in (False, True):
            cv = chest(W, opn, st)
            n = cv.save('%s-%s.png' % (k, 'open' if opn else 'closed'))
            print(k, 'open' if opn else 'closed', n, 'colours')

if __name__ == '__main__':
    build_all(); ladder()

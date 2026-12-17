# s12 FREE chests (brief 132). Python 3 + PIL. Writes 1x PNGs (one PNG px = one art px) next to this file.
# Idea: THE WEAPON IS THE REWARD. The open chest shows a heap of treasure with the hilt of a weapon rising out of it,
# in front of a DARK lid interior, with coins spilling over the front rim onto the ground.
import os
from PIL import Image

OUT = os.path.dirname(os.path.abspath(__file__))
PAL = {
    'K': (34, 16, 12),     # outline
    'g': (120, 40, 20),    # gold deepest (red-brown)
    'o': (214, 104, 26),   # gold shadow (orange)
    'G': (250, 180, 34),   # gold mid
    'Y': (255, 228, 90),   # gold light
    'W': (255, 248, 184),  # gold highlight (warm white)
    'd': (34, 14, 16),     # interior / deepest wood
    'w': (70, 30, 22),     # wood dark
    'b': (104, 48, 28),    # wood mid
    'B': (138, 72, 38),    # wood light
    'r': (92, 8, 34), 'R': (210, 20, 48), 'P': (255, 96, 96),      # ruby
    'e': (8, 72, 54), 'E': (30, 176, 92), 'F': (150, 246, 150),    # emerald
    's': (20, 40, 112), 'S': (48, 118, 236), 'C': (140, 214, 255), # sapphire
    'm': (96, 110, 140), 'M': (200, 214, 232),                     # silver
    'H': (255, 255, 255),                                          # sparkle
    'v': (70, 20, 110), 'V': (176, 96, 255),                       # amethyst
    'n': (52, 58, 74),                                             # iron dark
}

FORCE_METAL = None; CW = 5; IW = 3; INNER = True
class Cv:
    def __init__(s, w, h): s.w, s.h = w, h; s.g = [['.'] * w for _ in range(h)]
    def put(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h and c != '.': s.g[y][x] = c
    def get(s, x, y): return s.g[y][x] if 0 <= x < s.w and 0 <= y < s.h else '.'
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.put(x, y, c)
    def hline(s, x0, x1, y, c): s.rect(x0, y, x1, y, c)
    def vline(s, x, y0, y1, c): s.rect(x, y0, x, y1, c)
    def stamp(s, spr, x, y, mirror=False):
        for j, row in enumerate(spr):
            row = row[::-1] if mirror else row
            for i, c in enumerate(row): s.put(x + i, y + j, c)
    def outline(s, c='K'):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.g[y][x] == '.' and any(s.get(x + dx, y + dy) not in '.' for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))): add.append((x, y))
        for x, y in add: s.g[y][x] = c
    def save(s, name):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); px = im.load()
        cols = set()
        for y in range(s.h):
            for x in range(s.w):
                c = s.g[y][x]
                if c != '.': px[x, y] = PAL[c] + (255,); cols.add(c)
        b = im.getbbox(); im = im.crop(b)
        im.save(os.path.join(OUT, name)); return len(cols)

# ---------- sprites (authored by hand) ----------
RUBY9 = ["..KKKKK..",
         ".KPHPRRK.",
         "KPHPRRRRK",
         "KPRRRRRrK",
         "KRRRRRRrK",
         "KRRRRRrrK",
         ".KrRrrrK.",
         "..KKKKK.."]
RUBY5 = [".KKK.", "KHPRK", "KPRrK", "KRrrK", ".KKK."]
RUBY3 = ["PR", "Rr"]
EMER = [".KKKK.", "KHFEEK", "KFEEEK", "KEEEeK", "KEEEeK", "KEeeeK", ".KKKK."]
SAPH = ["...K...", "..KCK..", ".KCHSK.", "KCSSSsK", ".KSSsK.", "..KsK..", "...K..."]
DIAM = [".KKKKK.", "KHHMMmK", ".KMMmK.", "..KMK..", "...K..."]
AMET = [".KKK.", "KVHVK", "KVVvK", "KVvvK", ".KvK.", "..K.."]
COIN = [".YWY.", "YYGGo", ".ooo."]
COIN_SIDE = ["KYK", "KGK", "KoK"]           # coin on edge
GROUND_COIN = [".KKKK.", "KYWYGK", "KoGGoK", ".KKKK."]
SPARK = ["..H..", "..W..", "HWHWH", "..W..", "..H.."]
SPARK3 = [".H.", "HWH", ".H."]
CROWN = ["K...K...K", "KYKKWKKYK", "KYYKYKYYK", "KYGYYYGYK", "KGRGSGRGK", "KoooooooK", ".KKKKKKK."]
PEARL = ["MH", "mM"]
# big treasure pieces (the heap is made of FEW BIG readable things, not gold noise)
RUBY11 = ["...KKKKK...",
          ".KKPPRRRKK.",
          ".KPHHPRRRK.",
          "KPHPRRRRRrK",
          "KPPRRRRRRrK",
          "KRRRRRRRRrK",
          "KRRRRRRRrrK",
          ".KRRRRRrrK.",
          ".KKrrrrrKK.",
          "...KKKKK..."]
EMERB = ["..KKK..",
         ".KFHEK.",
         "KFFEEEK",
         "KFEEEeK",
         "KFEEEeK",
         "KEEEEeK",
         "KEEEeeK",
         ".KEeeK.",
         "..KKK.."]
SAPHB = [".KKKKKKK.",
         "KCHCSSSsK",
         "KCCSSSssK",
         ".KSSSSsK.",
         "..KSSsK..",
         "...KsK...",
         "....K...."]
DIAMB = [".KKKKKKK.",
         "KHHMMMMmK",
         "KHMMMMmmK",
         ".KMMMMmK.",
         "..KMMmK..",
         "...KmK...",
         "....K...."]
AMETB = ["..KKK..",
         ".KVHVK.",
         "KVVVVvK",
         "KVVVvvK",
         ".KVvvK.",
         "..KvK..",
         "...K..."]
INGOT = ["..KKKKKK..",
         ".KWYYYYGK.",
         "KYYYYYGGoK",
         "KGGGGGGooK",
         ".KKKKKKKK."]
BIGCOIN = [".gggggg.",
           "gYWWYYGg",
           "gYYYYGGg",
           "gGGGGGog",
           ".gggggg."]
GOBLET = [".KKKKKKK.",
          "KMHMMMMmK",
          "KMMMMMmmK",
          ".KMMMmmK.",
          "..KMMmK..",
          "...KmK...",
          "...KmK...",
          "..KMMmK..",
          ".KKKKKKK."]

SILVERCOIN = [".mmmmmm.", "mMHHMMMm", "mMMMMMmm", "mmmmmmmm", ".KKKKKK."]
DOUBLOON = ["..gggg..",
            ".gYWWYg.",
            "gYWYYYGg",
            "gWYggYGg",
            "gYYggGog",
            "gYGGGGog",
            ".gGooog.",
            "..gggg.."]
def heap2(cv, x0, x1, base, profile, silver=0):
    """mound of BIG coins; jittered so it never reads as brickwork; face-on doubloons scattered on top."""
    top = {}
    for (xa, ya), (xb, yb) in zip(profile, profile[1:]):
        for x in range(xa, xb + 1): top[x] = round(ya + (yb - ya) * (x - xa) / max(1, xb - xa))
    for x in range(x0, x1 + 1):
        for y in range(top.get(x, base) + 2, base + 1): cv.put(x, y, 'g')
    r = 0; faces = []
    for y in range(min(top.values()), base, 3):
        off = (r * 3) % 7; r += 1
        for x in range(x0 - 3 + off, x1 - 3, 7):
            h = (x * 31 + y * 17) % 11
            xx = x + (h % 3) - 1; yy = y + (1 if h > 7 else 0)
            cx = xx + 4
            if cx in top and yy >= top[cx] - 1:
                if h == 0 or h == 5: faces.append((xx, yy - 2))
                cv.stamp(SILVERCOIN if silver and h % 4 == 1 and xx < silver else BIGCOIN, xx, yy)
    for fx, fy in faces:
        if fx + 4 in top and fy >= top[fx + 4] - 3: cv.stamp(DOUBLOON, fx, fy)
    return top

def heap(cv, x0, x1, base, profile, rng_seed=1):
    """profile: list of (x, top_y) control points; fills a mound of coins between x0..x1 down to base."""
    top = {}
    for (xa, ya), (xb, yb) in zip(profile, profile[1:]):
        for x in range(xa, xb + 1): top[x] = round(ya + (yb - ya) * (x - xa) / max(1, xb - xa))
    for x in range(x0, x1 + 1):
        t = top.get(x, base)
        for y in range(t, base + 1): cv.put(x, y, 'o')
    # stagger coins on the mound
    r = 0
    for y in range(base - 1, min(top.values()) - 3, -2):
        off = 0 if r % 2 == 0 else 2; r += 1
        for x in range(x0 - 1 + off, x1, 4):
            cx = x + 2
            if cx in top and y + 1 >= top[cx]: cv.stamp(COIN, x, y)
    return top

def body(cv, x0, y0, w, h, tier=3, panel='wood'):
    x1, y1 = x0 + w - 1, y0 + h - 1
    metal = FORCE_METAL or ('gold' if tier >= 1 else 'iron')
    L, M_, S_, D_ = ('Y', 'G', 'o', 'g') if metal == 'gold' else ('M', 'm', 'n', 'K')
    # panels
    pc = {'wood': ('w', 'b', 'B', 'd'), 'red': ('r', 'R', 'P', 'r'), 'navy': ('s', 'S', 'C', 'K')}[panel]
    cv.rect(x0, y0, x1, y1, pc[1])
    for y in range(y0 + 4, y1 - 3):
        k = (y - y0 - 4) % 6
        if k == 0: cv.hline(x0, x1, y, pc[3])
        elif k == 1: cv.hline(x0, x1, y, pc[0])
        elif k == 4 and panel == 'wood': cv.hline(x0, x1, y, pc[2])
    # top rim band (4 rows) and base band (4 rows)
    for y, c in zip(range(y0, y0 + 4), (L, L, M_, S_)): cv.hline(x0, x1, y, c)
    cv.hline(x0, x1, y0 + 4, D_)
    for y, c in zip(range(y1 - 4, y1 + 1), (D_, L, M_, M_, S_)): cv.hline(x0, x1, y, c)
    # vertical bands: corners 6 wide, inner 4 wide
    def vband(xa, wd):
        for i in range(wd):
            c = L if i == 0 else (S_ if i == wd - 1 else M_)
            cv.vline(xa + i, y0 + 2, y1 - 1, c)
        cv.vline(xa - 1, y0 + 5, y1 - 5, D_); cv.vline(xa + wd, y0 + 5, y1 - 5, D_)
    vband(x0, CW); vband(x1 - CW + 1, CW)
    q = w // 4
    if INNER: vband(x0 + q - 1, IW); vband(x1 - q - IW + 2, IW)
    # highlight pixels along the rim
    if metal == 'gold':
        for x in range(x0 + 2, x1 - 1, 7): cv.put(x, y0, 'W'); cv.put(x + 1, y0, 'W')
    # corner studs
    if tier >= 2:
        for xx in (x0 + 2, x1 - 3):
            cv.stamp(RUBY3, xx, y1 - 3)
            cv.stamp(RUBY3, xx, y0 + 6)
    else:
        for xx in (x0 + 2, x1 - 3):
            cv.stamp(["YW", "Go"] if metal == 'gold' else ["MH", "mm"], xx, y1 - 3)
    # lock plate
    lw = 14; lx = x0 + w // 2 - lw // 2; ly = y0 + 2
    cv.rect(lx, ly, lx + lw - 1, ly + 13, 'K')
    cv.rect(lx + 1, ly + 1, lx + lw - 2, ly + 12, M_)
    cv.hline(lx + 1, lx + lw - 2, ly + 1, L); cv.vline(lx + 1, ly + 1, ly + 12, L)
    cv.hline(lx + 2, lx + lw - 2, ly + 12, S_); cv.vline(lx + lw - 2, ly + 2, ly + 12, S_)
    cv.put(lx + 2, ly + 2, 'W' if metal == 'gold' else 'H')
    # keyhole
    kx = lx + lw // 2 - 1
    cv.rect(kx, ly + 5, kx + 1, ly + 7, 'K'); cv.rect(kx - 1, ly + 6, kx + 2, ly + 6, 'K'); cv.rect(kx, ly + 8, kx + 1, ly + 10, 'K')
    # bottom point of plate
    cv.hline(lx + 3, lx + lw - 4, ly + 14, 'K'); cv.hline(lx + 4, lx + lw - 5, ly + 13, S_)

def lid_front(cv, x0, y0, w, h, tier=3):
    """closed lid seen from the front, with a sliver of its top. y0 = top of sliver."""
    x1, y1 = x0 + w - 1, y0 + h - 1
    metal = (FORCE_METAL or ('gold' if tier >= 1 else 'iron')) == 'gold'
    L, M_, S_, D_ = ('Y', 'G', 'o', 'g') if metal else ('M', 'm', 'n', 'K')
    # silhouette with rounded top corners
    for y in range(y0, y1 + 1):
        inset = {0: 4, 1: 2, 2: 1}.get(y - y0, 0)
        cv.hline(x0 + inset, x1 - inset, y, 'b')
    # top sliver: 3 rows, lighter
    for y, c in zip(range(y0, y0 + 3), ('B', 'B', 'w')):
        inset = {0: 4, 1: 2, 2: 1}[y - y0]; cv.hline(x0 + inset, x1 - inset, y, c)
    # top edge metal band (rows 3-5) under the sliver
    for y, c in zip(range(y0 + 3, y0 + 6), (L, M_, S_)): cv.hline(x0, x1, y, c)
    cv.hline(x0, x1, y0 + 6, D_)
    # planks
    for y in range(y0 + 7, y1 - 4):
        k = (y - y0 - 7) % 5
        if k == 3: cv.hline(x0, x1, y, 'w')
        elif k == 0: cv.hline(x0, x1, y, 'B')
    # bottom rim band
    for y, c in zip(range(y1 - 4, y1 + 1), (D_, L, M_, M_, S_)): cv.hline(x0, x1, y, c)
    q = w // 4
    def vband(xa, wd, top):
        for i in range(wd):
            c = L if i == 0 else (S_ if i == wd - 1 else M_)
            cv.vline(xa + i, top, y1 - 1, c)
        cv.vline(xa - 1, y0 + 7, y1 - 5, D_); cv.vline(xa + wd, y0 + 7, y1 - 5, D_)
    vband(x0, CW, y0 + 2); vband(x1 - CW + 1, CW, y0 + 2); 
    if INNER: vband(x0 + q - 1, IW, y0); vband(x1 - q - IW + 2, IW, y0)
    if metal:
        for x in range(x0 + 3, x1 - 1, 7): cv.put(x, y0 + 3, 'W'); cv.put(x + 1, y0 + 3, 'W')
    cx = x0 + w // 2
    if tier >= 3 and metal:
        gems = [["CS", "Ss"], ["FE", "Ee"], ["PR", "Rr"], ["VV", "Vv"]]
        k = 0
        for gx in list(range(x0 + 8, cx - 8, 6)) + list(range(cx + 8, x1 - 7, 6)):
            cv.put(gx - 1, y1 - 3, 'K'); cv.put(gx + 2, y1 - 3, 'K')
            cv.stamp(gems[k % 4], gx, y1 - 3); k += 1
    # centre gem / crest on the lid
    if tier >= 2:
        cv.rect(cx - 6, y1 - 9, cx + 5, y1, 'K'); cv.rect(cx - 5, y1 - 8, cx + 4, y1 - 1, M_)
        cv.hline(cx - 5, cx + 4, y1 - 8, L); cv.hline(cx - 5, cx + 4, y1 - 1, S_)
        cv.stamp(RUBY5 if tier < 3 else RUBY5, cx - 3, y1 - 7)
        if tier >= 3:
            cv.stamp(SPARK3, cx - 4, y1 - 9)
    else:
        cv.rect(cx - 3, y1 - 6, cx + 2, y1, 'K'); cv.rect(cx - 2, y1 - 5, cx + 1, y1 - 1, M_); cv.hline(cx - 2, cx + 1, y1 - 5, L)

def lid_open(cv, x0, y0, w, h):
    """open lid flipped back: we see its DARK inside framed in metal."""
    x1, y1 = x0 + w - 1, y0 + h - 1
    L, M_, S_, Hh = ('Y', 'G', 'o', 'W') if FORCE_METAL != 'iron' else ('M', 'm', 'n', 'H')
    for y in range(y0, y1 + 1):
        inset = {0: 4, 1: 2, 2: 1}.get(y - y0, 0)
        cv.hline(x0 + inset, x1 - inset, y, M_)
    for y, c in zip(range(y0, y0 + 3), (L, L, M_)):
        inset = {0: 4, 1: 2, 2: 1}[y - y0]; cv.hline(x0 + inset, x1 - inset, y, c)
    for x in range(x0 + 5, x1 - 4, 7): cv.put(x, y0, Hh); cv.put(x + 1, y0, Hh)
    cv.vline(x0, y0 + 2, y1, L); cv.vline(x1, y0 + 2, y1, S_)
    cv.rect(x0 + 4, y0 + 4, x1 - 4, y1, 'K')
    cv.rect(x0 + 5, y0 + 5, x1 - 5, y1, 'd')
    for y in range(y0 + 8, y1 + 1, 4): cv.hline(x0 + 5, x1 - 5, y, 'w')

def place(cv, items):
    for spr, x, y in items: cv.stamp(spr, x, y)

def hilt(cv, cx, top, grip_len=10, gem=RUBY5, guard=15, blade_metal='M'):
    # pommel gem, grip, crossguard (the weapon rising out of the hoard)
    cv.stamp(gem, cx - 2, top)
    gy = top + 5
    cv.rect(cx - 2, gy, cx + 2, gy + grip_len, 'K')
    for y in range(gy, gy + grip_len):
        cv.hline(cx - 1, cx + 1, y, 'b' if (y - gy) % 3 else 'Y')
        cv.put(cx - 1, y, 'B' if (y - gy) % 3 else 'W'); cv.put(cx + 1, y, 'w' if (y - gy) % 3 else 'o')
    g0 = gy + grip_len
    hw = guard // 2
    cv.rect(cx - hw - 1, g0 - 1, cx + hw + 1, g0 + 3, 'K')
    cv.hline(cx - hw, cx + hw, g0, 'Y'); cv.hline(cx - hw, cx + hw, g0 + 1, 'G'); cv.hline(cx - hw, cx + hw, g0 + 2, 'o')
    cv.put(cx - hw, g0 - 2, 'K'); cv.put(cx + hw, g0 - 2, 'K'); cv.put(cx - hw, g0 - 1, 'Y'); cv.put(cx + hw, g0 - 1, 'G')
    cv.stamp(["KK", "RP", "rR"][0:0] or ["SC", "sS"], cx - 1, g0)  # small sapphire in the guard
    # a stub of blade below the guard, half-buried
    cv.rect(cx - 2, g0 + 3, cx + 2, g0 + 5, 'K'); cv.rect(cx - 1, g0 + 3, cx + 1, g0 + 5, blade_metal); cv.put(cx - 1, g0 + 3, 'H')

# ---------- chest 1: THE HILT HOARD ----------
def chest1(open_, tier=3, W=64):
    H = 70
    cv = Cv(W + 12, H)
    x0 = 6; bh = 28; lh = 20
    if not open_:
        by = H - bh - 1
        lid_front(cv, x0, by - lh - 1, W, lh, min(tier, 3))
        body(cv, x0, by, W, bh, min(tier, 3))
        cv.hline(x0, x0 + W - 1, by - 1, 'K')
        if tier >= 4:
            # the lid can't close over it all: coins and a pearl string squeeze out of the seam
            for (x, yo) in [(9, -2), (16, -1), (45, -2), (51, -1)]: cv.stamp(BIGCOIN, x0 + x, by + yo)
            for (px, py) in [(23, 0), (25, 2), (28, 3), (31, 3), (34, 2)]: cv.stamp(PEARL, x0 + px, by + py)
            medallion(cv, x0 + W // 2, by - lh // 2 - 2)
        cv.outline()
        if tier >= 4:
            cv.stamp(SPARK, x0 + 2, by - lh - 5); cv.stamp(SPARK3, x0 + W - 5, by - lh - 2); cv.stamp(SPARK3, x0 + W + 2, by + 6)
            cv.stamp(SPARK3, x0 - 5, by + 2)
        return cv
    by = H - bh - 1
    lt = by - 24
    lid_open(cv, x0, lt, W, 18)
    cv.rect(x0 + 2, lt + 18, x0 + W - 3, by, 'd')          # interior back wall: DARK so the treasure pops
    base = by + 2
    cx = x0 + W // 2
    prof = [(x0 + 2, by - 6), (x0 + 8, by - 13), (x0 + 18, by - 18), (x0 + 27, by - 20), (x0 + 34, by - 17), (x0 + 42, by - 12),
            (x0 + 50, by - 14), (x0 + 56, by - 11), (x0 + W - 3, by - 6)]
    heap2(cv, x0 + 2, x0 + W - 3, base, prof, silver=x0 + 34)
    place(cv, [(GOBLET, x0 + 4, by - 17), (DIAMB, x0 + 50, by - 16), (INGOT, x0 + 15, by - 20)])
    # the weapon hilt rising from the hoard, above the lid: the payoff of this game (a weapon comes out)
    hilt2(cv, cx + 9, lt - 11, grip=10)
    place(cv, [(EMERB, x0 + 10, by - 12), (SAPHB, x0 + 41, by - 11), (AMETB, x0 + 54, by - 10), (INGOT, x0 + 20, by - 7),
               (DIAM, x0 + 30, by - 13)])
    body(cv, x0, by, W, bh, tier)
    cv.stamp(RUBY11, cx - 6, by - 8)   # the hero ruby, sitting ON the front rim, right above the lock
    # a pearl string drooping over the front rim (left), a coin cascade over the right rim
    for i, (px, py) in enumerate([(x0 + 3, by - 1), (x0 + 5, by + 2), (x0 + 8, by + 4), (x0 + 11, by + 5), (x0 + 14, by + 5), (x0 + 17, by + 4), (x0 + 19, by + 2), (x0 + 21, by)]):
        cv.stamp(PEARL, px, py)
    for (x, y) in [(x0 + 50, by), (x0 + 53, by + 3)]: cv.stamp(BIGCOIN, x, y)
    cv.stamp(COIN_SIDE, x0 + 58, by + 7)
    cv.outline()
    for (x, y) in [(0, H - 5), (W + 6, H - 5), (W + 4, H - 9), (3, H - 9)]: cv.stamp(GROUND_COIN, x, y)
    cv.stamp(SPARK, x0 + 1, lt - 3); cv.stamp(SPARK3, x0 + W - 6, lt + 1); cv.stamp(SPARK, x0 + 22, by - 27); cv.stamp(SPARK3, x0 + 46, by - 24)
    return cv

def hilt2(cv, cx, top, gem=None, grip=10):
    """a FAT sword hilt: ruby pommel, leather-wrapped grip with gold rings, curled gold guard with a gem."""
    cv.stamp(gem or RUBY9, cx - 4, top)
    gy = top + 8
    cv.rect(cx - 3, gy - 1, cx + 3, gy + grip, 'K')
    for y in range(gy, gy + grip):
        k = (y - gy) % 4
        if k == 0: cv.hline(cx - 2, cx + 2, y, 'G'); cv.put(cx - 2, y, 'W'); cv.put(cx + 2, y, 'o')
        else: cv.hline(cx - 2, cx + 2, y, 'w'); cv.put(cx - 1, y, 'B' if k == 1 else 'b'); cv.put(cx + 2, y, 'd')
    g0 = gy + grip
    GUARD = ["KK.................KK",
             "KHKKKKKKKKKKKKKKKKKmK",
             "KHMMMMMMKKKKKMMMMMMmK",
             ".KMMMMMKRRPRRKMMMMmK.",
             "..KmmmKKrRRRrKKmmmK..",
             "...KKK.KKrrrKK.KKK...",
             ".........KKK........."]
    cv.stamp(GUARD, cx - 10, g0 - 1)


import math
def arch_mask(cv, x0, y0, w, rise):
    """clear everything above an elliptical arch (domed lid)."""
    cxf = x0 + (w - 1) / 2; a = w / 2
    for y in range(y0, y0 + rise):
        dy = (y0 + rise - y) / rise          # 1 at top .. 0 at bottom of arch
        half = a * math.sqrt(max(0.0, 1 - dy * dy))
        for x in range(x0, x0 + w):
            if abs(x - cxf) > half + 0.3: cv.g[y][x] = '.'

def medallion(cv, cx, cy, gem=RUBY9):
    """a round gold crest with stepped sun rays, gem in the middle."""
    R = 8
    for y in range(cy - R - 2, cy + R + 3):
        for x in range(cx - R - 2, cx + R + 3):
            d = math.hypot(x - cx + 0.5, y - cy + 0.5)
            if d <= R + 0.5: cv.put(x, y, 'K')
            if d <= R - 0.5: cv.put(x, y, 'G' if (y - cy) > 1 else 'Y')
            if d <= R - 0.5 and (x - cx) + (y - cy) > 4: cv.put(x, y, 'o')
    cv.stamp(gem, cx - 4, cy - 4)

def gen_chest(open_, W=64, bh=28, lh=20, dome=0, panel='wood', tier=3, heap_prof=None, back=(), front=(), hero=RUBY11,
              hilt=False, crown=None, pearls=True, spill=True, waterfall=False, crest=False, silver_split=None, H=72):
    cv = Cv(W + 12, H); x0 = 6; by = H - bh - 1; cx = x0 + W // 2
    if not open_:
        lid_front(cv, x0, by - lh - 1, W, lh, tier)
        if dome: arch_mask(cv, x0, by - lh - 1, W, dome); cv.put(0, 0, '.')
        if crest and tier >= 2: medallion(cv, cx, by - lh // 2 - 1)
        body(cv, x0, by, W, bh, tier, panel)
        cv.hline(x0, x0 + W - 1, by - 1, 'K'); cv.outline(); return cv
    lt = by - 24 - (dome // 2)
    lid_open(cv, x0, lt, W, 18 + dome // 2)
    if dome:
        arch_mask(cv, x0, lt, W, dome)
        # re-ring the dome edge in gold so the frame follows the arch
        for y in range(lt, lt + dome):
            row = cv.g[y]; xs = [x for x in range(cv.w) if row[x] != '.']
            if xs:
                for k in range(4):
                    if xs[0] + k < cx: cv.put(xs[0] + k, y, 'Y' if k < 2 else 'G')
                    if xs[-1] - k > cx: cv.put(xs[-1] - k, y, 'G' if k < 2 else 'o')
        for y in range(lt, lt + 3):
            row = cv.g[y]; xs = [x for x in range(cv.w) if row[x] != '.']
            for x in xs: cv.put(x, y, 'Y')
    cv.rect(x0 + 2, lt + 18, x0 + W - 3, by, 'd')
    heap2(cv, x0 + 2, x0 + W - 3, by + 2, [(x0 + px, by - py) for px, py in heap_prof], silver=silver_split or 0)
    for spr, px, py in back: cv.stamp(spr, x0 + px, by - py)
    if crown: cv.stamp(crown[0], x0 + crown[1], by - crown[2])
    if hilt: hilt2(cv, x0 + hilt[0], lt - hilt[1], grip=10)
    for spr, px, py in front: cv.stamp(spr, x0 + px, by - py)
    body(cv, x0, by, W, bh, tier, panel)
    if waterfall:
        # coins pour over the front rim in two cascades down the outer panels
        for col in (x0 + 7, x0 + W - 15):
            for i, yy in enumerate(range(by - 2, by + bh - 3, 3)):
                cv.stamp(BIGCOIN if i % 2 == 0 else SILVERCOIN, col + (i % 2) * 1 - 0, yy)
    if hero: cv.stamp(hero, cx - len(hero[0]) // 2, by - 8)
    if pearls:
        for (px, py) in [(3, -1), (5, 2), (8, 4), (11, 5), (14, 5), (17, 4), (19, 2), (21, 0)]: cv.stamp(PEARL, x0 + px, by + py)
    if spill:
        for (x, y) in [(W - 14, 0), (W - 11, 3)]: cv.stamp(BIGCOIN, x0 + x, by + y)
        cv.stamp(COIN_SIDE, x0 + W - 6, by + 7)
    cv.outline()
    for (x, y) in [(0, H - 5), (W + 6, H - 5), (W + 4, H - 9), (3, H - 9)]: cv.stamp(GROUND_COIN, x, y)
    if waterfall:
        for (x, y) in [(7, H - 6), (W - 4, H - 6), (11, H - 4), (W - 9, H - 4)]: cv.stamp(GROUND_COIN, x, y)
    cv.stamp(SPARK, x0 + 1, lt - 3); cv.stamp(SPARK3, x0 + W - 6, lt + 1); cv.stamp(SPARK, x0 + 22, by - 27); cv.stamp(SPARK3, x0 + 46, by - 24)
    return cv

CROWN_B = ["K....K....K....K",
           "KK..KYK..KYK..KK",
           "KYK.KYK.KWYK.KGK",
           "KYYKYGYKYYGYKYGK",
           "KYYYYGYYYYGYYYGK",
           "KYRYYSYYRYYSYRoK",
           "KGPGGCGGPGGCGPoK",
           "KoooooooooooooooK"[:16],
           ".KKKKKKKKKKKKKK."]

def chest2(open_, tier=3):   # THE SUN CREST: domed lid, round crest lock, gem hoard crowned
    return gen_chest(open_, W=64, dome=12, lh=24, crest=True, tier=tier,
        heap_prof=[(2, 6), (10, 14), (22, 19), (32, 22), (42, 19), (54, 14), (61, 6)],
        back=[(DIAMB, 6, 17), (EMERB, 46, 19), (SAPHB, 14, 20)],
        crown=(CROWN_B, 24, 30),
        front=[(EMERB, 9, 11), (SAPHB, 40, 10), (AMETB, 52, 10), (DIAMB, 19, 9), (RUBY5, 49, 4), (RUBY5, 12, 3)],
        silver_split=0)

def chest3(open_, tier=3):   # THE BLACK IRON VAULT: a dark iron-bound strongbox so the GOLD inside explodes by contrast
    global FORCE_METAL
    FORCE_METAL = 'iron'
    try:
        return gen_chest(open_, W=70, bh=28, lh=18, tier=tier, pearls=False, spill=True,
            heap_prof=[(2, 8), (12, 16), (24, 21), (35, 23), (46, 21), (58, 16), (67, 8)],
            back=[(INGOT, 8, 17), (INGOT, 50, 18), (INGOT, 28, 22)],
            front=[(INGOT, 16, 11), (EMERB, 24, 13), (SAPHB, 44, 12), (RUBY5, 56, 9), (DIAMB, 6, 10)],
            hero=RUBY11, silver_split=0)
    finally:
        FORCE_METAL = None

def chest4(open_, tier=3):   # THE QUEEN'S CASKET: red velvet and gold, pearls draped, a crown on the hoard
    global INNER
    INNER = False
    try: return _chest4(open_, tier)
    finally: INNER = True
def _chest4(open_, tier):
    return gen_chest(open_, W=60, bh=26, lh=18, dome=5, panel='red', tier=tier,
        heap_prof=[(2, 6), (10, 13), (20, 18), (30, 21), (40, 18), (50, 13), (57, 6)],
        back=[(DIAMB, 6, 15), (EMERB, 44, 18)],
        crown=(CROWN_B, 22, 29),
        front=[(SAPHB, 8, 10), (EMERB, 40, 10), (AMETB, 49, 9), (DIAM, 17, 8)],
        hero=RUBY11, silver_split=0)

if __name__ == '__main__':
    for i, f in enumerate((chest1, chest2, chest3, chest4), 1):
        for o in (False, True):
            n = (f(o, 4) if f is chest1 and not o else f(o)).save('c%d-%s.png' % (i, 'open' if o else 'closed'))
            print('c%d' % i, 'open' if o else 'closed', n, 'colours')
    for k, t in enumerate((0, 1, 2, 4), 1):
        print('ladder', k, chest1(False, tier=t).save('ladder-%d.png' % k), 'colours')

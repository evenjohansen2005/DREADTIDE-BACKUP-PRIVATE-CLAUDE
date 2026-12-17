# s02 PIRATE GOLD chests (brief 132). Opus 5.5, 2026-12-16 (UTC). Hard pixels only, 1x output, transparent background.
# usage: python3 make.py   -> c1..c4 closed/open, ladder-1..5, next to this file.
# Every chest is flat, frontal, symmetric; parts are exact shape code or character grids (one char per palette key).
import os, math
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))

# ---------- palette: hue-shifted ramps (shadows redder/cooler, highlights warmer) ----------
P = dict(
    O=(30, 14, 24),                                                                                  # outline (dark plum)
    g0=(110, 48, 22), g1=(178, 92, 24), g2=(228, 150, 34), g3=(252, 204, 64), g4=(255, 246, 168),   # gold
    w0=(56, 26, 30), w1=(92, 46, 34), w2=(132, 70, 40), w3=(168, 100, 52),                          # wood
    i0=(22, 10, 22), i1=(46, 22, 40),                                                                # dark interior
    r0=(112, 10, 44), r1=(212, 32, 52), r2=(255, 112, 96),                                          # ruby
    e0=(14, 84, 70), e1=(36, 184, 96), e2=(168, 246, 140),                                          # emerald
    b0=(28, 40, 128), b1=(54, 120, 236), b2=(150, 214, 255),                                        # sapphire
    k1=(178, 170, 176), k2=(244, 238, 222),                                                          # bone / pearl / silver
    W=(255, 255, 255),
    n0=(40, 38, 56), n1=(72, 70, 96), n2=(124, 128, 152),                                           # iron / black lacquer
    v0=(78, 8, 36), v1=(140, 18, 52),                                                                # red velvet
    p0=(92, 52, 34), p1=(156, 112, 64), p2=(214, 170, 106),                                         # rope
)
GOLD = ['g0', 'g1', 'g2', 'g3', 'g4']
IRON = ['O', 'n0', 'n1', 'n2', 'k2']


class C:
    def __init__(s, w, h):
        s.w, s.h, s.px, s.holes = w, h, {}, set()

    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h and c is not None:
            s.px[(x, y)] = c

    def get(s, x, y):
        return s.px.get((x, y))

    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.set(x, y, c)

    def hline(s, x0, x1, y, c): s.rect(x0, y, x1, y, c)

    def vline(s, x, y0, y1, c): s.rect(x, y0, x, y1, c)

    def stamp(s, x0, y0, rows, key):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch not in '. ':
                    s.set(x0 + i, y0 + j, key.get(ch, ch))

    def remap(s, m):
        for k, v in list(s.px.items()):
            if v in m:
                s.px[k] = m[v]

    def outline(s, c='O'):
        add = [(x, y) for y in range(s.h) for x in range(s.w) if (x, y) not in s.px and (x, y) not in s.holes and
               any((x + dx, y + dy) in s.px for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for p in add:
            s.px[p] = c

    def save(s, name):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for (x, y), c in s.px.items():
            im.putpixel((x, y), P[c] + (255,))
        im = im.crop(im.getbbox())
        cols = len(set(s.px.values()))
        assert cols <= 24, (name, cols, sorted(set(s.px.values())))
        im.save(os.path.join(HERE, name))
        return im.size, cols


# ---------- metal and wood ----------
def band_h(c, x0, x1, y, h, r):
    """horizontal metal band, dark line above and below: bright top edge, body, orange lower edge"""
    c.hline(x0, x1, y - 1, 'O'); c.hline(x0, x1, y + h, 'O')
    for j in range(h):
        c.hline(x0, x1, y + j, r[4] if j == 0 else (r[1] if j == h - 1 else r[3] if j == 1 else r[2]))


def band_v(c, x0, y0, y1, w, r):
    c.vline(x0 - 1, y0, y1, 'O'); c.vline(x0 + w, y0, y1, 'O')
    for i in range(w):
        c.vline(x0 + i, y0, y1, r[4] if i == 0 else (r[1] if i == w - 1 else r[3] if i == 1 and w > 3 else r[2]))


def planks(c, x0, y0, x1, y1, step):
    c.rect(x0, y0, x1, y1, 'w2')
    y = y0
    while y <= y1:
        c.hline(x0, x1, y, 'w3'); c.hline(x0, x1, min(y + step - 1, y1), 'w1'); y += step
    c.hline(x0, x1, y0, 'w0')


def stud(c, x, y, kind):
    k = {'r': ('r1', 'r2'), 'e': ('e1', 'e2'), 'g': ('g2', 'g4'), 'b': ('b1', 'b2'), 'k': ('k1', 'W')}[kind]
    c.rect(x, y, x + 1, y + 1, k[0]); c.set(x, y, k[1])


def body(c, x0, x1, y0, y1, r, studs='r', band_xs=None):
    """front of the box: recessed wood panels in a thick metal frame"""
    c.rect(x0, y0, x1, y1, 'O')
    planks(c, x0 + 1, y0 + 6, x1 - 1, y1 - 6, 5)
    band_v(c, x0 + 1, y0 + 1, y1 - 1, 5, r); band_v(c, x1 - 5, y0 + 1, y1 - 1, 5, r)
    for bx in (band_xs or []):
        band_v(c, bx, y0 + 5, y1 - 5, 4, r)
    band_h(c, x0 + 1, x1 - 1, y0 + 1, 5, r)
    band_h(c, x0 + 1, x1 - 1, y1 - 5, 5, r)
    c.vline(x0, y0, y1, 'O'); c.vline(x1, y0, y1, 'O')
    if studs:
        for sx in (x0 + 2, x1 - 3):
            stud(c, sx, y1 - 4, studs)
        for bx in (band_xs or []):
            stud(c, bx + 1, y1 - 4, studs)


def lid(c, x0, x1, y0, y1, r, dome, studs=None, band_xs=None, gem_kind='r'):
    """front face of the domed lid. Gold crest follows the dome; wood between straps; a fat rim at the bottom"""
    h = y1 - y0 + 1
    ins = lambda j: dome[j] if j < len(dome) else 0
    for j in range(h):
        c.hline(x0 + ins(j), x1 - ins(j), y0 + j, 'O')
    for j in range(1, h - 1):
        a, b = x0 + ins(j) + 1, x1 - ins(j) - 1
        c.hline(a, b, y0 + j, 'w2')
        k = (j - 4) % 4
        if j >= 4:
            c.hline(a, b, y0 + j, 'w3' if k == 0 else ('w1' if k == 3 else 'w2'))
    for j, col in ((1, r[4]), (2, r[3]), (3, r[1])):                # the crest band rides the curve
        c.hline(x0 + ins(j) + 1, x1 - ins(j) - 1, y0 + j, col)
    c.hline(x0 + ins(4) + 1, x1 - ins(4) - 1, y0 + 4, 'O')
    c.hline(x0 + ins(5) + 1, x1 - ins(5) - 1, y0 + 5, 'w0')
    for bx, w in ((x0 + 1, 5), (x1 - 5, 5)):
        top = next(j for j in range(h) if x0 + ins(j) + 1 <= bx and bx + w - 1 <= x1 - ins(j) - 1)
        band_v(c, bx, y0 + max(top, 1), y1 - 1, w, r)
    for bx in (band_xs or []):
        band_v(c, bx, y0 + 4, y1 - 1, 4, r)
    band_h(c, x0 + 1, x1 - 1, y1 - 5, 5, r)
    for j, col in ((1, r[4]), (2, r[3]), (3, r[1])):
        c.hline(x0 + ins(j) + 1, x1 - ins(j) - 1, y0 + j, col)
    c.vline(x0, y0 + ins(0), y1, 'O') if False else None
    if studs:
        for sx in (x0 + 2, x1 - 3):
            stud(c, sx, y1 - 4, studs)


def mouth(c, x0, x1, y0, y1, k0='i0', k1='i1'):
    """the open box seen above the front rim: dark, so the hoard pops"""
    c.rect(x0, y0, x1, y1, 'O')
    c.rect(x0 + 1, y0, x1 - 1, y1, k0)
    c.hline(x0 + 1, x1 - 1, y0, k1); c.vline(x0 + 1, y0, y1, k1); c.vline(x1 - 1, y0, y1, k1)


# ---------- treasure pieces ----------
def gem(c, x, y, kind, n=5):
    """round-cut gem: outline ring, dark lower-right, body, light upper-left, facet table, white glint"""
    k = {'r': ('r0', 'r1', 'r2'), 'e': ('e0', 'e1', 'e2'), 'b': ('b0', 'b1', 'b2'), 'p': ('k1', 'k2', 'W'),
         'v': ('v0', 'v1', 'r1')}[kind]
    R = n / 2.0; cf = (n - 1) / 2.0
    inside = lambda i, j: (i - cf) ** 2 + (j - cf) ** 2 <= (R - 0.15) ** 2 + 0.6
    for j in range(-1, n + 1):
        for i in range(-1, n + 1):
            if not inside(i, j) and any(inside(i + dx, j + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                c.set(x + i, y + j, 'O')
    for j in range(n):
        for i in range(n):
            if inside(i, j):
                d = (i - cf) + (j - cf)
                c.set(x + i, y + j, k[0] if d > R * 0.45 else (k[2] if d < -R * 0.55 else k[1]))
    if n >= 7:
        t = n // 3
        c.set(x + t, y + t, k[2]); c.set(x + t + 1, y + t, k[2]); c.set(x + t, y + t + 1, k[2])
    g = max(1, int(n * 0.28))
    c.set(x + g, y + g - (1 if n >= 8 else 0), 'W')
    if n >= 9:
        c.set(x + g + 1, y + g - 1, 'W'); c.set(x + g, y + g, 'W')


def doubloon(c, x, y, big=True):
    """an upright coin facing us, with a skull mint mark (eyes + teeth struck into the gold)"""
    if big:
        rows = ['..OOOOO..',
                '.O44433O.',
                'O4433332O',
                'O43k3k32O',
                'O4333332O',
                'O33k3k22O',
                'O2333222O',
                '.O12221O.',
                '..OOOOO..']
    else:
        rows = ['.OOOO.', 'O4433O', 'O3k32O', 'O3322O', 'O1221O', '.OOOO.']
    c.stamp(x, y, rows, {'2': 'g2', '3': 'g3', '4': 'g4', 'k': 'g0', '1': 'g1'})


def flat_coin(c, x, y):
    c.stamp(x, y, ['.3444.', '324433', '322333', '.1111.'], {'3': 'g3', '4': 'g4', '2': 'g2', '1': 'g1'})


def mound(c, cx, base_y, half_w, peak, seed=0):
    """irregular coin mound bulging above the rim; coin texture drawn back to front"""
    tops = {}
    for i in range(-half_w, half_w + 1):
        t = i / half_w
        bump = 1.3 * math.sin((i + seed) * 0.9) + 0.9 * math.sin((i - seed) * 0.37)
        top = base_y - int(peak * (1 - t * t) ** 0.6 + bump * (1 - abs(t)))
        tops[cx + i] = top
        c.vline(cx + i, top, base_y, 'g1')
    y = min(tops.values()); row = 0
    while y <= base_y:
        off = (row * 3 + seed) % 6
        for x in range(cx - half_w - 3 + off, cx + half_w, 6):
            if c.get(x + 2, y) == 'g1' and all(c.get(x + i, y + 1) in ('g1', 'g2', 'g3', 'g4') for i in range(6)):
                flat_coin(c, x, y)
        y += 3; row += 1
    # dark outline only along the top of the mound (it sits inside the box)
    for x, t in tops.items():
        if c.get(x, t - 1) in ('i0', 'i1', 'v0', 'v1', None, 'w0', 'w1', 'w2', 'w3'):
            c.set(x, t - 1, 'O')


def sparkle(c, x, y, big=False):
    c.set(x, y, 'W')
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        c.set(x + dx, y + dy, 'g4')
    if big:
        for dx, dy in ((2, 0), (-2, 0), (0, 2), (0, -2)):
            c.set(x + dx, y + dy, 'g4')
        for dx, dy in ((1, 1), (-1, -1), (1, -1), (-1, 1)):
            c.set(x + dx, y + dy, 'g4')
        c.set(x, y, 'W')


def goblet(c, x, y):
    c.stamp(x, y, ['OOOOOOOOO',
                   'O44433r2O',
                   'O433rr22O',
                   '.O43322O.',
                   '..O432O..',
                   '...O3O...',
                   '...O2O...',
                   '.OO432OO.',
                   'O4433221O',
                   'OOOOOOOOO'], {'4': 'g4', '3': 'g3', '2': 'g2', '1': 'g1', 'r': 'r1'})


def cutlass(c, x, y):
    """a cutlass driven into the hoard: curved silver blade up-right, gold basket guard"""
    c.stamp(x, y, ['...........OO',
                   '..........OWO',
                   '.........OWkO',
                   '........OWkO.',
                   '.......OWkO..',
                   '......OWkO...',
                   '..OO.OWkO....',
                   '.O43OWkO.....',
                   '.O3O2kO......',
                   '..O32O.......',
                   '.O4O232O.....',
                   'O43O.O2O.....',
                   'OOO...O......'],
            {'4': 'g4', '3': 'g3', '2': 'g2', 'k': 'k1', 'W': 'k2'})


def crown(c, x, y):
    c.stamp(x, y, ['.O...O...O.',
                   'O4O.O4O.O4O',
                   'O3O.O3O.O3O',
                   'O34OO3OO432',
                   'O333333332O',
                   'O3r33e33r2O',
                   'O222222221O',
                   'OOOOOOOOOOO'], {'4': 'g4', '3': 'g3', '2': 'g2', '1': 'g1', 'r': 'r1', 'e': 'e1'})


def ingot(c, x, y):
    c.stamp(x, y, ['.OOOOOOOO.',
                   'O44444433O',
                   'O33333332O',
                   'O22222221O',
                   'OOOOOOOOOO'], {'4': 'g4', '3': 'g3', '2': 'g2', '1': 'g1'})


def pearls(c, x0, y0, n=6, sag=4, step=4):
    """a string of fat round pearls draped over the front rim (each a 4-px pearl with its own glint)"""
    for i in range(n):
        t = i / (n - 1)
        gem(c, x0 + i * step, y0 + int(round(sag * 4 * t * (1 - t))), 'p', 4)


def skull(c, x, y, eyes='O', bone=('k2', 'k1')):
    c.stamp(x, y, ['..OOOOOO..',
                   '.OKKKKKKO.',
                   'OKKKKKKKkO',
                   'OKeeKKeekO',
                   'OKeeKKeekO',
                   'OKKKOOKKkO',
                   '.OKKKKKkO.',
                   '..OKkKkO..',
                   '..OOOOOO..'], {'K': bone[0], 'k': bone[1], 'e': eyes})


def skull_lock(c, cx, y, r, eyes='O', bone=('k2', 'k1')):
    """the lock: a fat gold plate with a bone skull; its hasp hangs over the lid seam"""
    c.stamp(cx - 7, y, ['OOOOOOOOOOOOOO',
                        'O444444444443O',
                        'O433333333332O',
                        'O432222222212O',
                        'O432222222212O',
                        'O432222222212O',
                        'O432222222212O',
                        'O432222222212O',
                        'O432222222212O',
                        'O432222222212O',
                        'O311111111111O',
                        '.O3222222221O.',
                        '..O32222221O..',
                        '...OOOOOOOO...'], {'4': r[4], '3': r[3], '2': r[2], '1': r[1]})
    skull(c, cx - 5, y + 2, eyes, bone)


def big_skull(c, cx, y, r, eye='r', w=28, h=23):
    """a gold skull the size of the lid with ruby eyes, built from exact shapes (cranium ellipse, jaw, sockets, teeth)"""
    E = {'r': ('r0', 'r1', 'r2'), 'e': ('e0', 'e1', 'e2')}[eye]
    x0 = cx - w // 2
    a = (w - 1) / 2.0; ry = h * 0.42
    def cran(i, j): return ((i - a) / (a + 0.3)) ** 2 + ((j - ry) / (ry + 0.3)) ** 2 <= 1.0
    def jaw(i, j): return h * 0.55 <= j <= h - 1 and w * 0.22 <= i <= w * 0.78 - 1 and not (j == h - 1 and (i < w * 0.22 + 1 or i > w * 0.78 - 2))
    def socket(i, j):
        for ex in (a - w * 0.2, a + w * 0.2):
            if ((i - ex) / (w * 0.14)) ** 2 + ((j - h * 0.47) / (h * 0.15)) ** 2 <= 1.0: return True
        return False
    def nose(i, j): return h * 0.64 <= j <= h * 0.74 and abs(i - a) <= (j - h * 0.62) * 0.9 + 0.2
    inside = lambda i, j: cran(i, j) or jaw(i, j)
    for j in range(-1, h + 1):
        for i in range(-1, w + 1):
            if not inside(i, j) and any(inside(i + dx, j + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                c.set(x0 + i, y + j, 'O')
    for j in range(h):
        for i in range(w):
            if not inside(i, j): continue
            d = (i - a) / a
            col = r[3]
            if d < -0.62 or j <= 2: col = r[4]
            if d > 0.6: col = r[2]
            if d > 0.85: col = r[1]
            if jaw(i, j) and not cran(i, j): col = r[2] if d < 0.5 else r[1]
            c.set(x0 + i, y + j, col)
    for j in range(h):
        for i in range(w):
            if socket(i, j):
                c.set(x0 + i, y + j, 'O')
            elif nose(i, j):
                c.set(x0 + i, y + j, 'O')
    # ruby eyes inside the sockets
    for ex in (a - w * 0.2, a + w * 0.2):
        gem(c, x0 + int(round(ex - 2.5)), y + int(round(h * 0.47 - 2.5)), eye, 6)
    # teeth: bright blocks split by dark lines
    ty = y + int(h * 0.8)
    for i in range(int(w * 0.22) + 1, int(w * 0.78) - 1):
        c.set(x0 + i, ty - 1, 'O')
        c.set(x0 + i, ty, r[4] if (i % 3) else 'O'); c.set(x0 + i, ty + 1, r[3] if (i % 3) else 'O')


def crossbones(c, cx, y, bone=('k2', 'k1')):
    c.stamp(cx - 8, y, ['OOO..........OOO',
                        'OKKO........OKKO',
                        'OKkKO......OKkKO',
                        '.OOKkO....OkKOO.',
                        '...OKkO..OkKO...',
                        '....OKkOOkKO....',
                        '.....OKkkKO.....',
                        '....OKkOOkKO....',
                        '...OKkO..OkKO...',
                        '.OOKkO....OkKOO.',
                        'OKkKO......OKkKO',
                        'OKKO........OKKO',
                        'OOO..........OOO'], {'K': bone[0], 'k': bone[1]})


def ring_handle(c, x, y, side, rope=True):
    """a gold bracket on the box side with a fat iron ring hanging from it (rope-wrapped): breaks the silhouette"""
    bx = x if side > 0 else x - 4
    c.rect(bx - 1, y - 1, bx + 5, y + 3, 'O'); c.rect(bx, y, bx + 4, y + 2, 'g3'); c.hline(bx, bx + 4, y, 'g4'); c.hline(bx, bx + 4, y + 2, 'g1')
    rx = x + 2 * side; ry = y + 7
    pts = {}
    for j in range(-6, 7):
        for i in range(-6, 7):
            d = (i * i + j * j) ** 0.5
            if 2.6 <= d <= 4.7: pts[(i, j)] = 'k2' if (i + j) < -5 else ('i1' if (i + j) > 1 else 'k1')
            elif d < 2.6: c.holes.add((rx + i, ry + j))
    for (i, j) in pts:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (i + dx, j + dy) not in pts and (rx + i + dx, ry + j + dy) not in c.holes: c.set(rx + i + dx, ry + j + dy, 'O')

    for (i, j), col in pts.items(): c.set(rx + i, ry + j, col)
    if rope:   # three rope turns on the ring's top
        for k, i in enumerate((-1, 0, 1)):
            c.set(rx + i, ry - 4, 'w3'); c.set(rx + i, ry - 3, 'w1' if k != 1 else 'w3')


def rope_band(c, x0, x1, y):
    """a rope lashed round the box: 3 rows, twist every 2 px"""
    c.hline(x0, x1, y - 1, 'O'); c.hline(x0, x1, y + 3, 'O')
    for x in range(x0, x1 + 1):
        ph = (x // 2) % 2
        c.set(x, y, 'p2' if ph else 'p1'); c.set(x, y + 1, 'p1' if ph else 'p2'); c.set(x, y + 2, 'p0' if ph else 'p1')


# ---------- the chest builder ----------
def build(open_, spec, tier=5):
    W = spec.get('W', 56)
    c = C(W + 28, 120)
    x0, x1 = 14, W + 13
    cx = (x0 + x1) // 2
    r = spec.get('metal', GOLD) if tier >= 3 else IRON
    by0 = 86; by1 = by0 + spec.get('BH', 26)
    LH = spec.get('LH', 24)
    dome = spec.get('dome', (11, 7, 5, 3, 2, 1, 1))
    bxs_body = spec.get('bands', [x0 + 12, x1 - 15])
    bxs_lid = spec.get('lid_bands', bxs_body)
    studs = spec.get('studs', 'r') if tier >= 4 else ('g' if tier >= 3 else None)
    raise_ = spec.get('raise', 22)
    ly1 = by0 if not open_ else by0 - raise_
    ly0 = ly1 - LH + (0 if not open_ else spec.get('foreshorten', 3))
    lid(c, x0, x1, ly0, ly1, r, dome, band_xs=bxs_lid)
    if spec.get('strap', True):                   # centre strap down the lid with the lid's jewel (accent repeats the hoard)
        band_v(c, cx - 3, ly0 + 2, ly1 - 1, 6, r)
        band_h(c, x0 + 1, cx - 5, ly1 - 5, 5, r); band_h(c, cx + 4, x1 - 1, ly1 - 5, 5, r)
        if tier >= 4:
            gem(c, cx - 4, ly1 - 15 if not open_ else ly1 - 13, spec.get('lid_gem', 'r'), 8)
        elif tier >= 3:
            stud(c, cx - 1, ly1 - 10, 'g')
    if open_:
        mouth(c, x0 + 2, x1 - 2, ly1 + 1, by0 - 1, *spec.get('mouth', ('i0', 'i1')))
    if spec.get('lid_extra'):
        spec['lid_extra'](c, cx, ly0, ly1, r, tier, open_)
    body(c, x0, x1, by0, by1, r, studs, bxs_body)
    if spec.get('body_extra'):
        spec['body_extra'](c, cx, x0, x1, by0, by1, r, tier)
    if spec.get('handles', True):
        ring_handle(c, x0, by0 + 8, -1); ring_handle(c, x1, by0 + 8, 1)
    if open_:
        spec['hoard'](c, cx, x0, x1, by0, by1, r, tier)
    if spec.get('lock', 'skull') == 'skull':
        skull_lock(c, cx, by0 - 3, r, eyes=('r1' if tier >= 4 and spec.get('ruby_eyes') else 'O'))
    if open_ and spec.get('front'):
        spec['front'](c, cx, x0, x1, by0, by1, r, tier)
    if not open_ and spec.get('stuffed') and tier >= 4:
        doubloon(c, x0 + 7, by0 - 4, False); doubloon(c, x1 - 13, by0 - 5, False)
        for i, (px, py) in enumerate(((x0 + 13, by0 - 1), (x0 + 15, by0 + 3), (x0 + 16, by0 + 7), (x0 + 15, by0 + 11), (x0 + 13, by0 + 14))):
            gem(c, px, py, 'p', 4)
        gem(c, x0 + 11, by0 + 16, 'r', 6)
    if spec.get('remap'):
        c.remap(spec['remap'])
    c.outline()
    return c


# ---------- c1 THE PIRATE'S HOARD: domed gold-strapped chest, skull lock, doubloons, cutlass, goblet, crown ----------
def hoard1(c, cx, x0, x1, by0, by1, r, tier):
    peak = [5, 10, 17, 22, 26][tier - 1]
    mound(c, cx, by0 + 1, (x1 - x0) // 2 - 3, peak, seed=2)
    if tier >= 3:
        goblet(c, cx - 24, by0 - 19)
        cutlass(c, cx + 9, by0 - 33)
    if tier >= 2:
        doubloon(c, cx + 15, by0 - 12)
        doubloon(c, cx - 15, by0 - 10, False)
    if tier >= 4:
        gem(c, cx - 14, by0 - 19, 'e', 8); gem(c, cx + 6, by0 - 17, 'b', 8)
        gem(c, cx - 27, by0 - 6, 'b', 6); gem(c, cx + 21, by0 - 6, 'e', 6)
        gem(c, cx - 6, by0 - 19, 'r', 12)
    elif tier >= 2:
        doubloon(c, cx - 4, by0 - 13)
    if tier >= 5:
        crown(c, cx - 20, by0 - 31)
        for sx, sy in ((cx - 9, by0 - 30), (cx + 20, by0 - 22), (cx - 26, by0 - 13), (cx + 3, by0 - 6)):
            sparkle(c, sx, sy)
        sparkle(c, cx + 20, by0 - 38, True)


def front1(c, cx, x0, x1, by0, by1, r, tier):
    if tier >= 5:
        pearls(c, x0 + 3, by0 + 2, 4, 3, 4)
    if tier >= 3:
        doubloon(c, x1 - 15, by1 - 7)
    if tier >= 4:
        doubloon(c, x1 - 8, by1 - 4, False); doubloon(c, x1 - 21, by1 - 3, False)
    if tier >= 5:
        doubloon(c, x0 + 3, by1 - 6); doubloon(c, x0 + 11, by1 - 3, False)


SPEC1 = dict(hoard=hoard1, front=front1, ruby_eyes=True, lid_bands=[], stuffed=True)


# ---------- c2 THE CAPTAIN'S SEA CHEST: flat lid with skull-and-crossbones, rope lashing, gold bars ----------
def lid2(c, cx, ly0, ly1, r, tier, open_):
    if tier >= 3:
        corner(c, cx - 28 + 1, ly0 + 2, 1, 1, r); corner(c, cx + 28 - 2, ly0 + 2, -1, 1, r)
    y = ly0 + 6
    crossbones(c, cx, y); skull(c, cx - 5, y + 1, 'r1' if tier >= 4 else 'O')


def corner(c, x, y, sx, sy, r):
    """a triangular brass corner protector, 9 px, with a stud"""
    for j in range(9):
        for i in range(9 - j):
            col = r[3] if i + j < 6 else r[1]
            if i == 0 or j == 0: col = r[4] if (sy < 0) == (j == 0) or True else col
            c.set(x + sx * i, y + sy * j, col)
        c.set(x + sx * (9 - j), y + sy * j, 'O')
    c.set(x + sx * 2, y + sy * 2, 'r1' if r is GOLD else r[2]); c.set(x + sx * 3, y + sy * 2, 'r1'); c.set(x + sx * 2, y + sy * 3, 'r0')


def body2(c, cx, x0, x1, by0, by1, r, tier):
    rope_band(c, x0 + 1, x1 - 1, by0 + 13)
    if tier >= 3:
        corner(c, x0 + 1, by1 - 1, 1, -1, r); corner(c, x1 - 1, by1 - 1, -1, -1, r)


def hoard2(c, cx, x0, x1, by0, by1, r, tier):
    mound(c, cx, by0 + 1, (x1 - x0) // 2 - 3, [5, 9, 13, 17, 20][tier - 1], seed=5)
    if tier >= 3:     # a pyramid of gold bars
        for ix, iy in ((-26, -10), (14, -10), (-22, -15), (10, -15)):
            ingot(c, cx + ix, by0 + iy)
    if tier >= 2:
        doubloon(c, cx - 12, by0 - 12); doubloon(c, cx + 3, by0 - 13)
    if tier >= 4:
        gem(c, cx - 5, by0 - 23, 'r', 11); gem(c, cx + 16, by0 - 22, 'e', 7); gem(c, cx - 24, by0 - 23, 'b', 7)
    if tier >= 5:
        for sx, sy in ((cx - 15, by0 - 30), (cx + 12, by0 - 28), (cx + 26, by0 - 14)):
            sparkle(c, sx, sy, sx == cx + 12)


def front2(c, cx, x0, x1, by0, by1, r, tier):
    if tier >= 4:
        pearls(c, x1 - 19, by0 + 2, 4, 3, 4)
        doubloon(c, x0 + 3, by1 - 6); doubloon(c, x0 + 10, by1 - 3, False); ingot(c, x1 - 12, by1 - 2)


SPEC2 = dict(hoard=hoard2, front=front2, lid_extra=lid2, body_extra=body2, dome=(3, 1), LH=25, BH=28,
             bands=[], lid_bands=[], studs='k', strap=False, remap={'p0': 'w1', 'p1': 'w3', 'p2': 'g2'})


# ---------- c3 THE BLACK FLAG CHEST: black-lacquer wood, gold trim, blood-velvet mouth, ruby hoard ----------
def hoard3(c, cx, x0, x1, by0, by1, r, tier):
    mound(c, cx, by0 + 1, (x1 - x0) // 2 - 3, [5, 10, 15, 21, 25][tier - 1], seed=7)
    if tier >= 3:
        doubloon(c, cx - 24, by0 - 12); doubloon(c, cx + 16, by0 - 13); doubloon(c, cx + 6, by0 - 8, False)
    if tier >= 4:
        for gx, gy, n in ((cx - 18, by0 - 14, 8), (cx + 10, by0 - 15, 8), (cx - 28, by0 - 6, 6), (cx + 23, by0 - 6, 6)):
            gem(c, gx, gy, 'r', n)
        gem(c, cx - 6, by0 - 19, 'r', 12)
    if tier >= 5:
        crown(c, cx - 25, by0 - 26)
        for sx, sy in ((cx + 21, by0 - 25), (cx - 12, by0 - 28), (cx + 2, by0 - 9)):
            sparkle(c, sx, sy, sx == cx + 21)


def front3(c, cx, x0, x1, by0, by1, r, tier):
    if tier >= 4:
        pearls(c, x0 + 3, by0 + 2, 4, 3, 4)
        gem(c, x1 - 12, by1 - 5, 'r', 7); doubloon(c, x1 - 22, by1 - 6)


SPEC3 = dict(hoard=hoard3, front=front3, ruby_eyes=True, mouth=('v0', 'v1'), studs='r', lid_gem='r',
             remap={'w0': 'O', 'w1': 'n0', 'w2': 'n0', 'w3': 'i1'}, lid_bands=[], stuffed=True)


# ---------- c4 THE GOLDEN SKULL COFFER: the lid face IS a ruby-eyed gold skull; bone crossbones on the box ----------
def lid4(c, cx, ly0, ly1, r, tier, open_):
    big_skull(c, cx, ly0 + 3, r, 'r' if tier >= 4 else 'e', 30, ly1 - ly0 - 4)


def body4(c, cx, x0, x1, by0, by1, r, tier):
    crossbones(c, cx, by0 + 7)


def hoard4(c, cx, x0, x1, by0, by1, r, tier):
    mound(c, cx, by0 + 1, (x1 - x0) // 2 - 3, [5, 10, 14, 18, 22][tier - 1], seed=1)
    if tier >= 4:
        gem(c, cx - 22, by0 - 15, 'e', 8); gem(c, cx + 13, by0 - 15, 'b', 8)
        doubloon(c, cx - 30, by0 - 7); doubloon(c, cx + 21, by0 - 7)
        gem(c, cx - 6, by0 - 21, 'e', 12)
    if tier >= 5:
        for sx, sy in ((cx - 14, by0 - 24), (cx + 10, by0 - 24), (cx + 26, by0 - 15)):
            sparkle(c, sx, sy, sx == cx + 10)


def front4(c, cx, x0, x1, by0, by1, r, tier):
    if tier >= 4:
        pearls(c, x0 + 3, by0 + 2, 4, 3, 4); pearls(c, x1 - 16, by0 + 2, 4, 3, 4)


SPEC4 = dict(hoard=hoard4, front=front4, lid_extra=lid4, body_extra=body4, dome=(12, 8, 5, 3, 2, 1, 1), LH=28, BH=26,
             bands=[], lid_bands=[], studs='e', lock='none', strap=False, raise_=18)


def main():
    out = {}
    for i, spec in enumerate((SPEC1, SPEC2, SPEC3, SPEC4), 1):
        out['c%d-closed.png' % i] = build(False, spec)
        out['c%d-open.png' % i] = build(True, spec)
    for t in range(1, 6):
        out['ladder-%d.png' % t] = build(True, SPEC1, t)
    for k, v in out.items():
        print(k, *v.save(k))


if __name__ == '__main__':
    main()

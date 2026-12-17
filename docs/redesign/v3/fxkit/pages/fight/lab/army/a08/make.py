# a08 sprites (army round 1, LEGENDARY: SUNBURST AND COMIC PAGE). Opus 5.5, 2026-12-16.
# Re-uses the r2a chest generator (chestswarm/r2a/make.py, imported read-only) to make ALIGNED variants of the same chest:
#   epic.png (rung 4), leg_body.png (rung 5 without crown or baked rays), leg_crowned.png (rung 5 + crown, no baked rays),
#   crown.png (the crown alone, outlined), crack1..3.png (gold cracks over the EPIC chest),
# plus coins (4-frame spin), stars and dust. All 1x, transparent. Run: python3 make.py
import os, sys, importlib.util, math
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('r2a', os.path.join(HERE, '../../chestswarm/r2a/make.py'))
R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)

def full(S, outline=True):
    """Spr.image() without the crop, so every variant shares one 150x150 frame (aligned)."""
    if outline:
        add = []
        for (x, y), c in list(S.px.items()):
            if c[3] < 255: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in S.px: add.append((x + dx, y + dy))
        for q in add: S.put(*q, R.OUT)
    for p, c in S.post.items():
        if p not in S.px or S.px[p] == R.OUT and c is not None: S.px[p] = c
    for fn in S.behind:
        for (x, y), c in fn().items():
            if (x, y) not in S.px: S.put(x, y, c)
    im = Image.new('RGBA', (S.w, S.h), (0, 0, 0, 0))
    for (x, y), c in S.px.items(): im.putpixel((x, y), c)
    return im

def cfg5(**kw):
    c = R.ladder_cfg(5); c.update(kw); return c

ims = {}
ims['epic'] = full(R.chest(R.ladder_cfg(4)))
ims['leg_body'] = full(R.chest(cfg5(crest=None, rays=0, halo=0, sparkles=[])))
ims['leg_crowned'] = full(R.chest(cfg5(rays=0, halo=0, sparkles=[])))
# the crown alone, from the crowned chest minus the body (pixels above the dome that the body lacks)
a, b = ims['leg_crowned'], ims['leg_body']
crown = Image.new('RGBA', a.size, (0, 0, 0, 0))
for y in range(a.height):
    for x in range(a.width):
        pa, pb = a.getpixel((x, y)), b.getpixel((x, y))
        if pa[3] and pa != pb and y < 40: crown.putpixel((x, y), pa)
ims['crown'] = crown
# common frame: union bbox, then each saved with the same crop
bb = None
for im in ims.values():
    g = im.getbbox()
    bb = g if bb is None else (min(bb[0], g[0]), min(bb[1], g[1]), max(bb[2], g[2]), max(bb[3], g[3]))
bb = (bb[0] - 2, bb[1] - 2, bb[2] + 2, bb[3])
# gold cracks over the EPIC chest: a branching crack from the lock, grown in 3 steps
ep = ims['epic']
GOLDC = [R.hx('5a2406'), R.hx('FFD23C'), R.hx('fffbe6')]
cx = 30 + 65 // 2
def crack_path():
    # hand-placed polylines (from the lock outward), each a list of points, ordered so step k uses the first k branches
    return [
        [(cx, 62), (cx - 3, 57), (cx - 7, 55), (cx - 10, 50)],
        [(cx, 62), (cx + 4, 58), (cx + 9, 58), (cx + 13, 54)],
        [(cx - 7, 55), (cx - 14, 57), (cx - 19, 54), (cx - 24, 56)],
        [(cx + 9, 58), (cx + 15, 62), (cx + 21, 61), (cx + 26, 64)],
        [(cx - 10, 50), (cx - 12, 45), (cx - 17, 43)],
        [(cx + 13, 54), (cx + 15, 48), (cx + 20, 46)],
        [(cx, 70), (cx - 2, 75), (cx + 2, 80), (cx - 1, 86)],
    ]
def line(p, q):
    (x0, y0), (x1, y1) = p, q; n = max(abs(x1 - x0), abs(y1 - y0), 1)
    return [(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) for i in range(n + 1)]
branches = crack_path()
for step, nb in ((1, 2), (2, 5), (3, 7)):
    im = Image.new('RGBA', ep.size, (0, 0, 0, 0))
    for br in branches[:nb]:
        for i in range(len(br) - 1):
            for (x, y) in line(br[i], br[i + 1]):
                if ep.getpixel((x, y))[3] == 0: continue
                im.putpixel((x, y), GOLDC[2])
                for (dx, dy) in ((1, 0), (0, 1)):
                    q = (x + dx, y + dy)
                    if ep.getpixel(q)[3] and im.getpixel(q)[3] == 0: im.putpixel(q, GOLDC[0])
    ims['crack%d' % step] = im
for k, im in ims.items(): im.crop(bb).save(os.path.join(HERE, k + '.png'))
print('chest frame', bb, '->', bb[2] - bb[0], 'x', bb[3] - bb[1])

# ---- coins: a fat gold doubloon, 9x9, a 4-frame spin (face, three-quarter, edge, three-quarter mirrored)
G = [R.hx('3a1406'), R.hx('8a3e0e'), R.hx('d8801a'), R.hx('ffc834'), R.hx('fff0a0')]
def coin_frame(w):
    im = Image.new('RGBA', (9, 9), (0, 0, 0, 0))
    r = 4.0; cxx = 4
    for y in range(9):
        for x in range(9):
            dx = (x - cxx) / max(w / 2, 0.6); dy = (y - 4) / r
            d = dx * dx + dy * dy
            if d <= 1.0:
                if d > 0.62: c = G[1] if (x - cxx) + (y - 4) > 0 else G[3]
                else: c = G[2] if (x - cxx) * 0.6 + (y - 4) > 0.5 else G[3]
                im.putpixel((x, y), c)
    # outline
    px = im.load(); add = []
    for y in range(9):
        for x in range(9):
            if px[x, y][3] == 0 and any(0 <= x + a < 9 and 0 <= y + b < 9 and px[x + a, y + b][3] and px[x + a, y + b] != G[0] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): add.append((x, y))
    for q in add: px[q] = G[0]
    if w >= 6: px[3, 2] = G[4]; px[4, 3] = G[4]
    elif w >= 3: px[4, 2] = G[4]
    return im
sheet = Image.new('RGBA', (36, 9), (0, 0, 0, 0))
for i, w in enumerate((8.6, 5, 1.6, 5)):
    f = coin_frame(w)
    if i == 3: f = f.transpose(Image.FLIP_LEFT_RIGHT)
    sheet.alpha_composite(f, (i * 9, 0))
sheet.save(os.path.join(HERE, 'coins.png'))

# ---- stars: 4-point sparkle, 3 sizes (7, 11, 15), pale gold core, gold arms, dark tips
STAR = [R.hx('7a4a06'), R.hx('FFD23C'), R.hx('fff3b0')]
st = Image.new('RGBA', (15 * 3, 15), (0, 0, 0, 0))
for i, n in enumerate((3, 5, 7)):
    c = 7
    for k in range(-n, n + 1):
        col = STAR[2] if abs(k) <= n // 3 else (STAR[1] if abs(k) < n else STAR[0])
        st.putpixel((i * 15 + c + k, c), col); st.putpixel((i * 15 + c, c + k), col)
    if n >= 5:
        for a, b in ((1, 1), (-1, 1), (1, -1), (-1, -1)): st.putpixel((i * 15 + c + a, c + b), STAR[1])
st.save(os.path.join(HERE, 'stars.png'))
print('ok')

# b14 THE OMENS v2: art made with PIL from shapes (no image AI). Run: python3 art.py  (writes the PNGs next to this file)
# - flysil_<size>.png : flying-fish SILHOUETTES against the sun (3 poses side by side: wings up / glide / down), facing RIGHT
# - lensfish_<n>.png  : big dark fish passing the lens in the CALAMITY panic (facing LEFT)
# - lastfish.png      : the last fish (silver sardine, facing RIGHT), 2 cells: plain | frozen (foam rim + rime)
# - mass.png          : the kraken's back seen from below the hull, a dark dome (eyes are drawn live in piece.js)
from PIL import Image, ImageDraw
import math, os
HERE = os.path.dirname(os.path.abspath(__file__))

def rim(im, col, inside=None):
    """colour every opaque pixel that touches a transparent one (4-neighbour) -> col"""
    w, h = im.size; px = im.load(); src = im.copy().load(); out = []
    for y in range(h):
        for x in range(w):
            if src[x, y][3] == 0: continue
            edge = False
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx, yy = x + dx, y + dy
                if xx < 0 or yy < 0 or xx >= w or yy >= h or src[xx, yy][3] == 0: edge = True; break
            if edge: out.append((x, y))
    for x, y in out: px[x, y] = col
    return im

def flyfish(L, pose, fill=(26, 12, 16, 255), rimc=(255, 226, 120, 255), raysc=(74, 38, 30, 255), eye=True):
    """side silhouette, facing right. pose 0 = wings up, 1 = glide (spread), 2 = wings down. Slim body, huge wings, forked tail."""
    H = int(L * .9) | 1; W = L + 4
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cy = H // 2; bh = max(1.6, L * .075)
    nose = L + 1; root = 2 + L * .16
    top, bot = [], []
    for i in range(41):
        k = i / 40; x = root + (nose - root) * k
        prof = math.sin(math.pi * (.12 + .88 * k) * .5 + 0.0) if k < .7 else math.sqrt(max(0.0, 1 - ((k - .7) / .3) ** 2))
        prof = max(.35, prof) if k < .7 else prof
        top.append((x, cy - bh * prof)); bot.append((x, cy + bh * prof * 1.1))
    d.polygon(top + bot[::-1], fill=fill)
    # deeply forked tail, the lower lobe longer
    d.polygon([(root + 1, cy - bh * .5), (2, cy - L * .17), (root - L * .03, cy), (root + 1, cy + bh * .2)], fill=fill)
    d.polygon([(root + 1, cy), (0, cy + L * .24), (root - L * .02, cy + bh * .3)], fill=fill)
    # wings: root behind the head, a broad fan swept back
    rx = root + (nose - root) * .62; span = L * .62
    if pose == 0:   tips = [(rx - span * .25, cy - L * .40), (rx - span * .75, cy - L * .36), (rx - span * .80, cy - L * .14)]
    elif pose == 1: tips = [(rx - span * .30, cy - L * .20), (rx - span * 1.0, cy - L * .15), (rx - span * .95, cy + L * .02)]
    else:           tips = [(rx - span * .25, cy + L * .40), (rx - span * .75, cy + L * .36), (rx - span * .80, cy + L * .14)]
    d.polygon([(rx + L * .04, cy - bh * .2), (rx - L * .06, cy + bh * .5)] + tips[::-1], fill=fill)
    # pelvic fins
    d.polygon([(root + L * .30, cy + bh), (root + L * .10, cy + L * .13), (root + L * .18, cy + bh)], fill=fill)
    rim(im, rimc)
    if L >= 34:
        px = im.load()
        for t in (0.3, 0.55, 0.8):
            tx_, ty_ = tips[1][0] * t + tips[0][0] * (1 - t), tips[1][1] * t + tips[0][1] * (1 - t)
            tx_ = tx_ * (1 - t * .0); n = int(L * .7)
            for i in range(2, n):
                k = i / n; x = round(rx + (tx_ - rx) * k); y = round(cy + (ty_ - cy) * k)
                if 0 <= x < W and 0 <= y < H and px[x, y] == fill: px[x, y] = raysc
    if eye and L >= 18:
        ex, ey = round(nose - L * .06), round(cy - bh * .25); px = im.load()
        px[ex, ey] = rimc
        if L >= 60: px[ex - 1, ey] = rimc; px[ex, ey + 1] = rimc
    return im

def strip(frames):
    w = max(f.size[0] for f in frames); h = max(f.size[1] for f in frames)
    out = Image.new('RGBA', (w * len(frames), h), (0, 0, 0, 0))
    for i, f in enumerate(frames): out.paste(f, (i * w + (w - f.size[0]) // 2, (h - f.size[1]) // 2), f)
    return out

for name, L in (('s', 18), ('m', 34), ('l', 60), ('xl', 112)):
    strip([flyfish(L, p) for p in (0, 1, 2)]).save(os.path.join(HERE, 'flysil_' + name + '.png'))

def lensfish(L, fill=(14, 4, 10, 255), rimc=(94, 24, 50, 255), eyec=(255, 176, 192, 255)):
    H = int(L * .46); W = L + 2; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cy = H // 2; bh = L * .17
    pts_top, pts_bot = [], []
    for i in range(41):
        k = i / 40; x = 1 + L * .78 * (1 - k) + L * .0   # nose at left (x small) .. tail root at right
        prof = math.sin(math.pi * (k * .85 + .05)) ** .6
        pts_top.append((L * .02 + L * .78 * k, cy - bh * prof)); pts_bot.append((L * .02 + L * .78 * k, cy + bh * prof * 1.1))
    d.polygon(pts_top + pts_bot[::-1], fill=fill)
    d.polygon([(L * .74, cy), (L, cy - bh * 1.5), (L * .93, cy), (L, cy + bh * 1.5)], fill=fill)   # tail
    d.polygon([(L * .30, cy - bh * .9), (L * .48, cy - bh * 1.7), (L * .56, cy - bh * .8)], fill=fill)   # dorsal
    rim(im, rimc)
    ex, ey = round(L * .13), round(cy - bh * .2); r = max(1, round(L * .035))
    d.ellipse([ex - r, ey - r, ex + r, ey + r], fill=eyec); d.point((ex, ey), fill=fill)
    return im
lensfish(236).save(os.path.join(HERE, 'lensfish_0.png')); lensfish(120).save(os.path.join(HERE, 'lensfish_1.png')); lensfish(76).save(os.path.join(HERE, 'lensfish_2.png')); lensfish(44).save(os.path.join(HERE, 'lensfish_3.png'))

def lastfish(frozen, Z=1.5):
    W, H = round(36 * Z), round(18 * Z); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); cy = H // 2
    P = lambda x, y: (x * Z, cy + y * Z)
    back, mid, belly, out = (58, 74, 110, 255), (126, 146, 176, 255), (200, 208, 220, 255), (10, 18, 38, 255)
    top, bot = [], []
    for i in range(31):
        k = i / 30; x = 4 + 24 * k; prof = math.sin(math.pi * (k * .8 + .1)) ** .55
        top.append(P(x, -4.2 * prof)); bot.append(P(x, 4.0 * prof))
    d.polygon(top + bot[::-1], fill=mid)
    d.polygon([P(6, 0), P(1, -6), P(3, 0), P(0, 5)], fill=mid)   # tail, bent mid-stroke
    px = im.load()
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and y < cy - Z: px[x, y] = back
            elif px[x, y][3] and y > cy + Z: px[x, y] = belly
    for x in range(round(9 * Z), round(26 * Z)):
        if px[x, cy][3]: px[x, cy] = (230, 236, 244, 255)
    d.polygon([P(14, -3), P(17, -7.5), P(20, -3)], fill=back)
    d.polygon([P(19, 1), P(15, 5.5), P(17, 1)], fill=mid)
    rim(im, out)
    ex, ey = round(24 * Z), round(cy - 2 * Z)
    for (x, y) in ((ex, ey), (ex + 1, ey), (ex, ey + 1), (ex + 1, ey + 1)): px[x, y] = (232, 255, 249, 255)
    px[ex + 1, ey + 1] = (10, 18, 38, 255)
    if frozen:
        src = im.copy().load(); foam = (232, 255, 249, 255)
        for y in range(H):
            for x in range(W):
                if src[x, y][3]: continue
                n = sum(1 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + dx < W and 0 <= y + dy < H and src[x + dx, y + dy][3])
                if n and (x + y) % 3: px[x, y] = foam
        for (x, y) in ((12, -2), (20, 2), (8, 1), (16, 0), (26, 1), (10, 3)): px[round(x * Z), round(cy + y * Z)] = foam
    return im
strip([lastfish(False), lastfish(True)]).save(os.path.join(HERE, 'lastfish.png'))

# the kraken's dome: 400 x 150, darker than the water, a dithered edge, mottles, two brow ridges over the eye sockets
W, H = 400, 150; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load()
body, mott, edge = (10, 2, 8, 255), (22, 6, 16, 255), (40, 10, 24, 255)
for x in range(W):
    k = (x - W / 2) / (W / 2); top = round(10 + 42 * (k * k) + 6 * (abs(k) ** 6) * 8)
    for y in range(max(0, top), H):
        px[x, y] = body
        if y - top < 2 and (x + y) % 2 == 0: px[x, y] = edge
        elif y - top == 0: px[x, y] = edge
import random; random.seed(7)
for i in range(90):
    cx, cy, r = random.randint(10, W - 10), random.randint(30, H - 5), random.randint(1, 4)
    for y in range(cy - r, cy + r + 1):
        for x in range(cx - r * 2, cx + r * 2 + 1):
            if 0 <= x < W and 0 <= y < H and px[x, y][3] and ((x - cx) / 2) ** 2 + (y - cy) ** 2 <= r * r and (x + y) % 2: px[x, y] = mott
# brow ridges (a lighter arc over each eye socket at x = 145 and 255, y ~ 52)
for ex in (145, 255):
    for x in range(ex - 30, ex + 31):
        k = (x - ex) / 30; y = round(48 - 9 * (1 - k * k))
        for yy in (y, y + 1):
            if px[x, yy][3]: px[x, yy] = edge
im.save(os.path.join(HERE, 'mass.png'))
print('ok')

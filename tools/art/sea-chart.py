# Sea Chart base image: one ImageLabel in Roblox (labels, route and markers sit on top as UI).
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

S = 2                      # render at 2x the 880x552 display size
W, H = 880 * S, 552 * S
# usage: python sea-chart.py [east|grand|new]  -> chart_<region>.jpg (island centres must match SeaChart.lua ISLANDS)
REGION = sys.argv[1] if len(sys.argv) > 1 else 'east'
SEED = {'east': 7, 'grand': 17, 'new': 27}[REGION]
rng = random.Random(SEED)
np.random.seed(SEED)

def noise(scale, sigma):
    n = np.random.rand(H // scale + 2, W // scale + 2)
    im = Image.fromarray((n * 255).astype('uint8')).resize((W, H), Image.BICUBIC)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(sigma)), dtype=np.float32) / 255.0

# --- paper ---
base = np.array([238, 224, 188], np.float32)
grain = noise(2, 0.6) - 0.5
cloud = noise(40, 30) - 0.5
blot = noise(120, 60) - 0.5
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
dx = np.minimum(xx, W - 1 - xx) / (W * 0.5); dy = np.minimum(yy, H - 1 - yy) / (H * 0.5)
edge = np.clip(1 - np.minimum(dx, dy) * 6, 0, 1) ** 2          # burnt edges
shade = 1 + grain * 0.06 + cloud * 0.10 + blot * 0.16 - edge * 0.38
img = np.clip(base[None, None, :] * shade[..., None] * np.array([1, 0.985, 0.95])[None, None, :], 0, 255)
paper = Image.fromarray(img.astype('uint8'), 'RGB')

ink = (58, 38, 20)
over = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(over)

# --- rhumb lines from two wind roses (portolan style) ---
for cx, cy in [(330 * S, 470 * S), (690 * S, 90 * S)]:
    for i in range(32):
        a = i * math.pi / 16
        col = (150, 60, 40, 46) if i % 4 == 0 else (58, 38, 20, 26)
        d.line([(cx, cy), (cx + math.cos(a) * 3000, cy + math.sin(a) * 3000)], fill=col, width=S)

# --- lat/long grid ---
for x in range(0, W, 110 * S): d.line([(x, 0), (x, H)], fill=(58, 38, 20, 30), width=S)
for y in range(0, H, 110 * S): d.line([(0, y), (W, y)], fill=(58, 38, 20, 30), width=S)

# --- islands: polar noise outlines + water-lining contours ---
def shape(cx, cy, R, seed, squash=1.0):
    r = random.Random(seed)
    harm = [(k, r.uniform(0.06, 0.24) / (k ** 0.7), r.uniform(0, 6.28)) for k in range(2, 14)]
    def pts(extra, n=240):
        out = []
        for i in range(n):
            t = i / n * math.tau
            rr = R * (1 + sum(a * math.sin(k * t + p) for k, a, p in harm)) + extra
            out.append((cx + math.cos(t) * rr, cy + math.sin(t) * rr * squash))
        return out
    return pts

ISLANDS = {  # x, y, radius, seed, squash, mountains, towns; the first 6 are the arc islands in order
    'east': [(112, 402, 52, 12, 0.72, 2, 4), (250, 286, 40, 21, 1.0, 0, 6), (168, 140, 44, 37, 0.7, 2, 2),
             (396, 214, 10, 44, 1.0, 0, 0), (528, 380, 56, 58, 0.66, 3, 3), (676, 236, 48, 63, 0.95, 1, 7),
             (52, 236, 16, 77, 1.0, 0, 0), (440, 488, 14, 88, 1.0, 0, 0), (592, 110, 20, 99, 0.8, 1, 0), (318, 64, 12, 111, 1.0, 0, 0),
             (744, 470, 18, 123, 0.8, 0, 0)],
    'grand': [(100, 300, 50, 201, 0.8, 2, 3), (230, 140, 46, 202, 0.9, 1, 4), (372, 300, 40, 203, 0.75, 2, 2),
              (500, 140, 42, 204, 1.0, 0, 1), (566, 404, 30, 205, 1.0, 1, 0), (690, 262, 52, 206, 0.7, 0, 6),
              (60, 470, 14, 207, 1.0, 0, 0), (420, 470, 12, 208, 1.0, 0, 0), (330, 60, 16, 209, 0.8, 1, 0), (640, 80, 14, 210, 1.0, 0, 0)],
    'new': [(100, 180, 48, 301, 0.8, 1, 4), (220, 400, 44, 302, 0.9, 0, 3), (340, 200, 50, 303, 0.8, 3, 1),
            (500, 330, 46, 304, 0.9, 1, 5), (610, 140, 44, 305, 1.0, 0, 3), (700, 390, 54, 306, 0.7, 3, 5),
            (60, 470, 16, 307, 1.0, 0, 0), (450, 490, 14, 308, 1.0, 0, 0), (470, 70, 18, 309, 0.8, 1, 0), (230, 60, 12, 310, 1.0, 0, 0)],
}
islands = ISLANDS[REGION]
land = (226, 205, 152)
land_polys = []
for (x, y, R, seed, sq, mts, towns) in islands:
    pts = shape(x * S, y * S, R * S, seed, sq)
    for i in range(9, 0, -1):          # water-lining rings, fading outward
        d.line(pts(i * 4.2 * S) + [pts(i * 4.2 * S)[0]], fill=ink + (int(150 * (1 - i / 10) ** 1.6),), width=S)
    land_polys.append(pts(0))
    d.polygon(pts(0), fill=land + (255,))
    d.line(pts(0) + [pts(0)[0]], fill=ink + (255,), width=3 * S)
    d.line(pts(-3 * S) + [pts(-3 * S)[0]], fill=(150, 120, 70, 140), width=S)   # inner shore line
    r = random.Random(seed)
    for m in range(mts):                # engraved mountain glyphs
        mx = x * S + r.uniform(-0.45, 0.45) * R * S; my = y * S + r.uniform(-0.3, 0.3) * R * S * sq
        h = r.uniform(9, 13) * S
        d.polygon([(mx - h, my + h * .55), (mx, my - h * .7), (mx + h, my + h * .55)], fill=(206, 182, 126, 255))
        d.line([(mx - h, my + h * .55), (mx, my - h * .7), (mx + h, my + h * .55)], fill=ink + (255,), width=2 * S)
        for k in range(1, 4):           # hatch the shadow side
            t = k / 4
            d.line([(mx + h * t * .9, my - h * .7 + h * 1.25 * t), (mx + h * t * .25, my + h * .5)], fill=ink + (170,), width=S)
    for k in range(towns):               # engraved houses (towns)
        hx = x * S + r.uniform(-0.35, 0.35) * R * S; hy = y * S + r.uniform(-0.1, 0.4) * R * S * sq
        w = r.uniform(5, 7) * S
        d.rectangle([hx - w, hy - w * .6, hx + w, hy + w * .6], fill=(244, 232, 204, 255), outline=ink + (255,), width=S)
        d.polygon([(hx - w - S, hy - w * .6), (hx, hy - w * 1.5), (hx + w + S, hy - w * .6)], fill=(196, 92, 70, 255), outline=ink + (255,))
    for k in range(int(R / 6)):         # tree dots
        tx = x * S + r.uniform(-0.6, 0.6) * R * S; ty = y * S + r.uniform(-0.5, 0.5) * R * S * sq
        d.ellipse([tx - 2.5 * S, ty - 2.5 * S, tx + 2.5 * S, ty + 2.5 * S], fill=(120, 130, 70, 200), outline=ink + (200,))

# --- the Red Line: rocky continent wall on the right edge, Reverse Mountain at y=170 ---
rr = random.Random(5)
wall = []
for i in range(0, H + 8, 4):
    off = 16 * S * math.sin(i / (53 * S)) + 7 * S * math.sin(i / (17 * S) + 1) + rr.uniform(-1.5, 1.5) * S
    wall.append((808 * S + off, i))
red_poly = [(W, 0)] + wall + [(W, H)]
land_polys.append(red_poly)
for i in range(8, 0, -1):
    d.line([(x - i * 4.2 * S, y) for x, y in wall], fill=ink + (int(150 * (1 - i / 9) ** 1.6),), width=S)
d.polygon(red_poly, fill=(178, 82, 60, 255))
for k in range(-H, H, 7 * S):           # rock strata
    pts = [(x + 4 * S + j * 2, y + k * 0 + (j * 0.35)) for j, (x, y) in enumerate([])]
for k in range(0, H, 10 * S):
    seg = [(x2, k + 6 * S * math.sin((x2 - 808 * S) / (14 * S) + k)) for x2 in range(int(816 * S), W, 6)]
    d.line(seg, fill=(120, 44, 30, 150), width=S)
d.line([(x + 3 * S, y) for x, y in wall], fill=(222, 140, 108, 200), width=2 * S)   # lit cliff edge
d.line(wall, fill=ink + (255,), width=3 * S)
# Reverse Mountain: snow peaks with a river channel climbing from the sea
pk = [(842, 150, 30), (868, 178, 22), (820, 186, 18)]
for (px, py, h) in pk:
    px *= S; py *= S; h *= S
    d.polygon([(px - h, py + h * .7), (px, py - h * .8), (px + h, py + h * .7)], fill=(150, 64, 46, 255), outline=ink + (255,))
    d.polygon([(px - h * .35, py - h * .3), (px, py - h * .8), (px + h * .35, py - h * .3), (px + h * .1, py - h * .15), (px - h * .1, py - h * .25)], fill=(244, 240, 230, 255), outline=ink + (255,))
    for t in (0.25, 0.5, 0.75):
        d.line([(px + h * t, py - h * .8 + h * 1.5 * t), (px + h * t * .3, py + h * .6)], fill=ink + (170,), width=S)
chan = [(780 * S, 164 * S), (812 * S, 168 * S), (832 * S, 172 * S), (846 * S, 168 * S)]
d.line(chan, fill=(140, 200, 205, 255), width=7 * S)
d.line([(x, y - 4 * S) for x, y in chan], fill=ink + (255,), width=S)
d.line([(x, y + 4 * S) for x, y in chan], fill=ink + (255,), width=S)

# --- compass rose ---
cx, cy, R = 330 * S, 470 * S, 46 * S
d.ellipse([cx - R - 8 * S, cy - R - 8 * S, cx + R + 8 * S, cy + R + 8 * S], outline=ink + (255,), width=2 * S)
d.ellipse([cx - R - 3 * S, cy - R - 3 * S, cx + R + 3 * S, cy + R + 3 * S], outline=ink + (160,), width=S)
for i in range(32):
    a = i * math.pi / 16 - math.pi / 2; L = R + 8 * S if i % 2 == 0 else R + 3 * S
    d.line([(cx + math.cos(a) * (R + 3 * S), cy + math.sin(a) * (R + 3 * S)), (cx + math.cos(a) * L, cy + math.sin(a) * L)], fill=ink + (255,), width=S)
def star(n, r_out, r_in, rot, dark, light):
    for i in range(n):
        a = rot + i * math.tau / n; b1 = a - math.pi / n; b2 = a + math.pi / n
        tip = (cx + math.cos(a) * r_out, cy + math.sin(a) * r_out)
        p1 = (cx + math.cos(b1) * r_in, cy + math.sin(b1) * r_in); p2 = (cx + math.cos(b2) * r_in, cy + math.sin(b2) * r_in)
        d.polygon([(cx, cy), p1, tip], fill=dark); d.polygon([(cx, cy), tip, p2], fill=light)
        d.line([p1, tip, p2], fill=ink + (255,), width=S)
star(8, R * 0.72, R * 0.2, -math.pi / 2 + math.pi / 8, (150, 60, 40, 255), (232, 214, 170, 255))
star(4, R * 1.02, R * 0.24, -math.pi / 2, ink + (255,), (244, 232, 204, 255))
d.ellipse([cx - 5 * S, cy - 5 * S, cx + 5 * S, cy + 5 * S], fill=(196, 92, 70, 255), outline=ink + (255,), width=S)

# --- sea glyphs: small engraved waves ---
r = random.Random(3)
for _ in range(46):
    x, y = r.uniform(30, 760) * S, r.uniform(30, 530) * S
    if x > 770 * S or any((x - ix * S) ** 2 + (y - iy * S) ** 2 < ((iR + 50) * S) ** 2 for ix, iy, iR, *_ in islands) or (x - cx) ** 2 + (y - cy) ** 2 < (80 * S) ** 2:
        continue
    for k in range(2):
        d.arc([x + k * 9 * S, y, x + 9 * S + k * 9 * S, y + 7 * S], 200, 340, fill=ink + (120,), width=S)

# --- map border: double frame with alternating degree bar ---
m = 10 * S
d.rectangle([m, m, W - m, H - m], outline=ink + (255,), width=2 * S)
d.rectangle([m + 7 * S, m + 7 * S, W - m - 7 * S, H - m - 7 * S], outline=ink + (255,), width=S)
seg = 22 * S
for i, x in enumerate(range(m, W - m, seg)):
    if i % 2 == 0:
        d.rectangle([x, m, min(x + seg, W - m), m + 7 * S], fill=ink + (255,))
        d.rectangle([x, H - m - 7 * S, min(x + seg, W - m), H - m], fill=ink + (255,))
for i, y in enumerate(range(m, H - m, seg)):
    if i % 2 == 0:
        d.rectangle([m, y, m + 7 * S, min(y + seg, H - m)], fill=ink + (255,))
        d.rectangle([W - m - 7 * S, y, W - m, min(y + seg, H - m)], fill=ink + (255,))

over = over.filter(ImageFilter.GaussianBlur(0.35 * S))   # soften to a printed look
mask = Image.new('L', (W, H), 0); md = ImageDraw.Draw(mask)
for p in land_polys: md.polygon(p, fill=255)
shallow = np.asarray(mask.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(26 * S)), np.float32) / 255.0
landm = np.asarray(mask, np.float32)[..., None] / 255.0
pa = np.asarray(paper, np.float32)
sea = pa * np.array([0.64, 0.87, 0.92]) + (np.array([214, 236, 222]) - pa * np.array([0.64, 0.87, 0.92])) * np.clip(shallow * 1.6, 0, 0.7)[..., None]
paper = Image.fromarray(np.clip(pa * landm + sea * (1 - landm), 0, 255).astype('uint8'))
out = paper.convert('RGBA'); out.alpha_composite(over)
# ink absorbs into the paper grain
g = Image.fromarray(((grain + 0.5) * 255).astype('uint8')).convert('L')
out = ImageChops.multiply(out.convert('RGB'), Image.merge('RGB', [g.point(lambda v: 225 + v * 30 // 255)] * 3))
out.save('C:/Users/silje/AppData/Local/Temp/rbxart/web/chart_%s.jpg' % REGION, quality=88)
print('ok', out.size)

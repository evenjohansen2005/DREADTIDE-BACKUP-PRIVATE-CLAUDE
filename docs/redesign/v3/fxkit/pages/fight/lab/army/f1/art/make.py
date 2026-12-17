# f1 art: the GOLD chest (b15's type-gold) with its lock gems per tier, and its open state. python3 make.py (from f1/art)
from PIL import Image
G = Image.open('type-gold.png').convert('RGBA'); W, H = G.size
RAMPS = {'c': ['#3A3F4A', '#6A7280', '#A4ACB8', '#C8D0DC', '#F4F6FA'], 'u': ['#123F1E', '#237A35', '#3CB04E', '#5CE06A', '#D4FFD0'], 'r': ['#0E2C66', '#1C55A8', '#2F7AD8', '#4AA0FF', '#D4ECFF']}
def hx(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def lum(p): return 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]
KNOBS = [(35.5, 13.5), (35.5, 26.0)]
def gemmed(t):
    im = G.copy(); px = im.load(); ramp = [hx(c) for c in RAMPS[t]]
    for cx, cy in KNOBS:
        pts = [(x, y) for x in range(int(cx) - 4, int(cx) + 5) for y in range(int(cy) - 4, int(cy) + 5) if (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= 9.5 and px[x, y][3] and lum(px[x, y]) > 70]
        if not pts: continue
        ls = sorted(set(lum(px[p]) for p in pts))
        for p in pts:
            r = ls.index(lum(px[p])) / max(1, len(ls) - 1); px[p] = ramp[min(4, 1 + int(r * 3.99))]
        # a dark rim pixel ring stays (the drawn outline); a 1 px specular stays brightest
    return im
for t in 'cur': gemmed(t).save('chest-%s.png' % t)
# OPEN (rare): the lid swung back = its underside seen as a short slab above the body; the inside glows blue
body = gemmed('r').crop((0, 22, W, H)); lid = G.crop((0, 0, W, 22))
O = Image.new('RGBA', (W, 12 + 6 + H - 22), (0, 0, 0, 0)); ox = 0
under = Image.new('RGBA', (W - 6, 12), hx('#140C1C')); up = under.load()
for y in range(1, 11):
    for x in range(1, W - 7):
        up[x, y] = hx('#5A3418') if (y % 3) else hx('#3E2210')
for y in range(12):
    for x in (0, 1, W - 8, W - 7):
        if 0 <= x < W - 6: up[x, y] = hx('#C88A1C') if y not in (0, 11) else hx('#140C1C')
for x in range(W - 6): up[x, 0] = hx('#140C1C'); up[x, 11] = hx('#FFD86A') if 2 < x < W - 9 else hx('#140C1C')
O.alpha_composite(under, (3, 0))
O.alpha_composite(body, (0, 6 + 22 - 22 + 22 - 10))
# the inside: dark mouth with a blue glow band (rows just under the rim)
op = O.load(); top = 6 + 12
for x in range(4, W - 4):
    for y in range(12, top + 2):
        if op[x, y][3] == 0 or y >= 12: op[x, y] = hx('#0C1830') if y < top - 1 else hx('#1C55A8')
    op[x, 12] = hx('#140C1C')
for x in range(8, W - 8): op[x, top - 2] = hx('#4AA0FF'); op[x, top - 3] = hx('#2F7AD8')
for x in range(14, W - 14): op[x, top - 2] = hx('#D4ECFF')
O.save('chest-open.png'); print(O.size)

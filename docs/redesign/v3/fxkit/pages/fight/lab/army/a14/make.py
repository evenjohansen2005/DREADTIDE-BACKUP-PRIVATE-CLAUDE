# a14 THE ARRIVALS: the six chest-TYPE skins, made by exact palette maps from the round-2 chests (PIL, 1x, hard pixels).
# Run: python3 make.py (writes type-*.png and types-sheet.png here). Opus 5.5 soldier a14, 2026-12-16.
from PIL import Image
import random, os
HERE = os.path.dirname(os.path.abspath(__file__)); CS = os.path.join(HERE, '../../chestswarm')
def hx(s): s = s.lstrip('#'); return tuple(int(s[i:i+2], 16) for i in (0, 2, 4))
def remap(src, m):
    im = Image.open(os.path.join(CS, src)).convert('RGBA'); px = im.load()
    M = {hx(k): hx(v) for k, v in m.items()}
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in M: px[x, y] = M[(r, g, b)] + (a,)
    return im
out = {}
out['regular'] = Image.open(os.path.join(CS, 'r2c/ladder-1.png')).convert('RGBA')
# GOLD: the arched classic, the planks themselves turned to gold (gold is the material, not a light)
out['gold'] = remap('r2c/c1-closed.png', {'965430': 'c88a24', '703a26': 'a0661a', '502620': '764212', '34161c': '4a260c',
    'ff6c6e': 'fff2b0', 'd6183c': 'ffc63a', '70062a': 'a8600c'})
# DIAMOND: ice planks, silver-white bands, a diamond in the lock, navy outline
out['diamond'] = remap('r2c/c1-closed.png', {'1e0c16': '0c1430', 'fff8b2': 'f2faff', 'ffd640': 'cfe4f8', 'f09e1c': '96b8da', 'be5e16': '5a78a2',
    '965430': '9ccdf2', '703a26': '6aa2d6', '502620': '3e6aa6', '34161c': '22406e', 'ff6c6e': 'f4fbff', 'd6183c': 'b4e0ff', '70062a': '4a78b0'})
# RUBY: crimson-lacquered planks under gold, the shield ruby kept
out['ruby'] = remap('r2a/c1-closed.png', {'a65a34': '9a1e3a', '7e3a26': '74142e', '56221c': '520c22', '2c0e10': '2c0814', '6a2410': '64102a'})
# DEEP-SEA: sea-slate planks, tarnished bronze, then barnacles and weed
ds = remap('r2b/c1-closed.png', {'aa6636': '3e5a7a', '8a482a': '2c4462', '5e2e22': '1e304a', '34181c': '121e32',
    'fff8b0': 'd8d0a0', 'ffd242': 'b0a066', 'ec9c20': '86784a', 'be6016': '5a4e32'})
random.seed(7); px = ds.load(); W, H = ds.size
def opaque(x, y): return 0 <= x < W and 0 <= y < H and px[x, y][3] > 0
def barnacle(cx, cy):
    # a 5x4 cone: dark outline, cream shell lit from the top-left, a dark mouth on top
    shape = ['.ooo.', 'oLmDo', 'oLLDo', 'ooooo']
    cols = {'o': '1a1620', 'L': 'efe6cc', 'D': '9a8e72', 'm': '2a2418'}
    for j, row in enumerate(shape):
        for i, ch in enumerate(row):
            x, y = cx - 2 + i, cy - 3 + j
            if ch != '.' and opaque(x, y): px[x, y] = hx(cols[ch]) + (255,)
for cx, cy in [(5, H - 4), (9, H - 7), (5, H - 11), (W - 6, H - 4), (W - 10, H - 6), (W - 6, H - 12), (6, 10), (W - 7, 11)]:
    barnacle(cx, cy)
# weed: hangs from the lid seam (find the seam row: the widest dark row in the middle third)
seam = max(range(H // 3, 2 * H // 3), key=lambda y: sum(1 for x in range(W) if px[x, y][:3] == hx('1c0c16')))
for x0, ln in [(13, 9), (16, 6), (W - 17, 10), (W - 14, 6), (W // 2 + 10, 7), (W // 2 - 12, 5)]:
    for k in range(ln):
        x = x0 + (1 if (k // 2) % 2 else 0)
        for dx, c in ((0, '5e9a3e' if k % 3 else '3a6a2a'), (1, '1e3a1a')):
            if opaque(x + dx, seam + k): px[x + dx, seam + k] = hx(c) + (255,)
out['deepsea'] = ds
out['kraken'] = Image.open(os.path.join(CS, 'r2d/c1-closed.png')).convert('RGBA')
# DIAMOND frost: rime on the top edges (every opaque pixel with transparent above, and the one below it, 2 in 3)
d = out['diamond']; p = d.load()
for x in range(d.width):
    for y in range(1, d.height):
        if p[x, y][3] and not p[x, y - 1][3] and p[x, y][:3] != hx('0c1430'):
            p[x, y] = hx('ffffff' if x % 5 == 0 else 'e4f4ff') + (255,)
            if y + 1 < d.height and p[x, y + 1][3] and x % 3: p[x, y + 1] = hx('cfe8fb') + (255,)
for k, im in out.items():
    im.save(os.path.join(HERE, 'type-' + k + '.png')); print(k, im.size, len(im.getcolors(999) or []))
sh = Image.new('RGBA', (sum(i.width + 8 for i in out.values()), max(i.height for i in out.values()) + 8), (20, 22, 40, 255)); x = 4
for im in out.values(): sh.alpha_composite(im, (x, 4)); x += im.width + 8
sh.resize((sh.width * 4, sh.height * 4), Image.NEAREST).save(os.path.join(HERE, 'types-sheet.png'))

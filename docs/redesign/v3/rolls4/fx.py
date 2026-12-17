# Looping effect sheets for the Rolls page, drawn with numpy (no Blender): fire, white sun-fire, dark smoke, frost mist.
# Each sheet is 8 columns x 2 rows of 16 frames, 192x256 each, with alpha. usage: python fx.py
import numpy as np, os
from PIL import Image

W, H, F = 192, 256, 16
os.makedirs('up', exist_ok=True)

def lattice(seed, n=64):
    return np.random.default_rng(seed).random((n, n))

def vnoise(G, x, y):
    n = G.shape[0]; xi = np.floor(x).astype(int); yi = np.floor(y).astype(int); fx = x - xi; fy = y - yi
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    a = G[yi % n, xi % n]; b = G[yi % n, (xi + 1) % n]; c = G[(yi + 1) % n, xi % n]; d = G[(yi + 1) % n, (xi + 1) % n]
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy

def fbm(seed, x, y, octaves=4):
    out = 0; amp = 0.5; tot = 0
    for o in range(octaves):
        out = out + amp * vnoise(lattice(seed + o), x * 2 ** o, y * 2 ** o); tot += amp; amp *= 0.5
    return out / tot

def ramp(I, stops):
    # stops: list of (position, (r, g, b, a)) -> rgba image
    xs = np.array([s[0] for s in stops]); cs = np.array([s[1] for s in stops], dtype=float)
    return np.stack([np.interp(I, xs, cs[:, k]) for k in range(4)], -1)

yy, xx = np.mgrid[0:H, 0:W].astype(float)
u = (xx - W / 2) / (W / 2)            # -1..1 across
v = 1 - yy / H                        # 0 at the bottom, 1 at the top

def flame_frame(t, seed, rise=3.2, sway=0.22, body=1.0):
    def field(tt):
        n1 = fbm(seed, xx / 46.0, yy / 62.0 + tt * rise, 4)
        n2 = fbm(seed + 9, xx / 21.0, yy / 30.0 + tt * rise * 1.7, 3)
        return n1, n2
    w = t % 1.0
    a1, a2 = field(w); b1, b2 = field(w - 1.0)
    n1 = a1 * (1 - w) + b1 * w; n2 = a2 * (1 - w) + b2 * w
    bend = sway * (n1 - 0.5) * 2 * v ** 1.2
    width = body * (0.62 * (1 - v) ** 0.75 + 0.04)
    d = np.abs(u - bend) / np.maximum(width, 1e-3)
    I = (1.25 - d * 1.15) * (1 - v) ** 0.55 + (n2 - 0.5) * (0.55 + 0.9 * v) + (n1 - 0.5) * 0.5
    I *= np.clip(yy / 3.0, 0, 1) * np.clip((H - yy) / 26.0, 0, 1)          # soft floor, soft feet
    return np.clip(I, 0, 1)

def smoke_frame(t, seed):
    def field(tt):
        return fbm(seed, xx / 50.0 + 3 * np.sin(tt * 6.283) * 0.0, yy / 54.0 + tt * 1.6, 4), fbm(seed + 5, xx / 24.0, yy / 26.0 + tt * 2.4, 3)
    w = t % 1.0
    a1, a2 = field(w); b1, b2 = field(w - 1.0)
    n1 = a1 * (1 - w) + b1 * w; n2 = a2 * (1 - w) + b2 * w
    bend = 0.45 * (n1 - 0.5) * 2 * v
    width = 0.30 + 0.55 * v ** 0.8
    d = np.abs(u - bend) / width
    I = (1.1 - d) * (1 - v) ** 0.35 * np.clip(v * 9, 0, 1) + (n2 - 0.5) * 0.9 + (n1 - 0.5) * 0.5
    return np.clip(I * np.clip((1 - v) * 4, 0, 1), 0, 1)

PAL = {
    'fire': [(0.00, (255, 40, 0, 0)), (0.14, (255, 50, 0, 0)), (0.30, (255, 70, 5, 150)), (0.50, (255, 130, 10, 225)), (0.72, (255, 205, 60, 250)), (0.90, (255, 244, 190, 255)), (1.0, (255, 255, 255, 255))],
    'sun': [(0.00, (255, 190, 80, 0)), (0.16, (255, 190, 80, 0)), (0.34, (255, 205, 120, 120)), (0.55, (255, 232, 180, 210)), (0.78, (255, 250, 235, 245)), (1.0, (255, 255, 255, 255))],
    'dark': [(0.00, (20, 0, 40, 0)), (0.18, (20, 0, 40, 0)), (0.36, (34, 6, 70, 150)), (0.58, (16, 2, 36, 225)), (0.80, (6, 0, 14, 250)), (1.0, (0, 0, 0, 255))],
    'mist': [(0.00, (200, 235, 255, 0)), (0.22, (200, 235, 255, 0)), (0.50, (210, 240, 255, 70)), (0.80, (235, 250, 255, 130)), (1.0, (255, 255, 255, 170))],
}

def sheet(name, fn, pal, **kw):
    out = Image.new('RGBA', (W * 8, H * 2))
    for f in range(F):
        I = fn(f / F, **kw)
        rgba = ramp(I, PAL[pal]).astype('uint8')
        out.paste(Image.fromarray(rgba, 'RGBA'), ((f % 8) * W, (f // 8) * H))
    out.save('up/fx_%s.webp' % name, quality=88, method=6)
    print(name, os.path.getsize('up/fx_%s.webp' % name) // 1024, 'KB')
    return out

a = sheet('fire', flame_frame, 'fire', seed=3)
b = sheet('sun', flame_frame, 'sun', seed=11, rise=2.4, sway=0.30, body=1.15)
c = sheet('dark', smoke_frame, 'dark', seed=21)
d = sheet('mist', smoke_frame, 'mist', seed=31)
# a look at four frames of each on the page's navy, to judge them
prev = Image.new('RGB', (W * 8, H * 2), (8, 12, 30))
for i, s in enumerate((a, b, c, d)):
    for j, f in enumerate((0, 5)):
        fr = s.crop(((f % 8) * W, (f // 8) * H, (f % 8) * W + W, (f // 8) * H + H))
        bg = (8, 12, 30) if i != 2 else (70, 60, 110)
        tile = Image.new('RGB', (W, H), bg); tile.paste(fr, (0, 0), fr); prev.paste(tile, ((i * 2 + j) * W, 0))
prev.crop((0, 0, W * 8, H)).save('out/fx_preview.png')

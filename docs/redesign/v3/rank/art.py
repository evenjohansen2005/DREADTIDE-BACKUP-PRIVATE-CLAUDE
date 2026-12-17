# Draws the Rankings page's own art: the lamp-lit board wall, the poster paper, the bulletin sheet, the three busts and the sketch for
# the player the Navy has no photo of. Everything is generated here: no photo, no painting. usage: python art.py
import numpy as np, io
from PIL import Image, ImageFilter, ImageDraw, ImageChops
rng = np.random.default_rng(7)
def noise(h, w, fy, fx, blur=0):
    a = rng.random((max(2, h // fy), max(2, w // fx))).astype(np.float32)
    im = Image.fromarray((a * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im).astype(np.float32) / 255
def wall(W=1280, H=720):
    # upright planks of dark walnut, grain running down, one lamp above the posters
    g = 0.5 * noise(H, W, 90, 2) + 0.3 * noise(H, W, 40, 5) + 0.2 * noise(H, W, 220, 1)
    g = (g - g.min()) / (g.max() - g.min())
    base = np.zeros((H, W, 3), np.float32); x = 0; col = np.array([58, 37, 24], np.float32)
    while x < W:
        pw = int(rng.integers(96, 150)); tint = 0.82 + 0.3 * rng.random(); shift = int(rng.integers(0, H))
        gg = np.roll(g[:, x:x + pw], shift, axis=0)
        base[:, x:x + pw] = col * tint * (0.62 + 0.62 * gg[..., None])
        base[:, x:x + 2] *= 0.25; base[:, x + 2:x + 4] *= 0.7; base[:, max(0, x - 2):x] *= 1.12      # the seam and its lit edge
        for ny in (int(rng.integers(30, 70)), H - int(rng.integers(90, 130))):      # two nails a plank
            for dx in (10, pw - 12):
                yy, xx = np.ogrid[-4:5, -4:5]; m = (yy * yy + xx * xx) <= 9
                sl = base[ny - 4:ny + 5, x + dx - 4:x + dx + 5]
                if sl.shape[:2] == (9, 9): sl[m] = sl[m] * 0.35 + 18
        x += pw
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    lamp = np.exp(-(((xx - 470) / 620) ** 2 + ((yy - 250) / 430) ** 2) * 1.5)      # the pool of lamplight
    lit = base * (0.2 + 1.25 * lamp[..., None]) * np.array([1.06, 0.98, 0.86], np.float32)
    lit += 26 * lamp[..., None] * np.array([1.0, 0.72, 0.38], np.float32)
    lit += (rng.random((H, W, 1)).astype(np.float32) - 0.5) * 7
    Image.fromarray(np.clip(lit, 0, 255).astype(np.uint8)).save('up/wall.jpg', quality=88)
def paper(name, W, H, tone, age=1.0, folds=True, seed=1, torn=True):
    # old printing stock: quiet grain, a little mottling, browned toward the edges, straight edges with a few nicks and one torn corner
    r = np.random.default_rng(seed)
    def nz(fy, fx, blur=0):
        a = r.random((max(2, H // fy), max(2, W // fx))).astype(np.float32)
        im = Image.fromarray((a * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
        if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
        return np.asarray(im).astype(np.float32) / 255
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    grain = np.asarray(Image.fromarray((r.random((H, W)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32) / 255
    v = 0.93 + 0.07 * (nz(170, 170, 40) - 0.5) * 2 + 0.03 * (nz(36, 36, 7) - 0.5) * 2 + 0.035 * (grain - 0.5) * 2
    img = np.array(tone, np.float32)[None, None, :] * v[..., None]
    fo = Image.new('L', (W, H), 128); fd = ImageDraw.Draw(fo)                        # a scatter of short fibres
    for _ in range(int(W * H / 2600)):
        x, y, an, ln = r.random() * W, r.random() * H, r.random() * 3.1416, 5 + r.random() * 13
        fd.line([(x, y), (x + ln * np.cos(an), y + ln * np.sin(an))], fill=int(128 + (r.random() - 0.5) * 70), width=1)
    img *= (1 + (np.asarray(fo.filter(ImageFilter.GaussianBlur(0.5))).astype(np.float32) / 255 - 0.5) * 0.10)[..., None]
    blot = np.clip((nz(150, 150, 22) - 0.60) * 3.5, 0, 1)                               # damp has been at it here and there
    img *= (1 - 0.09 * age * blot)[..., None]; img[..., 2] *= (1 - 0.05 * age * blot)
    d = np.minimum.reduce([xx, yy, W - 1 - xx, H - 1 - yy])
    brown = np.clip(1 - (d + 16 * (nz(60, 60, 9) - 0.5)) / 44, 0, 1) ** 1.8
    k = 0.34 * age * brown[..., None]; img = img * (1 - k) + np.array([104, 70, 34], np.float32) * k
    if folds:
        for pos, ax in ((H * 0.5 + r.integers(-10, 10), 0), (W * 0.5 + r.integers(-8, 8), 1)):
            t = (yy if ax == 0 else xx) - pos
            img *= (1 - 0.09 * np.exp(-(t ** 2) / 2.5))[..., None]; img *= (1 + 0.05 * np.exp(-((t - 3) ** 2) / 7.0))[..., None]
    speck = r.random((H, W)) > 0.9991; img[speck] *= 0.6
    m = Image.new('L', (W, H), 0); md = ImageDraw.Draw(m)
    md.rectangle([3, 3, W - 4, H - 4], fill=255)
    if torn:
        for _ in range(5):                                                             # nicks along the edges
            side, t, rad = r.integers(0, 4), r.random(), 2.5 + r.random() * 4.5
            cx, cy = (t * W, 2) if side == 0 else (t * W, H - 3) if side == 1 else (2, t * H) if side == 2 else (W - 3, t * H)
            md.ellipse([cx - rad * 1.6, cy - rad * 0.7, cx + rad * 1.6, cy + rad * 0.7], fill=0)
        c = 30 + int(r.integers(0, 14)); md.polygon([(W, H), (W - c, H), (W - c * 0.55, H - c * 0.35), (W - c * 0.2, H - c * 0.75), (W, H - c * 1.05)], fill=0)      # the torn corner
    wob = 1.6 * (nz(7, 7, 1) - 0.5) * 2
    a = np.asarray(m.filter(ImageFilter.GaussianBlur(1.0))).astype(np.float32) / 255
    a = np.clip((a - 0.5 + wob * 0.12) * 6 + 0.5, 0, 1)
    out = np.dstack([np.clip(img, 0, 255), a * 255]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save('up/' + name + '.png')
def busts():
    S = Image.new('RGBA', (1260, 420), (0, 0, 0, 0))
    for i, u in enumerate(['479759', '56616069', '94785989']):
        S.paste(Image.open('avatars/bust_' + u + '.png').convert('RGBA'), (i * 420, 0))
    S.save('up/busts.png')
def sketch(W=420, H=420):
    # the Navy has no photograph of you: a clerk's pencil sketch of a blocky figure, drawn three times over like a real sketch
    r = np.random.default_rng(11); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    ink = (42, 26, 16)
    def line(p, q, n=3, wob=2.6, a=215, w=3):
        for _ in range(n):
            pts = []
            for k in range(7):
                t = k / 6; pts.append((p[0] + (q[0] - p[0]) * t + r.normal(0, wob * 0.5), p[1] + (q[1] - p[1]) * t + r.normal(0, wob * 0.5)))
            pts[0] = (p[0] + r.normal(0, wob), p[1] + r.normal(0, wob)); pts[-1] = (q[0] + r.normal(0, wob), q[1] + r.normal(0, wob))
            dr.line(pts, fill=ink + (int(a * (0.6 + 0.4 * r.random())),), width=w, joint='curve')
    def box(x0, y0, x1, y1, **k): line((x0, y0), (x1, y0), **k); line((x1, y0), (x1, y1), **k); line((x1, y1), (x0, y1), **k); line((x0, y1), (x0, y0), **k)
    box(150, 92, 270, 206)                                        # head
    box(108, 222, 312, 420)                                       # body
    box(54, 226, 100, 420); box(320, 226, 366, 420)               # arms
    line((176, 134), (190, 134), n=4, w=4); line((230, 134), (244, 134), n=4, w=4)      # eyes
    for k in range(5): line((182 + k * 11, 172 + 4 * np.sin(k * 0.8)), (193 + k * 11, 172 + 4 * np.sin((k + 1) * 0.8)), n=2, w=2)      # a grin
    for k in range(14): line((116 + k * 14, 414), (146 + k * 14, 300 + (k % 3) * 8), n=1, wob=1.6, a=70, w=1)      # shading
    line((122, 98), (298, 98), n=3); line((150, 94), (168, 58), n=2); line((168, 58), (210, 46), n=2); line((210, 46), (252, 58), n=2); line((252, 58), (270, 94), n=2)      # a hat, guessed at
    for k in range(9): line((60 + k * 4, 240 + k * 18), (94, 236 + k * 18), n=1, wob=1.2, a=60, w=1)
    im.filter(ImageFilter.GaussianBlur(0.5)).save('up/sketch.png')
def sketches(n=12, C=220):
    # twelve clerk's sketches for players the Navy has no photograph of: the same blocky figure, never the same face twice
    S = Image.new('RGBA', (n * C, C), (0, 0, 0, 0)); ink = (42, 26, 16)
    for i in range(n):
        r = np.random.default_rng(100 + i); im = Image.new('RGBA', (C, C), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        def line(p, q, k=3, wob=1.5, a=215, w=2):
            for _ in range(k):
                pts = [(p[0] + (q[0] - p[0]) * t / 5 + r.normal(0, wob * 0.5), p[1] + (q[1] - p[1]) * t / 5 + r.normal(0, wob * 0.5)) for t in range(6)]
                dr.line(pts, fill=ink + (int(a * (0.6 + 0.4 * r.random())),), width=w, joint='curve')
        def box(x0, y0, x1, y1, **kw): line((x0, y0), (x1, y0), **kw); line((x1, y0), (x1, y1), **kw); line((x1, y1), (x0, y1), **kw); line((x0, y1), (x0, y0), **kw)
        hw = 34 + int(r.integers(-4, 6)); hx0, hx1, hy0, hy1 = 110 - hw, 110 + hw, 52, 52 + int(hw * 1.75)
        box(hx0, hy0, hx1, hy1); box(48, hy1 + 10, 172, C + 6); box(18, hy1 + 14, 42, C + 6); box(178, hy1 + 14, 202, C + 6)
        ey = hy0 + 24; eye = i % 4
        if eye == 0: line((hx0 + 14, ey), (hx0 + 22, ey), k=4, w=4); line((hx1 - 22, ey), (hx1 - 14, ey), k=4, w=4)
        elif eye == 1: line((hx0 + 12, ey - 4), (hx0 + 24, ey + 2), k=3, w=3); line((hx1 - 24, ey + 2), (hx1 - 12, ey - 4), k=3, w=3)                     # a scowl
        elif eye == 2: line((hx0 + 14, ey), (hx0 + 22, ey), k=4, w=4); dr.rectangle([hx1 - 26, ey - 8, hx1 - 10, ey + 6], fill=ink + (200,)); line((hx0, hy0 + 6), (hx1, ey + 2), k=2)   # an eyepatch
        else: dr.ellipse([hx0 + 11, ey - 5, hx0 + 23, ey + 5], outline=ink + (220,), width=2); dr.ellipse([hx1 - 23, ey - 5, hx1 - 11, ey + 5], outline=ink + (220,), width=2)
        my = hy1 - 18; mo = (i // 4 + i) % 3
        if mo == 0:
            for k in range(5): line((hx0 + 12 + k * (hw * 2 - 24) / 5, my + 4 * np.sin(k * 0.8)), (hx0 + 12 + (k + 1) * (hw * 2 - 24) / 5, my + 4 * np.sin((k + 1) * 0.8)), k=2)
        elif mo == 1: line((hx0 + 16, my), (hx1 - 16, my), k=3)
        else:
            box(hx0 + 16, my - 5, hx1 - 16, my + 5, k=2, wob=1)
            for k in range(1, 4): line((hx0 + 16 + k * (hw * 2 - 32) / 4, my - 5), (hx0 + 16 + k * (hw * 2 - 32) / 4, my + 5), k=1, wob=0.8, w=1)
        hat = i % 6
        if hat == 0: line((hx0 - 26, hy0 + 2), (hx1 + 26, hy0 + 2)); line((hx0 + 2, hy0), (hx0 + 14, hy0 - 26), k=2); line((hx0 + 14, hy0 - 26), (110, hy0 - 34), k=2); line((110, hy0 - 34), (hx1 - 14, hy0 - 26), k=2); line((hx1 - 14, hy0 - 26), (hx1 - 2, hy0), k=2)
        elif hat == 1: line((hx0 - 2, hy0 + 10), (hx1 + 2, hy0 + 4)); line((hx1 + 2, hy0 + 4), (hx1 + 22, hy0 + 26), k=2); line((hx1 + 2, hy0 + 8), (hx1 + 14, hy0 + 34), k=2)      # a bandana, knotted
        elif hat == 2:
            for k in range(7): line((hx0 + k * hw * 2 / 6, hy0), (hx0 + k * hw * 2 / 6 + r.integers(-8, 9), hy0 - 16 - r.integers(0, 14)), k=2)                           # hair standing up
        elif hat == 3: line((hx0 - 6, hy0), (hx1 + 6, hy0)); line((hx0 - 6, hy0), (hx0 + 4, hy0 - 20), k=2); line((hx0 + 4, hy0 - 20), (hx1 - 4, hy0 - 20), k=2); line((hx1 - 4, hy0 - 20), (hx1 + 6, hy0), k=2); line((hx1 + 6, hy0), (hx1 + 26, hy0 + 6), k=2)
        elif hat == 4: line((hx0, hy0 + 14), (hx1, hy0 + 14), k=2); line((hx0 + 8, hy0 + 30), (hx0 + 26, hy0 + 46), k=2, a=150)                                                 # a scar
        if i % 5 == 1:
            for k in range(8): line((hx0 + 6 + k * (hw * 2 - 12) / 8, hy1 - 8), (hx0 + 2 + k * (hw * 2 - 12) / 8, hy1 + 10), k=1, wob=1.2, a=120, w=1)                       # a beard
        for k in range(9): line((56 + k * 13, C + 2), (82 + k * 13, hy1 + 40 + (k % 3) * 7), k=1, wob=1.4, a=70, w=1)                                                       # shading
        S.paste(im.filter(ImageFilter.GaussianBlur(0.45)), (i * C, 0))
    S.save('up/sketches.png')
if __name__ == '__main__':
    wall(); paper('paper', 600, 846, (226, 207, 163), seed=3); paper('sheet', 720, 1010, (233, 226, 206), age=0.35, folds=False, seed=5, torn=False); paper('scrap', 340, 320, (229, 214, 176), age=0.6, folds=False, seed=9); busts(); sketch(); sketches()
    W = Image.open('up/wall.jpg').convert('RGB')                                    # a sheet to look at
    def put(n, size, at):
        p = Image.open('up/' + n + '.png').resize(size, Image.LANCZOS); W.paste(p, at, p)
    put('paper', (420, 592), (60, 60)); put('sheet', (330, 463), (520, 90)); put('scrap', (190, 125), (880, 90)); put('paper', (300, 423), (880, 250)); put('sketch', (260, 260), (900, 300))
    W.save('../look_art.jpg', quality=90); print('art done')

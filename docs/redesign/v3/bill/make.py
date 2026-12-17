import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageChops
rng = np.random.default_rng(7)
W, H, SS = 600, 864, 3
ART = r"C:/Users/silje/Ny mappe/docs/redesign/art/"

def blur_noise(w, h, scale, seed):
    r = np.random.default_rng(seed)
    small = r.random((max(2, h // scale), max(2, w // scale))).astype(np.float32)
    im = Image.fromarray((small * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    return np.asarray(im).astype(np.float32) / 255

# ---- paper: black card stock (Emperor) -------------------------------------------------------------------------------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
base = np.zeros((H, W, 3), np.float32)
top, bot = np.array([22, 28, 46], np.float32), np.array([9, 12, 22], np.float32)
base[:] = top + (bot - top) * (yy / H)[..., None]
grain = (rng.random((H, W)).astype(np.float32) - .5) * 9
linen = (np.sin(xx * 1.9) + np.sin(yy * 1.9)) * 1.6
cloud = (blur_noise(W, H, 60, 1) - .5) * 14
sheen = np.exp(-(((xx - yy * .55) - 120) / 150) ** 2) * 10
img = base + (grain + linen + cloud + sheen)[..., None]
vig = 1 - .35 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.2
img = np.clip(img * vig[..., None], 0, 255).astype(np.uint8)
Image.fromarray(img).save('paper_black.jpg', quality=90)

# ---- paper: raw parchment with a torn edge (Rookie) ------------------------------------------------------------------
base = np.zeros((H, W, 3), np.float32); base[:] = np.array([232, 213, 168], np.float32)
blot = (blur_noise(W, H, 90, 2) - .5) * 34 + (blur_noise(W, H, 24, 3) - .5) * 16
fibre = (blur_noise(W, H, 3, 4) - .5) * 14
stain = -38 * np.exp(-(((xx - 470) / 90) ** 2 + ((yy - 720) / 70) ** 2)) - 26 * np.exp(-(((xx - 90) / 70) ** 2 + ((yy - 130) / 60) ** 2))
edge = np.minimum(np.minimum(xx, W - 1 - xx), np.minimum(yy, H - 1 - yy))
burn = -70 * np.exp(-edge / 26)
fold = -16 * np.exp(-((yy - H * .52) / 2.2) ** 2) + 8 * np.exp(-((yy - H * .52 - 4) / 2.5) ** 2)
img = base + (blot + fibre + stain + burn + fold)[..., None] * np.array([1, .96, .82], np.float32)
jag = (blur_noise(W, H, 12, 5) - .5) * 13 + (blur_noise(W, H, 40, 6) - .5) * 16
alpha = np.clip((edge + jag - 10) * 1.6, 0, 1)
out = np.dstack([np.clip(img, 0, 255), alpha * 255]).astype(np.uint8)
Image.fromarray(out, 'RGBA').save('paper_rookie.png')

# ---- engraved frame: banknote lace, as a white-on-clear mask ---------------------------------------------------------
def lines_canvas(): return Image.new('L', (W * SS, H * SS), 0)
fr = lines_canvas(); d = ImageDraw.Draw(fr)
def rect(inset, w):
    d.rectangle([inset * SS, inset * SS, (W - inset) * SS, (H - inset) * SS], outline=255, width=int(w * SS))
rect(14, 2.4); rect(21, 1); rect(50, 1); rect(56, 2)
def band(x0, y0, x1, y1, n=7, amp=11, wl=34):
    L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; nx, ny = -uy, ux
    for k in range(n):
        for sgn in (1, -1):
            pts = []
            for s in np.arange(0, L + 1, 1.2):
                o = sgn * amp * math.sin(2 * math.pi * s / wl + k * math.pi / n)
                pts.append(((x0 + ux * s + nx * o) * SS, (y0 + uy * s + ny * o) * SS))
            d.line(pts, fill=255, width=2)
m = 35.5
band(m + 22, m, W - m - 22, m); band(m + 22, H - m, W - m - 22, H - m); band(m, m + 22, m, H - m - 22); band(W - m, m + 22, W - m, H - m - 22)
def rosette(draw, cx, cy, R, a, n, loops=12, width=2):
    for k in range(loops):
        pts = []
        for th in np.linspace(0, 2 * math.pi, 900):
            r = R + a * math.sin(n * th + k * 2 * math.pi / loops)
            pts.append(((cx + r * math.cos(th)) * SS, (cy + r * math.sin(th)) * SS))
        draw.line(pts, fill=255, width=width)
for cx, cy in [(m, m), (W - m, m), (m, H - m), (W - m, H - m)]:
    d.ellipse([(cx - 27) * SS, (cy - 27) * SS, (cx + 27) * SS, (cy + 27) * SS], fill=0)
    rosette(d, cx, cy, 17, 7, 6, loops=8)
    d.ellipse([(cx - 4) * SS, (cy - 4) * SS, (cx + 4) * SS, (cy + 4) * SS], fill=255)
fr = fr.resize((W, H), Image.LANCZOS)
Image.merge('RGBA', [Image.new('L', (W, H), 255)] * 3 + [fr]).save('frame.png')

# ---- rosette ring behind the portrait --------------------------------------------------------------------------------
RS = 420
ro = Image.new('L', (RS * SS, RS * SS), 0); dr = ImageDraw.Draw(ro)
def ros2(R, a, n, loops, width=2):
    for k in range(loops):
        pts = []
        for th in np.linspace(0, 2 * math.pi, 1400):
            r = R + a * math.sin(n * th + k * 2 * math.pi / loops)
            pts.append(((RS / 2 + r * math.cos(th)) * SS, (RS / 2 + r * math.sin(th)) * SS))
        dr.line(pts, fill=255, width=width)
ros2(182, 16, 12, 10); ros2(150, 9, 24, 6)
for R in (204, 160, 136): dr.ellipse([(RS / 2 - R) * SS, (RS / 2 - R) * SS, (RS / 2 + R) * SS, (RS / 2 + R) * SS], outline=255, width=3)
ro = ro.resize((RS, RS), Image.LANCZOS)
Image.merge('RGBA', [Image.new('L', (RS, RS), 255)] * 3 + [ro]).save('rosette.png')

# ---- portrait: the avatar as a line engraving (light parts for gold ink, dark parts for black ink) -------------------
av = Image.open(ART + 'r_avatar_stance.png').convert('RGBA')
box = (10, 0, 242, 300); av = av.crop(box)
PW, PH = 300, 388
av = av.resize((PW, PH), Image.LANCZOS)
a = np.asarray(av).astype(np.float32) / 255
lum = (a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11)
al = a[..., 3]
vals = lum[al > .5]; lo, hi = np.percentile(vals, 3), np.percentile(vals, 97)
lum = np.clip((lum - lo) / (hi - lo), 0, 1) ** .9
py, px = np.mgrid[0:PH, 0:PW].astype(np.float32)
period = 5.0
ph = ((py + 2.6 * np.sin(px / 19.0) + (px * .18)) % period) / period
tri = np.abs(ph - .5) * 2
def screen(v): return np.clip((v * 1.25 - tri) * 5 + .5, 0, 1)
light = screen(lum * .92 + .06) * al
dark = screen((1 - lum) * .92 + .06) * al
edge_al = np.asarray(av.split()[3].filter(ImageFilter.FIND_EDGES)).astype(np.float32) / 255
light = np.clip(light + edge_al * .9, 0, 1); dark = np.clip(dark + edge_al * .9, 0, 1)
for name, mask in (('portrait_light.png', light), ('portrait_dark.png', dark)):
    Image.merge('RGBA', [Image.new('L', (PW, PH), 255)] * 3 + [Image.fromarray((mask * 255).astype(np.uint8))]).save(name)
av.save('portrait_color.png')

# ---- rank stamps: distressed ink ---------------------------------------------------------------------------------------
def stamp(text, fname, font='C:/Windows/Fonts/ROCKEB.TTF'):
    SW, SH = 380, 150
    im = Image.new('L', (SW * 2, SH * 2), 0); ds = ImageDraw.Draw(im)
    ds.rounded_rectangle([8, 8, SW * 2 - 8, SH * 2 - 8], radius=22, outline=255, width=12)
    ds.rounded_rectangle([30, 30, SW * 2 - 30, SH * 2 - 30], radius=12, outline=255, width=4)
    f = ImageFont.truetype(font, 150)
    while ds.textlength(text, font=f) > SW * 2 - 110: f = ImageFont.truetype(font, f.size - 4)
    tw = ds.textlength(text, font=f); bb = f.getbbox(text)
    ds.text(((SW * 2 - tw) / 2, (SH * 2 - (bb[3] + bb[1])) / 2), text, font=f, fill=255)
    im = im.resize((SW, SH), Image.LANCZOS)
    wear = np.clip((blur_noise(SW, SH, 3, 11) - .34) * 4, 0, 1) * np.clip((blur_noise(SW, SH, 14, 12) - .22) * 3.2, 0, 1)
    m2 = (np.asarray(im).astype(np.float32) / 255) * (0.35 + 0.65 * wear)
    Image.merge('RGBA', [Image.new('L', (SW, SH), 255)] * 3 + [Image.fromarray((m2 * 255).astype(np.uint8))]).save(fname)
stamp('EMPEROR', 'stamp_emperor.png'); stamp('ROOKIE', 'stamp_rookie.png')

# ---- preview composites (for my own eyes only) -----------------------------------------------------------------------
def tint(maskfile, color, size=None):
    m = Image.open(maskfile).split()[3]
    if size: m = m.resize(size, Image.LANCZOS)
    c = Image.new('RGBA', m.size, color + (255,)); c.putalpha(m); return c
def grad(size, c0, c1, c2):
    w, h = size; g = np.zeros((h, w, 3), np.float32); t = (np.mgrid[0:h, 0:w][1] / w + np.mgrid[0:h, 0:w][0] / h * .4) % 1
    for i in range(3): g[..., i] = np.interp(t, [0, .5, 1], [c0[i], c1[i], c2[i]])
    return Image.fromarray(g.astype(np.uint8))
def foil(maskfile, size=None):
    m = Image.open(maskfile).split()[3]
    if size: m = m.resize(size, Image.LANCZOS)
    g = grad(m.size, (184, 121, 26), (255, 233, 168), (232, 134, 26)).convert('RGBA'); g.putalpha(m); return g
def text(d, xy, s, font, size, fill, anchor='mm', tracking=0):
    f = ImageFont.truetype('C:/Windows/Fonts/' + font, size)
    if tracking:
        total = sum(d.textlength(ch, font=f) for ch in s) + tracking * (len(s) - 1); x = xy[0] - total / 2
        for ch in s: d.text((x, xy[1]), ch, font=f, fill=fill, anchor='lm'); x += d.textlength(ch, font=f) + tracking
    else: d.text(xy, s, font=f, fill=fill, anchor=anchor)
# Emperor
E = Image.open('paper_black.jpg').convert('RGBA')
E.alpha_composite(foil('frame.png'))
ros = foil('rosette.png', (372, 372)); ros.putalpha(ros.split()[3].point(lambda v: int(v * .55))); E.alpha_composite(ros, (114, 196))
E.alpha_composite(foil('portrait_light.png', (232, 300)), (184, 216))
d = ImageDraw.Draw(E)
text(d, (300, 132), 'WANTED', 'ROCKEB.TTF', 104, (255, 214, 110), tracking=4)
text(d, (300, 566), 'DEAD OR ALIVE', 'COPRGTB.TTF', 22, (232, 200, 130), tracking=9)
text(d, (300, 620), 'APPLEPICKER', 'ROCKEB.TTF', 54, (255, 233, 168), tracking=2)
text(d, (300, 700), '350,306,423,629', 'ROCKEB.TTF', 50, (255, 214, 110))
text(d, (300, 772), 'ISSUE No. 018  ·  NEXT RANK AT 500B', 'COPRGTB.TTF', 14, (160, 140, 96), tracking=3)
st = tint('stamp_emperor.png', (232, 58, 64)).rotate(-11, expand=True, resample=Image.BICUBIC); E.alpha_composite(st, (300, 470))
# Rookie
R = Image.new('RGBA', (W, H), (18, 28, 50, 255)); R.alpha_composite(Image.open('paper_rookie.png'))
ink = (52, 36, 22)
fm = tint('frame.png', ink); fm.putalpha(fm.split()[3].point(lambda v: int(v * .8))); R.alpha_composite(fm)
R.alpha_composite(tint('portrait_dark.png', ink, (232, 300)), (184, 216))
d = ImageDraw.Draw(R)
text(d, (300, 132), 'WANTED', 'ROCKEB.TTF', 104, ink, tracking=4)
text(d, (300, 566), 'DEAD OR ALIVE', 'COPRGTB.TTF', 22, ink, tracking=9)
text(d, (300, 620), 'APPLEPICKER', 'ROCKEB.TTF', 54, ink, tracking=2)
text(d, (300, 700), '0', 'ROCKEB.TTF', 50, ink)
st = tint('stamp_rookie.png', (198, 40, 40)).rotate(-11, expand=True, resample=Image.BICUBIC); R.alpha_composite(st, (300, 470))
sheet = Image.new('RGB', (W * 2 + 60, H + 40), (18, 28, 50)); sheet.paste(E.convert('RGB'), (20, 20)); sheet.paste(R.convert('RGB'), (W + 40, 20))
sheet.save('preview.jpg', quality=88)
import os
print({f: os.path.getsize(f) for f in sorted(os.listdir('.')) if f.endswith(('.png', '.jpg'))})

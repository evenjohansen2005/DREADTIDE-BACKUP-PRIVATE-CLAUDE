import math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from shapes import draw   # shapes.py lies beside this file
R = '/home/user/Ny mappe/docs/'
SS = 2
F = lambda s, w='ExtraBold': ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf' % w, s * SS)
RAR = {'junk': '#AAB2BE', 'common': '#DDE6F5', 'rare': '#3C96FF', 'epic': '#AF5AFF', 'legend': '#FFB428', 'mythic': '#FF3C6E', 'secret': '#FFFFFF', 'supply': '#50D76E'}
def P(v): return int(v * SS)
def grad(w, h, stops):
    im = Image.new('RGB', (1, h)); px = im.load()
    for y in range(h):
        t = y / (h - 1)
        for i in range(len(stops) - 1):
            a, b = stops[i], stops[i + 1]
            if a[0] <= t <= b[0]:
                k = (t - a[0]) / (b[0] - a[0] + 1e-9)
                px[0, y] = tuple(int(a[1][c] * (1 - k) + b[1][c] * k) for c in range(3)); break
    return im.resize((w, h))
def text(d, xy, s, f, fill='#fff', anchor='la', stroke=0):
    d.text((P(xy[0]), P(xy[1])), s, font=f, fill=fill, anchor=anchor, stroke_width=stroke * SS, stroke_fill='#061426')
def plate(d, box, fill=(8, 18, 36, 215), outline='#C9A04A', r=14, w=2):
    d.rounded_rectangle([P(v) for v in box], radius=P(r), fill=fill, outline=outline, width=P(w))
def note(d, at, to, s):
    d.line([P(at[0]), P(at[1]), P(to[0]), P(to[1])], fill='#FFE9A8', width=P(2))
    d.ellipse([P(to[0] - 4), P(to[1] - 4), P(to[0] + 4), P(to[1] + 4)], fill='#FFE9A8')
    f = F(17, 'Bold'); w = d.textlength(s, font=f) / SS
    x = at[0] - (w + 16 if at[0] > to[0] + 200 else 0)
    d.rounded_rectangle([P(x - 2), P(at[1] - 15), P(x + w + 14), P(at[1] + 15)], radius=P(6), fill=(255, 233, 168, 255))
    d.text((P(x + 6), P(at[1])), s, font=f, fill='#1a1408', anchor='lm')

# ---------- picture 1: the screen while you wait ----------
W, H, WL = 1280, 720, 232
img = Image.new('RGB', (P(W), P(H)))
sky = Image.open(R + 'redesign/v3/game/assets/23bdfbbec89f4f1844cbace867c8f99c.jpg').crop((300, 296, 1600, 548)).resize((P(W), P(WL + 6)))
img.paste(sky, (0, 0))
sea = grad(P(W), P(H - WL), [(0, (62, 205, 208)), (.25, (24, 150, 190)), (.6, (12, 92, 150)), (1, (8, 50, 104))])
img.paste(sea, (0, P(WL)))
ov = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
# light shafts
for x0, w in ((180, 70), (420, 110), (690, 60), (900, 130), (1120, 80)):
    d.polygon([P(x0), P(WL), P(x0 + w), P(WL), P(x0 + w - 190), P(H), P(x0 - 260), P(H)], fill=(255, 255, 255, 20))
ov = ov.filter(ImageFilter.GaussianBlur(P(6))); img.paste(ov, (0, 0), ov)
d = ImageDraw.Draw(img, 'RGBA')
# the surface
pts = [(P(x), P(WL + 3 * math.sin(x / 23.0) + 2 * math.sin(x / 9.0))) for x in range(0, W + 8, 8)]
d.line(pts, fill=(255, 255, 255, 235), width=P(3))
d.line([(x, y + P(5)) for x, y in pts], fill=(255, 255, 255, 70), width=P(5))
# the pier posts on the left (where you stand), a reef ledge bottom right, kelp
d.rectangle([P(0), P(130), P(64), P(H)], fill='#2a1c14'); d.rectangle([P(92), P(160), P(138), P(H)], fill='#33231a')
d.rectangle([P(0), P(150), P(170), P(176)], fill='#3b281c')
d.polygon([P(980), P(H), P(1030), P(640), P(1090), P(612), P(1160), P(630), P(1200), P(590), P(1280), P(600), P(1280), P(H)], fill=(5, 30, 62, 255))
for kx, kh in ((180, 210), (212, 150), (240, 250)):
    pts = [(P(kx + 14 * math.sin(i / 3.0 + kx)), P(H - i * kh / 12)) for i in range(13)]
    d.line(pts, fill=(6, 44, 62, 255), width=P(12))
# the rod, the line, the float, the hook
rod = [(P(60 + 420 * t), P(150 - 95 * t ** .7)) for t in [i / 20 for i in range(21)]]
d.line(rod, fill='#5a3a22', width=P(7)); tip = (480, 55)
hx, hy = 600, 392
d.line([P(tip[0]), P(tip[1]), P(hx), P(WL)], fill=(255, 255, 255, 230), width=P(2))
d.line([P(hx), P(WL), P(hx), P(hy)], fill=(255, 255, 255, 150), width=P(2))
d.ellipse([P(hx - 11), P(WL - 15), P(hx + 11), P(WL + 7)], fill='#fff'); d.pieslice([P(hx - 11), P(WL - 15), P(hx + 11), P(WL + 7)], 180, 360, fill='#E23A3A')
d.ellipse([P(hx - 7), P(hy - 7), P(hx + 7), P(hy + 7)], fill='#FFD75A')
random.seed(4)
for i in range(9):
    r = random.uniform(2, 5); bx = hx + random.uniform(-14, 14); by = hy - 20 - i * 14
    d.ellipse([P(bx - r), P(by - r), P(bx + r), P(by + r)], outline=(255, 255, 255, 170), width=P(1))
# the life in the water: black shapes, paler the deeper they are
for i, (x, y) in enumerate(((300, 300), (350, 322), (402, 296), (450, 330), (505, 305), (380, 352))):
    draw(img, 'sardine', P(x), P(y), P(54), (4, 40, 70, 235))
draw(img, 'eel', P(250), P(470), P(120), (5, 38, 66, 225), flip=True)
draw(img, 'cutlass', P(860), P(500), P(150), (6, 40, 78, 215), flip=True)
draw(img, 'puffer', P(1010), P(330), P(64), (5, 48, 84, 225), flip=True)
draw(img, 'ray', P(520), P(545), P(200), (7, 44, 92, 170))
d = ImageDraw.Draw(img, 'RGBA')
# the depth gauge
names = [('SHALLOWS', 'common'), ('REEF', 'rare'), ('OPEN BLUE', 'epic'), ('TWILIGHT', 'legend'), ('ABYSS', 'secret')]
gx, gy, gh = 1226, 262, 62
plate(d, (1096, 250, 1270, 582), r=12)
for i, (n, k) in enumerate(names):
    y = gy + i * gh
    d.rounded_rectangle([P(gx), P(y), P(gx + 30), P(y + gh - 8)], radius=P(6), fill=RAR[k])
    text(d, (gx - 10, y + (gh - 8) / 2), n, F(17, 'Bold'), fill=RAR[k], anchor='rm')
d.polygon([P(gx - 4), P(gy + 78), P(gx + 34), P(gy + 78), P(gx + 15), P(gy + 96)], fill='#fff')
# top bar and bottom controls
plate(d, (16, 12, 250, 60), r=22); text(d, (36, 36), 'ApplePicker', F(20), anchor='lm')
text(d, (640, 36), 'FISHING', F(26), fill='#FFC94A', anchor='mm', stroke=2)
plate(d, (1010, 12, 1264, 60), r=22); text(d, (1244, 36), '5.78M BELI', F(22), anchor='rm', fill='#FFD75A')
plate(d, (24, 612, 300, 700)); text(d, (42, 640), 'STREAK 12', F(24), fill='#FFC94A', anchor='lm'); text(d, (42, 676), '+60% BELI', F(20, 'Bold'), fill='#7CF29A', anchor='lm')
plate(d, (320, 612, 480, 700)); text(d, (400, 640), 'LOG', F(24), anchor='mm'); text(d, (400, 676), '5 of 14', F(20, 'Bold'), fill='#B9C7E0', anchor='mm')
d.rounded_rectangle([P(500), P(604), P(800), P(704)], radius=P(20), fill='#FFB428', outline='#fff', width=P(3)); text(d, (650, 654), 'CAST', F(44), fill='#2a1602', anchor='mm')
plate(d, (820, 612, 1010, 700)); text(d, (915, 640), 'BRASS ROD', F(22), anchor='mm'); text(d, (915, 676), 'LUCK 6  ·  UPGRADE', F(17, 'Bold'), fill='#B9C7E0', anchor='mm')
plate(d, (1030, 612, 1140, 700)); text(d, (1085, 656), 'AUTO', F(24), anchor='mm')
# notes
note(d, (300, 150), (360, 92), 'YOUR rod: it bends under a heavy catch')
note(d, (660, 196), (640, 228), 'above: the sunset we have    below: the sea, where the fish are SEEN')
note(d, (640, 420), (604, 396), 'the hook sinks: every zone passed = a better catch')
note(d, (150, 262), (310, 290), 'fish swim side-on: the shape tells you what it is')
note(d, (700, 246), (1100, 262), 'depth = rarity, same colours as the rolls')
note(d, (640, 586), (560, 552), 'a big shadow passing in the deep')
note(d, (30, 586), (396, 616), 'LOG: every kind caught, its odds, your record')
text(d, (640, 76), 'SKETCH: layout only, not the art', F(18, 'Bold'), fill='#fff', stroke=2, anchor='mm')
img.resize((W, H), Image.LANCZOS).save(R + 'research/2026-12-13-brainstorm-4-sketch-screen.png')

# ---------- picture 2: the sea under the pier, and how a fish is shown ----------
img = Image.new('RGB', (P(W), P(H)), '#071426'); d = ImageDraw.Draw(img, 'RGBA')
CW = 820
zones = [
 ('SURFACE', 'junk', 'Junk: boot with a crab in it, rusty anchor, your own wanted poster', '15 in 100 casts stop here', []),
 ('SHALLOWS', 'common', 'Deckhand Sardine (a shoal), Rope Eel', '45% the hook goes deeper', [('sardine', 500, 46), ('sardine', 548, 46), ('eel', 660, 100)]),
 ('REEF', 'rare', 'Cutlass Fish, Cannon Puffer, Parrot Wrasse', '41% deeper', [('cutlass', 470, 110), ('puffer', 610, 64), ('parrot', 715, 84)]),
 ('OPEN BLUE', 'epic', 'Ironhead Shark, Blackflag Ray', '29% deeper', [('shark', 480, 140), ('ray', 650, 105)]),
 ('TWILIGHT', 'legend', 'Doubloon Koi: scales of gold coins, lights the dark', '32% deeper', [('koi', 470, 110)]),
 ('ABYSS', 'secret', 'The wreck: Supply Crate, Treasure Chest, Devil Fruit', 'and, very rarely, it wakes', [('seaking', 640, 150)]),
]
cols = [(70, 200, 205), (36, 165, 196), (20, 120, 172), (12, 84, 140), (9, 50, 100), (5, 22, 52), (2, 8, 22)]
zh = 106; y0 = 62; ZH = [106, 106, 106, 106, 106, 128]
for i, (n, k, what, odds, fish) in enumerate(zones):
    y = y0 + i * zh
    zz = ZH[i]
    img.paste(grad(P(CW), P(zz), [(0, cols[i]), (1, cols[i + 1])]), (P(20), P(y)))
    d = ImageDraw.Draw(img, 'RGBA')
    d.rectangle([P(20), P(y), P(32), P(y + zz)], fill=RAR[k])
    text(d, (46, y + 24), n, F(24), fill=RAR[k], stroke=2)
    text(d, (46, y + 58), what, F(17, 'Bold'), fill='#fff', stroke=1)
    text(d, (46, y + 84), odds, F(16, 'SemiBold'), fill='#FFE9A8', stroke=1)
    for nm, fx, fs in fish:
        if nm == 'koi':
            g = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
            gd.ellipse([P(fx - 20), P(y + 2), P(fx + 190), P(y + zh - 2)], fill=(255, 190, 60, 90)); g = g.filter(ImageFilter.GaussianBlur(P(22))); img.paste(g, (0, 0), g)
            draw(img, nm, P(fx + 60), P(y + zh / 2), P(fs), (255, 205, 90, 255))
        elif nm == 'seaking':
            draw(img, nm, P(fx + 90), P(y + 78), P(fs), (0, 0, 0, 255))
            d = ImageDraw.Draw(img, 'RGBA'); d.ellipse([P(fx + 44), P(y + 62), P(fx + 58), P(y + 72)], fill='#FF3C6E')
        else:
            draw(img, nm, P(fx + fs / 2), P(y + zh / 2 + (8 if nm != 'ray' else 0)), P(fs), (2, 16, 34, 235))
    d = ImageDraw.Draw(img, 'RGBA')
text(d, (20, 30), 'THE SEA UNDER THE PIER (proposal): the deeper, the rarer', F(22), fill='#fff', anchor='lm')
# right column: the angle
d.rectangle([P(840), 0, P(W), P(H)], fill='#071426')
x0 = 870
text(d, (x0, 30), 'HOW A FISH IS SHOWN', F(22), fill='#fff', anchor='lm')
rows = [('HEAD-ON  (what I rendered)', 'every fish turns into an oval:\nthe shape is lost', 0), ('IN THE WATER: SIDE-ON', 'the outline IS the fish,\nand it is the honest cue', 1), ('CAUGHT: THREE-QUARTER', 'body curved, head toward you,\ntail still thrashing', 2)]
for i, (t, s, mode) in enumerate(rows):
    y = 62 + i * 212
    d.rounded_rectangle([P(x0), P(y), P(1260), P(y + 200)], radius=P(14), fill=(14, 60, 104, 255) if mode else (40, 30, 44, 255), outline='#C9A04A' if mode else '#a55', width=P(2))
    cx, cy = x0 + 195, y + 86
    if mode == 0:
        d.ellipse([P(cx - 46), P(cy - 58), P(cx + 46), P(cy + 58)], fill=(2, 16, 34, 255))
        d.polygon([P(cx - 44), P(cy), P(cx - 84), P(cy + 20), P(cx - 40), P(cy + 22)], fill=(2, 16, 34, 255)); d.polygon([P(cx + 44), P(cy), P(cx + 84), P(cy + 20), P(cx + 40), P(cy + 22)], fill=(2, 16, 34, 255))
        d.polygon([P(cx - 10), P(cy - 56), P(cx), P(cy - 84), P(cx + 10), P(cy - 56)], fill=(2, 16, 34, 255))
    elif mode == 1:
        draw(img, 'cutlass', P(cx + 62), P(cy + 10), P(165), (2, 16, 34, 255))
    else:
        draw(img, 'cutlass', P(cx + 40), P(cy + 20), P(150), (2, 16, 34, 255), curve=1.3, rot=-.45)
    d = ImageDraw.Draw(img, 'RGBA')
    text(d, (x0 + 14, y + 20), t, F(18), fill='#FFC94A' if mode else '#ff9a9a', anchor='lm')
    for j, ln in enumerate(s.split('\n')): text(d, (x0 + 14, y + 158 + j * 22), ln, F(16, 'SemiBold'), fill='#fff', anchor='lm')
img.resize((W, H), Image.LANCZOS).save(R + 'research/2026-12-13-brainstorm-4-sketch-sea.png')

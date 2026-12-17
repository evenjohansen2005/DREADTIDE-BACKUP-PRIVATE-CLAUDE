#!/usr/bin/env python3
"""ECONOMY ICON SHEET (brief 282, run A). Code-drawn, no image AI.
Every icon is drawn at ART resolution with flat tones, gets a 1-art-px dark outline, and the whole sheet is shown at ONE pixel size (S screen px per art px).
Run: python3 docs/atlas/economy/make_sheet.py   -> docs/atlas/economy/sheet.png (+ icons/<name>.png, each at the same scale)"""
import os, math
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
S = 4                                   # screen px per art px, the same everywhere on the sheet
OUT = (20, 12, 28, 255)                 # the outline
RAR = {'COMMON': '#C8D0DC', 'UNCOMMON': '#5CE06A', 'RARE': '#4AA0FF', 'EPIC': '#B060FF', 'LEGENDARY': '#FFD23C', 'MYTHICAL': '#FF2E63'}
def h(c):
    c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)
def new(w, hh): return Image.new('RGBA', (w, hh), (0, 0, 0, 0))
def outline(im):
    w, hh = im.size; src = im.load(); o = im.copy(); dst = o.load()
    for y in range(hh):
        for x in range(w):
            if src[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < hh and src[nx, ny][3]:
                        dst[x, y] = OUT; break
    return o
def comp(*layers):
    base = new(*layers[0].size)
    for l in layers: base.alpha_composite(l)
    return base
def px(d, pts, c):
    for p in pts: d.point(p, fill=h(c))

# ---------------------------------------------------------------- currencies (36 x 36)
def doubloon():
    im = new(36, 36); d = ImageDraw.Draw(im)
    d.ellipse((9, 12, 33, 34), fill=h('#B8741A'))                       # the coin behind
    d.ellipse((10, 13, 32, 33), fill=h('#E0A52C'))
    d.ellipse((2, 3, 28, 29), fill=h('#B8741A'))                        # rim
    d.ellipse((4, 5, 26, 27), fill=h('#FFD23C'))                        # face
    d.ellipse((6, 7, 24, 25), fill=h('#F0B428'))
    d.ellipse((7, 8, 23, 24), fill=h('#FFD23C'))
    # the tide stamp: one curling wave
    for a, b in (((9, 19), (12, 16)), ((12, 16), (16, 14)), ((16, 14), (19, 15)), ((19, 15), (20, 18)), ((20, 18), (18, 20)), ((18, 20), (16, 19))):
        d.line((a, b), fill=h('#9A5C10'))
    d.line(((9, 21), (21, 21)), fill=h('#9A5C10'))
    px(d, [(8, 9), (9, 8), (10, 7), (11, 7), (7, 11), (7, 10)], '#FFF3B0')
    px(d, [(13, 31), (14, 32), (30, 26)], '#FFE98A')
    return outline(im)
def pearl():
    im = new(36, 36); d = ImageDraw.Draw(im)
    d.pieslice((2, 12, 34, 40), 180, 360, fill=h('#5A4A7A'))            # the upper shell, open behind
    d.pieslice((4, 14, 32, 38), 180, 360, fill=h('#8C78B8'))
    for x in (9, 14, 18, 22, 27): d.line(((18, 26), (x, 15 + abs(x - 18) // 3)), fill=h('#5A4A7A'))
    d.pieslice((2, 12, 34, 44), 0, 180, fill=h('#3E3358'))              # the lower shell
    d.pieslice((4, 12, 32, 40), 0, 180, fill=h('#6E5C98'))
    d.rectangle((4, 26, 31, 27), fill=h('#F2B8C8'))                     # the pink lip
    d.ellipse((11, 13, 25, 27), fill=h('#C9C2DC'))                      # the pearl
    d.ellipse((11, 13, 24, 25), fill=h('#F4F0FF'))
    d.ellipse((13, 15, 17, 18), fill=h('#FFFFFF'))
    px(d, [(21, 23), (22, 22), (20, 24)], '#F2B8C8')
    return outline(im)
def gem():
    im = new(36, 36); d = ImageDraw.Draw(im)
    top, l, r, bot = 8, 3, 32, 32
    d.polygon(((10, top), (25, top), (r, 15), (18, bot), (l, 15)), fill=h('#18A8E8'))
    d.polygon(((10, top), (25, top), (22, 15), (13, 15)), fill=h('#B8F4FF'))      # table
    d.polygon(((10, top), (13, 15), (l, 15)), fill=h('#58D8FF'))
    d.polygon(((25, top), (r, 15), (22, 15)), fill=h('#1484C8'))
    d.polygon(((l, 15), (13, 15), (18, bot)), fill=h('#28B8F0'))
    d.polygon(((13, 15), (22, 15), (18, bot)), fill=h('#58D8FF'))
    d.polygon(((22, 15), (r, 15), (18, bot)), fill=h('#0C5CA0'))
    px(d, [(12, 10), (13, 10), (14, 10), (12, 11)], '#FFFFFF')
    fx = new(36, 36); f = ImageDraw.Draw(fx)
    for (x, y) in ((29, 5), (5, 26)):
        f.line(((x - 2, y), (x + 2, y)), fill=h('#FFFFFF')); f.line(((x, y - 2), (x, y + 2)), fill=h('#FFFFFF'))
    return comp(outline(im), fx)

# ---------------------------------------------------------------- materials (28 x 28)
def scrap():
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.polygon(((3, 14), (14, 8), (20, 12), (17, 22), (6, 23)), fill=h('#7C8494'))
    d.polygon(((3, 14), (14, 8), (15, 11), (5, 16)), fill=h('#B4BCC8'))
    d.polygon(((14, 5), (24, 9), (23, 17), (18, 15), (17, 9)), fill=h('#5C6474'))
    d.polygon(((14, 5), (24, 9), (23, 11), (15, 7)), fill=h('#98A0B0'))
    px(d, [(8, 19), (9, 19), (12, 17), (21, 13), (20, 14)], '#B8642C')            # rust
    d.rectangle((9, 13, 10, 14), fill=h('#3C4250'))                                # a rivet hole
    d.line(((20, 20), (25, 25)), fill=h('#B4BCC8')); d.rectangle((19, 19, 21, 20), fill=h('#DCE2EA'))   # a nail
    return outline(im)
def salt():
    im = new(28, 28); d = ImageDraw.Draw(im)
    def cube(x, y, s, a, b, c):
        d.rectangle((x, y, x + s, y + s), fill=h(b)); d.rectangle((x, y, x + s, y + 1), fill=h(a)); d.rectangle((x + s - 1, y + 2, x + s, y + s), fill=h(c))
    cube(4, 15, 8, '#FFFFFF', '#DCE8F4', '#A8BCD4'); cube(15, 16, 8, '#FFFFFF', '#DCE8F4', '#A8BCD4')
    cube(9, 7, 10, '#FFFFFF', '#E8F2FC', '#B4C8E0'); cube(18, 9, 5, '#FFFFFF', '#DCE8F4', '#A8BCD4')
    px(d, [(11, 10), (12, 10), (11, 11)], '#FFFFFF'); px(d, [(3, 25), (24, 26), (13, 26)], '#DCE8F4')
    return outline(im)
def coral():
    im = new(28, 28); d = ImageDraw.Draw(im)
    A, B, C = '#FF7A6C', '#D8484C', '#FFC0A8'
    def br(p, q, w=3):
        d.line((p, q), fill=h(A), width=w)
    br((14, 26), (14, 16), 4); br((14, 18), (7, 11)); br((7, 11), (5, 4)); br((8, 12), (11, 6))
    br((14, 17), (20, 11)); br((20, 11), (23, 4)); br((20, 12), (16, 5)); br((14, 20), (22, 18)); br((22, 18), (25, 13))
    for p in ((5, 4), (11, 6), (23, 4), (16, 5), (25, 13)): d.rectangle((p[0] - 1, p[1] - 1, p[0] + 1, p[1]), fill=h(C))
    d.line(((15, 26), (15, 18)), fill=h(B)); d.line(((21, 12), (24, 5)), fill=h(B)); d.line(((8, 12), (6, 5)), fill=h(B))
    d.rectangle((10, 25, 19, 26), fill=h('#8C5A50'))
    return outline(im)
def link():
    im = new(28, 28); d = ImageDraw.Draw(im)
    def ring(x, y, w, hh, a, b):
        d.rounded_rectangle((x, y, x + w, y + hh), 4, fill=h(a)); d.rounded_rectangle((x + 3, y + 3, x + w - 3, y + hh - 3), 2, fill=(0, 0, 0, 0))
        d.line(((x + 2, y + 1), (x + w - 3, y + 1)), fill=h(b))
    ring(2, 3, 12, 10, '#4A5062', '#8890A4')
    d.rectangle((11, 9, 17, 12), fill=h('#5C6478')); d.line(((11, 9), (17, 9)), fill=h('#8890A4'))
    ring(14, 9, 11, 16, '#4A5062', '#8890A4')
    # the broken shackle end
    d.rectangle((6, 16, 9, 25), fill=h('#5C6478')); d.rectangle((6, 16, 6, 25), fill=h('#8890A4'))
    d.polygon(((5, 15), (10, 15), (9, 13), (7, 14), (6, 12)), fill=h('#5C6478'))
    px(d, [(8, 22), (7, 23), (22, 22), (16, 13)], '#B8642C')
    return outline(im)
def scale():
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.pieslice((3, 3, 25, 31), 180, 360, fill=h('#3C68C8'))
    d.pieslice((3, 1, 25, 25), 0, 180, fill=h('#3C68C8'))
    d.ellipse((5, 4, 23, 23), fill=h('#6CA8F8'))
    d.ellipse((8, 2, 26, 19), fill=(0, 0, 0, 0))                                   # bite the moon out
    d.pieslice((3, 3, 25, 27), 20, 200, fill=h('#4A84E0'))
    d.ellipse((9, 3, 26, 18), fill=(0, 0, 0, 0))
    for x, y in ((6, 15), (8, 19), (12, 22), (16, 23), (20, 21)): d.rectangle((x, y, x + 1, y), fill=h('#C8E4FF'))
    px(d, [(5, 11), (5, 12), (6, 9)], '#FFFFFF')
    fx = new(28, 28); f = ImageDraw.Draw(fx)
    f.line(((19, 6), (23, 6)), fill=h('#FFFFFF')); f.line(((21, 4), (21, 8)), fill=h('#FFFFFF'))
    return comp(outline(im), fx)
def glass():
    fx = new(28, 28); f = ImageDraw.Draw(fx)
    f.polygon(((14, 0), (24, 8), (26, 20), (14, 27), (3, 20), (4, 8)), fill=h('#12402C'))  # the green light it gives off
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.polygon(((13, 3), (20, 9), (22, 19), (15, 24), (7, 21), (8, 10)), fill=h('#2CC46C'))
    d.polygon(((13, 3), (15, 12), (8, 10)), fill=h('#B8FFC8'))
    d.polygon(((13, 3), (20, 9), (15, 12)), fill=h('#5CE890'))
    d.polygon(((15, 12), (22, 19), (15, 24)), fill=h('#18904C'))
    d.polygon(((8, 10), (15, 12), (15, 24), (7, 21)), fill=h('#3CD87C'))
    d.rectangle((12, 13, 14, 16), fill=h('#F0FFD8')); px(d, [(11, 14), (15, 15), (13, 12), (13, 17)], '#B8FFC8')
    fl = new(28, 28); g = ImageDraw.Draw(fl)
    px(g, [(5, 5), (23, 4), (24, 23), (3, 14)], '#8CFFB0')
    return comp(fx, outline(im), fl)
def shell():
    im = new(28, 28); d = ImageDraw.Draw(im)
    hexo = ((14, 2), (24, 8), (24, 20), (14, 26), (4, 20), (4, 8))
    d.polygon(hexo, fill=h('#5C4A28'))
    d.polygon(((14, 4), (22, 9), (22, 19), (14, 24), (6, 19), (6, 9)), fill=h('#8C7A3C'))
    d.polygon(((14, 8), (19, 11), (19, 17), (14, 20), (9, 17), (9, 11)), fill=h('#B8A850'))
    d.polygon(((14, 11), (16, 12), (16, 16), (14, 17), (12, 16), (12, 12)), fill=h('#E0D478'))
    for a, b in (((14, 4), (14, 8)), ((22, 9), (19, 11)), ((22, 19), (19, 17)), ((14, 24), (14, 20)), ((6, 19), (9, 17)), ((6, 9), (9, 11))): d.line((a, b), fill=h('#5C4A28'))
    px(d, [(8, 9), (9, 8), (10, 8)], '#E0D478'); px(d, [(20, 21), (21, 20)], '#6CA850')
    return outline(im)
def tusk():
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.polygon(((24, 2), (25, 4), (10, 25), (3, 26), (2, 22)), fill=h('#E8DCC0'))
    d.polygon(((24, 2), (2, 22), (3, 20), (20, 4)), fill=h('#FFFBEC'))
    for i in range(5):                                                  # the spiral grooves
        x = 6 + i * 4; y = 24 - i * 4
        d.line(((x - 3, y - 4), (x + 3, y - 1)), fill=h('#B49C78'))
    d.polygon(((2, 22), (10, 25), (7, 27), (2, 26)), fill=h('#B49C78'))       # the broken root
    px(d, [(3, 24), (5, 25)], '#8C7458')
    fx = new(28, 28); f = ImageDraw.Draw(fx)
    f.line(((24, 0), (24, 4)), fill=h('#C8F0FF')); f.line(((22, 2), (26, 2)), fill=h('#C8F0FF'))
    px(f, [(18, 17), (21, 13), (14, 23)], '#C8F0FF')
    return comp(outline(im), fx)
def ash():
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.polygon(((5, 18), (23, 18), (20, 25), (8, 25)), fill=h('#A8782C'))    # the brass dish
    d.rectangle((4, 17, 24, 18), fill=h('#E0B448')); d.rectangle((11, 25, 17, 26), fill=h('#7C5418'))
    d.line(((8, 21), (20, 21)), fill=h('#7C5418'))
    d.polygon(((6, 17), (10, 12), (14, 10), (19, 13), (22, 17)), fill=h('#8C80A8'))   # the ash heap
    d.polygon(((9, 14), (14, 10), (16, 12), (11, 16)), fill=h('#C4BCD8'))
    px(d, [(13, 14), (17, 15), (15, 13)], '#5CE890'); px(d, [(12, 16), (18, 16)], '#5A5074')
    fx = new(28, 28); f = ImageDraw.Draw(fx)
    for x, y, w in ((13, 7, 3), (15, 4, 3), (12, 1, 2)): f.rectangle((x, y, x + w, y + 1), fill=h('#7CF0A0'))
    px(f, [(17, 6), (11, 3), (16, 1)], '#B8FFC8')
    return comp(outline(im), fx)
def spine():
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.polygon(((25, 1), (26, 3), (8, 23), (4, 24), (5, 20)), fill=h('#F4ECE0'))
    for i in range(4):                                                  # the red bands
        x = 8 + i * 5; y = 21 - i * 5
        d.polygon(((x - 2, y - 1), (x + 1, y - 4), (x + 3, y - 2), (x, y + 1)), fill=h('#E03838'))
    d.polygon(((4, 24), (8, 23), (5, 20), (2, 22), (2, 26)), fill=h('#A82030'))  # the root
    d.line(((25, 1), (21, 4)), fill=h('#FFFFFF'))
    fx = new(28, 28); f = ImageDraw.Draw(fx)
    f.polygon(((22, 12), (24, 16), (22, 18), (20, 16)), fill=h('#C050FF')); px(f, [(22, 14)], '#F0C8FF')   # the venom drop
    px(f, [(18, 22), (24, 22)], '#C050FF')
    return comp(outline(im), fx)
def ink():
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.rectangle((11, 2, 16, 5), fill=h('#B8844C')); d.line(((11, 2), (16, 2)), fill=h('#E0B47C'))      # cork
    d.rectangle((10, 6, 17, 9), fill=h('#9CC8D8'))                                                      # neck
    d.rounded_rectangle((4, 10, 23, 25), 5, fill=h('#9CC8D8'))                                          # glass
    d.rounded_rectangle((6, 13, 21, 24), 4, fill=h('#2C1048'))                                          # the ink
    d.rectangle((6, 13, 21, 14), fill=h('#7C38C8'))
    d.ellipse((13, 17, 18, 21), fill=h('#140624'))
    px(d, [(8, 16), (8, 17), (8, 18), (9, 15)], '#D8F4FF'); px(d, [(16, 16), (11, 21)], '#B060FF')
    return outline(im)
def plate():
    im = new(28, 28); d = ImageDraw.Draw(im)
    for i, (y, a, b) in enumerate(((3, '#D8C8E8', '#9C88B8'), (10, '#C4B0DC', '#8870A8'), (17, '#B09CCC', '#745C98'))):
        d.pieslice((2 + i, y, 25 - i, y + 16), 180, 360, fill=h(b))
        d.pieslice((4 + i, y + 2, 23 - i, y + 16), 180, 360, fill=h(a))
        d.rectangle((2 + i, y + 8, 25 - i, y + 8), fill=h(b))
        px(d, [(7 + i, y + 4), (8 + i, y + 3), (9 + i, y + 3)], '#FFFFFF')
    px(d, [(20, 7), (19, 14), (18, 21)], '#5C4878')
    return outline(im)
def core():
    fx = new(28, 28); f = ImageDraw.Draw(fx)
    f.ellipse((1, 1, 26, 26), fill=h('#5C3A0C'))
    for a in range(0, 360, 45):
        x = 13.5 + math.cos(math.radians(a)) * 13; y = 13.5 + math.sin(math.radians(a)) * 13
        f.rectangle((round(x) - 0, round(y) - 0, round(x) + 0, round(y) + 0), fill=h('#FFE98A'))
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.ellipse((6, 6, 21, 21), fill=h('#F09018'))
    d.ellipse((7, 7, 20, 19), fill=h('#FFD23C'))
    d.ellipse((9, 9, 16, 15), fill=h('#FFF8C0'))
    d.rectangle((11, 10, 13, 12), fill=h('#FFFFFF'))
    d.polygon(((16, 20), (20, 17), (25, 24), (23, 26)), fill=h('#2C4458'))    # the stalk stump
    d.line(((20, 18), (24, 24)), fill=h('#48687C'))
    return comp(fx, outline(im))
def beak():
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.ellipse((1, 4, 11, 24), fill=h('#A04468')); d.ellipse((2, 6, 8, 16), fill=h('#D0709C'))                  # the flesh it was torn from
    d.polygon(((6, 3), (15, 2), (22, 6), (26, 13), (25, 21), (22, 15), (16, 12), (6, 13)), fill=h('#2C2028'))   # the upper hook
    d.polygon(((6, 3), (15, 2), (22, 6), (24, 10), (15, 6), (6, 7)), fill=h('#6C5460'))
    d.polygon(((6, 15), (14, 15), (19, 19), (20, 25), (15, 22), (6, 21)), fill=h('#2C2028'))                  # the lower beak
    d.polygon(((6, 15), (14, 15), (17, 18), (6, 17)), fill=h('#6C5460'))
    px(d, [(8, 4), (9, 4), (10, 4), (13, 3), (25, 19), (25, 20)], '#E8D8C0')
    return outline(im)
def dreadwater():
    fx = new(28, 28); f = ImageDraw.Draw(fx)
    f.ellipse((2, 7, 25, 27), fill=h('#0C3C48'))
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.rectangle((11, 1, 16, 3), fill=h('#0B1026')); d.rectangle((12, 4, 15, 8), fill=h('#9CC8D8'))
    d.polygon(((12, 8), (15, 8), (22, 20), (19, 25), (8, 25), (5, 20)), fill=h('#9CC8D8'))
    d.polygon(((10, 14), (17, 14), (20, 20), (18, 23), (9, 23), (7, 20)), fill=h('#0B1026'))
    d.rectangle((10, 13, 17, 14), fill=h('#E8FFF9'))                                    # the foam line
    d.polygon(((9, 19), (12, 16), (14, 19), (16, 17), (18, 20), (17, 22), (10, 22)), fill=h('#19D3C5'))
    px(d, [(12, 20), (15, 21)], '#E8FFF9'); px(d, [(8, 17), (8, 18), (13, 5)], '#FFFFFF')
    fl = new(28, 28); g = ImageDraw.Draw(fl)
    px(g, [(4, 6), (23, 9), (24, 4), (3, 12)], '#19D3C5')
    return comp(fx, outline(im), fl)
def shard():
    im = new(28, 28); d = ImageDraw.Draw(im)
    d.polygon(((3, 22), (7, 12), (14, 6), (21, 5), (24, 9), (20, 10), (17, 14), (19, 20), (25, 23), (12, 25)), fill=h('#1890C8'))
    d.polygon(((7, 12), (14, 6), (21, 5), (16, 9), (11, 14), (9, 20), (3, 22)), fill=h('#58D0F0'))
    d.polygon(((21, 5), (24, 9), (20, 10)), fill=h('#E8FFF9'))
    d.polygon(((12, 25), (19, 20), (25, 23)), fill=h('#0C5C98'))
    px(d, [(9, 13), (10, 12), (11, 11), (22, 6)], '#FFFFFF')
    return outline(im)

# ---------------------------------------------------------------- the weapon with enchants (76 x 60)
W, H = 76, 60
def cutlass(edge='#F4F8FF', mid='#C0CCDC', dark='#7C8CA4'):
    im = new(W, H); d = ImageDraw.Draw(im)
    blade = ((22, 40), (30, 30), (42, 19), (54, 11), (66, 6), (70, 6), (68, 12), (60, 22), (48, 32), (36, 40), (27, 45))
    d.polygon(blade, fill=h(mid))
    d.polygon(((27, 45), (36, 40), (48, 32), (60, 22), (68, 12), (70, 6), (66, 14), (57, 24), (45, 34), (34, 41), (26, 43)), fill=h(dark))   # the back
    d.line(((22, 40), (30, 30), (42, 19), (54, 11), (66, 6)), fill=h(edge), width=2)                                                   # the cutting edge
    d.line(((31, 37), (44, 27), (56, 17)), fill=h(dark))                                                                               # the fuller
    d.polygon(((17, 36), (21, 34), (31, 46), (28, 49)), fill=h('#E0A52C'))                                                             # guard
    d.line(((18, 36), (21, 35)), fill=h('#FFE98A'))
    d.arc((8, 38, 28, 58), 20, 200, fill=h('#B8741A'), width=2)                                                                        # knuckle bow
    d.polygon(((20, 43), (24, 47), (14, 56), (10, 52)), fill=h('#6C3C24'))                                                             # grip
    d.line(((18, 46), (21, 49)), fill=h('#3C1C10')); d.line(((15, 49), (18, 52)), fill=h('#3C1C10'))
    d.rectangle((8, 53, 12, 57), fill=h('#E0A52C')); px(d, [(9, 54)], '#FFE98A')                                                        # pommel
    return outline(im)
def trail(cols, kind='arc'):
    fx = new(W, H); f = ImageDraw.Draw(fx)
    if kind == 'arc':
        for i, c in enumerate(cols):
            f.pieslice((4 + i * 5, -34 + i * 7, 96 - i * 3, 58 - i * 2), 150, 262, fill=h(c))
        f.pieslice((22, -14, 104, 66), 140, 270, fill=(0, 0, 0, 0))
    else:                                                               # a straight lance of light
        f.polygon(((0, 44), (70, 3), (74, 9), (4, 58)), fill=h(cols[0]))
        f.polygon(((0, 48), (70, 5), (72, 8), (3, 53)), fill=h(cols[1]))
    return fx
def w_plain(): return cutlass()
def w_lantern():
    t = trail(('#0C5C34', '#18A858', '#5CE890'))
    fx = new(W, H); f = ImageDraw.Draw(fx)
    for (x, y, s) in ((30, 22, 5), (41, 12, 6), (52, 5, 5), (62, 0, 4), (36, 17, 3), (47, 9, 3)):     # ghost-fire tongues off the edge
        f.polygon(((x, y + s), (x + s // 2, y - s), (x + s, y + s)), fill=h('#2CC46C'))
        f.polygon(((x + 1, y + s), (x + s // 2, y), (x + s - 1, y + s)), fill=h('#B8FFC8'))
    px(f, [(26, 14), (45, 1), (58, -1 + 2), (70, 1), (34, 8)], '#B8FFC8')
    return comp(t, fx, cutlass(edge='#B8FFC8', mid='#7CD8A0', dark='#2C7C58'))
def w_tusk():
    t = trail(('#4A84C8', '#E8F8FF'), 'beam')
    fx = new(W, H); f = ImageDraw.Draw(fx)
    for (x, y) in ((33, 24), (45, 14), (57, 6), (68, 1)):                                              # frost stars on the edge
        f.line(((x - 3, y), (x + 3, y)), fill=h('#FFFFFF')); f.line(((x, y - 3), (x, y + 3)), fill=h('#FFFFFF'))
        px(f, [(x - 2, y - 2), (x + 2, y + 2), (x + 2, y - 2), (x - 2, y + 2)], '#A8DCFF')
    sp = new(W, H); s = ImageDraw.Draw(sp)
    s.polygon(((64, 8), (75, 0), (70, 11)), fill=h('#FFFBEC'))                                         # the tusk point grown on the tip
    s.line(((66, 8), (70, 9)), fill=h('#B49C78'))
    return comp(t, outline(sp), cutlass(edge='#FFFFFF', mid='#CFE8FF', dark='#6C9CD0'), fx)
def w_censer():
    fx = new(W, H); f = ImageDraw.Draw(fx)
    for (x, y, r, c) in ((8, 24, 7, '#4C3C74'), (18, 15, 8, '#4C3C74'), (31, 9, 7, '#4C3C74'), (44, 4, 6, '#4C3C74'), (10, 22, 4, '#8C78C0'), (20, 13, 5, '#8C78C0'), (32, 8, 4, '#8C78C0'), (45, 3, 3, '#8C78C0'), (21, 12, 2, '#C4B4F0')):
        f.rectangle((x - r, y - r + 2, x + r, y + r - 2), fill=h(c)); f.rectangle((x - r + 2, y - r, x + r - 2, y + r), fill=h(c))
    px(f, [(14, 9), (27, 3), (38, 14), (5, 15), (50, 9)], '#5CE890')
    ch = new(W, H); c = ImageDraw.Draw(ch)
    for i in range(4): c.rectangle((30 + i, 49 + i * 2, 31 + i, 50 + i * 2), fill=h('#E0B448'))        # the little chain and censer on the guard
    c.polygon(((31, 56), (38, 56), (36, 59), (33, 59)), fill=h('#A8782C')); c.rectangle((31, 55, 38, 55), fill=h('#E0B448'))
    em = new(W, H); e = ImageDraw.Draw(em); px(e, [(34, 53), (36, 51), (35, 49)], '#7CF0A0')
    return comp(fx, cutlass(edge='#E8DCFF', mid='#A898D0', dark='#5C4890'), outline(ch), em)

# ---------------------------------------------------------------- the sheet
CUR = [('DOUBLOONS', doubloon, 'EARNED BY PLAYING', 'makes things STRONGER'), ('PEARLS', pearl, 'EARNED ONLY, NEVER SOLD', 'makes things MAGIC'), ('GEMS', gem, 'FREE DAILY + ROBUX', 'buys more TRIES')]
MAT = [('IRON SCRAP', scrap, 'COMMON', 'every wave'), ('BRINE SALT', salt, 'COMMON', 'fishing'), ('CORAL BRANCH', coral, 'UNCOMMON', 'fishing'), ("WARDEN'S LINK", link, 'UNCOMMON', 'Harbour Warden'),
       ('MOON SCALE', scale, 'RARE', 'night fishing'), ('LANTERN GLASS', glass, 'RARE', 'Grandmother Moray'), ('SHELL PLATE', shell, 'RARE', 'Old Snapjaw'), ('TIDE SHARD', shard, 'RARE', 'every reroll'),
       ('TUSK SHARD', tusk, 'EPIC', 'Old Lance'), ('CENSER ASH', ash, 'EPIC', 'the Bishop'), ('REGENT SPINE', spine, 'EPIC', 'the Red Regent'), ('TRENCH PLATE', plate, 'EPIC', 'Trench Knight'),
       ('ABYSS INK', ink, 'EPIC', 'deep fishing'), ('LURE CORE', core, 'LEGENDARY', 'the Lantern Maw'), ('KRAKEN BEAK', beak, 'LEGENDARY', 'the Kraken'), ('DREADWATER', dreadwater, 'MYTHICAL', 'the Dread Tide')]
ENC = [('NO ENCHANT', w_plain, '#C8D0DC', 'plain steel'), ('LANTERN GLASS', w_lantern, '#5CE890', 'green ghost-fire'), ('TUSK SHARD', w_tusk, '#A8DCFF', 'a frost lance'), ('CENSER ASH', w_censer, '#C4B4F0', 'drowning smoke')]
def build():
    font = lambda n: ImageFont.truetype(os.path.join(ROOT, 'tools', 'trailer', 'jersey25.ttf'), n)
    AW = 344                                                            # art px wide
    rows = []                                                           # (kind, y in art px)
    tile, cw = 36, 43                                                   # material tile and cell width (art px)
    yC, yM, yE = 14, 82, 222
    AH = yE + 88
    art = Image.new('RGBA', (AW, AH), h('#0E1A30'))
    a = ImageDraw.Draw(art)
    for y0, y1 in ((0, yM - 14), (yM - 13, yE - 14), (yE - 13, AH)):    # three flat bands
        a.rectangle((0, y0, AW, y1), fill=h('#12233E')); a.rectangle((0, y1, AW, y1), fill=h('#0A1222'))
    labels = []                                                         # (screen x centre, screen y, text, size, colour)
    def tilebox(x, y, w, hh, rim):
        a.rectangle((x, y, x + w - 1, y + hh - 1), fill=h(rim)); a.rectangle((x + 1, y + 1, x + w - 2, y + hh - 2), fill=h('#0B1322'))
        a.rectangle((x + 2, y + 2, x + w - 3, y + hh - 3), fill=h('#1B2C4C'))
        for cx, cy in ((x, y), (x + w - 1, y), (x, y + hh - 1), (x + w - 1, y + hh - 1)): a.point((cx, cy), fill=h('#12233E'))
    icons = {}
    # currencies
    for i, (name, fn, l1, l2) in enumerate(CUR):
        x = 8 + i * 112; tilebox(x, yC, 44, 44, '#FFD23C' if i < 2 else '#58D8FF')
        ic = fn(); icons[name] = ic; art.alpha_composite(ic, (x + 4, yC + 4))
        labels += [((x + 48) * S + 4, (yC + 3) * S, name, 44, '#FFFFFF', 'l'), ((x + 48) * S + 4, (yC + 15) * S, l1, 24, '#FFD23C' if i < 2 else '#58D8FF', 'l'), ((x + 48) * S + 4, (yC + 23) * S, l2, 24, '#C8D0DC', 'l')]
    # materials
    for i, (name, fn, rar, src) in enumerate(MAT):
        cx = 1 + (i % 8) * cw; cy = yM + (i // 8) * 66
        tilebox(cx + 3, cy, tile, tile, RAR[rar])
        ic = fn(); icons[name] = ic; art.alpha_composite(ic, (cx + 7, cy + 4))
        mid = (cx + 3 + tile / 2) * S
        labels += [(mid, (cy + tile + 2) * S, name, 26, RAR[rar], 'c'), (mid, (cy + tile + 9) * S, src, 22, '#C8D0DC', 'c')]
    # enchants
    for i, (name, fn, col, what) in enumerate(ENC):
        x = 4 + i * 85; a.rectangle((x, yE, x + 79, yE + 63), fill=h('#0B1322')); a.rectangle((x + 1, yE + 1, x + 78, yE + 62), fill=h('#1A1830' if i else '#1B2C4C'))
        ic = fn(); icons['ENCHANT ' + name] = ic; art.alpha_composite(ic, (x + 2, yE + 2))
        mid = (x + 40) * S
        labels += [(mid, (yE + 65) * S, name, 30, col, 'c'), (mid, (yE + 73) * S, what, 24, '#C8D0DC', 'c')]
    big = art.resize((AW * S, AH * S), Image.NEAREST)
    # text: the game's own font, as the browser draws it on the pages
    mask = Image.new('1', big.size, 0); m = ImageDraw.Draw(mask); lay = Image.new('RGBA', big.size, (0, 0, 0, 0)); L = ImageDraw.Draw(lay)
    heads = [(8 * S, 2 * S, 'DREADTIDE ECONOMY: 3 CURRENCIES', 36, '#E8FFF9'), (8 * S, (yM - 12) * S, '16 MATERIALS: the rim is the rarity, the line under the name is where it drops', 30, '#E8FFF9'),
             (8 * S, (yE - 12) * S, 'ENCHANTS: the same cutlass with a boss material forged in (MOCKUP, not in the game yet)', 30, '#E8FFF9')]
    for x, y, t, n, c in heads: L.text((x, y), t, font=font(n), fill=h(c))
    for x, y, t, n, c, al in labels:
        f = font(n); w = L.textlength(t, font=f)
        L.text((round(x - w / 2) if al == 'c' else x, y), t, font=f, fill=h(c))
    big.alpha_composite(lay)
    big.convert('RGB').save(os.path.join(HERE, 'sheet.png'))
    os.makedirs(os.path.join(HERE, 'icons'), exist_ok=True)
    for k, ic in icons.items():
        ic.resize((ic.width * S, ic.height * S), Image.NEAREST).save(os.path.join(HERE, 'icons', k.lower().replace(' ', '-').replace("'", '') + '.png'))
    print('sheet', big.size, len(icons), 'icons')
if __name__ == '__main__': build()

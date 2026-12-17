#!/usr/bin/env python3
"""PASS APPEAL ICON SHEET (brief 288). Code-drawn, no image AI.
Every icon is drawn at ART resolution (64 x 64) in flat tones, gets a 1-art-px dark outline (#0A1226),
and is shown at ONE pixel size: 3 screen px per art px. Cards, rims and sparkles sit on the same 3-px grid.
Run: python3 docs/atlas/economy/make_pass_sheet.py  -> docs/atlas/economy/pass-appeal-sheet.png (1280 wide)"""
import os
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
FONT = os.path.join(ROOT, 'tools', 'trailer', 'jersey25.ttf')
S = 3; A = 64
OUT = '#0A1226'
RAR = {'RARE': '#4AA0FF', 'EPIC': '#B060FF', 'LEGENDARY': '#FFD23C', 'MYTHICAL': '#FF2E63'}
RAR_BG = {'RARE': ('#10203C', '#16305A', '#1E4478'), 'EPIC': ('#1E1238', '#2C1A52', '#3E2470'),
          'LEGENDARY': ('#2E2008', '#46320C', '#624812'), 'MYTHICAL': ('#300A1C', '#4A0E28', '#6A1438')}
G0, G1, G2, G3, G4 = '#0E2A26', '#1E5A4A', '#2E8A62', '#4AAA80', '#7CFFB2'   # the season's ghost ramp (pass/kit.js)
GW = '#C8FFE0'; FOAM = '#E8FFF9'
BR0, BR1, BR2, BR3 = '#8A5A1E', '#C87E12', '#E0A040', '#FFE878'              # brass / gold
W0, W1, W2 = '#3A2418', '#5A3A1E', '#A0662E'                                 # wood


def h(c):
    c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)


class C:
    def __init__(s, w=A, hh=A): s.im = Image.new('RGBA', (w, hh), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def r(s, x, y, w, hh, c): s.d.rectangle((x, y, x + w - 1, y + hh - 1), fill=h(c))
    def p(s, pts, c): s.d.polygon(pts, fill=h(c))
    def e(s, x, y, w, hh, c): s.d.ellipse((x, y, x + w - 1, y + hh - 1), fill=h(c))
    def px(s, pts, c):
        for q in pts: s.d.point(q, fill=h(c))
    def clear(s, x, y, w, hh): s.d.rectangle((x, y, x + w - 1, y + hh - 1), fill=(0, 0, 0, 0))


def outline(im, col=OUT):
    w, hh = im.size; src = im.load(); o = im.copy(); dst = o.load(); oc = h(col)
    for y in range(hh):
        for x in range(w):
            if src[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < hh and src[nx, ny][3]: dst[x, y] = oc; break
    return o


def comp(*layers):
    base = Image.new('RGBA', layers[0].size, (0, 0, 0, 0))
    for l in layers: base.alpha_composite(l)
    return base


def spark(c, x, y, col=FOAM, big=False):
    n = 2 if big else 1
    c.r(x - n, y, 2 * n + 1, 1, col); c.r(x, y - n, 1, 2 * n + 1, col)


# ------------------------------------------------------------------ 1 GHOST FLEET (the tier-30 skill)
def ghost_fleet():
    far = C()                                                   # two far ships in the top corners, flat and dim
    for (x, y) in ((0, 1), (48, 0)):
        far.r(x + 7, y, 1, 10, G1); far.p(((x + 2, y + 1), (x + 13, y + 1), (x + 14, y + 8), (x + 1, y + 8)), G1)
        far.r(x + 3, y + 3, 9, 1, G2); far.p(((x, y + 10), (x + 15, y + 10), (x + 12, y + 14), (x + 3, y + 14)), G0)
        far.r(x, y + 10, 16, 1, G2); far.r(x + 4, y + 12, 2, 1, GW); far.r(x + 9, y + 12, 2, 1, GW)
    c = C(); D = 6                                              # the flagship, pushed down to leave the corners free
    c.p(((6, 40 + D), (58, 40 + D), (61, 36 + D), (61, 43 + D), (54, 52 + D), (13, 52 + D), (4, 44 + D)), G0)
    c.r(6, 40 + D, 53, 2, G4)                                   # the ghost rim
    c.r(9, 43 + D, 47, 1, G1); c.r(13, 50 + D, 40, 1, '#081A18')
    for x in (16, 25, 34, 43): c.r(x, 45 + D, 4, 3, GW); c.r(x, 45 + D, 4, 1, FOAM)   # glowing gun ports
    c.p(((52, 40 + D), (61, 36 + D), (61, 33 + D), (53, 33 + D)), G0); c.r(53, 33 + D, 8, 1, G4)   # the stern castle
    c.r(55, 36 + D, 3, 2, BR3)
    c.p(((6, 40 + D), (0, 35 + D), (0, 37 + D), (5, 43 + D)), G1)                      # the bowsprit
    c.r(20, 12, 2, 35, G1); c.r(40, 15, 2, 32, G1)              # masts you can see
    c.r(10, 15, 22, 2, '#123A33'); c.r(31, 19, 21, 2, '#123A33')
    c.p(((11, 17), (31, 17), (33, 39), (9, 39)), G2); c.r(12, 19, 18, 5, G3); c.r(12, 19, 18, 2, G4); c.r(10, 33, 22, 3, G1)
    c.p(((32, 21), (51, 21), (53, 41), (30, 41)), G2); c.r(33, 23, 17, 5, G3); c.r(33, 23, 17, 2, G4); c.r(31, 35, 21, 3, G1)
    for (x, y, w, hh) in ((9, 26, 4, 3), (29, 28, 4, 2), (30, 30, 3, 3), (49, 27, 4, 3)): c.clear(x, y, w, hh)   # rips eat in from the edges
    for x in (9, 14, 19, 25, 30): c.clear(x, 38, 2, 2)
    for x in (30, 36, 42, 48): c.clear(x, 40, 2, 2)
    c.p(((22, 8), (31, 11), (22, 14)), G4)                       # the pennant
    ship = outline(c.im)
    fx = C()                                                    # two ports fire: solid pixel bursts
    for x in (18, 36):
        fx.e(x - 5, 46, 13, 13, G4); fx.e(x - 3, 48, 9, 9, FOAM); fx.r(x, 51, 3, 3, '#FFFFFF')
        fx.r(x - 8, 52, 2, 1, G4); fx.r(x + 9, 52, 2, 1, G4); fx.r(x + 1, 43, 1, 2, G4); fx.r(x + 1, 60, 1, 2, G4)
    sea = C(); sea.r(0, 60, 64, 4, '#123A33'); sea.r(0, 60, 64, 1, G3)
    for x in (3, 26, 46, 57): sea.r(x, 62, 4, 1, GW)
    sp = C(); spark(sp, 59, 26, FOAM, True); spark(sp, 4, 30, FOAM)
    return comp(sea.im, outline(far.im), ship, fx.im, sp.im)


# ------------------------------------------------------------------ 2 GHOSTLIGHT SAILS (ship skin)
def ghost_sails():
    c = C()
    c.r(30, 2, 4, 58, W0); c.r(30, 2, 1, 58, W1)                # mast
    c.r(6, 9, 52, 3, W0); c.r(6, 9, 52, 1, W2)                  # top yard
    c.r(10, 38, 44, 3, W0); c.r(10, 38, 44, 1, W2)              # low yard
    c.p(((8, 12), (56, 12), (59, 35), (5, 35)), G2)             # top sail
    c.r(10, 14, 44, 6, G3); c.r(10, 14, 44, 2, G4); c.r(6, 31, 52, 3, G1)
    c.p(((12, 41), (52, 41), (54, 56), (10, 56)), G2)           # low sail
    c.r(14, 43, 36, 4, G3); c.r(14, 43, 36, 1, G4); c.r(11, 52, 42, 3, G1)
    # the season mark: a skull over a wave, pale on the sail
    c.e(24, 16, 16, 13, FOAM); c.r(27, 27, 10, 4, FOAM)
    c.r(27, 20, 4, 4, G0); c.r(33, 20, 4, 4, G0); c.r(31, 25, 2, 2, G0)
    c.r(29, 29, 1, 2, G0); c.r(32, 29, 1, 2, G0); c.r(35, 29, 1, 2, G0)
    # tears and a ragged hem
    c.clear(12, 22, 4, 5); c.clear(48, 18, 3, 6); c.clear(44, 27, 5, 2); c.clear(17, 47, 3, 5); c.clear(42, 46, 5, 3)
    for x in (5, 11, 18, 40, 47, 54): c.clear(x, 33, 3, 2)
    for x in (10, 17, 24, 37, 44, 50): c.clear(x, 54, 3, 2)
    c.p(((34, 0), (45, 3), (34, 6)), G4)                        # pennant
    c.r(2, 13, 4, 6, BR2); c.r(3, 14, 2, 3, FOAM); c.r(58, 13, 4, 6, BR2); c.r(59, 14, 2, 3, FOAM)   # yard lanterns
    c.r(22, 60, 20, 3, W1); c.r(22, 60, 20, 1, W2)              # the crow step
    fx = C(); spark(fx, 60, 6, FOAM, True); spark(fx, 4, 46, FOAM); spark(fx, 59, 48, GW)
    return comp(outline(c.im), fx.im)


# ------------------------------------------------------------------ 3 DROWNED ADMIRAL (captain outfit, faces us)
def admiral():
    c = C()
    SK, SKD = '#F0C8A0', '#C89468'; CT, CTD, CTL = '#16463E', '#0E2A26', '#236A5C'
    # tricorn
    c.p(((14, 14), (50, 14), (56, 9), (46, 3), (18, 3), (8, 9)), CTD)
    c.p(((20, 5), (44, 5), (48, 12), (16, 12)), CT)
    c.r(12, 12, 40, 2, G4)                                      # ghost-green trim
    c.r(29, 5, 6, 6, FOAM); c.r(30, 7, 1, 2, CTD); c.r(33, 7, 1, 2, CTD); c.r(30, 10, 4, 1, CTD)   # skull badge
    c.p(((46, 3), (54, 0), (52, 7)), G4)                        # the plume
    # head
    c.r(22, 15, 20, 13, SK); c.r(22, 26, 20, 2, SKD)
    c.r(26, 19, 3, 4, G4); c.r(35, 19, 3, 4, G4); c.r(27, 20, 1, 2, FOAM); c.r(36, 20, 1, 2, FOAM)   # ghost-lit eyes
    c.r(28, 25, 8, 1, '#7A3A2A')
    c.r(19, 16, 3, 14, '#E8F4F0'); c.r(42, 16, 3, 14, '#E8F4F0')   # drowned white hair
    # coat
    c.p(((16, 29), (48, 29), (52, 56), (12, 56)), CT)
    c.r(29, 29, 6, 27, CTD)                                     # the open front
    c.p(((22, 29), (30, 29), (30, 41), (24, 38)), CTL); c.p(((34, 29), (42, 29), (40, 38), (34, 41)), CTL)   # lapels
    c.r(22, 29, 2, 8, G4); c.r(40, 29, 2, 8, G4)
    c.r(30, 31, 4, 8, FOAM)                                     # cravat
    for y in (43, 47, 51): c.r(26, y, 2, 2, BR3); c.r(36, y, 2, 2, BR3)
    c.r(12, 53, 40, 3, CTL); c.r(12, 55, 40, 1, G4)             # glowing hem
    # shoulders and arms
    c.r(11, 29, 9, 4, BR2); c.r(44, 29, 9, 4, BR2); c.r(11, 29, 9, 1, BR3); c.r(44, 29, 9, 1, BR3)
    for x in (11, 14, 17, 44, 47, 50): c.r(x, 33, 2, 2, BR1)
    c.r(9, 33, 7, 16, CT); c.r(48, 33, 7, 16, CT); c.r(9, 46, 7, 3, G4); c.r(48, 46, 7, 3, G4)
    c.r(10, 49, 5, 4, SK); c.r(49, 49, 5, 4, SK)
    # boots
    c.r(20, 56, 9, 6, '#1A100A'); c.r(35, 56, 9, 6, '#1A100A'); c.r(20, 56, 9, 1, W1); c.r(35, 56, 9, 1, W1)
    fx = C(); spark(fx, 5, 20, FOAM, True); spark(fx, 59, 40, FOAM); spark(fx, 58, 16, GW)
    return comp(outline(c.im), fx.im)


# ------------------------------------------------------------------ 4 SPECTRAL TRAIL (on the blade)
def trail():
    t = C()                                                     # the arc, three solid bands
    t.d.pieslice((2, 4, 60, 62), 150, 318, fill=h(G1)); t.d.pieslice((7, 9, 55, 57), 150, 318, fill=(0, 0, 0, 0))
    t.d.pieslice((6, 8, 56, 58), 170, 318, fill=h(G2)); t.d.pieslice((12, 14, 50, 52), 170, 318, fill=(0, 0, 0, 0))
    t.d.pieslice((9, 11, 53, 55), 200, 318, fill=h(G4)); t.d.pieslice((15, 17, 47, 49), 200, 318, fill=(0, 0, 0, 0))
    t.d.pieslice((11, 13, 51, 53), 250, 318, fill=h(FOAM)); t.d.pieslice((15, 17, 47, 49), 250, 318, fill=(0, 0, 0, 0))
    for (x, y, w) in ((4, 40, 3), (9, 47, 2), (2, 47, 2), (14, 52, 2)): t.r(x, y, w, w, G3)   # the tail breaks into pixels
    c = C()
    c.p(((50, 6), (55, 6), (57, 10), (34, 40), (29, 36)), '#C8D0DC')      # the blade
    c.p(((50, 6), (53, 6), (31, 36), (29, 36)), '#FFFFFF')
    c.p(((55, 8), (57, 10), (34, 40), (33, 38)), '#8A94A8')
    c.p(((24, 36), (29, 31), (39, 41), (34, 46)), BR2); c.p(((24, 36), (29, 31), (31, 33), (26, 38)), BR3)   # the guard
    c.p(((22, 44), (27, 39), (31, 43), (26, 48)), W1); c.r(23, 43, 2, 2, W2)                               # the grip
    c.e(16, 45, 9, 9, BR2); c.e(18, 47, 3, 3, BR3)                                                       # the pommel
    fx = C(); spark(fx, 58, 3, FOAM, True); spark(fx, 44, 58, GW); spark(fx, 6, 28, FOAM)
    return comp(outline(t.im, G0), outline(c.im), fx.im)


# ------------------------------------------------------------------ 5 SOUL WISP (kill effect)
def wisp():
    c = C()
    c.p(((32, 2), (39, 12), (44, 8), (50, 22), (52, 36), (46, 48), (36, 52), (28, 52), (18, 48), (12, 36), (14, 22), (20, 12), (25, 16)), G2)
    c.p(((32, 8), (38, 17), (43, 15), (47, 26), (48, 36), (43, 45), (35, 48), (29, 48), (21, 45), (16, 36), (17, 26), (22, 18), (27, 21)), G4)
    c.e(20, 20, 24, 21, FOAM); c.r(25, 38, 14, 7, FOAM)         # the skull in the flame
    c.r(23, 27, 7, 7, G0); c.r(34, 27, 7, 7, G0); c.r(25, 29, 3, 3, G4); c.r(36, 29, 3, 3, G4)
    c.p(((32, 35), (34, 39), (30, 39)), G0)
    c.r(28, 42, 1, 3, G0); c.r(31, 42, 2, 3, G0); c.r(35, 42, 1, 3, G0)
    c.r(22, 22, 6, 2, '#FFFFFF')
    # the tail thins out below, and coins fall out of it
    c.p(((26, 52), (38, 52), (34, 58), (30, 58)), G2); c.r(31, 58, 2, 4, G3)
    w = C()
    for (x, y, s2) in ((8, 14, 4), (53, 12, 3), (6, 44, 3), (55, 46, 4), (12, 56, 2), (50, 57, 2)): w.r(x, y, s2, s2, G4)
    k = C(); k.e(42, 52, 9, 9, BR2); k.e(44, 54, 4, 4, BR3); k.e(13, 50, 7, 7, BR2); k.e(14, 51, 3, 3, BR3)
    fx = C(); spark(fx, 58, 28, FOAM, True); spark(fx, 5, 30, FOAM)
    return comp(outline(c.im), outline(w.im, G0), outline(k.im), fx.im)


# ------------------------------------------------------------------ 6 GHOST CRAB (deck pet)
def crab():
    c = C()
    B, BD, BL = '#3ABF86', '#1E7A58', G4
    for (x, y) in ((8, 44), (4, 50), (12, 54), (52, 44), (57, 50), (49, 54)): c.r(x, y, 4, 6, BD)   # legs
    c.r(9, 42, 8, 3, BD); c.r(47, 42, 8, 3, BD); c.r(6, 48, 8, 3, BD); c.r(50, 48, 8, 3, BD); c.r(13, 52, 6, 3, BD); c.r(45, 52, 6, 3, BD)
    c.e(12, 30, 40, 26, BD); c.e(13, 29, 38, 24, B); c.e(18, 31, 28, 8, BL)     # shell
    c.r(22, 32, 12, 2, FOAM)
    c.r(23, 18, 3, 13, BD); c.r(38, 18, 3, 13, BD)                              # eye stalks
    c.e(19, 11, 11, 11, FOAM); c.e(34, 11, 11, 11, FOAM)
    c.r(23, 14, 4, 5, G0); c.r(38, 14, 4, 5, G0); c.r(24, 14, 2, 2, '#FFFFFF'); c.r(39, 14, 2, 2, '#FFFFFF')
    c.r(27, 44, 10, 2, G0); c.r(26, 42, 2, 2, G0); c.r(36, 42, 2, 2, G0)        # a grin
    c.r(19, 41, 4, 3, '#FF9AB0'); c.r(41, 41, 4, 3, '#FF9AB0')                  # cheeks
    # claws: the left one holds a doubloon up
    c.p(((2, 24), (10, 18), (16, 22), (15, 32), (8, 36), (2, 32)), B); c.p(((6, 24), (11, 21), (13, 24), (8, 27)), BL); c.clear(2, 27, 6, 2)
    c.r(12, 32, 4, 6, BD)
    c.p(((62, 28), (54, 22), (48, 26), (49, 36), (56, 40), (62, 36)), B); c.p(((58, 28), (53, 25), (51, 28), (56, 31)), BL); c.clear(57, 31, 6, 2)
    c.r(48, 36, 4, 5, BD)
    k = C(); k.e(3, 6, 13, 13, BR1); k.e(4, 7, 11, 11, BR2); k.e(6, 9, 5, 5, BR3)
    fx = C(); spark(fx, 58, 10, FOAM, True); spark(fx, 30, 5, GW); fx.r(14, 59, 36, 2, '#081A18')
    return comp(fx.im, outline(c.im), outline(k.im))


# ------------------------------------------------------------------ 7 LUCK POTION
def potion():
    c = C()
    GL, GLD = '#9CE8FF', '#3A7A9A'; LQ, LQD, LQL = '#5CE06A', '#2E9A44', '#B8FFA0'
    c.r(26, 3, 12, 7, W2); c.r(26, 3, 12, 2, '#C88A4A'); c.r(26, 8, 12, 2, W1)          # cork
    c.r(24, 10, 16, 4, GL); c.r(24, 10, 16, 1, '#FFFFFF')                                # lip
    c.r(27, 14, 10, 10, GL); c.r(27, 14, 2, 10, '#FFFFFF'); c.r(35, 14, 2, 10, GLD)      # neck
    c.e(8, 20, 48, 42, GLD); c.e(10, 22, 44, 38, GL)                                     # the flask
    c.e(12, 30, 40, 29, LQD); c.e(13, 30, 38, 27, LQ); c.r(14, 37, 36, 3, LQL); c.r(13, 33, 38, 4, GL)   # liquid with a flat top
    c.r(14, 36, 36, 1, '#FFFFFF')
    c.r(15, 27, 4, 12, '#FFFFFF'); c.r(16, 41, 3, 4, '#FFFFFF')                           # the glass shine
    for (x, y, s2) in ((42, 44, 3), (36, 50, 2), (45, 38, 2), (24, 51, 2)): c.r(x, y, s2, s2, LQL)   # bubbles
    # the clover on the glass
    for (x, y) in ((25, 39), (32, 39), (25, 45), (32, 45)): c.e(x, y, 8, 8, '#1E7A34')
    for (x, y) in ((26, 40), (33, 40), (26, 46), (33, 46)): c.e(x, y, 6, 6, '#F4FFE0')
    c.r(31, 44, 3, 3, '#1E7A34'); c.r(32, 50, 2, 6, '#1E7A34')
    tag = C(); tag.p(((40, 8), (62, 8), (62, 22), (40, 22), (36, 15)), BR3); tag.r(42, 10, 18, 1, '#FFFFFF')
    # "x10" in block pixels on the tag
    tag.px([(43, 13), (45, 13), (44, 14), (44, 15), (43, 16), (45, 16), (43, 17), (45, 17), (44, 16)], W0)
    tag.r(48, 12, 2, 7, W0); tag.r(47, 13, 1, 1, W0)
    tag.r(52, 12, 6, 7, W0); tag.r(54, 14, 2, 3, BR3)
    fx = C(); spark(fx, 6, 12, FOAM, True); spark(fx, 58, 34, FOAM); spark(fx, 5, 56, GW)
    return comp(outline(c.im), outline(tag.im), fx.im)


# ------------------------------------------------------------------ 8 GEM HAUL
def gems():
    def gem(c, x, y, s2):
        # a cut gem s2*10 wide
        P = lambda pts: [(x + a * s2, y + b * s2) for a, b in pts]
        c.p(P(((2, 0), (8, 0), (10, 3), (5, 10), (0, 3))), '#18A8E8')
        c.p(P(((2, 0), (8, 0), (7, 3), (3, 3))), '#B8F4FF')
        c.p(P(((2, 0), (3, 3), (0, 3))), '#58D8FF'); c.p(P(((8, 0), (10, 3), (7, 3))), '#1484C8')
        c.p(P(((0, 3), (3, 3), (5, 10))), '#28B8F0'); c.p(P(((3, 3), (7, 3), (5, 10))), '#58D8FF'); c.p(P(((7, 3), (10, 3), (5, 10))), '#0C5CA0')
        c.r(x + 3 * s2, y + s2 // 2, s2 * 2, max(1, s2 // 2), '#FFFFFF')
    sk = C()                                                    # an open sack behind
    sk.p(((6, 34), (58, 34), (62, 56), (56, 62), (8, 62), (2, 56)), W1); sk.p(((6, 34), (58, 34), (60, 40), (4, 40)), W0)
    sk.r(8, 44, 48, 2, W2); sk.r(10, 56, 44, 2, W0)
    sk.r(4, 32, 56, 3, BR2); sk.r(4, 32, 56, 1, BR3)
    b = C(); gem(b, 2, 18, 2); gem(b, 42, 16, 2); gem(b, 26, 40, 1); gem(b, 46, 42, 1); gem(b, 8, 44, 1)
    f = C(); gem(f, 14, 2, 3)                                   # the big one on top
    fx = C(); spark(fx, 52, 6, '#FFFFFF', True); spark(fx, 8, 10, '#FFFFFF'); spark(fx, 58, 30, '#B8F4FF')
    return comp(outline(sk.im), outline(b.im), outline(f.im), fx.im)


# ------------------------------------------------------------------ 9 HOURS OF YOUR GAIN (doubloons)
def hours():
    c = C()
    c.r(10, 2, 44, 6, BR1); c.r(10, 2, 44, 2, BR3); c.r(10, 6, 44, 2, BR0)            # top cap
    c.r(10, 56, 44, 6, BR1); c.r(10, 56, 44, 2, BR3); c.r(10, 60, 44, 2, BR0)         # bottom cap
    c.r(12, 8, 3, 48, W1); c.r(49, 8, 3, 48, W1); c.r(12, 8, 1, 48, W2); c.r(49, 8, 1, 48, W2)   # posts
    GL, GLL = '#2A4A6A', '#9CE8FF'
    c.p(((17, 8), (47, 8), (47, 16), (35, 31), (35, 33), (47, 48), (47, 56), (17, 56), (17, 48), (29, 33), (29, 31), (17, 16)), GL)
    c.p(((19, 8), (22, 8), (22, 16), (30, 28), (28, 28), (19, 16)), GLL)             # glass shine
    c.p(((19, 56), (22, 56), (22, 49), (26, 43), (24, 43), (19, 49)), GLL)
    # doubloons in the top bulb, a falling line, a heap below
    c.p(((23, 12), (45, 12), (45, 16), (34, 29), (30, 29), (23, 18)), BR2); c.r(23, 12, 22, 2, BR3)
    for (x, y) in ((26, 15), (33, 16), (39, 14), (31, 21)): c.r(x, y, 4, 1, BR0); c.r(x, y - 1, 4, 1, BR3)
    c.r(31, 30, 2, 14, BR3); c.r(31, 34, 2, 2, BR2); c.r(31, 40, 2, 2, BR2)
    c.p(((20, 56), (44, 56), (44, 52), (36, 44), (28, 44), (20, 52)), BR2); c.p(((28, 44), (36, 44), (39, 47), (25, 47)), BR3)
    for (x, y) in ((23, 51), (30, 49), (37, 52), (29, 54), (38, 48)): c.r(x, y, 5, 1, BR0); c.r(x, y - 1, 5, 1, BR3)
    k = C()
    for (x, y) in ((1, 44), (53, 40)):                          # two loose doubloons
        k.e(x, y, 11, 11, BR1); k.e(x + 1, y + 1, 9, 9, BR2); k.e(x + 3, y + 3, 4, 4, BR3)
    fx = C(); spark(fx, 58, 12, FOAM, True); spark(fx, 5, 24, BR3); spark(fx, 59, 56, FOAM)
    return comp(outline(c.im), outline(k.im), fx.im)


# ------------------------------------------------------------------ 10 GHOSTLIGHT NAME (ranks + Captain's Card)
GLY = {'K': ['1001', '1010', '1100', '1100', '1010', '1001', '1001'], 'A': ['0110', '1001', '1001', '1111', '1001', '1001', '1001'],
       'I': ['111', '010', '010', '010', '010', '010', '111'], 'R': ['1110', '1001', '1001', '1110', '1010', '1001', '1001'],
       'O': ['0110', '1001', '1001', '1001', '1001', '1001', '0110'], '1': ['010', '110', '010', '010', '010', '010', '111'],
       '2': ['0110', '1001', '0001', '0010', '0100', '1000', '1111'], '3': ['1110', '0001', '0001', '0110', '0001', '0001', '1110']}
def word(c, s, x, y, col, k=1):
    for ch in s:
        g = GLY[ch]
        for j, row in enumerate(g):
            for i, b in enumerate(row):
                if b == '1': c.r(x + i * k, y + j * k, k, k, col)
        x += (len(g[0]) + 1) * k
    return x
def nameglow():
    rows = C()
    PL, PLD = '#1C2A48', '#141E36'
    for (y, nm, rk) in ((3, 'ROA', '1'), (46, 'IRA', '3')):       # two plain rows above and below
        rows.r(4, y, 56, 15, PLD); rows.r(4, y, 56, 1, '#2C3E66'); rows.e(7, y + 3, 9, 9, '#3A4A6E')
        word(rows, rk, 10, y + 4, '#8A94A8'); word(rows, nm, 21, y + 4, '#8A94A8')
        rows.r(44, y + 6, 12, 3, '#3A4A6E')
    halo = C()                                                  # the glow: flat rings, solid pixels
    halo.r(0, 19, 64, 26, G1); halo.r(1, 20, 62, 24, G2)
    row = C()
    row.r(2, 21, 60, 22, G0); row.r(2, 21, 60, 2, G4); row.r(2, 41, 60, 2, G4); row.r(2, 21, 2, 22, G4); row.r(60, 21, 2, 22, G4)
    row.e(5, 26, 12, 12, BR2); row.e(6, 27, 10, 10, BR3); word(row, '2', 9, 29, W0)
    word(row, 'KAI', 21, 25, G1, 2); word(row, 'KAI', 20, 24, FOAM, 2)                     # the name, big and lit
    row.r(47, 27, 11, 2, G4); row.r(47, 31, 8, 2, G3); row.r(47, 35, 10, 2, G3)
    fx = C(); spark(fx, 44, 22, '#FFFFFF', True); spark(fx, 18, 42, '#FFFFFF'); spark(fx, 60, 40, FOAM)
    return comp(outline(rows.im), halo.im, outline(row.im), fx.im)


# ------------------------------------------------------------------ 11 SEASON FLAG
def flag():
    c = C()
    c.r(8, 4, 3, 58, W1); c.r(8, 4, 1, 58, W2); c.e(6, 0, 7, 7, BR2); c.e(7, 1, 3, 3, BR3)       # pole and cap
    c.r(4, 60, 12, 3, W0)
    # the cloth waves in three stepped bands
    FD, F, FL = '#081A18', G0, '#16463E'
    c.p(((11, 8), (27, 6), (43, 10), (59, 7), (59, 37), (43, 40), (27, 36), (11, 38)), F)
    c.p(((11, 8), (27, 6), (27, 36), (11, 38)), FL); c.p(((43, 10), (59, 7), (59, 37), (43, 40)), FL)
    c.r(27, 6, 2, 31, FD); c.r(43, 10, 2, 30, FD)
    c.p(((11, 8), (27, 6), (43, 10), (59, 7), (59, 10), (43, 13), (27, 9), (11, 11)), G4)           # ghost rim top
    c.p(((11, 35), (27, 33), (43, 37), (59, 34), (59, 37), (43, 40), (27, 36), (11, 38)), G4)       # ghost rim bottom
    for (x, y) in ((56, 14), (57, 22), (56, 29)): c.clear(x, y, 4, 3)                               # the torn fly end
    # the mark: skull over a wave
    c.e(26, 13, 16, 13, FOAM); c.r(29, 24, 10, 4, FOAM)
    c.r(29, 17, 4, 4, FD); c.r(35, 17, 4, 4, FD); c.r(33, 22, 2, 2, FD)
    c.r(31, 26, 1, 2, FD); c.r(34, 26, 1, 2, FD); c.r(37, 26, 1, 2, FD)
    # "1": this is season one
    one = C(); one.e(40, 44, 19, 19, BR1); one.e(41, 45, 17, 17, BR2); one.e(43, 47, 13, 13, BR3)
    word(one, '1', 46, 47, W0, 2)
    fx = C(); spark(fx, 20, 50, FOAM, True); spark(fx, 60, 2, FOAM); spark(fx, 30, 58, GW)
    return comp(outline(c.im), outline(one.im), fx.im)


# ------------------------------------------------------------------ 12 THE FOG BELL (the whole server sees it)
def bell():
    w = C()                                                     # ring waves: filled arcs, 3 art px thick
    for (r0, col) in ((30, G1), (24, G2), (18, G4)):
        w.d.pieslice((32 - r0, 30 - r0, 32 + r0, 30 + r0), 180, 360, fill=h(col))
        w.d.pieslice((32 - r0 + 3, 30 - r0 + 3, 32 + r0 - 3, 30 + r0 - 3), 180, 360, fill=(0, 0, 0, 0))
    w.clear(20, 0, 24, 31)                                      # keep the waves to the two sides
    c = C()
    c.r(8, 2, 48, 4, W0); c.r(8, 2, 48, 1, W2); c.r(10, 6, 4, 6, W0); c.r(50, 6, 4, 6, W0)   # the beam it hangs from
    c.r(30, 6, 4, 6, BR0); c.e(27, 9, 10, 8, BR1)                                          # the crown
    c.p(((24, 16), (40, 16), (44, 24), (46, 40), (52, 48), (12, 48), (18, 40), (20, 24)), BR2)
    c.p(((24, 16), (30, 16), (27, 24), (25, 40), (20, 48), (12, 48), (18, 40), (20, 24)), BR3)   # lit side
    c.p(((40, 16), (44, 24), (46, 40), (52, 48), (44, 48), (41, 40), (39, 24), (37, 16)), BR1)   # dark side
    c.r(10, 47, 44, 4, BR1); c.r(10, 47, 44, 1, BR3); c.r(10, 50, 44, 1, BR0)                  # the lip
    c.r(22, 28, 20, 2, BR0); c.r(23, 20, 4, 6, '#FFFFFF')
    c.r(22, 42, 20, 2, BR0)
    c.e(27, 50, 10, 10, G4); c.e(29, 52, 4, 4, FOAM)                                           # the clapper glows
    fx = C(); spark(fx, 5, 44, FOAM, True); spark(fx, 59, 44, FOAM, True); spark(fx, 58, 10, GW)
    return comp(outline(w.im, G0), outline(c.im), fx.im)


ICONS = [
    (ghost_fleet, 'GHOST FLEET', 'MYTHICAL SKILL  T30', 'MYTHICAL'),
    (ghost_sails, 'GHOSTLIGHT SAILS', 'SHIP SKIN  T20', 'LEGENDARY'),
    (admiral, 'DROWNED ADMIRAL', 'CAPTAIN OUTFIT  T10', 'LEGENDARY'),
    (trail, 'SPECTRAL TRAIL', 'ON YOUR BLADE  T15', 'EPIC'),
    (wisp, 'SOUL WISP', 'KILL EFFECT  T25', 'LEGENDARY'),
    (crab, 'GHOST CRAB', 'DECK PET  T12', 'EPIC'),
    (potion, 'LUCK x10', '30 MIN POTION  T14', 'EPIC'),
    (gems, '300 GEMS', 'PAID AT ONCE  T1', 'RARE'),
    (hours, '8 HOURS', 'OF YOUR GAIN  T6', 'RARE'),
    (nameglow, 'GHOSTLIGHT NAME', 'RANKS + CARD  T1', 'EPIC'),
    (flag, 'SEASON FLAG', 'YOURS FOREVER  T29', 'EPIC'),
    (bell, 'THE FOG BELL', 'ALL SERVER SEES  T18', 'LEGENDARY'),
]


def text(d, xy, s, size, fill, anchor='mm', ow=3):
    f = ImageFont.truetype(FONT, size)
    d.fontmode = '1'                                            # hard pixel edges, no soft text
    d.text(xy, s, font=f, fill=h(fill), anchor=anchor, stroke_width=ow, stroke_fill=h(OUT))


def main():
    Wd = 1280; X0 = 10; CW = 306; GAP = 12; CH = 303; HEAD = 102
    Hd = HEAD + 3 * CH + 2 * GAP + 13
    sheet = Image.new('RGBA', (Wd, Hd), h('#0A1226')); d = ImageDraw.Draw(sheet)
    d.rectangle((0, 0, Wd, HEAD - 12), fill=h('#141E36')); d.rectangle((0, HEAD - 15, Wd, HEAD - 13), fill=h(G4))
    text(d, (22, 46), 'PREMIUM PASS', 72, '#FFFFFF', 'lm', 4)
    text(d, (Wd - 22, 34), 'SEASON 1: THE GHOST FLEET', 36, G4, 'rm')
    text(d, (Wd - 22, 68), 'THE 12 BEST REWARDS  ·  NO WEAPONS', 28, '#C8D0DC', 'rm')
    for i, (fn, name, sub, rar) in enumerate(ICONS):
        cx = X0 + (i % 4) * (CW + GAP); cy = HEAD + (i // 4) * (CH + GAP)
        b0, b1, b2 = RAR_BG[rar]
        d.rectangle((cx, cy, cx + CW - 1, cy + CH - 1), fill=h(RAR[rar]))                         # rim in the rarity colour
        d.rectangle((cx + 3, cy + 3, cx + CW - 4, cy + CH - 4), fill=h(OUT))
        d.rectangle((cx + 6, cy + 6, cx + CW - 7, cy + CH - 7), fill=h(b0))
        d.rectangle((cx + 6, cy + 6, cx + CW - 7, cy + 6 + 143), fill=h(b1))                       # three flat bands, no gradient
        d.rectangle((cx + 6, cy + 6, cx + CW - 7, cy + 6 + 71), fill=h(b2))
        d.rectangle((cx + 6, cy + 216, cx + CW - 7, cy + CH - 7), fill=h('#0E1730'))               # the name plate
        d.rectangle((cx + 6, cy + 213, cx + CW - 7, cy + 215), fill=h(RAR[rar]))
        ic = fn().resize((A * S, A * S), Image.NEAREST)
        sheet.alpha_composite(ic, (cx + (CW - A * S) // 2, cy + 15))
        text(d, (cx + CW // 2, cy + 239), name, 40, '#FFFFFF')
        text(d, (cx + CW // 2, cy + 275), sub, 28, RAR[rar], ow=2)
        os.makedirs(os.path.join(HERE, 'icons'), exist_ok=True)
    out = os.path.join(HERE, 'pass-appeal-sheet.png'); sheet.convert('RGB').save(out); print(out, sheet.size)


if __name__ == '__main__': main()

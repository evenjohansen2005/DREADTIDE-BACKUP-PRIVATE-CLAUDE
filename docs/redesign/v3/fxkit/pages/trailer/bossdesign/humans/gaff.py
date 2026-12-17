"""MOTHER GAFF: the last whaler of a dead fleet (fully human). Run 4 of brief 267 (Opus 5.5, 2026-12-17). MOCKUP.
Moves (written first): HARPOON (fires; the line pins a crew mate) [throw], REEL (cranks the winch, drags the mate through the captain) [reach],
FLENSE (the long flensing spade comes down) [swing].
STORY LIGHT: the lit fuse of the bomb-lance in the harpoon gun's muzzle (white-yellow spark). FOCAL GLOW: one eye catching the spark under the hat.
GIMMICK, THE LINE: a harpooned mate cannot act and is reeled in after 3 s for a big hit; a card CUTS the line (the bomb-lance blows on her side).
build(pose) -> (RGBA art-res image, feet (x, y) in it, story light (x, y) relative to the feet)."""
import sys, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from px3d import Sculpt, Mat, spline, rope, twist

W, H, OX, OY = 320, 270, 196, 262
KG = 1.2


def creases(c):
    x = c['X'] + np.sin(c['Y'] * 0.09) * 2
    w = np.sin(x * 0.5) + 0.4 * np.sin(x * 0.21 + 1.1)
    t = np.zeros(x.shape, int)
    t[w > 1.0] += 1
    t[w < -0.9] -= 1
    return t


def wood(c):
    t = np.zeros(c['U'].shape, int)
    t[(np.floor(c['U'] / 3 + c['V'] * 1.5).astype(int) % 5) == 0] -= 1
    return t


def build(pose=None):
    P = dict(t=0, light=1.0)
    P.update(pose or {})
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = KG
    OIL, SKIN, HAIR, BOOT, IRON, BRASS, WOOD, ROPE, EYE, DARK, SPARK, STEEL, SCARF = range(13)
    oil = Mat(['#1A1206', '#33240A', '#54400F', '#7C6018', '#A68224', '#CCA538', '#EAC85A'], tex=creases, spec=0.35, hi='#FFF0B0', lit=1.1)
    skin = Mat(['#2A1610', '#4A2A1C', '#70442C', '#966040', '#B87E56', '#D6A07A', '#EEC4A0'], lit=1.5)
    hair = Mat(['#2A2A30', '#4A4A52', '#727078', '#9C98A0', '#C8C4C8', '#E8E4E4'], lit=1.0)
    boot = Mat(['#060608', '#0E0E12', '#1A1A20', '#2A2A32', '#3E3E48'], spec=0.4)
    iron = Mat(['#08080A', '#141418', '#24242C', '#3A3A44', '#565662', '#7C7C88'], spec=0.5, hi='#C0C0CC', lit=1.2)
    brass = Mat(['#1A1208', '#33240E', '#584018', '#806024', '#AC8A3A', '#D8B866'], spec=0.6, hi='#FFF0B0', lit=1.3)
    woodm = Mat(['#140A06', '#28160C', '#422614', '#5E3A1E', '#7E5228', '#9E6C36'], tex=wood, lit=1.2)
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E', '#C8A070'], tex=twist(4), lit=1.2)

    def eye_e(c):
        return np.full(c['X'].shape, 1)
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#000000', '#FFF2B0'], lit=0, rim=False)
    dark = Mat(['#040406', '#0A0A0E', '#121218'])

    def spark_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.45, 2, np.where(r < 0.8, 1, 0))
    spark = Mat(['#000000'], emis=spark_e, emisRamp=['#FF8A20', '#FFE070', '#FFFFF0'], lit=0, rim=False, outline=False, inkline=False)
    steel = Mat(['#0C0E12', '#1C2028', '#323844', '#4E5664', '#76808E', '#A8B2BE', '#DDE4EA'], spec=0.8, hi='#FFFFFF', lit=1.2)
    scarf = Mat(['#1A0608', '#36101A', '#561A26', '#7A2632', '#9E3640'], lit=1.2)
    mats = [oil, skin, hair, boot, iron, brass, woodm, ropem, eye, dark, spark, steel, scarf]

    # ---------------- the FLENSING SPADE strapped across her back (behind everything) ----------------
    s.tube([(30, -30, -30, 2.4), (6, -168, -30, 2.4)], m=WOOD)
    blade = [(5, -164), (2, -170), (0, -190), (6, -202), (10, -198), (11, -168)]
    s.poly(blade, z=-28, n=(0.5, -0.2, 1), m=STEEL)
    s.tube([(-2, -166, -26, 1.4), (13, -166, -26, 1.4)], m=IRON)
    # ---------------- the WINCH DRUM on her far hip, with the coiled line ----------------
    s.ell(30, -74, 14, 14, z=-14, dz=8, m=WOOD)
    for k in range(5):
        s.ell(30, -74, 12 - k * 0.2, 12, z=-8 + k * 0.3, dz=2, m=ROPE, clip=lambda lx, ly: (lx * lx + ly * ly) < 0.35 - 0 * k)
    s.ell(30, -74, 4, 4, z=-2, dz=3, m=IRON)
    s.tube([(30, -74, 0, 1.6), (42, -86, 2, 1.6)], m=IRON)          # the crank
    s.ell(43, -87, 2.4, 3.6, z=4, dz=2, m=WOOD)
    # ---------------- BOOTS + the long oilskin coat ----------------
    s.tube([(10, -36, -4, 8), (12, -10, -4, 8.5)], m=BOOT)
    s.ell(8, -4, 12, 5, z=-2, dz=6, m=BOOT)
    s.tube([(-12, -36, 10, 8), (-16, -10, 12, 8.5)], m=BOOT)
    s.ell(-20, -4, 12, 5, z=14, dz=6, m=BOOT)
    s.floor = -22
    s.tube([(0, -112, 2, 17), (0, -86, 4, 20), (-2, -58, 6, 25), (-4, -26, 6, 30)], m=OIL)     # the coat flares to the knee
    s.floor = 0
    s.ell(-2, -92, 22, 3.6, z=24, dz=6, m=WOOD, p=3)                                      # leather belt
    s.ell(-12, -92, 4, 4, z=30, dz=2, m=BRASS, p=3)
    # oilskin front opening + toggles
    s.tube([(-16, -112, 24, 1.0), (-22, -60, 26, 1.0), (-30, -26, 30, 1.0)], m=DARK)
    for y in (-104, -80, -66):
        s.ell(-19 - (y + 104) * -0.1 - 2, y, 2.4, 1.4, z=30, dz=1.5, m=WOOD)
    # ---------------- FAR ARM: hand on the gun's trigger grip ----------------
    s.tube([(14, -110, -6, 7), (24, -94, -6, 6.5), (12, -100, 8, 6)], m=OIL)
    # ---------------- HEAD: grey braid, weathered face, sou'wester ----------------
    hx_, hy_ = -7, -134
    s.ell(hx_ + 1, hy_ + 14, 12, 5, z=18, dz=6, m=SCARF, p=2.4)                       # a red scarf at the throat
    s.ell(hx_, hy_, 12, 13, z=20, dz=10, m=SKIN)
    s.ell(hx_ - 11, hy_ + 1, 3.2, 4.6, z=28, dz=4, m=SKIN, rot=12)                     # nose (hooked)
    s.ell(hx_ - 8, hy_ + 8, 3.2, 1.0, z=30, dz=1, m=DARK)                              # mouth
    s.ell(hx_ - 7, hy_ + 9, 6, 3.4, z=24, dz=3, m=SKIN)                                # jaw/chin
    s.ell(hx_ - 5, hy_ - 2, 3.6, 2.0, z=29, dz=1, m=DARK)                              # eye socket
    s.ell(hx_ - 6, hy_ - 2, 1.6, 1.3, z=31, dz=1, m=EYE)                               # the eye catching the spark
    s.tube([(hx_ - 4, hy_ + 1, 31, 0.7), (hx_ + 3, hy_ + 7, 31, 0.7)], m=DARK)         # a scar down the cheek
    s.ell(hx_ + 4, hy_ - 3, 11, 9, z=16, dz=10, m=HAIR, clip=lambda lx, ly: (ly > 0.5) | (lx < -0.45))  # grey hair under the hat
    # sou'wester: crown, a brim turned UP at the front (the face shows) and the long back flap
    s.ell(hx_ + 2, hy_ - 11, 12, 8, z=22, dz=10, m=OIL, clip=lambda lx, ly: ly > 0.5)
    s.ell(hx_ - 1, hy_ - 7, 19, 3.2, z=26, dz=6, m=OIL, rot=-10, p=2.2)
    s.ell(hx_ + 14, hy_ + 1, 10, 3, z=20, dz=5, m=OIL, rot=40)
    # the long grey BRAID over her near shoulder, down the chest
    bp = spline([(hx_ + 4, hy_ + 6, 30), (hx_ - 2, hy_ + 18, 34), (hx_ - 6, hy_ + 34, 36), (hx_ - 7, hy_ + 50, 36)], 9)
    for i, p in enumerate(bp):
        s.ell(p[0] + (1 if i % 2 else -1), p[1], 3.6 - i * 0.12, 2.8, z=p[2], dz=2.5, m=HAIR, rot=25 if i % 2 else -25)
    s.ell(bp[-1][0], bp[-1][1] + 3, 2.6, 2.0, z=40, dz=2, m=SCARF)
    s.tube([(bp[-1][0], bp[-1][1] + 4, 40, 1.8), (bp[-1][0] - 1, bp[-1][1] + 10, 40, 0.8)], m=HAIR)

    # ---------------- THE HARPOON GUN on her near shoulder, aimed at the crew ----------------
    g0, g1 = (22, -118), (-62, -108)                                                    # stock end -> muzzle
    s.tube([(g0[0], g0[1] + 2, 30, 4.8), (2, -115, 32, 5.2), (-18, -114, 34, 5.0)], m=WOOD)     # the wooden stock
    s.tube([(-18, -114, 36, 5.8), (g1[0], g1[1], 36, 5.4)], m=IRON)                     # the barrel
    for x in (-24, -40, -56):
        y = -114 + (x + 18) / (g1[0] + 18) * (g1[1] + 114)
        s.ell(x, y, 2.4, 7, z=38, dz=3, m=BRASS, p=2.6, rot=-6)                         # brass bands
    s.ell(g1[0], g1[1], 3.4, 7.4, z=40, dz=3, m=BRASS, p=2.4, rot=-6)                   # muzzle ring
    s.ell(-14, -101, 3, 7, z=38, dz=3, m=WOOD, rot=14)                                  # the fore grip
    # near arm: the oilskin sleeve to the fore grip
    s.tube([(-10, -112, 26, 7.5), (-16, -96, 34, 7), (-14, -98, 40, 6.5)], m=OIL)
    s.ell(-15, -100, 5.5, 5, z=44, dz=4, m=SKIN)                                        # the hand
    # the harpoon out of the muzzle: shaft, the BOMB-LANCE (brass), the toggle-iron head
    hp = [(g1[0], g1[1] - 0.5), (-98, -105)]
    s.tube([(hp[0][0] + 6, hp[0][1], 40, 1.8), (hp[1][0], hp[1][1], 40, 1.8)], m=IRON)
    s.tube([(-70, -107.5, 42, 3.4), (-84, -106.5, 42, 3.4)], m=BRASS)                  # the bomb-lance cylinder
    s.ell(-77, -107, 3.8, 1.2, z=46, dz=1, m=DARK)
    head = [(-96, -110), (-112, -104.8), (-96, -100), (-100, -105)]
    s.poly(head, z=42, n=(-0.3, -0.5, 1), m=STEEL)
    s.poly([(-98, -103), (-90, -97), (-94, -104)], z=41, n=(0, -0.2, 1), m=STEEL)      # the barb
    # the lit fuse: a short cord from the lance up, and its spark
    s.tube([(-78, -110, 44, 0.8), (-80, -115, 44, 0.8), (-83, -118, 44, 0.8)], m=ROPE)
    sp = (-84, -120)
    s.ell(sp[0], sp[1], 3.2, 3.2, z=50, dz=2, m=SPARK, uv=lambda lx, ly: (lx, ly))
    # the LINE: from the harpoon's eye back along the barrel and down to the winch drum
    lp = spline([(-66, -102, 38), (-52, -88, 36), (-28, -76, 30), (4, -70, 10), (22, -70, -4)], 30)
    s.tube([(p[0], p[1], p[2], 1.4) for p in lp], m=ROPE)

    light = dict(x=sp[0], y=sp[1], z=56, col='#FFD86A', power=2.0 * P['light'], reach=64, shadow=False,
                 mix=(0.0, 0.3, 0.48, 0.64), ramp=['#5A4416', '#B08A30', '#FFE080'], skip=[SPARK])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.12, ks=0.6, plight=light if P['light'] > 0.02 else None,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.6, w=1), inkThr=6)
    # spark rays: 4 flat pixels around the spark (the one allowed sparkle)
    a = np.array(img)
    cx, cy = int(sp[0] * KG + OX), int(sp[1] * KG + OY)
    for dx, dy in ((-6, 0), (6, 0), (0, -6), (-5, -5), (5, -5)):
        a[cy + dy, cx + dx] = (255, 240, 170, 255)
    from PIL import Image
    img = Image.fromarray(a, 'RGBA')
    return img, (OX, OY), (sp[0] * KG, sp[1] * KG)


if __name__ == '__main__':
    from sheet import hero
    img, f, L = build()
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    hero(img, 3).save(os.path.join(HERE, 'out', 'gaff-hero.png'))
    print(img.getbbox())

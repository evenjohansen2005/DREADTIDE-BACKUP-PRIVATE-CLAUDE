"""CAPTAIN MADREPORE: a captain who refused to leave his wreck and was grown over by the reef (part-coral).
Run 4 of brief 267 (Opus 5.5, 2026-12-17). MOCKUP.
Moves (written first): CORAL CLUB smash [swing], REEF RISE (coral spikes burst up through the planks under a target) [throw],
SPAWN (the polyps release a glowing cloud over the line) [slam].
STORY LIGHT: the glowing polyps in the brain-coral club head (teal). FOCAL GLOW: his one living eye (warm gold); the other is grown over.
GIMMICK, THE REEF SPREADS: each REEF RISE leaves coral on that crew slot (rooted: no dodge, shots 30% slower); a card shatters all of it
and cracks the club (x2 on it).
build(pose) -> (RGBA art-res image, feet (x, y) in it, story light (x, y) relative to the feet)."""
import sys, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from px3d import Sculpt, Mat, spline, rope, twist

W, H, OX, OY = 270, 220, 160, 212


def hashn(a, b, m):
    h = ((a.astype(np.int64) * 374761393 + b.astype(np.int64) * 668265263) & 0xFFFFFFFF)
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return h % m


def pores(c):   # staghorn coral: little dark pores
    xi = np.floor(c['X'] / 2.5); yi = np.floor(c['Y'] / 2.5)
    t = np.zeros(xi.shape, int)
    t[hashn(xi, yi, 5) == 0] -= 2
    return t


def brain(c):   # brain coral: meandering grooves
    x, y = c['X'], c['Y']
    w = np.sin(x * 0.55 + np.sin(y * 0.32) * 2.6)
    t = np.zeros(x.shape, int)
    t[np.abs(w) < 0.42] -= 3
    t[(w > 0.75)] += 1
    return t


def worn(c):
    xi = np.floor(c['X'] / 3); yi = np.floor(c['Y'] / 3)
    t = np.zeros(xi.shape, int)
    t[hashn(xi, yi, 9) == 0] -= 1
    t[np.sin(c['X'] * 0.35 + c['Y'] * 0.05) > 0.85] += 1
    return t


def build(pose=None):
    P = dict(t=0, light=1.0)
    P.update(pose or {})
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    COAT, SKIN, BEARD, STAG, BRAIN, GLOW, BRASS, BOOT, EYE, DARK, FAN, BARN, HAT, SHIRT = range(14)
    coat = Mat(['#0A0E18', '#121A2A', '#1C2840', '#283A56', '#3A506E', '#506A86'], tex=worn, lit=1.1)
    skin = Mat(['#1A2224', '#2E3A3C', '#465656', '#627474', '#829494', '#A6B6B2', '#C8D6D0'], lit=1.4)
    beard = Mat(['#3A4040', '#5A6262', '#7E8686', '#A2AAA8', '#C6CCC8', '#E2E6E0'], lit=1.0)
    stag = Mat(['#2A0E16', '#4A1A24', '#742C36', '#A0444A', '#C86A5E', '#E89880', '#F8C6A8'], tex=pores, lit=0.8)
    brainm = Mat(['#2A180E', '#4A2C18', '#6E4626', '#946436', '#B8864C', '#D6A86A', '#ECCA92'], tex=brain, lit=0.9)
    POLY = ['#0E3C40', '#1E8C88', '#5EE8D8', '#D0FFF6']

    def glow_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.4, 3 if True else 2, np.where(r < 0.7, 2, 1)) if P['light'] > 0.02 else np.zeros(r.shape, int)
    glow = Mat(['#000000'], emis=glow_e, emisRamp=POLY if P['light'] > 0.02 else ['#0A1414'] * 4, lit=0, rim=False, inkline=False)
    brass = Mat(['#1A1208', '#33240E', '#584018', '#806024', '#AC8A3A', '#D8B866'], spec=0.6, hi='#FFF0B0', lit=1.2)
    boot = Mat(['#060608', '#0E0E12', '#1A1A20', '#2A2A32', '#3E3E48'], spec=0.3)

    def eye_e(c):
        return np.full(c['X'].shape, 1)
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#000000', '#FFC860'], lit=0, rim=False)
    dark = Mat(['#040406', '#0A0A0E', '#121218'])

    def fan_t(c):   # sea fan: a lattice
        a = (np.floor(c['X'] * 0.8 + c['Y'] * 0.3).astype(int) % 3 == 0) | (np.floor(c['Y'] * 0.7).astype(int) % 3 == 0)
        t = np.zeros(a.shape, int); t[a] -= 2
        return t
    fan = Mat(['#2A0C2A', '#4A1840', '#702A5C', '#984078', '#BC6094', '#DC8AB0'], tex=fan_t, lit=1.3)
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8', '#D0CACA'], lit=1.0)
    hat = Mat(['#06080E', '#0E121C', '#18202E', '#243042', '#344458'], tex=worn, lit=1.0)
    shirt = Mat(['#2A2A26', '#4A4840', '#6E6A5C', '#94907C', '#B8B29C'], lit=1.0)
    mats = [coat, skin, beard, stag, brainm, glow, brass, boot, eye, dark, fan, barn, hat, shirt]
    rng = np.random.default_rng(11)

    def barnacles(cx, cy, n, sp, z, m=BARN):
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.6, sp * 0.6); r = rng.uniform(1.6, 3.0)
            s.ell(x, y, r, r * 0.9, z=z, dz=r * 0.8, m=m, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.3 else None)

    # ---------------- STAGHORN growing out of his back (breaks the silhouette) ----------------
    for (pts, r) in [([(20, -112), (34, -134), (40, -156), (36, -170)], 5.0), ([(34, -134), (50, -144), (58, -158)], 3.4),
                     ([(26, -104), (48, -112), (60, -124)], 4.0), ([(40, -156), (48, -168)], 2.4), ([(48, -112), (58, -106)], 2.4)]:
        s.tube([(x, y, -34, r * (1 - 0.45 * i / max(1, len(pts) - 1))) for i, (x, y) in enumerate(pts)], m=STAG)
    for (x, y) in [(36, -170), (58, -158), (60, -124), (48, -168)]:
        s.ell(x, y, 2.0, 2.0, z=-28, dz=1.5, m=GLOW, uv=lambda lx, ly: (lx, ly))
    # ---------------- FAR ARM: a human arm, hand on a cutlass hilt at his hip ----------------
    s.tube([(22, -114, -16, 7.5), (32, -92, -16, 7), (24, -78, -10, 6.5)], m=COAT)
    s.ell(22, -76, 5.5, 5, z=-4, dz=4, m=SKIN)
    # ---------------- LEGS: one boot, one leg grown into coral ----------------
    s.tube([(10, -60, -6, 9), (14, -32, -6, 8.5), (14, -12, -6, 8.5)], m=COAT)
    s.tube([(14, -22, -4, 9), (14, -4, -4, 9)], m=BOOT)
    s.ell(8, -4, 12, 5, z=0, dz=6, m=BOOT)
    s.tube([(-12, -60, 10, 10), (-16, -32, 12, 10), (-18, -8, 14, 11)], m=STAG)      # the near leg is coral to the hip
    for (x0, y0, x1, y1) in [(-24, -40, -34, -52), (-14, -24, -4, -34), (-22, -14, -36, -20)]:
        s.tube([(x0, y0, 16, 3.4), (x1, y1, 18, 1.6)], m=STAG)
    s.ell(-22, -3, 14, 5, z=16, dz=6, m=STAG)                                        # spreads into the planks
    barnacles(-16, -46, 4, 6, 20)
    # ---------------- THE COAT: long navy captain's coat, torn at the hem ----------------
    s.floor = -30
    s.tube([(0, -116, 0, 19), (-1, -92, 2, 21), (-2, -64, 4, 24), (-2, -40, 4, 24)], m=COAT)
    s.floor = 0
    for k in range(7):
        x = -20 + k * 6.6 + rng.uniform(-1, 1); L = rng.uniform(6, 12)
        s.ell(x, -34 + L * 0.5, 3.6, L * 0.6, z=22 - abs(x) * 0.3, dz=3, m=COAT, clip=lambda lx, ly: (ly > 0.2) & (np.abs(lx) > (1 - ly) * 0.9))
    s.ell(-6, -100, 9, 14, z=22, dz=6, m=SHIRT, clip=lambda lx, ly: np.abs(lx) > (1 - ly) * 0.6)       # waistcoat V
    for y in (-96, -86, -76, -66):
        s.ell(-14, y, 1.8, 1.8, z=26, dz=1.5, m=BRASS)
    s.ell(-2, -64, 22, 3.4, z=24, dz=6, m=DARK, p=3)                                # sash/belt
    barnacles(4, -88, 6, 10, 26)
    # the far shoulder: a BRAIN CORAL pauldron
    s.ell(18, -118, 16, 13, z=6, dz=12, m=BRAIN)
    # ---------------- HEAD: drowned skin, grey beard, the far side grown over with coral ----------------
    hx_, hy_ = -8, -136
    s.k = 1.0
    s.ell(hx_, hy_, 12, 13, z=40, dz=10, m=SKIN)
    s.ell(hx_ - 3, hy_ + 13, 11, 13, z=46, dz=8, m=BEARD, clip=lambda lx, ly: ly < -0.45)       # long white beard
    s.ell(hx_ - 5, hy_ + 24, 6, 6, z=48, dz=5, m=BEARD)
    s.ell(hx_ - 11, hy_ + 1, 3.0, 4.2, z=50, dz=4, m=SKIN)                                    # nose
    s.ell(hx_ - 6, hy_ - 4, 7, 2.2, z=50, dz=2, m=BEARD, rot=-8)                              # brow
    s.ell(hx_ - 7, hy_ - 1, 3.2, 2.2, z=49, dz=1, m=DARK)
    s.ell(hx_ - 8, hy_ - 1, 1.6, 1.4, z=51, dz=1, m=EYE)                                      # the one living eye
    s.ell(hx_ + 6, hy_ + 1, 6, 8, z=46, dz=6, m=STAG, clip=lambda lx, ly: lx < -0.5)         # the far cheek grown over
    s.ell(hx_ + 5, hy_ + 1, 1.8, 1.8, z=54, dz=1, m=GLOW, uv=lambda lx, ly: (lx, ly))        # a polyp where the eye was
    # tricorn hat, overgrown: staghorn branches sprout from its crown
    s.ell(hx_ + 1, hy_ - 13, 12, 7, z=40, dz=8, m=HAT, clip=lambda lx, ly: ly > 0.4)
    s.poly([(hx_ - 24, hy_ - 12), (hx_ - 10, hy_ - 9), (hx_ + 4, hy_ - 7), (hx_ + 20, hy_ - 11), (hx_ + 18, hy_ - 18), (hx_ + 4, hy_ - 13), (hx_ - 12, hy_ - 15)],
           z=52, n=(-0.2, -0.6, 1), m=HAT)
    s.tube([(hx_ - 24, hy_ - 12, 54, 1.0), (hx_ - 10, hy_ - 9, 54, 1.0), (hx_ + 4, hy_ - 7, 54, 1.0), (hx_ + 20, hy_ - 11, 54, 1.0)], m=BRASS)
    for (pts, r) in [([(hx_ + 4, hy_ - 16), (hx_ + 8, hy_ - 28), (hx_ + 4, hy_ - 38)], 3.2), ([(hx_ + 7, hy_ - 25), (hx_ + 16, hy_ - 32)], 2.2),
                     ([(hx_ - 4, hy_ - 16), (hx_ - 10, hy_ - 26)], 2.4)]:
        P_ = [(x, y, 44, r * (1 - 0.5 * i / max(1, len(pts) - 1))) for i, (x, y) in enumerate(pts)]
        s.tube(P_, m=STAG)

    # ---------------- THE CORAL ARM: his near arm IS a staghorn coral club, raised across his body ----------------
    sh = (-16, -116)
    el = (-34, -100)
    trunk = [(sh[0], sh[1], 14, 9), (el[0], el[1], 36, 9), (-50, -112, 40, 8.5), (-62, -128, 42, 9)]
    s.tube(trunk, m=STAG)
    s.ell(-16, -116, 11, 9, z=16, dz=8, m=STAG)                                  # the shoulder where coat turns to coral
    # branches (antler-like) off the forearm
    for (a, b, c_, r) in [((-40, -104), (-52, -92), (-60, -90), 3.6), ((-46, -108), (-44, -128), (-50, -138), 3.2),
                           ((-30, -102), (-28, -86), (-34, -78), 3.0), ((-56, -120), (-74, -116), (-82, -108), 3.4)]:
        s.tube([(a[0], a[1], 40, r), (b[0], b[1], 42, r * 0.75), (c_[0], c_[1], 42, r * 0.45)], m=STAG)
    # the CLUB HEAD: a great brain-coral knob, with glowing polyps in its folds
    ch = (-68, -138)
    s.ell(ch[0], ch[1], 19, 18, z=44, dz=18, m=BRAIN)
    for (dx, dy, r) in [(-11, 4, 3.0), (-3, -9, 2.6), (7, -1, 3.0), (-13, -7, 2.2), (1, 10, 2.4), (-5, 2, 3.4)]:
        s.ell(ch[0] + dx, ch[1] + dy, r, r, z=62, dz=1.5, m=GLOW, uv=lambda lx, ly: (lx, ly))
    barnacles(-44, -106, 3, 5, 48)

    light = dict(x=ch[0] - 2, y=ch[1] + 6, z=70, col='#6EF0E0', power=1.4 * P['light'], reach=58, shadow=False,
                 mix=(0.0, 0.3, 0.46, 0.6), ramp=['#14403E', '#2A8C84', '#7AE8DA'], skip=[GLOW, BRAIN])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.12, ks=0.6, plight=light if P['light'] > 0.02 else None,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.6, w=1), inkThr=6)
    return img, (OX, OY), (ch[0], ch[1])


if __name__ == '__main__':
    from sheet import hero
    img, f, L = build()
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    hero(img, 3).save(os.path.join(HERE, 'out', 'madrepore-hero.png'))
    print(img.getbbox())

"""LADY MAN-O'-WAR: a navy widow fused with a Portuguese man o' war, the jelly named after the warship (part-jelly).
Run 4 of brief 267 (Opus 5.5, 2026-12-17). MOCKUP.
Moves (written first): STING LASH (a tentacle whips the captain) [swing], THE CATCH (tentacles wrap a mate and lift them into the skirt) [reach],
THE DRIFT (the float-sail inflates, she rises and drifts over the whole line, the tentacles dragging) [slam].
STORY LIGHT: the gas float, a violet SAIL on her head, glowing from inside. FOCAL GLOW: pale blue eyes in a mourning face.
GIMMICK, VENOM: every sting adds a blue mark; 3 marks = paralysed 2 s. A card POPS the float: she drops, the tentacles go slack, OPEN x2.
build(pose) -> (RGBA art-res image, feet (x, y) in it, story light (x, y) relative to the feet)."""
import sys, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from px3d import Sculpt, Mat, spline, tentacle

W, H, OX, OY = 280, 230, 150, 222


def lace(c):
    t = np.zeros(c['X'].shape, int)
    t[(np.floor(c['Y'] / 4).astype(int) % 2 == 0) & (np.floor(c['X'] / 2).astype(int) % 2 == 0)] -= 1
    return t


def build(pose=None):
    P = dict(t=0, light=1.0, lift=0)
    P.update(pose or {})
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    DRESS, SKIN, HAIR, FLOAT, CREST, BELL, TENT, BEAD, EYE, DARK, PEARL, VEIL = range(12)
    dress = Mat(['#06040A', '#0E0A16', '#181224', '#241C36', '#342A4C', '#463A62'], lit=1.0)
    skin = Mat(['#2E2030', '#4E3646', '#74525E', '#9A747C', '#BE9A9C', '#DCC0BC', '#F2E0D8'], lit=1.0, amb=0.5)
    hair = Mat(['#06040A', '#0E0A16', '#1A1426', '#28203A', '#3A3050'], lit=1.0)
    lt = P['light']

    def float_e(c):
        nz = c['nz']
        e = np.where(nz > 0.92, 4, np.where(nz > 0.75, 3, np.where(nz > 0.5, 2, np.where(nz > 0.25, 1, 0))))
        # veins along the float
        v = np.abs(np.sin(c['X'] * 0.32 + c['Y'] * 0.12)) < 0.12
        e = np.where(v & (e > 1), e - 1, e)
        return e if lt > 0.02 else np.zeros(nz.shape, int)
    FR = ['#2A1850', '#4A2C8A', '#7A52C8', '#A88CF0', '#DCCCFF'] if lt > 0.02 else ['#140C24'] * 5
    floatm = Mat(['#000000'], emis=float_e, emisRamp=FR, lit=0, rim=True)

    def crest_e(c):
        return np.where(c['nz'] > 0.6, 2, np.where(c['nz'] > 0.3, 1, 0))
    crest = Mat(['#000000'], emis=crest_e, emisRamp=['#6A1A5A', '#C0388A', '#FF7AB8'], lit=0)
    def canals(c):
        t = np.zeros(c['X'].shape, int)
        t[np.abs(np.sin((c['X'] + 2) * 0.5)) < 0.22] += 2
        return t
    bell = Mat(['#1C1238', '#2E205A', '#463480', '#6450AA', '#8672CC', '#AE9CEA'], tex=canals, lit=1.3)
    tent = Mat(['#0E0A26', '#1C1848', '#2C2A70', '#40449A', '#5A66C0', '#7E92E0'], lit=1.5)

    def bead_e(c):
        return np.full(c['X'].shape, 1)
    bead = Mat(['#000000'], emis=bead_e, emisRamp=['#000000', '#8AE8FF'], lit=0, rim=False, inkline=False)

    def eye_e(c):
        return np.full(c['X'].shape, 1)
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#000000', '#A8F0FF'], lit=0, rim=False)
    dark = Mat(['#020204', '#06060C', '#0C0C16'])
    pearl = Mat(['#3A3A48', '#6A6A7A', '#A0A0AE', '#D4D4DE', '#F4F4FA'], spec=0.7, lit=0.6)
    veil = Mat(['#06040C', '#0C0818', '#140E24', '#1E1634'], lit=0.8)
    mats = [dress, skin, hair, floatm, crest, bell, tent, bead, eye, dark, pearl, veil]
    t = P['t']
    w = lambda i, j=0, a=1.0: np.sin(t / 700.0 + i * 1.7 + j * 0.9) * a
    lift = P['lift']

    # ---------------- THE FLOAT: a violet sail-bladder rising from her head, back over her shoulders ----------------
    fx, fy = 14, -150 - lift
    # an elongated, tilted balloon with a pointed front end (the real float's shape), rising from the back of her head
    fp = spline([(fx - 38, fy + 16, -26), (fx - 22, fy + 4, -28), (fx, fy - 2, -30), (fx + 24, fy - 4, -30), (fx + 46, fy - 14, -28), (fx + 56, fy - 26, -26)], 30)
    for i, p in enumerate(fp):
        u_ = i / (len(fp) - 1)
        r = 6 + 16 * np.sin(np.pi * min(1, u_ * 1.15)) ** 0.8
        s.ell(p[0], p[1], r, r, z=p[2], dz=r, m=FLOAT)
    # the crest: a pleated sail along the top of the float, magenta
    for i, p in enumerate(fp[4:28]):
        u_ = (i + 4) / (len(fp) - 1)
        r = 6 + 16 * np.sin(np.pi * min(1, u_ * 1.15)) ** 0.8
        hgt = 4 + 8 * np.sin(np.pi * u_) + (2 if i % 3 == 0 else 0)
        s.ell(p[0], p[1] - r - hgt * 0.45, 2.3, hgt * 0.65, z=-26, dz=2, m=CREST, rot=-10)

    # ---------------- TENTACLES: long, trailing across the deck (behind, then in front) ----------------
    rng = np.random.default_rng(5)
    base_y = -58 - lift
    back = [((-4, base_y), (10, -30), (30, -8), (64, -4), (92, -10)), ((6, base_y), (26, -34), (52, -12), (84, -18), (104, -30)),
            ((-10, base_y), (-20, -30), (-34, -8), (-56, -3), (-74, -8))]
    for i, ctrl in enumerate(back):
        pts = [(x + w(i, j, 2 * j / 4), min(y + w(i + 2, j, 1.5 * j / 4), -1.5), -20) for j, (x, y) in enumerate(ctrl)]
        Q = tentacle(s, pts, 3.4, 1.2, TENT, n=40)
        for k in range(4, 38, 6):
            s.ell(Q[k][0], Q[k][1], 1.6, 1.6, z=-16, dz=1, m=BEAD)

    # ---------------- THE BELL: her skirt turns into the jelly's translucent bell ----------------
    s.tube([(-1, -86 - lift, 6, 13), (-2, -76 - lift, 8, 22), (-2, -66 - lift, 8, 29)], m=BELL)
    for k in range(10):                                                             # the bell's scalloped rim
        x = -30 + k * 6.6
        s.ell(x, -60 - lift + abs(k - 4.5) * 0.7, 4.0, 5, z=30 - abs(k - 4.5) * 2.2, dz=4, m=BELL)
    # short frilled mouth-arms hanging under the bell (pink), between the long tentacles
    for k, x in enumerate((-16, -4, 8, 18)):
        pts = [(x, -58 - lift, 26), (x - 3 + w(k, 1, 2), -44 - lift, 28), (x + 2 + w(k, 2, 2), -32 - lift, 28)]
        Q = tentacle(s, pts, 3.6, 2.0, CREST, n=16)
    # front tentacles: fall from the rim and spread across the deck toward the crew
    front = [((-20, -62), (-30, -40), (-48, -18), (-80, -6), (-110, -4), (-124, -12)),
             ((-8, -62), (-12, -36), (-24, -10), (-50, -2), (-70, -6)),
             ((6, -62), (10, -36), (6, -12), (-10, -2), (-30, -3)),
             ((18, -62), (28, -40), (42, -16), (60, -6), (70, -12)),
             ((-14, -62), (-22, -46), (-40, -40), (-62, -48), (-80, -66), (-88, -82))]     # the STING LASH, raised like a whip
    for i, ctrl in enumerate(front):
        pts = [(x + w(i + 5, j, 2 * j / 5), min(y - (lift if j == 0 else 0) + w(i + 8, j, 1.5 * j / 5), -1.5), 30 - i * 2) for j, (x, y) in enumerate(ctrl)]
        r0 = 4.0 if i == 4 else 3.4
        Q = tentacle(s, pts, r0, 1.2, TENT, n=48)
        for k in range(5, 46, 5):
            s.ell(Q[k][0], Q[k][1], 1.6 if i != 4 else 2.0, 1.6 if i != 4 else 2.0, z=34 - i * 2, dz=1, m=BEAD)

    # ---------------- THE WIDOW: mourning dress, high collar, pearls ----------------
    by = -lift
    s.tube([(0, -116 + by, 10, 10), (0, -100 + by, 12, 12), (-1, -84 + by, 12, 14)], m=DRESS)        # bodice
    s.ell(-1, -84 + by, 16, 6, z=14, dz=8, m=DRESS, p=2.4)                                            # waist
    for k in range(5):
        s.ell(-8 + k * 0.4, -112 + by + k * 3.4, 1.6, 1.5, z=24, dz=1.5, m=PEARL)                     # pearl buttons
    s.ell(-4, -122 + by, 8, 5, z=18, dz=6, m=DRESS, p=2.4)                                            # the high collar
    # far arm: hand at her waist
    s.tube([(10, -114 + by, -2, 5), (16, -98 + by, -2, 4.6), (8, -86 + by, 4, 4)], m=DRESS)
    # near arm: raised, conducting the lash; the sleeve ends in tentacle fingers
    s.tube([(-8, -114 + by, 22, 5.2), (-24, -112 + by, 26, 4.6), (-36, -124 + by, 28, 4.2)], m=DRESS)
    for k, (ex, ey) in enumerate([(-10, -10), (-14, -2), (-12, 6), (-6, -14)]):
        tentacle(s, [(-37, -126 + by, 30), (-42 + ex * 0.4, -126 + by + ey * 0.4, 30), (-37 + ex, -126 + by + ey, 30)], 2.0, 0.9, SKIN)
    # head
    hx_, hy_ = -6, -133 + by
    s.ell(hx_, hy_, 9, 11, z=22, dz=8, m=SKIN)
    s.ell(hx_ - 4, hy_ + 6, 5, 4, z=24, dz=4, m=SKIN)   # chin
    s.ell(hx_ - 8, hy_ + 1, 2.2, 3.2, z=28, dz=3, m=SKIN)                       # nose
    s.ell(hx_ - 7, hy_ + 6, 2.0, 0.6, z=28, dz=1, m=DARK)                       # mouth
    s.ell(hx_ - 4, hy_ - 1, 3.2, 2.0, z=27, dz=1, m=DARK)
    s.ell(hx_ - 5, hy_ - 1, 1.8, 1.4, z=29, dz=1, m=EYE)                         # pale blue eye
    s.ell(hx_ - 4, hy_ - 4, 4, 0.9, z=29, dz=1, m=HAIR, rot=-8)                 # a thin dark brow
    s.ell(hx_ - 7, hy_ + 6, 2.2, 1.0, z=29, dz=1, m=CREST)                      # violet lips
    s.ell(hx_ + 3, hy_ - 5, 9, 9, z=18, dz=8, m=HAIR, clip=lambda lx, ly: (lx < -0.1) & (ly > -0.55))  # dark hair, parted, swept back
    s.ell(hx_ + 9, hy_ - 2, 5, 5, z=16, dz=4, m=HAIR)                           # the bun
    # the black mourning veil from the crown, falling down her back
    s.poly([(hx_ - 4, hy_ - 10), (hx_ + 12, hy_ - 8), (hx_ + 22, hy_ + 24), (hx_ + 14, hy_ + 30), (hx_ + 6, hy_ + 6)], z=6, n=(0.3, -0.2, 1), m=VEIL)

    light = dict(x=fx - 10, y=fy + 10, z=10, col='#B890FF', power=1.7 * lt, reach=70, shadow=False,
                 mix=(0.0, 0.3, 0.46, 0.62), ramp=['#2E2050', '#6A50B0', '#B89CF0'], skip=[FLOAT, CREST])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.12, ks=0.6, plight=light if lt > 0.02 else None,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.6, w=1), inkThr=6)
    return img, (OX, OY), (fx, fy)


if __name__ == '__main__':
    from sheet import hero
    img, f, L = build()
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    hero(img, 3).save(os.path.join(HERE, 'out', 'manowar-hero.png'))
    print(img.getbbox())

"""BALLAST: a giant convict off a prison hulk, still chained to the anchor they sank him with (fully human).
Run 4 of brief 267 (Opus 5.5, 2026-12-17). MOCKUP. Built the Bishop way (../px3d.py sculpt, one story light, sky rim).
Moves (written first): SWEEP (anchor flat through the line), DROP (overhead, the anchor bites into our deck), HAUL (thrown past the captain,
hooks a mate, dragged back through). STORY LIGHT: the red-hot anchor (dragged up the hull), lighting him from below.
FOCAL GLOW: his eyes catching the glow under a heavy brow.
build(pose) -> (RGBA art-res image, feet (x, y) in it, story light (x, y) relative to the feet, art px)."""
import sys, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from px3d import Sculpt, Mat, spline, chain, rope, twist

K = 1.0
W, H, OX, OY = 250, 200, 140, 192


def rot(p, c, a):
    r = np.radians(a); ca, sa = np.cos(r), np.sin(r)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * ca - y * sa, c[1] + x * sa + y * ca)


def stripes(c):   # convict stripes across the trousers
    t = np.zeros(c['Y'].shape, int)
    t[(np.floor((c['Y'] + 0.4 * c['X'] * 0) / 5).astype(int) % 2) == 0] -= 3
    return t


def knit(c):
    t = np.zeros(c['Y'].shape, int)
    t[(np.floor(c['Y'] / 2).astype(int) % 2) == 0] -= 1
    return t


def build(pose=None):
    P = dict(t=0, light=1.0)
    P.update(pose or {})
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = K
    SKIN, STRIPE, SHIRT, IRON, HOT, BEARD, CAP, EYE, BELT, DARK, ROPE, PAINT = range(12)
    skin = Mat(['#1E0E0A', '#3A1E14', '#5C3020', '#82482E', '#A86640', '#CC8A5A', '#E8B080'], lit=1.4)
    stripe = Mat(['#14121A', '#2A2630', '#4A4448', '#6E6658', '#988C72', '#BEB08C', '#DCD0A8'], tex=stripes, lit=1.0)
    shirt = Mat(['#0E1014', '#1A1E24', '#283038', '#3A4450', '#505C68'], lit=0.9)
    iron = Mat(['#08080A', '#141416', '#24242A', '#3A3A42', '#565660', '#7A7A86'], spec=0.5, hi='#B8B8C4', lit=1.3)

    # the anchor's iron, hotter toward the crown and flukes (emissive by distance to the crown)
    CROWN = [0, 0]
    HOTR = ['#5A140A', '#A8280E', '#E85A18', '#FFA040', '#FFE6A0']

    def hot_e(c):
        d = np.hypot(c['X'] - CROWN[0], c['Y'] - CROWN[1])
        e = np.full(d.shape, -1)
        e = np.where(d < 58, 0, e); e = np.where(d < 44, 1, e); e = np.where(d < 30, 2, e)
        e = np.where((d < 16), 3, e)
        e = np.where((d < 16) & (c['nz'] > 0.85), 4, e)
        return e if P['light'] > 0.02 else np.full(d.shape, -1)
    hot = Mat(['#08080A', '#141416', '#24242A', '#3A3A42', '#565660', '#7A7A86'], emis=hot_e, emisRamp=HOTR, spec=0.5, lit=1.0)
    beard = Mat(['#060608', '#0E0E12', '#1A181C', '#2A2628', '#3C3634'], lit=1.0)
    cap = Mat(['#0A0C14', '#141A28', '#202A40', '#2E3C58', '#405272'], tex=knit, lit=1.0)

    def eye_e(c):
        return np.where(c['nz'] > -2, 2, 0)
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#401008', '#FF8A3A', '#FFE0A0'], lit=0, rim=False)
    belt = Mat(['#120A06', '#24140C', '#3C2414', '#583820', '#76502E'], lit=1.0)
    dark = Mat(['#040406', '#0A0A0E', '#121218'])
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    paint = Mat(['#4A4436', '#7A7058', '#A89C7A', '#CEC29C'], lit=1.0, inkline=False)
    mats = [skin, stripe, shirt, iron, hot, beard, cap, eye, belt, dark, ropem, paint]

    # ---------------- FAR ARM (behind), fist with a loop of chain ----------------
    s.tube([(30, -122, -22, 12), (46, -100, -22, 10.5), (44, -80, -20, 11)], m=SKIN)
    s.ell(44, -72, 10, 10, z=-14, dz=8, m=SKIN)
    s.ell(44, -86, 10, 3.5, z=-10, dz=4, m=IRON, p=3)             # iron cuff on the far wrist
    # ---------------- FAR LEG ----------------
    s.tube([(14, -64, -10, 13), (22, -34, -10, 11), (22, -12, -10, 9.5)], m=STRIPE)
    s.ell(22, -10, 9.5, 3.5, z=-6, dz=4, m=IRON, p=3)               # (no shackle on this leg: the rope binding)
    s.ell(28, -4, 12, 5, z=-6, dz=6, m=SKIN)                        # bare foot
    # ---------------- NEAR LEG with the SHACKLE ----------------
    s.tube([(-14, -64, 14, 13.5), (-22, -34, 16, 11.5), (-24, -12, 16, 10)], m=STRIPE)
    s.ell(-30, -4, 12.5, 5, z=18, dz=6, m=SKIN)
    s.ell(-24, -12, 11, 4.2, z=22, dz=5, m=IRON, p=3)               # the ankle shackle
    # ---------------- TORSO: a vast V-shaped chest in a torn undershirt ----------------
    s.ell(2, -80, 30, 15, z=6, dz=18, m=SHIRT)                       # belly
    s.ell(0, -110, 40, 27, z=8, dz=24, m=SHIRT, p=2.3)               # chest
    s.ell(-10, -114, 11, 15, z=30, dz=6, m=SKIN, clip=lambda lx, ly: np.abs(lx) > (1 - ly) * 0.55)   # the torn V at the neck
    s.ell(-30, -122, 15, 13, z=14, dz=12, m=SKIN)                    # near shoulder (bare)
    s.ell(30, -122, 14, 12, z=-2, dz=12, m=SKIN)                     # far shoulder
    rope(s, [(-30, -70, 28), (-8, -66, 30), (14, -68, 26), (30, -72, 18)], 2.4, ROPE)
    # ---------------- NECK + IRON COLLAR with a broken chain ----------------
    s.ell(-8, -134, 11, 8, z=20, dz=10, m=SKIN)
    s.ell(-8, -134, 14, 5, z=26, dz=8, m=IRON, p=3)
    chain(s, (-16, -130), (-24, -112), IRON, link=3.6, z=36)
    # ---------------- HEAD: knit cap, square beard, heavy brow, one ear ----------------
    hx_, hy_ = -11, -151
    s.ell(hx_, hy_, 13, 14, z=24, dz=12, m=SKIN)
    s.ell(hx_ - 3, hy_ + 10, 11, 7, z=28, dz=8, m=BEARD, p=2.4, clip=lambda lx, ly: ly < -0.2)    # short black beard on the jaw
    s.ell(hx_ - 11, hy_ + 2, 3.2, 4, z=36, dz=4, m=SKIN)                        # nose (small: a man, not a muzzle)
    s.ell(hx_ - 10, hy_ + 7, 3.4, 1.2, z=38, dz=2, m=DARK)                      # mouth line
    s.ell(hx_ - 6, hy_ - 4, 10, 2.6, z=34, dz=3, m=BEARD, rot=-6, p=2.6)        # the heavy brow (black)
    s.ell(hx_ - 8, hy_ - 1, 3.6, 2.0, z=33, dz=1, m=DARK)                       # the eye socket in shadow
    s.ell(hx_ - 9, hy_ - 1, 1.8, 1.3, z=35, dz=1, m=EYE)                        # the eye (catches the glow)
    s.ell(hx_ + 1, hy_ - 10, 14, 8, z=22, dz=10, m=CAP, clip=lambda lx, ly: ly > 0.45)   # knit watch cap
    s.ell(hx_ + 1, hy_ - 5, 14.5, 3, z=28, dz=5, m=CAP, p=3)                    # cap's rolled edge
    s.ell(hx_ + 7, hy_ + 1, 3, 4, z=30, dz=3, m=SKIN)                           # ear
    # the convict's BROAD ARROW painted on the shirt (cream)
    for (x0, y0, x1, y1) in [(6, -86, 6, -114), (6, -114, -4, -100), (6, -114, 16, -100)]:
        s.tube([(x0, y0, 36, 2.0), (x1, y1, 36, 2.0)], m=PAINT)

    # ---------------- NEAR ARM gripping the anchor ring ----------------
    hand = (-48, -90)
    s.tube([(-30, -122, 30, 12.5), (-46, -106, 36, 11), (hand[0] + 2, hand[1] + 4, 40, 11.5)], m=SKIN)
    s.ell(-42, -106, 9.5, 3.8, z=44, dz=4, m=IRON, p=3, rot=70)       # iron cuff on the near wrist side

    # ---------------- THE ANCHOR (icon-shaped so it reads at once), hanging from his fist ----------------
    A = 28                     # degrees: the shank leans down-left from the hand
    ring = (hand[0], hand[1] + 2)
    def R(x, y): return rot((ring[0] + x, ring[1] + y), ring, A)
    L = 90
    cr = R(0, L)
    CROWN[0], CROWN[1] = cr
    # shank
    p0, p1 = R(0, 8), R(0, L - 2)
    s.tube([(p0[0], p0[1], 46, 5.2), (p1[0], p1[1], 46, 6.4)], m=HOT)
    # stock (crossbar) near the top, with ball ends
    a0, a1 = R(-24, 16), R(24, 16)
    s.tube([(a0[0], a0[1], 50, 3.2), (a1[0], a1[1], 50, 3.2)], m=IRON)
    for q in (a0, a1):
        s.ell(q[0], q[1], 4, 4, z=50, dz=3, m=IRON)
    # ring through the fist
    s.ell(ring[0], ring[1], 6.5, 6.5, z=44, dz=2.5, m=IRON, clip=lambda lx, ly: (lx * lx + ly * ly) < 0.3)
    # arms of the anchor: curved up to each side from the crown
    for sg in (1, -1):
        pts = [R(0, L), R(sg * 17, L - 2), R(sg * 30, L - 11), R(sg * 37, L - 25)]
        P_ = spline([(x, y, 46) for x, y in pts], 14)
        s.tube([(p[0], p[1], 46, 4.6 - 0.12 * i) for i, p in enumerate(P_)], m=HOT)
        # the fluke: a spade at the arm's tip
        tip = R(sg * 40, L - 34); b1 = R(sg * 26, L - 17); b2 = R(sg * 44, L - 12)
        s.poly([tip, b1, R(sg * 37, L - 19), b2], z=49, n=(0, -0.3, 1), m=HOT)
    s.ell(cr[0], cr[1], 7.5, 7, z=48, dz=4, m=HOT)                   # crown
    # fist over the ring (in front)
    s.ell(hand[0], hand[1], 9.5, 9, z=52, dz=7, m=SKIN)
    for k in range(3):
        s.ell(hand[0] - 7, hand[1] - 5 + k * 4.5, 3, 2.2, z=58, dz=2, m=SKIN)       # knuckles
    # the CHAIN from the anchor's ring down to his ankle shackle, sagging on the deck
    cp = spline([(ring[0] - 4, ring[1] + 8, 52), (-58, -54, 52), (-62, -4, 30), (-44, -3, 26), (-30, -10, 26)], 24)
    for i in range(len(cp) - 1):
        chain(s, (cp[i][0], cp[i][1]), (cp[i + 1][0], cp[i + 1][1]), IRON, link=3.4, z=cp[i][2])

    light = dict(x=cr[0], y=cr[1] - 4, z=60, col='#FF7A30', power=2.1 * P['light'], reach=62, shadow=False,
                 mix=(0.0, 0.34, 0.52, 0.68), ramp=['#5A2010', '#B84A1E', '#FF9A48'], skip=[HOT, IRON])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.12, ks=0.6, plight=light if P['light'] > 0.02 else None,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.6, w=1), inkThr=6)
    return img, (OX, OY), (cr[0] * K, cr[1] * K)


if __name__ == '__main__':
    sys.path.insert(1, os.path.dirname(HERE))
    from sheet import hero
    img, f, L = build()
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    hero(img, 3).save(os.path.join(HERE, 'out', 'ballast-hero.png'))
    print(img.getbbox())

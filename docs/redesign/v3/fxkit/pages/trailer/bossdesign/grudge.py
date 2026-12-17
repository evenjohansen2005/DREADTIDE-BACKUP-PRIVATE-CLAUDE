"""OLD GRUDGE, THE HARPOONED: a whale that walked out of the sea to settle a debt (deck boss design, Opus 5.5, 2026-12-16).
Faces LEFT (toward the crew). Knuckle-walks; a back full of the harpoons of every ship that tried."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

W, H, OX, OY = 350, 250, 160, 240
K = 0.85                    # final scale: inside the 120-170 art px band (crew = 58)
WX, WY = 18, -98            # the wound (story light)
LIGHT = dict(x=WX - 2, y=WY, z=56, col='#8FD8FF', power=1.25, reach=26, mix=(0.0, 0.42, 0.6, 0.8),
             ramp=['#1C3448', '#3E7AA0', '#9AD8F4'], skip=[])


def scars(seed):
    rng = np.random.default_rng(seed)
    return [(rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(0.3, 0.9), rng.uniform(-0.6, 0.6)) for _ in range(9)]


def skin_tex(c):
    """wrinkles: long horizontal creases (sperm-whale skin), by part-local v."""
    v = c['V']; u = c['U']
    w = np.sin(v * 0.9 + np.sin(u * 0.12) * 1.5)
    t = np.zeros(v.shape, int)
    t[w > 0.93] -= 1
    return t


def build():
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = K
    def zat(x, y):
        i, j = int(y * K + OY), int(x * K + OX)
        return (s.Z[i, j] / K) if s.M[i, j] >= 0 else 0
    SKIN, BELLY, SCAR, TOOTH, EYE, WOUND, WOOD, IRONM, ROPE, BARN, DARK, KELP, BLIND, RAG, GUM = range(15)
    skin = Mat(['#0E0E14', '#171820', '#22242E', '#30333F', '#434754', '#5C606C', '#7C7E86'], tex=skin_tex)
    belly = Mat(['#2A2628', '#423C3E', '#5E5656', '#7E7470', '#A0948C', '#C2B6AA'])
    scar = Mat(['#4E4448', '#706264', '#968884', '#BCAEA4', '#DCD0C2'])
    tooth = Mat(['#3A3228', '#625646', '#8E806A', '#BCB09A', '#E8E0CC'])

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.35, 3, np.where(r < 0.62, 2, np.where(r < 0.85, 1, 0)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#300808', '#A01810', '#FF4A22', '#FFC09A'], lit=0, rim=False)

    def wound_e(c):
        r = np.hypot(c['U'] * 0.9, c['V'] * 1.6)
        return np.where(r < 0.3, 3, np.where(r < 0.55, 2, np.where(r < 0.8, 1, 0)))
    wound = Mat(['#000000'], emis=wound_e, emisRamp=['#0E2234', '#2E78A8', '#8ED8FF', '#EAFAFF'], lit=0, rim=False)
    wood = Mat(['#1A0E08', '#2E1A0E', '#482A16', '#664020', '#86582C'])
    ironm = Mat(['#0A0C12', '#161A24', '#262C3A', '#3C4456', '#5E6880'], spec=0.6)
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8', '#D2CCC8'])
    dark = Mat(['#030304', '#08070A', '#0E0C10'])
    kelp = Mat(['#081610', '#10241A', '#1A3626', '#284C34', '#3A6444'])
    blind = Mat(['#3C3A44', '#6A6874', '#9C9AA4', '#C8C6CC'])
    rag = Mat(['#2A0E10', '#4A1618', '#6E2222', '#943430', '#B84A40'])
    gum = Mat(['#14060A', '#2A0C12', '#46141C', '#62202A'])
    mats = [skin, belly, scar, tooth, eye, wound, wood, ironm, ropem, barn, dark, kelp, blind, rag, gum]

    # v3: REARING. The front half lifts off the deck, the jaw drops open, one flipper-claw reaches for the crew.
    # ---------------- FAR LIMBS (behind) ----------------
    s.tube([(60, -54, -26, 15), (70, -26, -26, 13), (72, -8, -26, 12)], m=SKIN)        # far hind leg
    s.ell(74, -6, 15, 8, z=-22, dz=8, m=SKIN)
    s.tube([(-6, -116, -30, 11), (-34, -92, -30, 10), (-50, -72, -30, 10)], m=SKIN)    # far front arm (reaching too)
    s.ell(-54, -68, 11, 8, z=-26, dz=6, m=SKIN)
    # ---------------- TAIL on the deck, curling up into a raised fluke ----------------
    tentacle(s, [(62, -60, -10), (96, -30, -12), (126, -14, -14), (150, -22, -14), (158, -48, -14), (152, -70, -14)], 20, 6, SKIN)
    s.face([(152, -70), (128, -88), (134, -94), (150, -84), (156, -80)], n=(-0.3, -0.5, 0.8), z=-8, m=SKIN)
    s.face([(152, -70), (172, -94), (166, -98), (156, -84), (150, -80)], n=(0.4, -0.4, 0.8), z=-8, m=SKIN)
    for (x0, y0, x1, y1) in [(120, -18, 134, -26), (104, -26, 116, -18), (150, -36, 154, -50)]:
        s.tube([(x0, y0, 12, 1.1), (x1, y1, 12, 1.1)], m=SCAR, dzk=0.2)
    # ---------------- THE BODY: tilted up, chest high ----------------
    s.ell(22, -86, 58, 46, z=0, dz=46, rot=-30, m=SKIN)
    s.ell(-2, -82, 40, 26, z=20, dz=26, rot=-48, m=BELLY, clip=lambda lx, ly: ly < -0.15)     # pale throat pleats
    for k in range(6):
        s.ell(-6 + k * 2.6, -86 + k * 4.4, 34 - k * 3, 0.9, z=44 - k, dz=1, rot=-48, m=DARK)
    # ---------------- NEAR HIND LEG (crouched, carrying it all) ----------------
    s.tube([(44, -60, 26, 19), (58, -36, 30, 16), (52, -8, 32, 14)], m=SKIN)
    s.ell(48, -6, 19, 8, z=36, dz=8, m=SKIN)
    for k in range(3):
        s.ell(34 + k * 7, -3, 3, 2.4, z=44, dz=2, m=TOOTH)

    # ---------------- HEAD: the great block, raised, jaw hanging open ----------------
    hx_, hy_ = -46, -140
    s.ell(hx_, hy_, 42, 29, z=24, dz=32, rot=-14, m=SKIN, p=2.8)
    s.ell(-50, -114, 34, 10, z=34, dz=4, rot=-4, m=GUM)                                    # inside of the mouth
    s.ell(-46, -113, 26, 4, z=35, dz=1, rot=-4, m=DARK)
    s.tube([(-14, -122, 44, 6.5), (-46, -104, 48, 6), (-76, -94, 50, 5.2), (-94, -92, 50, 4)], m=BELLY)   # lower jaw, dropped
    for k in range(11):
        x = -22 - k * 6.8
        y = -114 + k * 1.95
        s.tube([(x, y, 56, 1.9), (x - 0.8, y - 7, 56, 0.6)], m=TOOTH)
    for k in range(6):                                                                     # upper teeth sockets
        s.ell(-34 - k * 8, -123 + k * 1.2, 2.2, 1.4, z=40, dz=1, m=DARK)
    s.ell(-24, -134, 9, 8, z=56, dz=4, m=SKIN)                                             # the burning eye
    s.ell(-24, -134, 6.0, 5.4, z=60, dz=2, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(-36, -138), (-12, -146), (-12, -141), (-34, -134)], n=(-0.2, -0.8, 0.6), z=62, m=SKIN)
    s.ell(-70, -134, 4.2, 3.8, z=58, dz=2, m=BLIND)                                        # the milky eye an old harpoon took
    s.tube([(-78, -150, 62, 1.2), (-70, -136, 62, 1.4), (-64, -124, 62, 1.0)], m=SCAR, dzk=0.2)   # ...and its scar
    for (x0, y0, x1, y1) in [(-80, -160, -56, -166), (-86, -146, -70, -150), (-40, -158, -22, -162), (-60, -152, -44, -156)]:
        s.tube([(x0, y0, 62, 1.2), ((x0 + x1) / 2, (y0 + y1) / 2 - 2, 62, 1.4), (x1, y1, 62, 1.0)], m=SCAR, dzk=0.2)
    for (rx_, ry_, rr) in [(-74, -156, 4.5), (-60, -162, 3.6), (-86, -142, 3.2), (-2, -128, 4.0), (16, -122, 3.4), (40, -112, 4.2), (50, -98, 3.0), (60, -80, 3.6)]:
        z0 = zat(rx_, ry_) + 1
        s.ell(rx_, ry_, rr, rr, z=z0, dz=1, m=SCAR, clip=lambda lx, ly: (lx * lx + ly * ly) < 0.4)   # squid-sucker ring scars

    # ---------------- NEAR FRONT ARM: a long flipper with the bones showing as claws ----------------
    s.tube([(-2, -100, 50, 15), (-22, -86, 56, 13)], m=SKIN)
    s.ell(-46, -72, 30, 10, z=58, dz=9, rot=32, m=SKIN, p=2.3)                         # the flipper blade
    for k in range(3):                                                                   # finger ridges
        s.tube([(-30 - k * 2, -84 + k * 5, 66, 1.4), (-62 - k * 3, -62 + k * 6, 66, 1.0)], m=DARK, dzk=0.1)
    for k in range(4):                                                                   # bone claws out of the flipper's edge
        x0, y0 = -66 - k * 1.5 + k * 3, -58 + k * 4.6
        s.tube([(x0, y0, 64, 2.6), (x0 - 10, y0 + 6, 64, 1.5), (x0 - 14, y0 + 13, 64, 0.6)], m=TOOTH)
    s.tube([(-6, -96, 66, 1.1), (-24, -84, 68, 1.3), (-44, -72, 68, 1.0)], m=SCAR, dzk=0.2)
    # ---------------- THE WOUND (story light): a gash with a bomb-lance still in it ----------------
    s.ell(WX, WY, 14, 6.5, z=50, dz=3, rot=-30, m=WOUND, uv=lambda lx, ly: (lx, ly))
    s.ell(WX, WY, 17, 9, z=48, dz=3, rot=-30, m=SCAR, clip=lambda lx, ly: (lx * lx + ly * ly) < 0.6)
    s.tube([(WX + 6, WY - 4, 56, 2.2), (WX + 30, WY - 28, 60, 2.0)], m=IRONM)
    s.ell(WX + 6, WY - 4, 4.5, 3, z=58, dz=3, rot=-45, m=IRONM)

    # ---------------- HARPOONS along the raised back ----------------
    rng = np.random.default_rng(11)
    harps = [(-28, -164, -30, 1), (-6, -152, -18, 0), (10, -136, -6, 1), (26, -124, 6, 2), (40, -112, 14, 1), (54, -98, 24, 0),
             (66, -82, 36, 1), (-16, -160, -24, 0)]
    for i, (x, y, lean, kind) in enumerate(harps):
        ang = np.radians(-90 + lean + 26)
        L = 32 + rng.uniform(-6, 10)
        ex, ey = x + np.cos(ang) * L, y + np.sin(ang) * L
        z = 10 + i
        if kind == 2:
            s.tube([(x, y + 4, z, 2.0), (ex * 0.5 + x * 0.5, ey * 0.5 + y * 0.5, z, 1.8)], m=IRONM)
            continue
        s.tube([(x, y + 4, z, 2.2), (ex, ey, z, 1.9)], m=WOOD)
        if i in (1, 5):
            s.face([(ex, ey + 2), (ex + 14, ey + 4), (ex + 9, ey + 7), (ex + 13, ey + 11), (ex, ey + 10)], n=(0.1, -0.2, 0.95), z=z + 4, m=RAG)
        s.ell(x, y + 2, 3.6, 2.4, z=z + 2, dz=2, rot=np.degrees(ang), m=IRONM)
        if kind == 1:
            rope(s, [(ex * 0.3 + x * 0.7, ey * 0.3 + y * 0.7, z + 3), (x + 18 + i * 2, y + 30, z + 30),
                     (x + 22 + i * 3, y + 70, z + 34), (x + 26 + i * 2, -4, z + 36)], 1.4, ROPE)
    # kelp + barnacle crusts
    for (cx, cy, n, sp) in [(-70, -164, 9, 12), (4, -130, 7, 12), (44, -96, 7, 12), (48, -14, 5, 8), (60, -40, 4, 6), (-46, -58, 3, 6)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.6, sp * 0.6); r = rng.uniform(1.6, 3.6)
            i, j = int(y * K + OY), int(x * K + OX)
            if s.M[i, j] < 0:
                continue
            s.ell(x, y, r, r * 0.9, z=zat(x, y) + 0.5, dz=r * 0.8, m=BARN,
                  clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)
    for (x0, y0, L) in [(-80, -112, 10), (-60, -108, 14), (30, -48, 14), (10, -60, 10)]:
        z0 = zat(x0, y0) + 2
        s.tube([(x0 + np.sin(k * 0.8) * 1.4, y0 + k * 2, z0, 1.4 - k * 0.05) for k in range(int(L / 2))], m=KELP)

    LIGHT['skip'] = [WOUND, SCAR, IRONM]
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.6, plight=LIGHT,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    L2 = dict(LIGHT); L2['x'] = LIGHT['x'] * K; L2['y'] = LIGHT['y'] * K
    return img, (OX, OY), L2


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    os.makedirs(out, exist_ok=True)
    img.save(os.path.join(out, 'grudge-art.png'))
    hero(img, 3).save(os.path.join(out, 'grudge-hero.png'))

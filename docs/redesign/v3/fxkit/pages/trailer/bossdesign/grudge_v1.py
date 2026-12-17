"""OLD GRUDGE, THE HARPOONED: a whale that walked out of the sea to settle a debt (deck boss design, Opus 5.5, 2026-12-16).
Faces LEFT (toward the crew). Knuckle-walks; a back full of the harpoons of every ship that tried."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

W, H, OX, OY = 280, 220, 150, 210
WX, WY = 12, -74            # the wound (story light)
LIGHT = dict(x=WX - 4, y=WY + 2, z=70, col='#8FD8FF', power=1.7, reach=36, mix=(0.0, 0.42, 0.6, 0.8),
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
    SKIN, BELLY, SCAR, TOOTH, EYE, WOUND, WOOD, IRONM, ROPE, BARN, DARK, KELP, BLIND = range(13)
    skin = Mat(['#0C0A0E', '#151116', '#201A20', '#2E252C', '#40343A', '#58484C', '#76625E'], tex=skin_tex)
    belly = Mat(['#18141A', '#28222A', '#3A3238', '#524648', '#6E5E5C', '#907C74'])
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
    mats = [skin, belly, scar, tooth, eye, wound, wood, ironm, ropem, barn, dark, kelp, blind]

    # ---------------- FAR LIMBS (behind) ----------------
    s.tube([(-50, -60, -30, 12), (-66, -30, -30, 11), (-70, -8, -30, 12)], m=SKIN)      # far front arm
    s.ell(-72, -6, 15, 8, z=-26, dz=8, m=SKIN)
    s.tube([(66, -54, -26, 15), (74, -24, -26, 13), (76, -8, -26, 12)], m=SKIN)        # far hind leg
    s.ell(78, -6, 15, 8, z=-22, dz=8, m=SKIN)
    # ---------------- TAIL + FLUKE curling up behind ----------------
    s.tube([(70, -70, -10, 22), (100, -56, -14, 15), (118, -36, -16, 10), (126, -18, -16, 7)], m=SKIN)
    s.face([(124, -20), (112, -50), (126, -36), (140, -64), (134, -26), (130, -12)], n=(0.4, -0.3, 0.85), z=-6, m=SKIN)
    s.face([(126, -16), (148, -30), (140, -12), (128, -8)], n=(0.3, 0.2, 0.9), z=-4, m=SKIN)

    # ---------------- THE BODY: a hunched mountain of whale ----------------
    s.ell(22, -86, 62, 50, z=0, dz=48, rot=-8, m=SKIN)
    s.ell(4, -52, 46, 22, z=14, dz=30, rot=-4, m=BELLY, clip=lambda lx, ly: ly < -0.2)     # throat pleats / belly
    for k in range(5):
        s.ell(2 - k * 2, -52 + k * 4.5, 42 - k * 3, 1.0, z=40 - k, dz=1, rot=-4, m=DARK)
    # ---------------- NEAR HIND LEG ----------------
    s.tube([(48, -58, 26, 18), (56, -30, 30, 15), (54, -8, 32, 14)], m=SKIN)
    s.ell(52, -6, 18, 8, z=36, dz=8, m=SKIN)
    for k in range(3):
        s.ell(40 + k * 7, -3, 3, 2.4, z=44, dz=2, m=TOOTH)                               # claws

    # ---------------- HEAD: the great block of a sperm whale ----------------
    hx_, hy_ = -62, -84
    s.ell(hx_, hy_, 44, 32, z=24, dz=34, rot=8, m=SKIN, p=2.8)
    # lower jaw: long and narrow, hanging open, teeth up
    s.tube([(-28, -52, 44, 6), (-60, -46, 48, 5.5), (-92, -44, 50, 4.6), (-104, -46, 50, 3.6)], m=BELLY)
    s.ell(-60, -56, 34, 4, z=40, dz=2, rot=4, m=DARK)                                     # the mouth's dark gap
    for k in range(11):
        x = -34 - k * 6.4
        y = -50 - (0.25 if k % 2 else 0)
        s.tube([(x, y, 56, 1.9), (x - 0.5, y - 6, 56, 0.6)], m=TOOTH)
    # eyes: one burning, one milky (an old harpoon took it)
    s.ell(-36, -78, 7, 6, z=56, dz=4, m=SKIN)
    s.ell(-36, -78, 4.6, 4.2, z=60, dz=2, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(-46, -82), (-26, -88), (-26, -84), (-44, -78)], n=(-0.2, -0.8, 0.6), z=62, m=SKIN)   # the brow
    # scars on the head (pale)
    for (x0, y0, x1, y1) in [(-96, -98, -70, -108), (-84, -88, -60, -100), (-72, -70, -50, -76), (-100, -76, -88, -66)]:
        s.tube([(x0, y0, 62, 1.2), ((x0 + x1) / 2, (y0 + y1) / 2 - 2, 62, 1.4), (x1, y1, 62, 1.0)], m=SCAR, dzk=0.2)

    # ---------------- NEAR FRONT ARM: a knuckle-walking flipper-fist ----------------
    s.tube([(-20, -70, 50, 15), (-30, -40, 56, 13), (-34, -12, 58, 13)], m=SKIN)
    s.ell(-36, -8, 18, 9, z=62, dz=9, m=SKIN)
    for k in range(4):
        s.ell(-48 + k * 7, -5, 3.4, 3, z=70, dz=3, m=SKIN)
    s.tube([(-20, -64, 66, 1.1), (-30, -46, 68, 1.3), (-32, -30, 68, 1.0)], m=SCAR, dzk=0.2)

    # ---------------- THE WOUND (story light): a gash with a bomb-lance still in it ----------------
    s.ell(WX, WY, 13, 6, z=46, dz=3, rot=-24, m=WOUND, uv=lambda lx, ly: (lx, ly))
    s.ell(WX, WY, 15, 8, z=44, dz=3, rot=-24, m=SCAR, clip=lambda lx, ly: (lx * lx + ly * ly) < 0.6)
    s.tube([(WX - 2, WY + 1, 60, 2.2), (WX - 30, WY + 18, 70, 2.0)], m=IRONM)              # the bomb-lance shaft
    s.ell(WX - 31, WY + 19, 4, 3.4, z=72, dz=3, m=IRONM)

    # ---------------- HARPOONS in the back: every ship that tried ----------------
    rng = np.random.default_rng(11)
    harps = [(-10, -124, -18, 1), (6, -132, -8, 1), (22, -134, 4, 0), (40, -128, 14, 1), (54, -118, 24, 0), (66, -102, 34, 1),
             (-24, -112, -32, 0), (30, -136, -2, 2)]
    for i, (x, y, lean, kind) in enumerate(harps):
        ang = np.radians(-90 + lean)
        L = 34 + rng.uniform(-6, 10)
        ex, ey = x + np.cos(ang) * L, y + np.sin(ang) * L
        z = 10 + i
        if kind == 2:   # a broken lance (iron)
            s.tube([(x, y + 4, z, 2.0), (ex * 0.5 + x * 0.5, ey * 0.5 + y * 0.5, z, 1.8)], m=IRONM)
            continue
        s.tube([(x, y + 4, z, 1.8), (ex, ey, z, 1.6)], m=WOOD)
        s.ell(x, y + 2, 3.6, 2.4, z=z + 2, dz=2, rot=np.degrees(ang), m=IRONM)                 # the iron socket at the skin
        if kind == 1:   # a rope trailing down from the shaft
            P = rope(s, [(ex * 0.3 + x * 0.7, ey * 0.3 + y * 0.7, z + 3), (x + 14 + i * 2, y + 30, z + 30),
                         (x + 10 + i * 3, y + 70, z + 34), (x + 4 + i * 4, -6, z + 36)], 1.4, ROPE)
    # kelp + barnacle crusts
    for (cx, cy, n, sp) in [(-80, -104, 9, 14), (-10, -110, 7, 14), (40, -96, 7, 12), (-36, -12, 5, 8), (54, -14, 4, 6), (-64, -64, 4, 8)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.6, sp * 0.6); r = rng.uniform(1.6, 3.6)
            i, j = int(y + OY), int(x + OX)
            if s.M[i, j] < 0:
                continue
            s.ell(x, y, r, r * 0.9, z=s.Z[i, j] + 0.5, dz=r * 0.8, m=BARN,
                  clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)
    for (x0, y0, L) in [(-96, -60, 12), (-70, -58, 16), (30, -42, 14), (6, -40, 10)]:
        i, j = int(y0 + OY), int(x0 + OX)
        z0 = (s.Z[i, j] if s.M[i, j] >= 0 else 0) + 2
        s.tube([(x0 + np.sin(k * 0.8) * 1.4, y0 + k * 2, z0, 1.4 - k * 0.05) for k in range(int(L / 2))], m=KELP)

    LIGHT['skip'] = [WOUND, SCAR, IRONM]
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.6, plight=LIGHT,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), LIGHT


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    os.makedirs(out, exist_ok=True)
    img.save(os.path.join(out, 'grudge-art.png'))
    hero(img, 3).save(os.path.join(out, 'grudge-hero.png'))

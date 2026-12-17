"""GRAVEKEEL: a ship that drowned with all hands, and stood up (deck boss design, Opus 5.5, 2026-12-16). Faces LEFT.
Replaces HULLBREAKER (the walking ironclad, v1-v3 kept as hullbreaker_v*.py): see MODELSHEET.md for why."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

W, H, OX, OY = 300, 250, 150, 240
LX, LY = 6, -106            # the ship's last lantern, hanging inside the ribcage (story light)
LIGHT = dict(x=LX, y=LY, z=18, col='#FFB040', power=1.9, reach=40, mix=(0.0, 0.45, 0.62, 0.8),
             ramp=['#4A2414', '#A2561E', '#F4A646'], skip=[])


def grain(c):
    """wood grain along the part (u = along), plank seams across."""
    u, v = c['U'], c['V']
    t = np.zeros(np.shape(u), int)
    g = np.sin(v * 5.0 + np.sin(u * 0.35) * 0.8)
    t[g > 0.92] -= 1
    return t


def planks(c):
    y = np.floor(c['Y'] + c['X'] * 0.18).astype(int)
    x = np.floor(c['X']).astype(int)
    t = np.zeros(y.shape, int)
    t[(y % 6) == 0] -= 2
    t[((y % 6) == 3) & (((x + (y // 6) * 13) % 17) == 0)] -= 1
    return t


def copper_t(c):
    y = np.floor(c['Y']).astype(int); x = np.floor(c['X']).astype(int)
    t = np.zeros(y.shape, int)
    t[(y % 5) == 0] -= 1
    t[((x + (y // 5) * 3) % 7) == 0] -= 1
    t[((x * 7 + y * 13) % 23) == 0] += 1
    return t


def build():
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    WOOD, DWOOD, PLANK, COPPER, IRON, ROPE, SAIL, CARVE, EYE, LAMP, BRASS, BARN, KELP, DARK, CHAIN = range(15)
    wood = Mat(['#0E0806', '#1A100A', '#28180E', '#3A2414', '#50341C', '#6C4826', '#8E6236'], tex=grain)
    dwood = Mat(['#080504', '#120B07', '#1C120A', '#2A1A10', '#3C2616'], tex=grain)
    plank = Mat(['#0E0806', '#1A100A', '#28180E', '#3A2414', '#50341C', '#6C4826'], tex=planks)
    copper = Mat(['#0A1A16', '#12302A', '#1E4A3E', '#2E6A56', '#48907A', '#6CB49A'], tex=copper_t)   # verdigris sheathing
    iron = Mat(['#08090E', '#12141C', '#1E222E', '#2E3444', '#454E62'], spec=0.5, hi='#8C98B0')
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    sail = Mat(['#2A2224', '#43383A', '#5E5250', '#7E7068', '#A29282', '#C4B4A0'], lit=1.2)
    carve = Mat(['#140C08', '#24160E', '#382416', '#503420', '#6C4A2E', '#8E6640', '#B48A58'])

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.4, 2, np.where(r < 0.75, 1, 0))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#0E1E2A', '#7ED8F0', '#EAFFFF'], lit=0, rim=False)

    def lamp_e(c):
        r = np.hypot(c['U'], c['V'] * 0.8)
        return np.where(r < 0.35, 3, np.where(r < 0.62, 2, np.where(r < 0.86, 1, 0)))
    lamp = Mat(['#000000'], emis=lamp_e, emisRamp=['#5A2A0C', '#D2701C', '#FFC45A', '#FFF4D0'], lit=0, rim=False)
    brass = Mat(['#20140C', '#3E2814', '#62401C', '#8A5E28', '#B6863A', '#DDB462'], spec=0.6)
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    kelp = Mat(['#081610', '#10241A', '#1A3626', '#284C34', '#3A6444'])
    dark = Mat(['#030203', '#070506', '#0C0809'], rim=False)
    chainm = Mat(['#0A0D18', '#151B2C', '#252E44', '#3E4A64', '#64728E'], spec=0.6)
    mats = [wood, dwood, plank, copper, iron, ropem, sail, carve, eye, lamp, brass, barn, kelp, dark, chainm]

    # ================= BACK LAYER =================
    # broken masts out of the back, like horns; a yard with a torn sail
    s.tube([(30, -150, -40, 6.5), (52, -214, -40, 5)], m=WOOD)                         # main mast stump (tall)
    s.tube([(-2, -150, -34, 5.5), (-14, -200, -34, 4.2)], m=WOOD)                       # fore mast stump
    s.ell(-14, -201, 5, 3, z=-30, dz=3, m=DWOOD, clip=lambda lx, ly: ly > 0.2)          # splintered tops
    s.ell(52, -215, 6, 3, z=-36, dz=3, m=DWOOD, clip=lambda lx, ly: ly > 0.2)
    s.tube([(18, -194, -38, 2.6), (84, -182, -38, 2.6)], m=WOOD)                         # the yard
    for k in range(3):
        s.ell(28 + k * 18, -192 + k * 3.2, 2.8, 2.2, z=-34, dz=2, m=IRON)
    # torn sail hanging from the yard, ragged bottom
    s.face([(20, -192), (84, -181), (92, -150), (82, -142), (74, -150), (66, -128), (58, -138), (46, -120), (40, -134),
            (30, -126), (24, -150)], n=(0.25, -0.15, 0.95), z=-42, m=SAIL)
    for (x0, y0, x1, y1) in [(34, -188, 30, -134), (52, -185, 50, -128), (70, -182, 72, -138)]:   # sail folds (darker strips)
        s.tube([(x0, y0, -40, 1.6), (x1, y1, -40, 1.2)], m=DARK, dzk=0.1)
    # rigging lines from the mast tops down to the shoulders and the deck
    rope(s, [(52, -212, -30), (74, -150, -26), (94, -90, -22), (104, -30, -20), (106, -2, -20)], 1.2, ROPE)
    rope(s, [(-14, -198, -28), (-36, -160, -24), (-48, -140, -22)], 1.2, ROPE)

    # FAR LEG
    s.tube([(34, -62, -20, 15), (48, -34, -20, 14), (52, -12, -20, 15)], m=WOOD)
    for y in (-44, -26):
        s.ell(44 + (y + 44) * 0.25, y, 15, 2.2, z=-6, dz=2, m=IRON, rot=-10)
    s.ell(56, -8, 24, 9, z=-16, dz=10, m=COPPER, p=3)
    # FAR ARM raised: grapnel hooks for fingers
    s.tube([(54, -132, -26, 12), (82, -150, -26, 10), (100, -170, -26, 9)], m=WOOD)
    s.ell(70, -142, 9, 2.6, z=-14, dz=2, m=IRON, rot=-35)
    s.ell(102, -174, 9, 8, z=-22, dz=6, m=IRON)
    for a in (-150, -110, -70, -30):
        r = np.radians(a)
        p0 = (102 + np.cos(r) * 6, -174 + np.sin(r) * 6)
        p1 = (102 + np.cos(r) * 16, -174 + np.sin(r) * 16)
        p2 = (102 + np.cos(r + 0.9) * 19, -174 + np.sin(r + 0.9) * 19)
        s.tube([(p0[0], p0[1], -18, 2.4), (p1[0], p1[1], -18, 2.2), (p2[0], p2[1], -18, 1.2)], m=IRON)

    # ================= BODY =================
    # the keel: hips, running back into a tail
    s.tube([(-34, -66, 0, 9), (10, -62, 0, 10), (60, -58, -4, 9), (96, -46, -8, 6), (118, -30, -10, 3.5)], m=DWOOD)
    # copper-sheathed hull bottom: the belly
    s.ell(14, -74, 50, 18, z=-2, dz=30, rot=-6, m=COPPER, p=2.4, clip=lambda lx, ly: ly < -0.15)
    # planked back of the torso (the hull that is left)
    s.ell(30, -110, 42, 46, z=-14, dz=30, rot=-12, m=PLANK, p=2.6)
    # the ribcage: ship's frames curving from the spine (back) round the front, with dark gaps between
    s.ell(-2, -108, 40, 40, z=-6, dz=14, m=DARK)                                          # the hollow inside
    for k in range(6):
        ang = -18 + k * 11
        x0, y0 = 40, -146 + k * 13                       # at the spine
        xm, ym = -32 - k * 1.5, -132 + k * 12            # the front of the curve
        x1, y1 = -10 + k * 3, -86 + k * 3                # the lower ends at the keelson
        P = spline([(x0, y0, 0), ((x0 + xm) / 2, ym - 12 + k * 2, 18), (xm, ym, 26), (x1 - 12, y1 - 8, 22), (x1, y1, 10)], 30)
        s.tube([(p[0], p[1], p[2] + k * 0.5, 4.6 - k * 0.2) for p in P], m=WOOD)
    # the ship's last lantern, hanging from the spine inside the ribs
    chain(s, (LX + 4, LY - 34), (LX, LY - 10), CHAIN, link=3, z=8)
    s.ell(LX, LY - 9, 6, 3, z=10, dz=3, m=BRASS, p=2.2, clip=lambda lx, ly: ly > 0.2)
    s.ell(LX, LY, 6, 8.5, z=10, dz=5, m=LAMP, p=2.6, uv=lambda lx, ly: (lx, ly))
    for bxk in (-3.5, 0, 3.5):
        s.tube([(LX + bxk, LY - 8, 16, 0.8), (LX + bxk, LY + 8, 16, 0.8)], m=BRASS)
    s.ell(LX, LY + 9, 6.5, 2.6, z=12, dz=2, m=BRASS, p=2.4)

    # NEAR LEG: bundled timbers bound with iron, a foot of hull
    s.tube([(-20, -64, 16, 17), (-34, -36, 18, 15), (-38, -12, 18, 15)], m=WOOD)
    for y in (-50, -34, -20):
        s.ell(-31 + (y + 50) * -0.25, y, 16, 2.4, z=34, dz=2, m=IRON, rot=12)
    s.ell(-46, -8, 30, 10, z=24, dz=12, m=COPPER, p=3)
    s.ell(-74, -6, 6, 6, z=30, dz=4, m=IRON)

    # SHOULDER: a block of hull planking with an iron knee
    s.ell(-12, -142, 30, 22, z=26, dz=20, m=PLANK, rot=12, p=3)
    s.ell(-14, -126, 28, 5, z=34, dz=14, m=IRON, rot=12, p=2.4, clip=lambda lx, ly: ly < 0.2)

    # HEAD: the FIGUREHEAD, a carved face jutting forward from the bow, cracked down the middle
    hx_, hy_ = -50, -150
    s.tube([(-26, -150, 30, 9), (-40, -152, 36, 8)], m=CARVE)                                # neck (the stem)
    s.ell(hx_, hy_, 15, 17, z=40, dz=14, m=CARVE, rot=-14)                                    # skull
    for k in range(6):                                                                         # carved hair, swept back
        s.tube([(hx_ + 2 - k, hy_ - 14 + k * 4, 52, 3.2), (hx_ + 18, hy_ - 12 + k * 5, 48, 2.8), (hx_ + 30, hy_ - 4 + k * 6, 40, 1.6)], m=CARVE)
    s.face([(hx_ - 14, hy_ - 4), (hx_ - 23, hy_ + 5), (hx_ - 12, hy_ + 6)], n=(-0.7, 0.2, 0.7), z=58, m=CARVE)   # nose
    s.ell(hx_ - 8, hy_ + 13, 10, 6, z=50, dz=6, m=CARVE, rot=-14)                             # jaw / chin
    s.ell(hx_ - 10, hy_ + 9, 7, 1.2, z=58, dz=1, rot=-14, m=DARK)                             # the mouth
    for (ex, ey, rr) in [(hx_ - 9, hy_ - 4, 4.2), (hx_ + 2, hy_ - 6, 3.6)]:                   # sockets + EYES
        s.ell(ex, ey, rr + 1.4, rr + 0.6, z=55, dz=2, m=DARK, rot=-14)
        s.ell(ex, ey + 0.4, rr * 0.62, rr * 0.62, z=57, dz=1, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(hx_ - 16, hy_ - 7), (hx_ + 8, hy_ - 13), (hx_ + 8, hy_ - 10), (hx_ - 16, hy_ - 3)], n=(-0.3, -0.8, 0.5), z=60, m=CARVE)  # brow
    s.tube([(hx_ - 4, hy_ - 18, 62, 1.0), (hx_ - 2, hy_ - 6, 62, 1.0), (hx_ - 6, hy_ + 4, 62, 0.9), (hx_ - 3, hy_ + 16, 62, 0.8)], m=DARK, dzk=0.1)   # the crack

    # NEAR ARM: a broken mast for a club, bound with rope, dragging rigging
    s.tube([(-18, -134, 44, 12), (-30, -106, 52, 11), (-44, -84, 56, 11)], m=WOOD)
    s.ell(-26, -112, 13, 2.4, z=62, dz=2, m=IRON, rot=60)
    s.ell(-46, -80, 12, 11, z=58, dz=10, m=WOOD)                                              # fist
    for k in range(3):
        s.ell(-56 + k * 1.5, -86 + k * 5, 4, 2.6, z=66, dz=2.5, m=WOOD)
    # the club: a mast-top with an iron band and spikes, held low and forward
    s.tube([(-30, -92, 50, 5.5), (-60, -76, 60, 6.5), (-104, -54, 62, 9.5)], m=WOOD)
    s.ell(-82, -65, 3, 9, z=70, dz=6, rot=-28, m=IRON, p=3)
    s.ell(-104, -54, 10, 10.5, z=62, dz=9, m=DWOOD)
    for a in (-150, -100, -50, 160, 110):
        r = np.radians(a)
        s.tube([(-104 + np.cos(r) * 8, -54 + np.sin(r) * 8, 70, 2.0), (-104 + np.cos(r) * 16, -54 + np.sin(r) * 16, 70, 0.6)], m=IRON)
    for k in range(4):
        s.ell(-48 - k * 3, -88 + k * 1.6, 2.2, 5.5, z=66, dz=2, m=ROPE, rot=-28)              # rope binding
    rope(s, [(-70, -70, 64), (-78, -50, 60), (-74, -28, 56), (-82, -6, 52)], 1.2, ROPE)

    # barnacles + kelp where the sea sat
    rng = np.random.default_rng(21)
    for (cx, cy, n, sp) in [(-46, -14, 8, 14), (56, -14, 5, 10), (20, -70, 8, 18), (-12, -150, 4, 8), (-104, -50, 3, 6), (40, -100, 5, 10)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.6, sp * 0.6); r = rng.uniform(1.6, 3.4)
            i, j = int(y + OY), int(x + OX)
            if s.M[i, j] < 0 or s.M[i, j] == DARK:
                continue
            s.ell(x, y, r, r * 0.9, z=s.Z[i, j] + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)
    for (x0, y0, L) in [(-22, -132, 18), (0, -66, 16), (30, -66, 22), (-60, -134, 12), (60, -96, 14), (-34, -90, 14)]:
        i, j = int(y0 + OY), int(x0 + OX)
        z0 = (s.Z[i, j] if s.M[i, j] >= 0 else 0) + 2
        s.tube([(x0 + np.sin(k * 0.8) * 1.4, y0 + k * 2, z0, 1.5 - k * 0.05) for k in range(int(L / 2))], m=KELP)

    LIGHT['skip'] = [LAMP, BRASS, CHAIN]
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.6, plight=LIGHT,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), LIGHT


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    os.makedirs(out, exist_ok=True)
    img.save(os.path.join(out, 'gravekeel-art.png'))
    hero(img, 3).save(os.path.join(out, 'gravekeel-hero.png'))

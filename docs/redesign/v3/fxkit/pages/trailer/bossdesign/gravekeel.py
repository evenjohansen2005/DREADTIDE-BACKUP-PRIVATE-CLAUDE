"""GRAVEKEEL: a ship that drowned with all hands, and stood up (deck boss design, Opus 5.5, 2026-12-16). Faces LEFT.
Replaces HULLBREAKER (the walking ironclad, v1-v3 kept as hullbreaker_v*.py): see MODELSHEET.md for why."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 0.8                    # final scale: the whole boss inside the 120-170 art px band (crew = 58)
W, H, OX, OY = 300, 250, 150, 240
LX, LY = 10, -116           # the ship's last lantern, hanging inside the ribcage (story light)
LIGHT = dict(x=LX, y=LY, z=16, col='#FFB040', power=2.0, reach=40, shadow=False, mix=(0.0, 0.45, 0.62, 0.8),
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
    """overlapping copper sheets: a shadowed lower lip per row, staggered joints, the odd bright nail head."""
    y = np.floor(c['Y']).astype(int); x = np.floor(c['X']).astype(int)
    row = y // 7
    t = np.zeros(y.shape, int)
    t[(y % 7) == 6] -= 2
    t[(y % 7) == 0] += 1
    t[(((x + row * 6) % 13) == 0) & ((y % 7) < 6)] -= 1
    t[(((x + row * 6) % 13) == 2) & ((y % 7) == 2)] += 2
    return t


def build():
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = K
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
    # v2: the torso is a hull SECTION seen from the side with its planks torn off the front: the ship's frames
    # (vertical curved ribs) stand over a dark hollow, the last lantern hangs inside and lights them from within.
    s.ell(16, -76, 50, 16, z=-2, dz=30, rot=-6, m=COPPER, p=2.4, clip=lambda lx, ly: ly < -0.1)     # copper bottom
    s.ell(14, -112, 46, 40, z=-16, dz=20, m=DARK, p=2.3)                                               # the hollow
    s.ell(40, -112, 26, 40, z=-8, dz=24, m=PLANK, p=2.3, rot=-6)                                       # planking left at the back
    s.ell(12, -84, 44, 13, z=-4, dz=24, m=PLANK, p=2.3, rot=-4, clip=lambda lx, ly: ly < -0.4)         # and at the bottom
    for k, fxk in enumerate((-26, -14, -2, 10, 22, 34)):                                               # the frames
        top = -150 + abs(fxk - 6) * 0.12
        P = spline([(fxk + 6, top, 6), (fxk - 2, -128, 22), (fxk - 4, -104, 26), (fxk, -82, 18), (fxk + 4, -72, 6)], 30)
        if fxk == 10:          # one frame snapped: splintered stubs, the lantern shows through the gap
            s.tube([(p[0], p[1], p[2], 3.6) for p in P[:7]], m=WOOD)
            s.tube([(p[0], p[1], p[2], 3.6) for p in P[22:]], m=WOOD)
            for q, d in ((P[6], 1), (P[22], -1)):
                s.face([(q[0] - 3.5, q[1]), (q[0] + 3.5, q[1]), (q[0] + 1, q[1] + 6 * d), (q[0] - 1, q[1] + 3 * d)], n=(0, -d * 0.4, 0.9), z=q[2] + 2, m=DWOOD)
            continue
        s.tube([(p[0], p[1], p[2], 3.6) for p in P], m=WOOD)
    s.tube([(-30, -146, 22, 4.2), (-6, -154, 24, 4.6), (26, -154, 22, 4.6), (52, -146, 14, 4.2)], m=DWOOD)   # gunwale (top stringer)
    s.tube([(-26, -94, 30, 2.6), (8, -94, 32, 2.6), (40, -92, 26, 2.6)], m=DWOOD)                       # a stringer across
    # the ship's last lantern, hanging inside behind the frames
    chain(s, (LX + 2, -150), (LX, LY - 10), CHAIN, link=3, z=4)
    s.ell(LX, LY - 9, 6, 3, z=6, dz=3, m=BRASS, p=2.2, clip=lambda lx, ly: ly > 0.2)
    s.ell(LX, LY, 6, 8.5, z=6, dz=5, m=LAMP, p=2.6, uv=lambda lx, ly: (lx, ly))
    for bxk in (-3.5, 0, 3.5):
        s.tube([(LX + bxk, LY - 8, 12, 0.8), (LX + bxk, LY + 8, 12, 0.8)], m=BRASS)
    s.ell(LX, LY + 9, 6.5, 2.6, z=8, dz=2, m=BRASS, p=2.4)

    # NEAR LEG: bundled timbers bound with iron, a foot of hull
    s.tube([(-20, -64, 16, 17), (-34, -36, 18, 15), (-38, -12, 18, 15)], m=WOOD)
    for y in (-50, -34, -20):
        s.ell(-31 + (y + 50) * -0.25, y, 16, 2.4, z=34, dz=2, m=IRON, rot=12)
    s.ell(-46, -8, 30, 10, z=24, dz=12, m=COPPER, p=3)
    s.ell(-74, -6, 6, 6, z=30, dz=4, m=IRON)

    # SHOULDER: the bow's timbers with an iron knee
    s.ell(-38, -140, 20, 18, z=30, dz=18, m=PLANK, rot=18, p=3)
    s.ell(-40, -128, 19, 4.5, z=38, dz=12, m=IRON, rot=18, p=2.4, clip=lambda lx, ly: ly < 0.2)

    # HEAD: the FIGUREHEAD, a carved face jutting forward from the bow, cracked down the middle
    hx_, hy_ = -62, -160
    s.tube([(-40, -152, 34, 10), (-52, -156, 40, 9)], m=CARVE)                                # neck (the stem)
    s.ell(hx_, hy_, 18, 20, z=44, dz=16, m=CARVE, rot=-14)                                    # skull
    for k in range(7):                                                                         # carved hair, swept back
        s.tube([(hx_ + 3 - k, hy_ - 17 + k * 4.5, 58, 3.6), (hx_ + 22, hy_ - 14 + k * 5.5, 52, 3.0), (hx_ + 38, hy_ - 4 + k * 7, 42, 1.6)], m=CARVE)
    s.face([(hx_ - 16, hy_ - 4), (hx_ - 27, hy_ + 6), (hx_ - 14, hy_ + 8)], n=(-0.7, 0.2, 0.7), z=64, m=CARVE)   # nose
    s.ell(hx_ - 9, hy_ + 16, 12, 7, z=56, dz=6, m=CARVE, rot=-14)                             # jaw / chin
    s.ell(hx_ - 12, hy_ + 11, 8, 1.4, z=64, dz=1, rot=-14, m=DARK)                            # the mouth
    for (ex, ey, rr) in [(hx_ - 10, hy_ - 4, 5.0), (hx_ + 3, hy_ - 7, 4.2)]:                  # sockets + EYES
        s.ell(ex, ey, rr + 1.6, rr + 0.8, z=61, dz=2, m=DARK, rot=-14)
        s.ell(ex, ey + 0.4, rr * 0.62, rr * 0.62, z=63, dz=1, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(hx_ - 19, hy_ - 8), (hx_ + 10, hy_ - 15), (hx_ + 10, hy_ - 11), (hx_ - 19, hy_ - 4)], n=(-0.3, -0.8, 0.5), z=66, m=CARVE)  # brow
    s.tube([(hx_ - 4, hy_ - 21, 68, 1.0), (hx_ - 1, hy_ - 7, 68, 1.0), (hx_ - 6, hy_ + 5, 68, 0.9), (hx_ - 3, hy_ + 19, 68, 0.8)], m=DARK, dzk=0.1)

    # NEAR ARM: from the bow down to a fist that drags a broken mast for a club
    s.tube([(-44, -132, 46, 11), (-56, -110, 52, 10), (-64, -92, 56, 10)], m=WOOD)
    s.ell(-54, -114, 11, 2.4, z=62, dz=2, m=IRON, rot=62)
    s.ell(-66, -88, 12, 11, z=58, dz=10, m=WOOD)
    for k in range(3):
        s.ell(-76 + k * 1.5, -94 + k * 5, 4, 2.6, z=66, dz=2.5, m=WOOD)
    s.tube([(-52, -98, 50, 5.5), (-84, -78, 60, 6.5), (-122, -54, 62, 9.5)], m=WOOD)
    s.ell(-100, -68, 3, 9, z=70, dz=6, rot=-30, m=IRON, p=3)
    s.ell(-122, -54, 10, 10.5, z=62, dz=9, m=DWOOD)
    for a in (-150, -100, -50, 160, 110):
        r = np.radians(a)
        s.tube([(-122 + np.cos(r) * 8, -54 + np.sin(r) * 8, 70, 2.0), (-122 + np.cos(r) * 16, -54 + np.sin(r) * 16, 70, 0.6)], m=IRON)
    for k in range(4):
        s.ell(-68 - k * 3, -92 + k * 1.8, 2.2, 5.5, z=66, dz=2, m=ROPE, rot=-30)
    rope(s, [(-90, -72, 64), (-96, -50, 60), (-92, -28, 56), (-100, -6, 52)], 1.2, ROPE)

    # barnacles + kelp where the sea sat
    rng = np.random.default_rng(21)
    for (cx, cy, n, sp) in [(-46, -14, 8, 14), (56, -14, 5, 10), (20, -70, 8, 18), (-40, -150, 4, 8), (-122, -50, 3, 6), (40, -100, 5, 10)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.6, sp * 0.6); r = rng.uniform(1.6, 3.4)
            i, j = int(y * K + OY), int(x * K + OX)
            if s.M[i, j] < 0 or s.M[i, j] == DARK:
                continue
            s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)
    for (x0, y0, L) in [(-38, -132, 18), (0, -68, 16), (30, -68, 22), (-70, -136, 12), (60, -96, 14), (-34, -90, 14)]:
        i, j = int(y0 * K + OY), int(x0 * K + OX)
        z0 = (s.Z[i, j] / K if s.M[i, j] >= 0 else 0) + 2
        s.tube([(x0 + np.sin(k * 0.8) * 1.4, y0 + k * 2, z0, 1.5 - k * 0.05) for k in range(int(L / 2))], m=KELP)

    LIGHT['skip'] = [LAMP, BRASS, CHAIN]
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.6, plight=LIGHT,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    L2 = dict(LIGHT); L2['x'] = LIGHT['x'] * K; L2['y'] = LIGHT['y'] * K
    return img, (OX, OY), L2


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    os.makedirs(out, exist_ok=True)
    img.save(os.path.join(out, 'gravekeel-art.png'))
    hero(img, 3).save(os.path.join(out, 'gravekeel-hero.png'))

"""HULLBREAKER: an ironclad warship that learned to walk (deck boss design, Opus 5.5, 2026-12-16). Faces LEFT (toward the crew)."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat

W, H, OX, OY = 270, 250, 146, 240     # canvas; feet centre at (OX, OY)
LIGHT = dict(x=-62, y=-98, z=34, col='#FF8A2A', power=1.25, reach=22, mix=(0.0, 0.5, 0.66, 0.8), ramp=['#4A1A16', '#9A3A1C', '#E8782E'])   # the furnace mouth
VER = int(os.environ.get('V', '3'))


def seams(step, off=0, rivet=6):
    """hull-plate texture: dark seam every `step` px of local Y, a rivet row under each seam (screen-x spaced)."""
    def f(c):
        y = np.round(c['Y']).astype(int) + off
        x = np.round(c['X']).astype(int)
        t = np.zeros(y.shape, int)
        s = (y % step) == 0
        t[s] -= 2
        rv = ((y % step) == 2) & ((x % rivet) == 0)
        t[rv] += 2
        rs = ((y % step) == 3) & ((x % rivet) == 0)
        t[rs] -= 1
        # vertical butt joints, staggered per strake
        strake = y // step
        bj = ((x + strake * 9) % 23) == 0
        t[bj & ~s] -= 1
        return t
    return f


def seamsUV(step, rivet=5):
    """plate seams that follow the part (local v), rivet row under each seam."""
    def f(c):
        v = np.floor(c['V']).astype(int); u = np.floor(c['U']).astype(int)
        t = np.zeros(v.shape, int)
        t[(v % step) == 0] -= 3
        t[(v % step) == 1] += 1
        t[((v % step) == 3) & ((u % rivet) == 0)] += 2
        bj = ((u + (v // step) * 11) % 29) == 0
        t[bj & ((v % step) > 1)] -= 2
        return t
    return f


def rings(step, w=1):
    def f(c):
        u = np.round(c['U']).astype(int)
        t = np.zeros(u.shape, int)
        t[(u % step) < w] -= 2
        t[(u % step) == w] += 1
        return t
    return f


def build():
    """v2 (after self-critique of v1: 'a round toy robot with a beak'): the torso IS an ironclad's casemate, a sloped
    armoured block; its front slope is the FACE (porthole eyes under a riveted brow, the furnace grate as the mouth)."""
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    IRON, IRON2, BRASS, RUST, FURN, EYE, BARN, CHAIN, SMOKE, KELP, GRILLE, PLATE, FRONT = range(13)
    iron = Mat(['#090D1A', '#10172A', '#19223A', '#25304C', '#36445F', '#4F6080', '#7486A4'], spec=0.5, hi='#AFC0D8')
    iron2 = Mat(['#06080F', '#0B0F1C', '#121829', '#1C2438', '#2A344C'], tex=rings(5))
    brass = Mat(['#20140C', '#3E2814', '#62401C', '#8A5E28', '#B6863A', '#DDB462'], spec=0.7, hi='#FFE9A8')
    rust = Mat(['#1E0E0C', '#381812', '#562416', '#76341A', '#984A24'])

    def furn_e(c):
        u, v = c['U'], c['V']
        r = np.hypot(u * 0.7, v)
        return np.where(r < 0.35, 4, np.where(r < 0.6, 3, np.where(r < 0.85, 2, 1)))
    furn = Mat(['#000000'], emis=furn_e, emisRamp=['#0A0608', '#A8340C', '#FF7A1E', '#FFB646', '#FFF1C2'], lit=0, rim=False)

    def eye_e(c):
        r = np.hypot(c['U'], c['V'] + 0.1)
        return np.where(r < 0.42, 2, np.where(r < 0.78, 1, 0))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#1E4E70', '#9AE8FF', '#F4FFFF'], lit=0, rim=False)
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    chain = Mat(['#0A0D18', '#151B2C', '#252E44', '#3E4A64', '#64728E'], spec=0.6)
    smoke = Mat(['#140F20', '#1C162C', '#261E3A', '#32284A', '#40345C'], rim=True, lit=0.6, outline=False, inkline=False, amb=0.4)
    kelp = Mat(['#081610', '#10241A', '#1A3626', '#284C34', '#3A6444'])
    grille = Mat(['#040509', '#0A0D18', '#141A2A', '#202840'], lit=1.4)
    plate = Mat(['#090D1A', '#10172A', '#19223A', '#25304C', '#36445F', '#4F6080', '#7486A4'], tex=seams(11, rivet=5), spec=0.3, hi='#AFC0D8')
    front = Mat(['#090D1A', '#10172A', '#19223A', '#25304C', '#36445F', '#4F6080', '#7486A4'], tex=seams(13, off=4, rivet=4), spec=0.3, hi='#AFC0D8')
    mats = [iron, iron2, brass, rust, furn, eye, barn, chain, smoke, kelp, grille, plate, front]
    P = 3.4

    # ---------------- SMOKE (behind everything): a thick plume billowing back ----------------
    rng = np.random.default_rng(5)
    for k in range(16):
        t = k / 15
        x = 48 + t * 70 + rng.uniform(-4, 4); y = -222 + t * 30 + np.sin(t * 5) * 6 + rng.uniform(-3, 3); r = 9 + t * 9 + rng.uniform(-2, 2)
        if y - r * 0.8 > -OY + 1:
            s.ell(x, y, r, r * 0.75, z=-60, dz=r, m=SMOKE)

    # ---------------- FAR LEG ----------------
    s.tube([(30, -60, -22, 15), (42, -34, -22, 14), (44, -12, -22, 14)], m=IRON2)
    s.ell(44, -32, 17, 24, z=-18, dz=12, m=IRON, p=P, rot=-6)
    s.ell(38, -56, 14, 10, z=-8, dz=9, m=BRASS, p=2.6)
    s.ell(50, -6, 28, 12, z=-14, dz=10, m=IRON, p=P)
    # ---------------- NEAR LEG ----------------
    s.tube([(-18, -60, 14, 17), (-30, -34, 16, 16), (-34, -12, 16, 15)], m=IRON2)
    s.ell(-33, -32, 19, 26, z=20, dz=13, m=PLATE, p=P, rot=8)
    s.ell(-26, -56, 15, 11, z=30, dz=10, m=BRASS, p=2.6)
    s.ell(-42, -6, 32, 12, z=24, dz=11, m=IRON, p=P)
    s.ell(-70, -6, 8, 8, z=30, dz=6, m=BRASS, p=2.6)

    # ---------------- THE FUNNEL (one great raked stack) ----------------
    bx, by, tx, ty, r, z = 18, -150, 46, -214, 12, -26
    s.tube([(bx, by, z, r), (tx, ty, z, r)], m=IRON, dzk=0.9)
    dx, dy = (tx - bx), (ty - by); L = np.hypot(dx, dy); ux, uy = dx / L, dy / L
    ang = np.degrees(np.arctan2(dy, dx))
    for t, w, mm in ((1.0, 3.5, BRASS), (0.62, 2.5, RUST), (0.36, 2.0, IRON2)):
        s.ell(bx + dx * t - ux * w, by + dy * t - uy * w, w, r + 1.8, z=z + 2, dz=r, rot=ang, p=4, m=mm)
    s.ell(tx + ux * 0.5, ty + uy * 0.5, r + 1.2, 2.6, z=z + 16, dz=1, rot=ang + 90, m=GRILLE)

    # ---------------- FAR ARM: fist + anchor chain (behind) ----------------
    s.tube([(48, -128, -28, 12), (66, -98, -28, 11), (70, -70, -26, 12)], m=IRON2)
    s.ell(68, -88, 15, 19, z=-22, dz=12, m=IRON, p=P, rot=-12)
    s.ell(72, -58, 17, 15, z=-20, dz=13, m=IRON, p=2.8)
    for k in range(4):
        s.ell(60, -64 + k * 5, 4.5, 2.2, z=-6, dz=3, m=BRASS)
    for i in range(13):
        y = -48 + i * 3.6; x = 78 + np.sin(i * 0.5) * 2
        if i % 2 == 0:
            s.ell(x, y, 2.8, 3.4, z=-6, dz=2.5, m=CHAIN, clip=lambda lx, ly: (lx * lx + ly * ly) < 0.2)
        else:
            s.ell(x, y, 1.3, 3.4, z=-5, dz=2, m=CHAIN)
    s.ell(84, -3, 12, 4, z=-4, dz=4, m=CHAIN)

    # ---------------- HIPS / BELLY under the casemate ----------------
    for (x, rot, zz) in [(-36, 22, 26), (-14, 8, 30), (8, -4, 24), (30, -16, 8), (48, -26, -4)]:
        s.ell(x, -60, 14, 15, z=zz, dz=8, rot=rot, m=IRON, p=3.5, clip=lambda lx, ly: ly < -0.2)
    s.ell(6, -68, 52, 12, z=4, dz=30, m=RUST, p=2.4, rot=-4)

    # ---------------- THE CASEMATE: a sloped armoured block, hunched forward ----------------
    # side (toward the viewer)
    s.face([(-38, -70), (56, -66), (44, -144), (-24, -152)], n=(0.12, -0.1, 0.99), z=12, m=PLATE)
    # front slope = the FACE (toward the crew)
    s.face([(-38, -70), (-24, -152), (-58, -144), (-80, -78)], n=(-0.72, -0.3, 0.62), z=12, dzdx=0.35, m=FRONT)
    # roof
    s.face([(-24, -152), (44, -144), (36, -152), (-30, -160), (-58, -144)], n=(0.05, -0.96, 0.28), z=8, m=IRON)
    # bevel bars on the casemate's edges (rounded iron, catch the light)
    s.tube([(-38, -70, 14, 2.2), (-24, -152, 14, 2.2)], m=IRON)
    s.tube([(-24, -152, 14, 2.0), (44, -144, 12, 2.0)], m=IRON)
    s.tube([(-58, -144, 4, 2.0), (-24, -152, 14, 2.0)], m=IRON)
    # gun ports on the side (shut, brass frames)
    for (gx, gy) in [(2, -118), (28, -112)]:
        s.ell(gx, gy, 8, 7, z=14, dz=2, m=BRASS, p=5)
        s.ell(gx, gy, 6, 5, z=15, dz=1, m=IRON2, p=5)
    # THE FACE: a riveted brow, two porthole eyes, the furnace grate as a mouth
    s.tube([(-60, -134, 10, 3.2), (-26, -142, 18, 3.2)], m=IRON2)                               # brow bar
    for k in range(6):
        s.ell(-56 + k * 6, -135 - k * 1.3, 1.2, 1.2, z=22, dz=1, m=BRASS)
    for (ex, ey, rot) in [(-49, -125, 16), (-33, -129, -12)]:                                 # angry slit EYES in deep sockets
        s.ell(ex, ey, 7.5, 4.2, z=14, dz=2, rot=rot, m=GRILLE)
        s.ell(ex, ey + 0.6, 5.6, 1.9, z=16, dz=1, rot=rot, m=EYE, uv=lambda lx, ly: (lx, ly * 0.7))
    s.face([(-60, -131), (-24, -139), (-24, -134), (-42, -128), (-60, -127)], n=(-0.3, -0.7, 0.6), z=24, m=IRON2)   # brow shadow
    fx, fy = LIGHT['x'], LIGHT['y']
    s.ell(fx, fy, 17, 9, z=12, dz=3, m=GRILLE, p=4, rot=-14)
    s.ell(fx, fy, 14, 6, z=13, dz=1, m=FURN, p=4, rot=-14, uv=lambda lx, ly: (lx, ly))
    for k in range(6):                                                                          # iron teeth over the glow
        tx_ = fx - 12 + k * 4.8; ty_ = fy - 6 + (k * 4.8) * np.tan(np.radians(-14)) + 3
        s.tube([(tx_, ty_ - 3, 18, 1.6), (tx_ - 0.6, ty_ + 2, 18, 0.7)], m=IRON)
        s.tube([(tx_ + 2.4, ty_ + 9, 18, 1.6), (tx_ + 2.8, ty_ + 4, 18, 0.7)], m=IRON)
    # jaw plate under the mouth: a heavy riveted chin (the ram)
    s.face([(-80, -78), (-38, -70), (-40, -62), (-86, -68)], n=(-0.3, 0.6, 0.75), z=18, m=IRON)
    for k in range(5):
        s.ell(-78 + k * 9, -71 + k * 1.6, 1.2, 1.2, z=24, dz=1, m=BRASS)

    # ---------------- NEAR ARM: THE CANNON ----------------
    s.ell(-6, -124, 22, 18, z=34, dz=18, m=PLATE, rot=10, p=P)                                # shoulder turret
    s.ell(-8, -112, 23, 5, z=40, dz=16, m=BRASS, rot=10, p=2.4, clip=lambda lx, ly: ly < 0.2)
    s.tube([(-14, -114, 48, 12), (-30, -92, 58, 11)], m=IRON2)
    s.ell(-32, -88, 11, 11, z=66, dz=10, m=BRASS)
    bx0, by0, mx0, my0 = -36, -84, -116, -44
    pts = []
    for i in range(13):
        t = i / 12
        r = 13 - 4.5 * t + (2.0 if i in (3, 4) else 0) + (3.0 if i == 12 else 0)
        pts.append((bx0 + (mx0 - bx0) * t, by0 + (my0 - by0) * t, 72, r))
    s.tube(pts, m=IRON)
    ang = np.degrees(np.arctan2(my0 - by0, mx0 - bx0))
    for t in (0.22, 0.5, 0.97):
        cx, cy = bx0 + (mx0 - bx0) * t, by0 + (my0 - by0) * t
        rr = 13 - 4.5 * t + 2.4 + (2.8 if t > 0.9 else 0)
        s.ell(cx, cy, 2.6, rr, z=74, dz=rr * 0.9, rot=ang, m=BRASS, p=3)
    s.ell(mx0 - 1.2, my0 + 0.8, 2.4, 7.2, z=88, dz=2, rot=ang, m=GRILLE)

    # ---------------- BARNACLES + KELP + RUST ----------------
    def zat(x, y):
        i, j = int(y + OY), int(x + OX)
        return s.Z[i, j] if s.M[i, j] >= 0 else 0
    for (cx, cy, n, sp) in [(-42, -14, 9, 13), (48, -14, 6, 10), (-30, -36, 4, 6), (36, -78, 6, 10), (6, -72, 4, 8), (-100, -50, 3, 5), (-70, -74, 4, 6)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.6, sp * 0.6); r = rng.uniform(1.8, 3.4)
            if s.M[int(y + OY), int(x + OX)] < 0:
                continue
            s.ell(x, y, r, r * 0.9, z=zat(x, y) + 0.5, dz=r * 0.8, m=BARN,
                  clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.6 else None)
    for (x0, y0, L, sw) in [(-6, -66, 20, -1), (30, -64, 26, 1), (-34, -68, 18, 1), (-82, -66, 16, -1), (-60, -70, 12, 1), (50, -112, 14, 1)]:
        z0 = zat(x0, y0) + 2
        pts = [(x0 + np.sin(i * 0.7) * 1.6 * sw, y0 + i * 2, z0, 1.5 - i * 0.04) for i in range(int(L / 2))]
        s.tube(pts, m=KELP)
    for (x, y, L) in [(10, -104, 18), (36, -100, 14), (-14, -136, 10), (2, -142, 12)]:
        zz = zat(x, y)
        s.tube([(x, y, zz + 0.6, 1.0), (x + 0.5, y + L, zz + 0.6, 0.7)], m=RUST, dzk=0.1)

    LIGHT['skip'] = [BRASS, FURN, GRILLE]
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.08, ks=0.6, plight=LIGHT,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), LIGHT


if __name__ == '__main__':
    from sheet import board, hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    os.makedirs(out, exist_ok=True)
    img.save(os.path.join(out, 'hullbreaker-art.png'))
    hero(img, 3).save(os.path.join(out, 'hullbreaker-hero.png'))

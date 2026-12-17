"""HULLBREAKER: an ironclad warship that learned to walk (deck boss design, Opus 5.5, 2026-12-16). Faces LEFT (toward the crew)."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat

W, H, OX, OY = 270, 250, 146, 240     # canvas; feet centre at (OX, OY)
LIGHT = dict(x=-14, y=-90, z=74, col='#FF8A2A', power=1.5, reach=24, skip=[2, 4, 10], mix=(0.0, 0.5, 0.66, 0.8), ramp=['#4A1A16', '#9A3A1C', '#E8782E'])   # the furnace heart (light sits in front of the grille)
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
    s = Sculpt(W, H, OX, OY)
    IRON, IRON2, BRASS, RUST, FURN, EYE, BARN, CHAIN, SMOKE, KELP, GRILLE, PLATE = range(12)
    iron = Mat(['#090D1A', '#10172A', '#19223A', '#25304C', '#36445F', '#4F6080', '#7486A4'], spec=0.5, hi='#AFC0D8')
    iron2 = Mat(['#06080F', '#0B0F1C', '#121829', '#1C2438', '#2A344C'], tex=rings(5))
    brass = Mat(['#20140C', '#3E2814', '#62401C', '#8A5E28', '#B6863A', '#DDB462'], spec=0.7, hi='#FFE9A8')
    rust = Mat(['#1E0E0C', '#381812', '#562416', '#76341A', '#984A24'])

    def furn_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.35, 4, np.where(r < 0.6, 3, np.where(r < 0.82, 2, 1)))
    furn = Mat(['#000000'], emis=furn_e, emisRamp=['#5A1606', '#A8340C', '#FF7A1E', '#FFB646', '#FFF1C2'], lit=0, rim=False)

    def eye_e(c):
        r = np.hypot(c['U'], c['V'] + 0.15)
        return np.where(r < 0.45, 2, np.where(r < 0.8, 1, 0))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#2A6E9C', '#8FE6FF', '#F2FFFF'], lit=0, rim=False)
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    chain = Mat(['#0A0D18', '#151B2C', '#252E44', '#3E4A64', '#64728E'], spec=0.6)
    smoke = Mat(['#1A1428', '#241C36', '#30264A', '#3E325A', '#4E406C'], rim=True, lit=0.4, outline=False, inkline=False, amb=0.45)
    kelp = Mat(['#081610', '#10241A', '#1A3626', '#284C34', '#3A6444'])
    grille = Mat(['#040509', '#0A0D18', '#141A2A', '#202840'], lit=1.4)
    plate = Mat(['#090D1A', '#10172A', '#19223A', '#25304C', '#36445F', '#4F6080', '#7486A4'], tex=seams(9), spec=0.4, hi='#AFC0D8')
    mats = [iron, iron2, brass, rust, furn, eye, barn, chain, smoke, kelp, grille, plate]
    P = 3.2

    # ---------------- FAR LEG (behind) ----------------
    s.tube([(28, -56, -22, 13), (40, -32, -22, 12), (42, -10, -22, 12)], m=IRON2)
    s.ell(42, -28, 15, 21, z=-18, dz=12, m=IRON, p=P, rot=-6)
    s.ell(36, -50, 12, 9, z=-8, dz=9, m=BRASS, p=2.6)
    s.ell(48, -8, 25, 9, z=-14, dz=10, m=IRON, p=P, clip=lambda lx, ly: ly > 0.6)
    # ---------------- NEAR LEG ----------------
    s.tube([(-22, -56, 14, 15), (-34, -32, 16, 14), (-38, -10, 16, 13)], m=IRON2)
    s.ell(-37, -28, 17, 23, z=20, dz=13, m=IRON, p=P, rot=8)
    for k in range(3):
        s.ell(-37 + k * 1.2, -40 + k * 10, 17.5, 1.2, z=33, dz=1, rot=8, m=IRON2)      # greave plate lines
    s.ell(-30, -50, 14, 10, z=28, dz=10, m=BRASS, p=2.6)
    s.ell(-44, -8, 30, 10, z=24, dz=11, m=IRON, p=P, clip=lambda lx, ly: ly > 0.6)
    s.ell(-68, -8, 7, 6, z=30, dz=6, m=BRASS, p=2.6, clip=lambda lx, ly: ly > 0.6)

    # ---------------- HIPS: hanging hull-plate tassets ----------------
    for (x, rot, z) in [(-40, 22, 26), (-18, 8, 30), (6, -4, 24), (30, -16, 8), (50, -26, -4)]:
        s.ell(x, -58, 14, 14, z=z, dz=8, rot=rot, m=IRON, p=3.5, clip=lambda lx, ly: ly < -0.2)
    s.ell(4, -66, 50, 11, z=6, dz=30, m=RUST, p=2.4, rot=-6)

    # ---------------- TORSO: clinker-built hull strakes, hunched forward ----------------
    hull = Mat(['#090D1A', '#10172A', '#19223A', '#25304C', '#36445F', '#4F6080', '#7486A4'], tex=seamsUV(10), spec=0.35, hi='#AFC0D8')
    mats.append(hull); HULL = len(mats) - 1
    s.ell(8, -102, 58, 46, z=0, dz=44, rot=-16, m=HULL, p=2.5)
    s.ell(-20, -76, 34, 20, z=22, dz=24, rot=-24, m=HULL, p=2.6)          # the bow-shaped belly
    # furnace heart
    fx, fy = LIGHT['x'], LIGHT['y']
    s.ell(fx, fy, 16, 16, z=56, dz=5, m=BRASS)
    s.ell(fx, fy, 12, 12, z=59, dz=2, m=FURN, uv=lambda lx, ly: (lx, ly))
    for k in (-7, -2, 3, 8):
        s.tube([(fx + k, fy - 11, 63, 1.2), (fx + k, fy + 11, 63, 1.2)], m=GRILLE)
    for a in range(0, 360, 45):
        r = np.radians(a)
        s.ell(fx + np.cos(r) * 14, fy + np.sin(r) * 14, 1.6, 1.6, z=62, dz=2, m=IRON2)

    # ---------------- FUNNEL: one great raked stack + a small one ----------------
    for (bx, by, tx, ty, r, z) in [(28, -140, 60, -210, 12, -26), (48, -130, 72, -178, 7, -34)]:
        s.tube([(bx, by, z, r), (tx, ty, z, r)], m=IRON, dzk=0.9)
        dx, dy = (tx - bx), (ty - by); L = np.hypot(dx, dy); ux, uy = dx / L, dy / L
        ang = np.degrees(np.arctan2(dy, dx))
        for t, w, mm in ((1.0, 3.5, BRASS), (0.55, 2.5, RUST), (0.3, 2.0, IRON2)):
            s.ell(bx + dx * t - ux * w, by + dy * t - uy * w, w, r + 1.8, z=z + 2, dz=r, rot=ang, p=4, m=mm)
        s.ell(tx + ux * 0.5, ty + uy * 0.5, r + 1.2, 2.6, z=z + 16, dz=1, rot=ang + 90, m=GRILLE)
    for (x, y, r) in [(62, -222, 9), (76, -218, 8), (90, -214, 7), (54, -230, 6), (102, -208, 6)]:
        if y - r > -OY + 1:
            s.ell(x, y, r, r * 0.8, z=-50, dz=r, m=SMOKE)

    # ---------------- SHOULDERS ----------------
    s.ell(48, -134, 28, 20, z=-12, dz=22, m=IRON, rot=-20, p=P)                   # far pauldron
    s.ell(-22, -142, 32, 20, z=34, dz=24, m=PLATE, rot=10, p=P)                   # near pauldron (turret)
    s.ell(-24, -130, 33, 6, z=40, dz=20, m=BRASS, rot=10, p=2.4, clip=lambda lx, ly: ly < 0.25)
    s.tube([(-36, -156, 60, 4.0), (-52, -164, 62, 3.6)], m=IRON2)                 # turret gun
    s.ell(-53, -164, 3.8, 3.8, z=64, dz=3, m=BRASS)

    # ---------------- HEAD: low and forward, visor + RAM jaw ----------------
    hx_, hy_ = -50, -120
    s.ell(hx_ + 6, hy_ - 1, 18, 14, z=72, dz=10, m=IRON, p=3.4, rot=-12)                  # pilothouse
    for ex in (-6, 6):                                                                     # porthole EYES
        s.ell(hx_ + ex, hy_ - 1, 5.2, 5.2, z=82, dz=2, m=BRASS)
        s.ell(hx_ + ex, hy_ - 1, 3.6, 3.6, z=84, dz=1, m=EYE, uv=lambda lx, ly: (lx, ly))
    # heavy brow plate cutting the top of the eyes (angry), sloping down to the front
    s.face([(hx_ - 14, hy_ - 2), (hx_ + 20, hy_ - 12), (hx_ + 22, hy_ - 18), (hx_ - 12, hy_ - 9)], n=(-0.3, -0.8, 0.5), z=90, m=IRON)
    s.face([(hx_ - 14, hy_ - 2), (hx_ + 20, hy_ - 12), (hx_ + 20, hy_ - 10), (hx_ - 13, hy_ + 0)], n=(-0.2, 0.6, 0.7), z=90, m=IRON2)
    s.ell(hx_ + 4, hy_ - 16, 12, 3.5, z=86, dz=4, m=BRASS, p=2.6, rot=-16)
    # ram jaw
    s.face([(hx_ - 4, hy_ + 6), (hx_ - 34, hy_ + 15), (hx_ + 6, hy_ + 12)], n=(-0.4, -0.5, 0.75), z=84, m=IRON)
    s.face([(hx_ + 6, hy_ + 12), (hx_ - 34, hy_ + 15), (hx_ + 8, hy_ + 19)], n=(-0.2, 0.8, 0.5), z=83, m=IRON2)
    s.ell(hx_ - 31, hy_ + 15, 3, 2.4, z=86, dz=2, m=BRASS)

    # ---------------- FAR ARM: fist + anchor chain ----------------
    s.tube([(66, -124, -28, 11), (78, -92, -28, 10), (80, -66, -26, 11)], m=IRON2)
    s.ell(80, -82, 14, 18, z=-22, dz=12, m=IRON, p=P, rot=-8)
    s.ell(82, -54, 16, 14, z=-20, dz=13, m=IRON, p=2.8)
    for k in range(4):
        s.ell(72, -60 + k * 5, 4.5, 2.2, z=-6, dz=3, m=BRASS)
    for i in range(12):
        y = -46 + i * 3.8; x = 86 + np.sin(i * 0.5) * 2
        if i % 2 == 0:
            s.ell(x, y, 2.8, 3.4, z=-6, dz=2.5, m=CHAIN, clip=lambda lx, ly: (lx * lx + ly * ly) < 0.2)
        else:
            s.ell(x, y, 1.3, 3.4, z=-5, dz=2, m=CHAIN)
    s.ell(92, -3, 11, 4, z=-4, dz=4, m=CHAIN)

    # ---------------- NEAR ARM: THE CANNON ----------------
    s.tube([(-34, -132, 50, 12), (-54, -100, 64, 11)], m=IRON2)
    s.ell(-58, -92, 11, 11, z=72, dz=10, m=BRASS)
    bx0, by0, mx0, my0 = -60, -88, -126, -50
    pts = []
    for i in range(13):
        t = i / 12
        r = 13 - 4.5 * t + (2.0 if i in (3, 4) else 0) + (3.0 if i == 12 else 0)
        pts.append((bx0 + (mx0 - bx0) * t, by0 + (my0 - by0) * t, 76, r))
    s.tube(pts, m=IRON)
    ang = np.degrees(np.arctan2(my0 - by0, mx0 - bx0))
    for t in (0.22, 0.5, 0.97):
        cx, cy = bx0 + (mx0 - bx0) * t, by0 + (my0 - by0) * t
        rr = 13 - 4.5 * t + 2.4 + (2.8 if t > 0.9 else 0)
        s.ell(cx, cy, 2.6, rr, z=78, dz=rr * 0.9, rot=ang, m=BRASS, p=3)
    s.ell(mx0 - 1.2, my0 + 0.8, 2.4, 7.2, z=92, dz=2, rot=ang, m=GRILLE)

    # ---------------- BARNACLES + KELP + RUST (where the sea sits: boots, shins, belly) ----------------
    rng = np.random.default_rng(7)
    def zat(x, y):
        i, j = int(y + OY), int(x + OX)
        return s.Z[i, j] if s.M[i, j] >= 0 else 0
    for (cx, cy, n, sp) in [(-44, -14, 9, 12), (46, -14, 6, 9), (-30, -32, 4, 6), (40, -74, 5, 10), (-2, -62, 4, 8), (-108, -56, 3, 5)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.6, sp * 0.6); r = rng.uniform(1.8, 3.4)
            s.ell(x, y, r, r * 0.9, z=zat(x, y) + 0.5, dz=r * 0.8, m=BARN,
                  clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.6 else None)
    for (x0, y0, L, sw) in [(-10, -62, 20, -1), (28, -60, 26, 1), (-34, -66, 18, 1), (-80, -66, 14, -1), (-112, -54, 10, 1)]:
        z0 = zat(x0, y0) + 2
        pts = [(x0 + np.sin(i * 0.7) * 1.6 * sw, y0 + i * 2, z0, 1.5 - i * 0.04) for i in range(int(L / 2))]
        s.tube(pts, m=KELP)
    for (x, y, L) in [(-4, -112, 14), (18, -118, 20), (36, -100, 14), (8, -84, 9)]:
        zz = zat(x, y)
        s.tube([(x, y, zz + 0.6, 1.0), (x + 0.5, y + L, zz + 0.6, 0.7)], m=RUST, dzk=0.1)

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

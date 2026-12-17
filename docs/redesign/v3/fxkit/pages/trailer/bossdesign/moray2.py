"""GRANDMOTHER MORAY, posable (Opus 5.5, 2026-12-17, round 266). The still is moray.py; this is the same design with a rig.
build(pose) -> (RGBA art image, feet (x, y) in the image, lantern (x, y) in boss space).
Pose keys: t (ms, idle waves), hx, hy (head position, pre-scale boss space; rest -58, -140), ang (head tilt, deg, + = snout down),
jaw (0 closed .. 1 wide), second (0..1, the second jaw shooting out) + gx, gy (its target, pre-scale boss space), glow (0..1 lantern),
eyes (0..1), extra (canvas px to the left), coil (-1..1 coils breathing)."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, rope, twist, spline
from moray import reticulate

K = 1.05
H, OY = 260, 250
REST = (-58, -140)


def hx(c):
    c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float)


def mixramp(a, b, k):
    return ['#%02X%02X%02X' % tuple(int(round(v)) for v in hx(x) * (1 - k) + hx(y) * k) for x, y in zip(a, b)]


GLOWR = ['#3A1A0C', '#7A3412', '#D2701C', '#FFC45A', '#FFF4D0']
GHOST = ['#0E2A12', '#2E6A2C', '#7ACC4A', '#C8FF8A', '#F4FFE0']
GLOWD = ['#140A06', '#1E1008', '#2A160A', '#36200E', '#402812']
EYER = ['#0E1E2A', '#5AB4D8', '#BFF0FF', '#F4FFFF']
EYED = ['#06080A', '#0E1418', '#16202A', '#1E2A34']


def build(pose=None):
    P = dict(t=0, hx=REST[0], hy=REST[1], ang=0, jaw=1.0, second=0, gx=-200, gy=-40, glow=1.0, eyes=1.0, extra=0, coil=0, ghost=0.0)
    P.update(pose or {})
    t = P['t']
    extra = int(P['extra'])
    W, OX = 360 + extra, 190 + extra
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = K
    SKIN, HEAD, BELLY, FIN, GUM, TOOTH, EYE, GLOW, DARK, BARN, ROPE, WOOD, IRON, FLESH = range(14)
    skin = Mat(['#0E1008', '#1A1E0E', '#2A3014', '#3E461C', '#586226', '#788434', '#9CA84A'], tex=reticulate, lit=1.3)
    head = Mat(['#0E1008', '#1A1E0E', '#2A3014', '#3E461C', '#586226', '#788434', '#9CA84A'], tex=reticulate, lit=1.3)
    belly = Mat(['#1E1A10', '#322C18', '#4C4424', '#6A6034', '#8C8048', '#B0A260'], lit=0.8)
    fin = Mat(['#120E0A', '#221A10', '#342818', '#4A3A22', '#64502E'], lit=1.2)
    gum = Mat(['#14060A', '#2C0C14', '#4A1420', '#6C2030', '#8E3040'], lit=1.0)
    tooth = Mat(['#3A3228', '#625646', '#8E806A', '#BCB09A', '#E8E0CC'])

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.3, 3, np.where(r < 0.6, 2, np.where(r < 0.85, 1, 0)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=mixramp(EYED, EYER, P['eyes']), lit=0, rim=False)

    def glow_e(c):
        u, v = c['U'], c['V']
        r = np.hypot(u, v * 0.85)
        bars = (np.abs(u) < 0.08) | (np.abs(np.abs(u) - 0.42) < 0.07) | (np.abs(v + 0.62) < 0.08) | (np.abs(v - 0.62) < 0.08)
        core = np.where(r < 0.3, 4, np.where(r < 0.55, 3, np.where(r < 0.78, 2, 1)))
        return np.where(bars & (r < 0.8), 0, core)
    glow = Mat(['#000000'], emis=glow_e, emisRamp=mixramp(GLOWD, mixramp(GLOWR, GHOST, P['ghost']), min(1, P['glow'])), lit=0, rim=False)
    dark = Mat(['#030304', '#08060A', '#0E0A10'])
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    wood = Mat(['#0E0806', '#1A100A', '#28180E', '#3A2414', '#50341C', '#6C4826'])
    iron = Mat(['#08090E', '#12141C', '#1E222E', '#2E3444', '#454E62'], spec=0.5)
    flesh = Mat(['#2A0E14', '#4A1822', '#6E2632', '#933A44', '#B8565A', '#D87A74'], lit=1.0)
    mats = [skin, head, belly, fin, gum, tooth, eye, glow, dark, barn, ropem, wood, iron, flesh]
    w = lambda i, j=0, a=1.0: np.sin(t / 650.0 + i * 1.7 + j * 0.9) * a
    cb = 1 + 0.03 * P['coil']

    # ================= THE COILS on the deck (behind) + the tail curling with its fin =================
    coil_back = [(70, -18, -30), (96, -30 * cb, -30), (100, -56 * cb, -30), (80, -70 * cb, -26), (52, -64 * cb, -20), (40, -40, -14)]
    Pc = spline(coil_back, 60)
    s.tube([(p[0], p[1], p[2], 15 - 3 * i / 59) for i, p in enumerate(Pc)], m=SKIN)
    T = spline([(70, -18, -30), (110, -10, -34), (134, -14 + w(1, 0, 2), -34), (146 + w(2, 1, 3), -28 + w(3, 1, 3), -34), (140 + w(4, 2, 5), -40 + w(5, 2, 5), -34)], 50)
    s.tube([(p[0], p[1], p[2], 13 * (1 - i / 49) + 2) for i, p in enumerate(T)], m=SKIN)
    s.tube([(p[0], p[1] - (13 * (1 - i / 49) + 2) * 0.9, p[2] - 2, 2.6 * (1 - i / 49) + 1.5) for i, p in enumerate(T)], m=FIN)
    C = spline([(40, -40, -14), (10, -14, 10), (-30, -14, 26), (-58, -22, 30), (-50, -40 * cb, 30), (-18, -40 * cb, 26), (8, -40, 22)], 80)
    s.tube([(p[0], p[1], p[2], 17) for p in C], m=SKIN)
    s.tube([(p[0], p[1] - 15, p[2] - 3, 3) for p in C], m=FIN)

    # ================= THE NECK: from the coil to the head, bending with the head's position =================
    hx_, hy_ = P['hx'], P['hy']
    ang = P['ang']
    dhx, dhy = hx_ - REST[0], hy_ - REST[1]
    ra = np.radians(ang); ca, sa = np.cos(ra), np.sin(ra)

    def HP(x, y):   # a point in the head's frame (relative to the head centre at rest) -> boss space
        return (hx_ + x * ca - y * sa, hy_ + x * sa + y * ca)
    nk = HP(20, 6)
    ctrl = [(8, -40), (26 + dhx * 0.15 + w(0, 1, 1.5), -64 + dhy * 0.2), (16 + dhx * 0.4 + w(1, 1, 2), -96 + dhy * 0.45),
            (-14 + dhx * 0.75 + w(2, 1, 1.5), -118 + dhy * 0.8), nk]
    N = spline([(x, y, z) for (x, y), z in zip(ctrl, (22, 30, 34, 36, 40))], 80)
    rad = [20 - 3 * i / 79 for i in range(80)]
    s.tube([(p[0], p[1], p[2], r) for p, r in zip(N, rad)], m=SKIN)
    for i in range(80):
        p = N[i]; q = N[min(79, i + 1)]
        tx, ty = q[0] - p[0], q[1] - p[1]; L = np.hypot(tx, ty) or 1
        nx_, ny_ = ty / L, -tx / L
        s.ell(p[0] + nx_ * (rad[i] + 1), p[1] + ny_ * (rad[i] + 1), 3.2, 3.2, z=p[2] - 8, dz=2, m=FIN)
    # pale belly stripe on the front of the neck (the left-hand side of the curve)
    bel = []
    for i in range(0, 72):
        p = N[i]; q = N[min(79, i + 1)]
        tx, ty = q[0] - p[0], q[1] - p[1]; L = np.hypot(tx, ty) or 1
        bel.append((p[0] - ty / L * rad[i] * 0.55, p[1] + tx / L * rad[i] * 0.55, p[2] + 9, max(4, rad[i] * 0.42)))
    s.tube(bel, m=BELLY)
    # the swallowed lantern in her throat: rides the neck at 55 % of its length
    li = int(0.55 * 79); lp, lq = N[li], N[li + 1]
    lang = np.degrees(np.arctan2(lq[1] - lp[1], lq[0] - lp[0]))
    TX, TY = lp[0] - 6, lp[1] + 2
    s.ell(TX, TY, 15, 12, z=46, dz=8, rot=lang - 54, m=SKIN)
    s.ell(TX - 1, TY, 9.5 * (1 + 0.06 * max(0, P['glow'] - 1)), 11.5, z=54, dz=3, rot=lang - 48, m=GLOW, uv=lambda lx, ly: (lx, ly))

    # ================= THE HEAD (in its own frame) =================
    j = P['jaw']
    def ell(x, y, rx, ry, z, dz, rot, m, p=2.0, uv=None):
        q = HP(x, y); s.ell(q[0], q[1], rx, ry, z=z, dz=dz, rot=rot + ang, m=m, p=p, uv=uv)
    def tube(pts, m):
        s.tube([(*HP(x, y), z, r) for (x, y, z, r) in pts], m=m)
    def face(pts, n, z, m):
        s.face([HP(x, y) for x, y in pts], n=n, z=z, m=m)
    ell(10, -6, 30, 19, 44, 18, 10, HEAD, p=2.2)
    ell(-16, -2, 26, 9, 48, 10, 6, HEAD, p=2.2)
    jl = [(12, 8), (-10, 12 + 10 * j), (-34, 14 + 20 * j), (-42, 14 + 23 * j)]          # the lower jaw drops with j
    tube([(jl[0][0], jl[0][1], 46, 8), (jl[1][0], jl[1][1], 48, 6.5), (jl[2][0], jl[2][1], 48, 4.5), (jl[3][0], jl[3][1], 48, 3)], HEAD)
    tube([(8, 14, 54, 2), (-10, 14 + 12 * j, 55, 1.8), (-34, 15 + 22 * j, 55, 1.4)], BELLY)
    if j > 0.15:
        face([(-40, 2), (12, 4), (10, 12), (-36, 13 + 20 * j)], (0, 0, 1), 44, GUM)
        ell(2, 13, 9, 3 + 4 * j, 45, 2, 22, DARK)
    for k in range(9):                                                                    # upper needle teeth
        x, y = -38 + k * 4.6, 5 + k * 0.6
        tube([(x, y - 1, 54, 1.7), (x - 0.6, y + 7 - (k % 2) * 2, 54, 0.4)], TOOTH)
    for k in range(8):                                                                    # lower teeth ride the jaw
        u_ = k / 7.0
        x = -34 + k * 5.0
        y = 14 + (14 + 20 * j - 14) * (1 - u_) * 0 + (13 + 19 * j) * (1 - u_ * 0.85) - (13 + 19 * j) * 0 - 1
        y = 14 + (20 * j) * (1 - u_ * 0.9) - 1
        tube([(x, y, 56, 1.7), (x + 0.3, y - 7 + (k % 2) * 2, 56, 0.4)], TOOTH)
    tube([(-38, -4, 56, 1.8), (-44, -10, 56, 1.2)], HEAD)                                   # nostril tube
    ell(-8, -12, 5.6, 5.0, 62, 3, 0, DARK)
    ell(-8, -12, 4.0, 3.8, 64, 1, 0, EYE, uv=lambda lx, ly: (lx, ly))
    face([(-18, -13), (4, -20), (4, -16), (-18, -10)], (-0.2, -0.8, 0.6), 66, HEAD)
    ell(30, 2, 1.6, 6, 60, 1, 20, DARK)

    # ================= THE SECOND JAW: out of her throat on a fleshy stalk, to the target =================
    e = P['second']
    base = HP(-16, 12); rest_tip = HP(-22, 13)
    if e <= 0.01:
        tube([(6, 13, 50, 5), (-12, 14, 52, 4.5), (-22, 13, 53, 3.6)], BELLY)
        ell(-24, 13, 5, 4.5, 54, 3, 0, GUM)
        tip = rest_tip; tang = ang
    else:
        G = (P['gx'], P['gy'])
        tip = (rest_tip[0] + (G[0] - rest_tip[0]) * e, rest_tip[1] + (G[1] - rest_tip[1]) * e)
        mid = ((base[0] + tip[0]) / 2, min(base[1], tip[1]) - 8 * e)
        S_ = spline([(base[0], base[1], 52), (mid[0], mid[1], 60), (tip[0], tip[1], 64)], 60)
        s.tube([(p[0], p[1], p[2], 7.5 - 2.5 * i / 59) for i, p in enumerate(S_)], m=FLESH)
        for i in range(4, 56, 6):                                                         # ribbed throat
            p, q = S_[i], S_[i + 1]
            aa = np.degrees(np.arctan2(q[1] - p[1], q[0] - p[0])) + 90
            s.ell(p[0], p[1], 1.0, 7.0 - 2.5 * i / 59, z=p[2] + 6, dz=1, rot=aa, m=GUM)
        tang = np.degrees(np.arctan2(S_[-1][1] - S_[-4][1], S_[-1][0] - S_[-4][0])) + 180
        s.ell(tip[0], tip[1], 10, 8.5, z=66, dz=6, m=FLESH, rot=tang)
        s.ell(tip[0] + np.cos(np.radians(tang)) * -3, tip[1] + np.sin(np.radians(tang)) * -3, 6, 3, z=72, dz=1, m=GUM, rot=tang)
    # the second jaw's teeth (a small snapping mouth at the tip)
    rt = np.radians(tang); c2, s2 = np.cos(rt), np.sin(rt)
    for k in range(4):
        for sgn in (-1, 1):
            bx_, by_ = (-3 - k * 2.6 + (3 if e > 0.01 else 0)) * (1.4 if e > 0.01 else 1), sgn * (5.5 if e > 0.01 else 3.6)
            ex_, ey_ = bx_ - 1.6, sgn * 0.4
            p0 = (tip[0] + bx_ * c2 - by_ * s2, tip[1] + bx_ * s2 + by_ * c2)
            p1 = (tip[0] + ex_ * c2 - ey_ * s2, tip[1] + ex_ * s2 + ey_ * c2)
            s.tube([(p0[0], p0[1], 70, 1.1), (p1[0], p1[1], 70, 0.4)], m=TOOTH)

    # ================= THE WRECK in her coils, barnacles =================
    s.tube([(-80, -6, 40, 4.5), (-30, -34, 40, 4), (4, -54, 36, 3.6)], m=WOOD)
    s.ell(-80, -6, 4.5, 5, z=44, dz=3, m=DARK)
    rope(s, [(-60, -12, 46), (-40, -30, 48), (-24, -24, 46), (-8, -36, 44), (6, -30, 42)], 1.4, ROPE)
    s.ell(-62, -42, 5, 3, z=40, dz=3, rot=-30, m=IRON)
    rng = np.random.default_rng(4)
    for (cx, cy, n, sp) in [(-30, -20, 6, 12), (70, -30, 5, 12), (-20, -28, 3, 6)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3)
            i, jj = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= jj < W and s.M[i, jj] in (SKIN, HEAD):
                s.ell(x, y, r, r * 0.9, z=s.Z[i, jj] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)

    gl = P['glow']
    gc = '#%02X%02X%02X' % tuple(int(v) for v in hx('#FFB040') * (1 - P['ghost']) + hx('#B8FF7A') * P['ghost'])
    light = dict(x=TX, y=TY, z=64, col=gc, power=1.5 * gl, reach=30 * (0.8 + 0.4 * min(gl, 1.6)), shadow=False, mix=(0.0, 0.42, 0.6, 0.78),
                 ramp=mixramp(['#4A2414', '#A2561E', '#F4A646'], ['#1E3A2A', '#4E8A3E', '#A6E070'], P['ghost']), skip=[GLOW])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.55, plight=light if gl > 0.03 else None,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), (TX * K, TY * K), (tip[0] * K, tip[1] * K)


if __name__ == '__main__':
    from sheet import hero
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    tests = {'rest': {}, 'closed': dict(jaw=0.05), 'lunge': dict(hx=-110, hy=-96, ang=22, jaw=1),
             'grab': dict(second=1, gx=-220, gy=-36, extra=120, jaw=1), 'dead': dict(hx=-80, hy=-34, ang=34, jaw=0.4, eyes=0.1, glow=0.1)}
    for k, p in tests.items():
        img, feet, L, tip = build(p)
        hero(img, 2).save(os.path.join(out, 'moray2-%s.png' % k))

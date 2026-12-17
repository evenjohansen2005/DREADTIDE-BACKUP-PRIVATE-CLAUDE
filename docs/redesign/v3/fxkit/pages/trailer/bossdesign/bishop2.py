"""BISHOP UNDERTOW v2: the posable model (Opus 5.5, 2026-12-16; owner entry 239: "bishop undertow looks like he could be in the game").
v2 fixes my own weak list: a sea creature first, a priest second. The robe is shorter and ragged, tentacles spill out of the hem across
the deck and three big tentacles rise behind him (the plain triangle is broken). The crook and the censer hang clear of the body.
The sleeve ends in tentacle fingers wrapped round the staff, not a ball. No comb-like gold hem. The mantle-mitre is shaded with real squid fins.
build(pose) -> (RGBA image at art resolution, feet (x, y) in the image, story light (x, y) in boss space).
Pose keys (all optional): t (ms, drives the idle waves), breath (-1..1), lean (px), staff (deg, - = top toward the crew),
sway (deg, the censer's pendulum, - = toward the crew), raise (0..1 far hand), grab (0..1) + gx, gy (target in boss space, art px),
sink (px, defeat), light (0..1 censer), eyes (0..1), extra (px of canvas to the left for long reaches), flood (0..1 hem darkened)."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 0.86
H, OY = 250, 240


def hx(c):
    c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float)


def mixramp(a, b, k):
    return ['#%02X%02X%02X' % tuple(int(round(v)) for v in hx(x) * (1 - k) + hx(y) * k) for x, y in zip(a, b)]


def folds(c):
    x = c['X'] + np.sin(c['Y'] * 0.06) * 3
    w = np.sin(x * 0.42) + 0.5 * np.sin(x * 0.17 + 1.3)
    t = np.zeros(x.shape, int)
    t[w > 0.9] += 1
    t[w < -0.8] -= 1
    t[w < -1.2] -= 1
    return t


def spots(c):
    xi = np.floor(c['U'] / 2.6).astype(np.int64); yi = np.floor(c['V'] / 2.6).astype(np.int64)
    h = ((xi * 374761393 + yi * 668265263) & 0xFFFFFFFF)
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    t = np.zeros(xi.shape, int)
    t[(h % 6) == 0] -= 2
    t[(h % 11) == 1] += 1
    return t


def mantle_t(c):
    """squid mantle: chromatophore spots + faint long ridges along the tube."""
    t = spots(c)
    v = c['V']
    t[np.abs(v) > 0.86] -= 1
    t[(np.abs(v - 0.35) < 0.07)] += 1
    return t


def net(c):
    a = (np.floor(c['X'] + c['Y']).astype(int) % 5 == 0) | (np.floor(c['X'] - c['Y']).astype(int) % 5 == 0)
    t = np.zeros(a.shape, int)
    t[a] -= 2
    return t


def rot(p, c, a):
    """rotate point p about c by a degrees (screen, y down)."""
    r = np.radians(a); ca, sa = np.cos(r), np.sin(r)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * ca - y * sa, c[1] + x * sa + y * ca)


def ease(x):
    x = min(1, max(0, x)); return x * x * (3 - 2 * x)


GREEN = ['#2E6A2C', '#7ACC4A', '#C8FF8A', '#F4FFE0']
DEAD = ['#0A120C', '#142018', '#1E2C22', '#26362A']
EYES = ['#140608', '#A2420E', '#FFB436', '#FFE9A0']
EYES_DEAD = ['#0A0406', '#24100C', '#3A1E14', '#4A2A1C']


def build(pose=None):
    P = dict(t=0, breath=0, lean=0, staff=0, sway=0, raise_=0, grab=0, gx=-200, gy=-40, sink=0, light=1.0, eyes=1.0, extra=0, flood=0, chain=0)
    P.update(pose or {})
    t = P['t']
    extra = int(P['extra'])
    W, OX = 260 + extra, 140 + extra
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = K
    sink = P['sink']
    U = (P['lean'], -1.6 * P['breath'] + sink)          # offset of the upper body
    D = (0, sink)                                          # offset of the lower body

    def u(x, y): return (x + U[0], y + U[1])
    def d(x, y): return (x + D[0], y + D[1])

    ROBE, GOLD, SKIN, FLESH, SUCK, BONE, EYE, GLASS, BRASS, NET, CORK, ROPE, KELP, BARN, CHAIN, DARK, MANTLE, FIN = range(18)
    robe = Mat(['#060C0E', '#0B1517', '#112022', '#1A2E2E', '#26403C', '#365750'], tex=folds, lit=0.45)
    gold = Mat(['#1E1408', '#36260E', '#563E16', '#7A5C22', '#A07C34', '#C8A050'], spec=0.6, hi='#F4DC90', lit=0.5)
    skin = Mat(['#1C1420', '#30223A', '#4A3650', '#685068', '#8C7286', '#B49CA8', '#D8C6C6'], tex=spots, lit=1.7)
    flesh = Mat(['#22101A', '#3C1A2C', '#5C2842', '#803A58', '#A65470', '#CC7A8C'], lit=1.7)
    suck = Mat(['#4A2A34', '#7A4E58', '#B08888', '#DCC0B4'], lit=1.2)
    bone = Mat(['#2A2420', '#4A4038', '#71645A', '#9C8E80', '#C8BCAC', '#EAE2D2'])
    er = mixramp(EYES_DEAD, EYES, min(1.0, max(0.0, P['eyes'])))

    def eye_e(c):
        lx, ly = c['U'], c['V']
        r = np.hypot(lx, ly)
        pupil = (np.abs(ly - 0.1 - 0.42 * np.abs(np.sin(lx * 2.6))) < 0.2) & (np.abs(lx) < 0.75)
        return np.where(pupil, 0, np.where(r < 0.55, 3, np.where(r < 0.82, 2, 1)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=er, lit=0, rim=False)
    gr = mixramp(DEAD, GREEN, min(1.0, max(0.0, P['light'])))

    def glass_e(c):
        r = np.hypot(c['U'], c['V'] * 0.8)
        return np.where(r < 0.35, 3, np.where(r < 0.62, 2, np.where(r < 0.85, 1, 0)))
    glass = Mat(['#000000'], emis=glass_e, emisRamp=gr, lit=0, rim=False)
    brass = Mat(['#1A1208', '#33240E', '#584018', '#806024', '#AC8A3A', '#D8B866'], spec=0.6)
    netm = Mat(['#14161A', '#24282C', '#383C3E', '#545650', '#767264'], tex=net)
    cork = Mat(['#2A160C', '#4A2A14', '#70421E', '#965E2C', '#BC8044'])
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    kelp = Mat(['#081610', '#10241A', '#1A3626', '#284C34', '#3A6444'])
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    chainm = Mat(['#0E0C10', '#1E1A1C', '#3A3230', '#5E544C', '#8A7E70'], spec=0.6)
    dark = Mat(['#030406', '#07090C', '#0C1014'])
    mantle = Mat(['#1C1420', '#30223A', '#4A3650', '#685068', '#8C7286', '#B49CA8', '#D8C6C6'], tex=mantle_t, lit=1.5)

    def fin_t(c):   # fin rays
        k = np.floor(c['U'] * 0.9 + c['V'] * 0.25).astype(int) % 3
        tt = np.zeros(k.shape, int); tt[k == 0] -= 1
        return tt
    fin = Mat(['#1C1420', '#30223A', '#4A3650', '#685068', '#8C7286', '#B49CA8'], tex=fin_t, lit=1.5)
    mats = [robe, gold, skin, flesh, suck, bone, eye, glass, brass, netm, cork, ropem, kelp, barn, chainm, dark, mantle, fin]
    w = lambda i, j=0, a=1.0: np.sin(t / 700.0 + i * 1.7 + j * 0.9) * a        # idle wave

    # ================= BEHIND: three great tentacles rising from his back (the triangle is broken) =================
    for i, (ctrl, r0) in enumerate([
            ([(30, -60), (52, -86), (70, -120), (66, -150), (52, -160), (46, -150)], 9),
            ([(34, -40), (62, -54), (86, -76), (96, -104), (88, -118), (80, -110)], 8),
            ]):
        pts = []
        for j, (x, y) in enumerate(ctrl):
            a = j / (len(ctrl) - 1)
            x2, y2 = d(x + w(i, j, 3.5 * a), y + w(i + 3, j, 2.5 * a))
            pts.append((x2, y2, -34 - i * 2))
        tentacle(s, pts, r0, 1.3, FLESH, sucker=SUCK, side=1, every=3)

    # ================= FAR ARM raised (behind) =================
    ra = P['raise_']
    sh = u(22, -106)
    el = u(36 - 4 * ra, -128 - 10 * ra)
    wr = u(42 - 6 * ra, -140 - 18 * ra)
    s.tube([(sh[0], sh[1], -26, 9), (el[0], el[1], -26, 11), (wr[0], wr[1], -26, 12)], m=ROBE)
    s.ell(wr[0] + 1, wr[1] - 3, 12, 5, z=-20, dz=5, rot=-60, m=GOLD, p=2.4)
    for k, (ex, ey) in enumerate([(-8, -28), (0, -32), (8, -27), (14, -17)]):
        tip = (wr[0] + ex + w(k, 2, 2), wr[1] + ey + w(k, 5, 2))
        tentacle(s, [(wr[0] + 2, wr[1] - 4, -18), ((wr[0] + tip[0]) / 2 + 1, (wr[1] + tip[1]) / 2, -18), (tip[0], tip[1], -18)], 2.8, 1.1, SKIN)

    # ================= TENTACLES spilling from under the hem across the deck =================
    hem = [([(-14, -10), (-44, -6), (-72, -6), (-90, -14), (-86, -26), (-76, -24)], 8.5, 28),
           ([(2, -10), (-18, -4), (-38, -3), (-54, -8), (-56, -18)], 7, 40),
           ([(26, -10), (50, -6), (76, -8), (92, -20), (86, -32), (78, -28)], 8, -6),
           ([(18, -8), (36, -3), (58, -3), (68, -10), (62, -18)], 6.5, 34),
           ([(-6, -8), (-26, -2), (-50, -1), (-64, -4)], 5.5, 46),
           ([(36, -14), (64, -18), (84, -34), (84, -48), (76, -50)], 6, -16)]
    for i, (ctrl, r0, z) in enumerate(hem):
        pts = []
        for j, (x, y) in enumerate(ctrl):
            a = j / (len(ctrl) - 1)
            yy = y + w(i + 7, j, 3.0 * a) - (2.0 * a * a if j > 1 else 0)
            x2, y2 = d(x + w(i + 11, j, 2.0 * a), min(yy, -1.2 - r0 * (1 - a) * 0.8 if j else yy))
            pts.append((x2, y2, z))
        tentacle(s, pts, r0, 1.2, FLESH, sucker=SUCK, side=-1, every=3)

    # ================= THE COPE: shorter, ragged, swaying =================
    s.floor = min(0, -14 + sink)
    bt = 1 + 0.03 * P['breath']
    c0 = u(4, -112); c1 = u(6, -80)
    s.tube([(c0[0], c0[1], 0, 24 * bt), (c1[0], c1[1], 2, 35 * bt), (8 + U[0] * 0.5, -40 + D[1], 4, 46), (10, -16 + D[1], 4, 50), (10, -2 + D[1], 4, 50)], m=ROBE)
    s.floor = 0
    # ragged tatters hanging from the hem
    rng = np.random.default_rng(3)
    for k in range(11):
        x = -36 + k * 8.4 + rng.uniform(-2, 2)
        L = rng.uniform(6, 14)
        sw = w(k, 1, 1.5)
        s.ell(*d(x + sw * 0.5, -14 + L * 0.5), rng.uniform(3.2, 5.0), L * 0.62, z=34 - abs(x - 6) * 0.35, dz=3, rot=sw * 4, m=ROBE,
              clip=lambda lx, ly: (ly > 0.2) & (np.abs(lx) > (1 - ly) * 0.9))
    # gold trim only down the cope's front edge, and a few barnacles + kelp on the cloth
    tr = [u(-10, -110), u(-18, -84), ((-26 + U[0] * 0.5), -50 + D[1]), (-34, -18 + D[1])]
    s.tube([(x, y, 44 - k * 2, 1.8) for k, (x, y) in enumerate(tr)], m=GOLD)
    for (cx, cy, n, sp) in [(-24, -24, 5, 8), (30, -22, 5, 9), (-4, -36, 3, 6)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5) + D[1]; r = rng.uniform(1.6, 3)
            i, j = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= j < W and s.M[i, j] == ROBE:
                s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)

    # ================= SHOULDERS: a mozzetta of fishing net, cork floats =================
    m0 = u(2, -104)
    s.ell(m0[0], m0[1], 32, 16, z=26, dz=16, m=NET, p=2.4)
    rope(s, [(*u(-30, -100), 40), (*u(-14, -92), 44), (*u(8, -90), 44), (*u(30, -96), 38)], 2.0, ROPE)
    for k, x in enumerate((-24, -12, 2, 16, 28)):
        y = -92 + abs(x) * 0.12 + (3 if k % 2 else 0) + 4
        s.ell(*u(x, y), 3.2, 4.2, z=46, dz=3, m=CORK, p=2.6)

    # ================= HEAD: the squid mantle IS the mitre =================
    hx_, hy_ = u(-10, -126)
    hy_ += 3 * (1 - P['eyes']) * (sink > 0)
    s.ell(hx_, hy_, 17, 13, z=40, dz=14, m=SKIN)
    bend = w(1, 0, 1.2)
    s.tube([(hx_ + 2, hy_ - 6, 38, 14.5), (hx_ + 5 + bend * 0.3, hy_ - 30, 34, 11.5), (hx_ + 9 + bend * 0.7, hy_ - 50, 30, 7.5), (hx_ + 14 + bend, hy_ - 62, 30, 3.5)],
           m=MANTLE, dzk=1.1)
    # squid fins: two curved lobes forming the mitre's arrowhead (shaded, not flat)
    s.ell(hx_ + 11 + bend * 0.8, hy_ - 55, 25, 11, z=26, dz=6, rot=-6, m=FIN, p=1.35)            # the squid's diamond fin = the mitre's points
    s.ell(hx_ + 1, hy_ - 8, 16.5, 3.6, z=50, dz=8, m=GOLD, p=3, rot=-4)      # the gold circlet
    for (ex, ey, r, z) in [(hx_ - 12, hy_ - 1, 5.8, 54), (hx_ + 3, hy_ - 2, 5.0, 52)]:
        s.ell(ex, ey, r + 1.4, r + 1.2, z=z - 1, dz=3, m=FLESH)
        s.ell(ex, ey, r, r, z=z + 2, dz=2, m=EYE, uv=lambda lx, ly: (lx, ly))
        s.face([(ex - r - 1.5, ey - r * 0.6), (ex + r + 1.5, ey - r * 0.2), (ex + r + 1.5, ey - r - 2), (ex - r - 1.5, ey - r - 1.4)], n=(-0.2, -0.7, 0.7), z=z + 5, m=SKIN)

    # ================= THE TENTACLE BEARD (one of them is the GRAB) =================
    beard = [((-20, -118), (-34, -90), (-30, -66), (-38, -58)), ((-14, -116), (-22, -88), (-18, -60), (-26, -50)),
             ((-8, -116), (-10, -88), (-6, -62), (-12, -54)), ((-2, -117), (2, -92), (0, -72), (6, -66)),
             ((-24, -120), (-46, -98), (-50, -80), (-58, -78)), ((4, -118), (12, -96), (10, -78), (16, -74))]
    g = ease(P['grab'])
    for i, b in enumerate(beard):
        z0 = 58 - i * 0.8
        pts = [(*u(b[j][0] + w(i, j, 1.6 * j / 3), b[j][1] + w(i + 2, j, 1.2 * j / 3)), z0 + (2 if j else 0)) for j in range(4)]
        r0 = 4.2 - (0.6 if i >= 4 else 0)
        if i == 4 and g > 0:
            # the grab: the tentacle shoots out across the deck and coils round the target
            R = pts[0]; G = (P['gx'], P['gy'])
            rest = spline(pts, 8)
            mid = ((R[0] + G[0]) / 2, min(R[1], G[1]) - 26)
            tgt = [R, ((R[0] * 2 + mid[0]) / 3, (R[1] * 2 + mid[1]) / 3 - 6, z0), (mid[0], mid[1], z0), ((mid[0] + G[0]) / 2, (mid[1] + G[1]) / 2 - 6, z0),
                   (G[0] + 10, G[1] - 8, z0 + 6), (G[0] - 2, G[1] + 9, z0 + 8), (G[0] - 11, G[1] - 1, z0 + 6), (G[0] + 1, G[1] - 10, z0 + 4)]
            pts = [(rest[j][0] * (1 - g) + tgt[j][0] * g, rest[j][1] * (1 - g) + tgt[j][1] * g, z0 + 30 * g) for j in range(8)]
            pts[0] = R
            tentacle(s, pts, r0 + 1.8 * g, 1.6 + 2.2 * g, FLESH, sucker=SUCK, side=1, every=3, n=110)
            continue
        Q = tentacle(s, pts, r0, 1.0, FLESH, sucker=SUCK, side=1 if i % 2 else -1, every=4, sr=0.4)
        if i < 4:
            q = Q[int(len(Q) * 0.45)]
            s.ell(q[0] / 1, q[1], 4.2, 2, z=q[2] + 4, dz=2, m=GOLD, p=2.6)

    # ================= THE CROZIER (whale spine, ammonite crook), held out clear of the body =================
    hand = u(-52, -100)
    dyh = hand[1] + 100          # the staff travels with the hand (breath, the defeat's sink)
    A = P['staff']
    sx = hand[0]
    R_ = lambda x, y: rot((x, y), hand, A)
    for k in range(17):
        y = -4 - k * 9.2 + dyh
        cx, cy = R_(sx, y)
        s.ell(cx, cy, 4.6, 3.4, z=62, dz=4, m=BONE, p=2.8, rot=A)
        q = R_(sx, y + 4.4); s.ell(q[0], q[1], 3.0, 1.4, z=61, dz=2, m=DARK, rot=A)
        if k % 2 == 0:
            for sgn in (1, -1):
                q = R_(sx + 5 * sgn, y - 1); s.ell(q[0], q[1], 2.2, 1.2, z=60, dz=1.5, m=BONE, rot=A)
    th = np.linspace(0, 2.6 * np.pi, 70)
    rr = 3 + 13 * (th / th[-1])
    ccx, ccy = sx - 14, -168 + dyh
    pts = [(*R_(ccx + np.cos(a + 0.2) * r, ccy + np.sin(a + 0.2) * r * 0.95), 64, 1.4 + 3.6 * (a / th[-1])) for a, r in zip(th, rr)]
    pts = pts[::-1]
    pts.append((*R_(sx, -160 + dyh), 64, 5))
    s.tube(pts, m=BONE)
    for a, r in list(zip(th, rr))[6::6]:
        q = R_(ccx + np.cos(a + 0.2) * r, ccy + np.sin(a + 0.2) * r * 0.95)
        s.ell(q[0], q[1], 1.0, 1.0 + 2.6 * (a / th[-1]), z=70, dz=1.5, rot=np.degrees(a + 0.2) + A, m=DARK)
    # near sleeve: a flared bell cuff with tentacle fingers round the staff (no ball)
    s0 = u(-14, -108); s1 = u(-30, -102); s2 = (hand[0] + 12, hand[1] + 1)
    s.tube([(s0[0], s0[1], 44, 10), (s1[0], s1[1], 52, 12), (s2[0], s2[1], 56, 12.5)], m=ROBE)
    s.ell(s2[0] - 3, s2[1] + 1, 4.5, 14, z=58, dz=4, rot=-12, m=GOLD, p=2.4)                    # the cuff's gold rim
    s.ell(s2[0] - 4, s2[1] + 1, 2.6, 11, z=60, dz=2, rot=-12, m=DARK)                            # the dark mouth of the sleeve
    for k in range(4):                                                                         # tentacle fingers wrapping the staff
        y0 = hand[1] - 7 + k * 4.4
        tentacle(s, [(s2[0] - 4, y0 + 1, 62), (hand[0] + 4, y0 - 1, 66), (hand[0] - 5, y0 + 1, 68), (hand[0] - 3 + (2 if k % 2 else -1), y0 + 4, 68)],
                 2.4, 1.0, SKIN)
    # chain from the crook tip to the censer (a pendulum)
    tip = R_(ccx - 14, -156 + dyh)
    Lc = 30 + P['chain']
    th_ = np.radians(P['sway'])
    C = (tip[0] + np.sin(th_) * Lc, tip[1] + np.cos(th_) * Lc)
    chain(s, tip, (C[0] - np.sin(th_) * 15, C[1] - np.cos(th_) * 15), CHAIN, link=3.2, z=72)
    ca = -P['sway'] * 0.8
    def cr(dx, dy): return rot((C[0] + dx, C[1] + dy), C, ca)
    q = cr(0, -13); s.ell(q[0], q[1], 7, 4, z=74, dz=4, m=BRASS, p=2.2, rot=ca, clip=lambda lx, ly: ly > 0.2)
    q = cr(0, -16); s.ell(q[0], q[1], 2.5, 2.5, z=76, dz=2, m=BRASS)
    s.ell(C[0], C[1], 7.2, 10, z=74, dz=6, m=GLASS, rot=ca, uv=lambda lx, ly: (lx, ly), p=2.6)
    for bxk in (-4.5, 0, 4.5):
        a_, b_ = cr(bxk, -10), cr(bxk, 10)
        s.tube([(a_[0], a_[1], 82, 0.9), (b_[0], b_[1], 82, 0.9)], m=BRASS)
    q = cr(0, 11); s.ell(q[0], q[1], 7.5, 3, z=78, dz=3, m=BRASS, p=2.4, rot=ca)
    q = cr(0, 15); s.ell(q[0], q[1], 3, 3, z=78, dz=2, m=BRASS)
    # kelp from the sleeve
    for (x0, y0, L) in [(s1[0] - 2, s1[1] + 8, 14), (s1[0] + 8, s1[1] + 8, 10)]:
        s.tube([(x0 + np.sin(k * 0.8 + t / 500) * 1.4, y0 + k * 2, 60, 1.4 - k * 0.05) for k in range(int(L / 2))], m=KELP)

    light = dict(x=C[0], y=C[1], z=72, col='#B8FF7A', power=1.8 * P['light'], reach=68, shadow=False, mix=(0.0, 0.32, 0.48, 0.64),
                 ramp=['#1E3A2A', '#4E8A3E', '#A6E070'], skip=[GLASS, BRASS, CHAIN])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.55, plight=light if P['light'] > 0.02 else None,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), (C[0] * K, C[1] * K)


if __name__ == '__main__':
    import time
    from sheet import hero
    t0 = time.time()
    img, feet, L = build()
    print('bake', round(time.time() - t0, 2), 's', img.size)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    img.save(os.path.join(out, 'bishop2-art.png'))
    hero(img, 3).save(os.path.join(out, 'bishop2-hero.png'))

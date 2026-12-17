"""BISHOP UNDERTOW: a drowned squid-priest (deck boss design, Opus 5.5, 2026-12-16). Faces LEFT (toward the crew)."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 0.86                    # final scale: the whole boss inside the 120-170 art px band (crew = 58)
W, H, OX, OY = 240, 250, 124, 240
CX, CY = -66, -112          # the censer (story light)
LIGHT = dict(x=CX, y=CY, z=72, col='#B8FF7A', power=1.7, reach=52, shadow=False, mix=(0.0, 0.32, 0.48, 0.64),
             ramp=['#1E3A2A', '#4E8A3E', '#A6E070'], skip=[])


def hsh(x, y, s=0):
    h = (x * 374761393 + y * 668265263 + s * 982451653) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return (h ^ (h >> 16)) / 4294967296.0


def folds(c):
    """vertical drapery folds on the cope (by screen x, swaying with depth)."""
    x = c['X'] + np.sin(c['Y'] * 0.06) * 3
    w = np.sin(x * 0.42) + 0.5 * np.sin(x * 0.17 + 1.3)
    t = np.zeros(x.shape, int)
    t[w > 0.9] += 1
    t[w < -0.8] -= 1
    t[w < -1.2] -= 1
    return t


def spots(c):
    xi = np.floor(c['X'] / 3).astype(np.int64); yi = np.floor(c['Y'] / 3).astype(np.int64)
    h = ((xi * 374761393 + yi * 668265263) & 0xFFFFFFFF)
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    t = np.zeros(xi.shape, int)
    t[(h % 7) == 0] -= 2
    return t


def net(c):
    a = (np.floor(c['X'] + c['Y']).astype(int) % 5 == 0) | (np.floor(c['X'] - c['Y']).astype(int) % 5 == 0)
    t = np.zeros(a.shape, int)
    t[a] -= 2
    return t


def build():
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = K
    ROBE, GOLD, SKIN, FLESH, SUCK, BONE, EYE, GLASS, BRASS, NET, CORK, ROPE, KELP, BARN, CHAIN, DARK = range(16)
    robe = Mat(['#060C0E', '#0B1517', '#112022', '#1A2E2E', '#26403C', '#365750'], tex=folds, lit=0.45)
    gold = Mat(['#1E1408', '#36260E', '#563E16', '#7A5C22', '#A07C34', '#C8A050'], spec=0.6, hi='#F4DC90', lit=0.5)
    skin = Mat(['#1C1420', '#30223A', '#4A3650', '#685068', '#8C7286', '#B49CA8', '#D8C6C6'], tex=spots, lit=1.7)
    flesh = Mat(['#22101A', '#3C1A2C', '#5C2842', '#803A58', '#A65470', '#CC7A8C'], lit=1.7)
    suck = Mat(['#4A2A34', '#7A4E58', '#B08888', '#DCC0B4'])
    bone = Mat(['#2A2420', '#4A4038', '#71645A', '#9C8E80', '#C8BCAC', '#EAE2D2'])

    def eye_e(c):
        lx, ly = c['U'], c['V']
        r = np.hypot(lx, ly)
        pupil = (np.abs(ly - 0.1 - 0.42 * np.abs(np.sin(lx * 2.6))) < 0.2) & (np.abs(lx) < 0.75)
        return np.where(pupil, 0, np.where(r < 0.55, 3, np.where(r < 0.82, 2, 1)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#140608', '#A2420E', '#FFB436', '#FFE9A0'], lit=0, rim=False)

    def glass_e(c):
        r = np.hypot(c['U'], c['V'] * 0.8)
        return np.where(r < 0.35, 3, np.where(r < 0.62, 2, np.where(r < 0.85, 1, 0)))
    glass = Mat(['#000000'], emis=glass_e, emisRamp=['#2E6A2C', '#7ACC4A', '#C8FF8A', '#F4FFE0'], lit=0, rim=False)
    brass = Mat(['#1A1208', '#33240E', '#584018', '#806024', '#AC8A3A', '#D8B866'], spec=0.6)
    netm = Mat(['#14161A', '#24282C', '#383C3E', '#545650', '#767264'], tex=net)
    cork = Mat(['#2A160C', '#4A2A14', '#70421E', '#965E2C', '#BC8044'])
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    kelp = Mat(['#081610', '#10241A', '#1A3626', '#284C34', '#3A6444'])
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    chainm = Mat(['#0E0C10', '#1E1A1C', '#3A3230', '#5E544C', '#8A7E70'], spec=0.6)
    dark = Mat(['#030406', '#07090C', '#0C1014'])
    mats = [robe, gold, skin, flesh, suck, bone, eye, glass, brass, netm, cork, ropem, kelp, barn, chainm, dark]

    # ---------------- FAR ARM raised: a long-fingered hand blessing / cursing (behind) ----------------
    s.tube([(22, -106, -26, 9), (36, -128, -26, 11), (42, -140, -26, 13)], m=ROBE)              # sleeve
    s.ell(44, -144, 13, 6, z=-20, dz=6, rot=-60, m=GOLD, p=2.4)                                 # cuff
    for k, (ex, ey) in enumerate([(36, -172), (44, -176), (52, -170), (58, -160)]):
        tentacle(s, [(46, -146, -18), ((46 + ex) / 2 + 1, (-146 + ey) / 2, -18), (ex, ey, -18)], 2.6, 1.1, SKIN)

    # ---------------- THE TRAIN of the cope (flows back-right) ----------------
    s.tube([(18, -104, -30, 18), (44, -60, -34, 22), (68, -14, -36, 24), (76, -2, -36, 24)], m=ROBE)
    # ---------------- TENTACLES spilling from under the hem onto the deck ----------------
    for (ctrl, r0) in [([(30, -8, -10), (56, -6, -6), (76, -10, -4), (86, -22, -4), (78, -30, -4)], 7.5),
                       ([(-12, -8, 20), (-44, -5, 26), (-70, -6, 30), (-84, -16, 32), (-76, -26, 32)], 8.5),
                       ([(4, -8, 26), (-16, -4, 38), (-34, -4, 42), (-48, -10, 44), (-46, -18, 44)], 7),
                       ([(22, -6, 16), (40, -4, 30), (58, -4, 34), (68, -10, 36), (62, -16, 36)], 6.5)]:
        tentacle(s, ctrl, r0, 1.2, FLESH, sucker=SUCK, side=-1, every=3)

    # ---------------- THE COPE (the body): a heavy bell of waterlogged sailcloth ----------------
    def cope_m(t, v):
        m = np.full(np.shape(v), ROBE, int)
        m[np.abs(v - 0.46) < 0.07] = GOLD               # the orphrey band down the front
        if t > 0.955:
            m[:] = GOLD                                  # gold hem
        return m
    s.tube([(4, -112, 0, 24), (6, -80, 2, 36), (8, -40, 4, 48), (10, -10, 4, 54), (10, 0, 4, 54)], m=ROBE, mfun=cope_m)
    # torn hem notches (dark gaps) + barnacles + kelp
    rng = np.random.default_rng(3)
    for k in range(10):
        x = -44 + k * 9.5 + rng.uniform(-3, 3)
        s.ell(x, -2, rng.uniform(1.6, 3.4), rng.uniform(3, 8), z=s.Z[int(-6 * K + OY), int(x * K + OX)] / K + 0.5 if s.M[int(-6 * K + OY), int(x * K + OX)] >= 0 else 0, dz=1, m=DARK)
    for (cx, cy, n, sp) in [(-30, -14, 6, 10), (30, -12, 5, 10), (-8, -24, 3, 8)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3)
            i, j = int(y * K + OY), int(x * K + OX)
            z = s.Z[i, j] / K if s.M[i, j] >= 0 else 0
            s.ell(x, y, r, r * 0.9, z=z + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)

    # ---------------- SHOULDERS: a mozzetta of fishing net, cork floats, rope edge ----------------
    s.ell(2, -104, 32, 16, z=26, dz=16, m=NET, p=2.4)
    rope(s, [(-30, -100, 40), (-14, -92, 44), (8, -90, 44), (30, -96, 38)], 2.0, ROPE)
    for k, x in enumerate((-24, -12, 2, 16, 28)):
        y = -92 + abs(x) * 0.12 + (3 if k % 2 else 0)
        s.ell(x, y + 4, 3.2, 4.2, z=46, dz=3, m=CORK, p=2.6)

    # ---------------- HEAD: the squid mantle IS the mitre ----------------
    hx_, hy_ = -10, -126
    s.ell(hx_, hy_, 17, 13, z=40, dz=14, m=SKIN)                                                  # head bulb
    s.tube([(hx_ + 2, hy_ - 6, 38, 14), (hx_ + 5, hy_ - 30, 34, 11), (hx_ + 9, hy_ - 50, 30, 7), (hx_ + 14, hy_ - 62, 30, 3)], m=SKIN)
    # mantle fins: the arrowhead at the top (the mitre's two points)
    s.face([(hx_ + 6, hy_ - 36), (hx_ - 18, hy_ - 54), (hx_ - 12, hy_ - 58), (hx_ + 12, hy_ - 70)], n=(-0.5, -0.3, 0.8), z=40, m=SKIN)
    s.face([(hx_ + 10, hy_ - 36), (hx_ + 30, hy_ - 52), (hx_ + 28, hy_ - 58), (hx_ + 15, hy_ - 70)], n=(0.4, -0.3, 0.85), z=26, m=SKIN)
    # gold circlet at the base of the mantle + lappets
    s.ell(hx_ + 1, hy_ - 8, 16.5, 3.6, z=50, dz=8, m=GOLD, p=3, rot=-4)
    # eyes: big, gold, W-shaped pupils
    for (ex, ey, r, z) in [(hx_ - 12, hy_ - 1, 5.8, 54), (hx_ + 3, hy_ - 2, 5.0, 52)]:
        s.ell(ex, ey, r + 1.4, r + 1.2, z=z - 1, dz=3, m=FLESH)
        s.ell(ex, ey, r, r, z=z + 2, dz=2, m=EYE, uv=lambda lx, ly: (lx, ly))
        s.face([(ex - r - 1.5, ey - r * 0.6), (ex + r + 1.5, ey - r * 0.2), (ex + r + 1.5, ey - r - 2), (ex - r - 1.5, ey - r - 1.4)], n=(-0.2, -0.7, 0.7), z=z + 5, m=SKIN)  # heavy lid
    # the tentacle beard (8), braided with gold rings
    beard = [((-20, -118), (-34, -90), (-30, -66), (-38, -58)), ((-14, -116), (-22, -88), (-18, -60), (-26, -50)),
             ((-8, -116), (-10, -88), (-6, -62), (-12, -54)), ((-2, -117), (2, -92), (0, -72), (6, -66)),
             ((-24, -120), (-46, -98), (-50, -80), (-58, -78)), ((4, -118), (12, -96), (10, -78), (16, -74))]
    for i, b in enumerate(beard):
        z0 = 58 - i * 0.8
        P = tentacle(s, [(b[0][0], b[0][1], z0), (b[1][0], b[1][1], z0 + 2), (b[2][0], b[2][1], z0 + 2), (b[3][0], b[3][1], z0 + 2)],
                     4.2 - (0.6 if i >= 4 else 0), 1.0, FLESH, sucker=SUCK, side=1 if i % 2 else -1, every=4, sr=0.4)
        if i < 4:
            q = P[int(len(P) * 0.45)]
            s.ell(q[0], q[1], 4.2, 2, z=q[2] + 4, dz=2, m=GOLD, p=2.6)

    # ---------------- NEAR ARM + THE CROZIER (whale-spine staff, ammonite crook) + THE CENSER ----------------
    sx = -38
    # vertebrae staff from the deck to the crook
    for k in range(17):
        y = -4 - k * 9.2
        s.ell(sx, y, 4.6, 3.4, z=62, dz=4, m=BONE, p=2.8)
        s.ell(sx, y + 4.4, 3.0, 1.4, z=61, dz=2, m=DARK)
        if k % 2 == 0:
            s.ell(sx + 5, y - 1, 2.2, 1.2, z=60, dz=1.5, m=BONE)
            s.ell(sx - 5, y - 1, 2.2, 1.2, z=60, dz=1.5, m=BONE)
    # ammonite crook: a spiral curling forward over the censer
    th = np.linspace(0, 2.6 * np.pi, 70)
    rr = 3 + 13 * (th / th[-1])
    ccx, ccy = sx - 14, -168
    pts = [(ccx + np.cos(a + 0.2) * r, ccy + np.sin(a + 0.2) * r * 0.95, 64, 1.4 + 3.6 * (a / th[-1])) for a, r in zip(th, rr)]
    pts = pts[::-1]
    pts.append((sx, -160, 64, 5))
    s.tube(pts, m=BONE)
    for a, r in list(zip(th, rr))[6::6]:                       # ammonite ribs
        s.ell(ccx + np.cos(a + 0.2) * r, ccy + np.sin(a + 0.2) * r * 0.95, 1.0, 1.0 + 2.6 * (a / th[-1]), z=70, dz=1.5,
              rot=np.degrees(a + 0.2), m=DARK)
    # near sleeve + hand gripping the staff
    s.tube([(-14, -108, 44, 10), (-30, -100, 52, 13), (-40, -98, 56, 15)], m=ROBE)
    s.ell(-42, -98, 6, 15, z=60, dz=5, m=GOLD, p=2.4)
    for k in range(4):
        s.ell(sx + 1, -104 + k * 4.2, 6.2, 2.2, z=70, dz=2.5, m=SKIN)
    # chain from the crook's tip down to the censer
    tipx, tipy = ccx - 14, -156
    chain(s, (tipx, tipy), (CX, CY - 15), CHAIN, link=3.2, z=72)
    # the censer: a ship's lantern of drowned witch-light
    s.ell(CX, CY - 13, 7, 4, z=74, dz=4, m=BRASS, p=2.2, clip=lambda lx, ly: ly > 0.2)          # cap
    s.ell(CX, CY - 16, 2.5, 2.5, z=76, dz=2, m=BRASS)
    s.ell(CX, CY, 7.2, 10, z=74, dz=6, m=GLASS, uv=lambda lx, ly: (lx, ly), p=2.6)
    for bxk in (-4.5, 0, 4.5):
        s.tube([(CX + bxk, CY - 10, 82, 0.9), (CX + bxk, CY + 10, 82, 0.9)], m=BRASS)
    s.ell(CX, CY + 11, 7.5, 3, z=78, dz=3, m=BRASS, p=2.4)
    s.ell(CX, CY + 15, 3, 3, z=78, dz=2, m=BRASS)
    # kelp from the sleeve and the cope
    for (x0, y0, L) in [(-36, -90, 16), (-26, -92, 12), (40, -40, 14), (-30, -40, 10)]:
        i, j = int(y0 * K + OY), int(x0 * K + OX)
        z0 = (s.Z[i, j] / K if s.M[i, j] >= 0 else 0) + 2
        s.tube([(x0 + np.sin(k * 0.8) * 1.4, y0 + k * 2, z0, 1.4 - k * 0.05) for k in range(int(L / 2))], m=KELP)

    LIGHT['skip'] = [GLASS, BRASS, CHAIN]
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.55, plight=LIGHT,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    L2 = dict(LIGHT); L2['x'] = LIGHT['x'] * K; L2['y'] = LIGHT['y'] * K
    return img, (OX, OY), L2


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    os.makedirs(out, exist_ok=True)
    img.save(os.path.join(out, 'bishop-art.png'))
    hero(img, 3).save(os.path.join(out, 'bishop-hero.png'))

"""GRANDMOTHER MORAY: a giant moray eel coiled on our deck (new sea boss, designed the Bishop way; Opus 5.5, 2026-12-16).
A sea creature first: coils on the deck, an S-neck rising like a cobra, jaws open, and the SECOND JAW in her throat.
ONE story light: the ship's lantern she swallowed whole, glowing amber through the stretched skin of her throat.
ONE focal glow: her small cold eyes. Faces LEFT (toward the crew)."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 1.05
W, H, OX, OY = 360, 260, 190, 250
TX, TY = -22, -96            # the swallowed lantern in her throat (story light), pre-scale


def reticulate(c):
    """the moray's net pattern: pale skin broken by a dark net of blotches (by part-local u, v)."""
    u, v = c['U'] * 0.42, c['V'] * 2.2
    a = np.sin(u + np.sin(v * 1.3) * 1.2) * np.sin(v * 1.1 + np.sin(u * 0.7))
    t = np.zeros(np.shape(u), int)
    t[np.abs(a) < 0.12] -= 1
    t[np.abs(a) < 0.05] -= 1
    return t


def head_t(c):
    xi = np.floor(c['X'] / 3).astype(np.int64); yi = np.floor(c['Y'] / 3).astype(np.int64)
    h = ((xi * 374761393 + yi * 668265263) & 0xFFFFFFFF)
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    t = np.zeros(xi.shape, int)
    t[(h % 5) == 0] -= 2
    return t


def build(pose=None):
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = K
    SKIN, HEAD, BELLY, FIN, GUM, TOOTH, EYE, GLOW, DARK, BARN, ROPE, WOOD, IRON = range(13)
    skin = Mat(['#0E1008', '#1A1E0E', '#2A3014', '#3E461C', '#586226', '#788434', '#9CA84A'], tex=reticulate, lit=1.3)
    head = Mat(['#0E1008', '#1A1E0E', '#2A3014', '#3E461C', '#586226', '#788434', '#9CA84A'], tex=reticulate, lit=1.3)
    belly = Mat(['#1E1A10', '#322C18', '#4C4424', '#6A6034', '#8C8048', '#B0A260'], lit=0.8)
    fin = Mat(['#120E0A', '#221A10', '#342818', '#4A3A22', '#64502E'], lit=1.2)
    gum = Mat(['#14060A', '#2C0C14', '#4A1420', '#6C2030', '#8E3040'], lit=1.0)
    tooth = Mat(['#3A3228', '#625646', '#8E806A', '#BCB09A', '#E8E0CC'])

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.3, 3, np.where(r < 0.6, 2, np.where(r < 0.85, 1, 0)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#0E1E2A', '#5AB4D8', '#BFF0FF', '#F4FFFF'], lit=0, rim=False)

    def glow_e(c):   # the lantern seen through skin: bright core, the lantern's dark frame bars, a warm halo
        u, v = c['U'], c['V']
        r = np.hypot(u, v * 0.85)
        bars = (np.abs(u) < 0.08) | (np.abs(np.abs(u) - 0.42) < 0.07) | (np.abs(v + 0.62) < 0.08) | (np.abs(v - 0.62) < 0.08)
        core = np.where(r < 0.3, 4, np.where(r < 0.55, 3, np.where(r < 0.78, 2, 1)))
        return np.where(bars & (r < 0.8), 0, core)
    glow = Mat(['#000000'], emis=glow_e, emisRamp=['#3A1A0C', '#7A3412', '#D2701C', '#FFC45A', '#FFF4D0'], lit=0, rim=False)
    dark = Mat(['#030304', '#08060A', '#0E0A10'])
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    wood = Mat(['#0E0806', '#1A100A', '#28180E', '#3A2414', '#50341C', '#6C4826'])
    iron = Mat(['#08090E', '#12141C', '#1E222E', '#2E3444', '#454E62'], spec=0.5)
    mats = [skin, head, belly, fin, gum, tooth, eye, glow, dark, barn, ropem, wood, iron]

    # ================= THE COILS heaped on the deck (behind first) =================
    coil_back = [(70, -18, -30), (96, -30, -30), (100, -56, -30), (80, -70, -26), (52, -64, -20), (40, -40, -14)]
    P = spline(coil_back, 60)
    s.tube([(p[0], p[1], p[2], 15 - 3 * i / 59) for i, p in enumerate(P)], m=SKIN)
    # the tail, thinning, curling out to the right with its fin
    T = spline([(70, -18, -30), (110, -10, -34), (134, -14, -34), (146, -28, -34), (140, -40, -34)], 50)
    s.tube([(p[0], p[1], p[2], 13 * (1 - i / 49) + 2) for i, p in enumerate(T)], m=SKIN)
    s.tube([(p[0], p[1] - (13 * (1 - i / 49) + 2) * 0.9, p[2] - 2, 2.6 * (1 - i / 49) + 1.5) for i, p in enumerate(T)], m=FIN)
    # the front coil lying on the deck, toward us
    C = spline([(40, -40, -14), (10, -14, 10), (-30, -14, 26), (-58, -22, 30), (-50, -40, 30), (-18, -40, 26), (8, -40, 22)], 80)
    s.tube([(p[0], p[1], p[2], 17) for p in C], m=SKIN)
    s.tube([(p[0], p[1] - 15, p[2] - 3, 3) for p in C], m=FIN)          # the dorsal fin along the coil
    # ================= THE NECK rising like a cobra =================
    N = spline([(8, -40, 22), (26, -64, 30), (16, -96, 34), (-14, -118, 36), (-38, -134, 40)], 70)
    rad = [20 - 3 * i / 69 for i in range(70)]
    s.tube([(p[0], p[1], p[2], r) for p, r in zip(N, rad)], m=SKIN)
    # dorsal fin crest along the back of the neck (behind, to the right)
    for i in range(0, 70, 1):
        p = N[i]; q = N[min(69, i + 1)]
        tx, ty = q[0] - p[0], q[1] - p[1]; L = np.hypot(tx, ty) or 1
        nx_, ny_ = ty / L, -tx / L       # right-hand normal (the back of the neck)
        s.ell(p[0] + nx_ * (rad[i] + 1), p[1] + ny_ * (rad[i] + 1), 3.2, 3.2, z=p[2] - 8, dz=2, m=FIN)
    # pale belly stripe along the front of the neck
    s.tube([(p[0] - (q[1] - p[1]) * 0 - 9 + i * 0.02, p[1] + 4, p[2] + 9, max(4, r * 0.42)) for i, (p, q, r) in enumerate(zip(N[:-8], N[1:-7], rad))], m=BELLY)
    # ================= THE SWALLOWED LANTERN glowing through her throat =================
    s.ell(TX, TY, 15, 12, z=46, dz=8, rot=-36, m=SKIN)            # the bulge
    s.ell(TX - 1, TY, 9.5, 11.5, z=54, dz=3, rot=-30, m=GLOW, uv=lambda lx, ly: (lx, ly))
    # ================= THE HEAD: jaws open, needle teeth, the second jaw =================
    hx_, hy_ = -58, -140
    s.ell(hx_ + 10, hy_ - 6, 30, 19, z=44, dz=18, rot=10, m=HEAD, p=2.2)                     # the heavy head
    s.ell(hx_ - 16, hy_ - 2, 26, 9, z=48, dz=10, rot=6, m=HEAD, p=2.2)                       # upper jaw (snout)
    s.tube([(hx_ + 12, hy_ + 8, 46, 8), (hx_ - 10, hy_ + 22, 48, 6.5), (hx_ - 34, hy_ + 34, 48, 4.5), (hx_ - 42, hy_ + 37, 48, 3)], m=HEAD)   # lower jaw, dropped wide
    s.tube([(hx_ + 8, hy_ + 14, 54, 2), (hx_ - 10, hy_ + 26, 55, 1.8), (hx_ - 34, hy_ + 37, 55, 1.4)], m=BELLY)   # pale lip
    s.face([(hx_ - 40, hy_ + 2), (hx_ + 12, hy_ + 4), (hx_ + 10, hy_ + 12), (hx_ - 36, hy_ + 33)], n=(0, 0, 1), z=44, m=GUM)   # inside the mouth
    s.ell(hx_ + 2, hy_ + 13, 9, 7, z=45, dz=2, rot=22, m=DARK)                               # the throat
    # the second jaw (pharyngeal) lunging out of the throat, with its own teeth
    s.tube([(hx_ + 6, hy_ + 13, 50, 5), (hx_ - 12, hy_ + 14, 52, 4.5), (hx_ - 22, hy_ + 13, 53, 3.6)], m=BELLY)   # the second jaw, lunging out
    s.ell(hx_ - 24, hy_ + 13, 5, 4.5, z=54, dz=3, m=GUM)
    for k in range(4):
        x = hx_ - 26 + k * 2.6
        s.tube([(x, hy_ + 10, 58, 1.1), (x - 1.4, hy_ + 13.5, 58, 0.4)], m=TOOTH)
        s.tube([(x, hy_ + 16.5, 58, 1.1), (x - 1.4, hy_ + 13, 58, 0.4)], m=TOOTH)
    # needle teeth: upper row down, lower row up
    for k in range(9):
        x, y = hx_ - 38 + k * 4.6, hy_ + 5 + k * 0.6
        s.tube([(x, y - 1, 54, 1.7), (x - 0.6, y + 7 - (k % 2) * 2, 54, 0.4)], m=TOOTH)
    for k in range(8):
        x, y = hx_ - 34 + k * 5.0, hy_ + 33 - k * 2.9
        s.tube([(x, y, 56, 1.7), (x + 0.3, y - 7 + (k % 2) * 2, 56, 0.4)], m=TOOTH)
    s.tube([(hx_ - 38, hy_ - 4, 56, 1.8), (hx_ - 44, hy_ - 10, 56, 1.2)], m=HEAD)               # nostril tube
    s.ell(hx_ - 8, hy_ - 12, 5.6, 5.0, z=62, dz=3, m=DARK)                                       # the eye socket
    s.ell(hx_ - 8, hy_ - 12, 4.0, 3.8, z=64, dz=1, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(hx_ - 18, hy_ - 13), (hx_ + 4, hy_ - 20), (hx_ + 4, hy_ - 16), (hx_ - 18, hy_ - 10)], n=(-0.2, -0.8, 0.6), z=66, m=HEAD)
    # gill slit
    s.ell(hx_ + 30, hy_ + 2, 1.6, 6, z=60, dz=1, rot=20, m=DARK)

    # ================= THE WRECK she came from: a snapped spar and rope in her coils, barnacles =================
    s.tube([(-80, -6, 40, 4.5), (-30, -34, 40, 4), (4, -54, 36, 3.6)], m=WOOD)
    s.ell(-80, -6, 4.5, 5, z=44, dz=3, m=DARK)
    rope(s, [(-60, -12, 46), (-40, -30, 48), (-24, -24, 46), (-8, -36, 44), (6, -30, 42)], 1.4, ROPE)
    s.ell(-62, -42, 5, 3, z=40, dz=3, rot=-30, m=IRON)
    rng = np.random.default_rng(4)
    for (cx, cy, n, sp) in [(-30, -20, 6, 12), (70, -30, 5, 12), (20, -80, 4, 8), (-20, -28, 3, 6)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3)
            i, j = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= j < W and s.M[i, j] in (SKIN, HEAD):
                s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)

    light = dict(x=TX, y=TY, z=64, col='#FFB040', power=1.5, reach=30, shadow=False, mix=(0.0, 0.42, 0.6, 0.78),
                 ramp=['#4A2414', '#A2561E', '#F4A646'], skip=[GLOW])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.55, plight=light,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), (TX * K, TY * K)


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    img.save(os.path.join(out, 'moray-art.png'))
    hero(img, 3).save(os.path.join(out, 'moray-hero.png'))
    print(img.getbbox())

"""OLD LANCE: a narwhal a hundred years old, a ship-killer, hauled up on our deck on its flippers (round 266 sea boss, Opus 5.5, 2026-12-17).
A sea creature first: a mottled grey-white whale body, a blunt scarred head, flippers propping it up, flukes curled behind; its spiral TUSK
points at the crew like a lance, with the shattered planks of three ships still threaded on it.
ONE story light: the tusk's spiral, glowing ice-blue from root to tip (it charges). ONE focal glow: one pale, ancient eye. Faces LEFT."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 1.05
W, H, OX, OY = 500, 250, 280, 240
LX_, LY_ = -120, -128          # the middle of the tusk (story light), pre-scale


def mottle(c):
    xi = np.floor(c['X'] / 2.5 + np.sin(c['Y'] / 5)).astype(np.int64); yi = np.floor(c['Y'] / 2.5).astype(np.int64)
    h = ((xi * 374761393 + yi * 668265263) & 0xFFFFFFFF); h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    t = np.zeros(xi.shape, int)
    t[(h % 6) == 0] -= 1
    return t


def build(pose=None):
    s = Sculpt(W, H, OX, OY); s.floor = 0; s.k = K
    SKIN, BELLY, TUSK, EYE, DARK, SCAR, WOOD, BARN, ROPE = range(9)
    skin = Mat(['#14161E', '#22262E', '#343A44', '#4A525C', '#646E76', '#848E94', '#A8B0B2'], tex=mottle, lit=1.1)
    belly = Mat(['#2A2C30', '#44484C', '#646A6C', '#8A9090', '#B0B6B4', '#D4D8D2'], lit=1.0)

    def tusk_e(c):   # the spiral: bright bands winding along the tusk (u = along, v = across)
        b = np.sin(c['U'] * 0.9 + c['V'] * 3.2)
        return np.where(b > 0.6, 3, np.where(b > 0.0, 2, np.where(b > -0.6, 1, 0)))
    tusk = Mat(['#000000'], emis=tusk_e, emisRamp=['#2A4A6A', '#5A9ACA', '#A8E0FF', '#F0FCFF'], lit=0, rim=False)

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.35, 3, np.where(r < 0.65, 2, np.where(r < 0.88, 1, 0)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#0A1018', '#4A6A84', '#C8E4F4', '#FFFFFF'], lit=0, rim=False)
    dark = Mat(['#030304', '#08060A', '#0E0A10'])
    scar = Mat(['#4E4A4C', '#706A6A', '#968E8A', '#BCB4AC', '#DCD4CA'])
    wood = Mat(['#0E0806', '#1A100A', '#28180E', '#3A2414', '#50341C', '#6C4826'], lit=1.4)
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    mats = [skin, belly, tusk, eye, dark, scar, wood, barn, ropem]

    # the flukes, curled up behind, and the far flipper
    T = spline([(80, -32, -20), (120, -18, -22), (150, -14, -24), (170, -30, -24), (176, -56, -24)], 50)
    s.tube([(p[0], p[1], p[2], 20 * (1 - i / 49) + 4) for i, p in enumerate(T)], m=SKIN)
    s.face([(176, -56), (150, -78), (158, -84), (178, -72), (186, -70)], n=(-0.3, -0.5, 0.8), z=-14, m=SKIN)
    s.face([(176, -56), (204, -76), (198, -82), (184, -70), (176, -66)], n=(0.4, -0.4, 0.8), z=-14, m=SKIN)
    s.ell(-30, -30, 26, 8, z=-24, dz=6, rot=-30, m=SKIN, p=2.0)
    # the body: a great grey barrel reared up at the front, resting on its belly behind
    s.ell(24, -74, 78, 46, z=0, dz=40, rot=22, m=SKIN, p=2.1)
    s.ell(4, -60, 66, 24, z=16, dz=26, rot=22, m=BELLY, p=2.2, clip=lambda lx, ly: ly < -0.1)
    s.tube([(-30, -100, 14, 30), (-44, -116, 18, 28)], m=SKIN)                                      # no neck: the head is the body's front
    # the head: blunt, rounded, raised high, scarred by a century of hulls
    hx_, hy_ = -46, -126
    s.ell(hx_, hy_, 34, 28, z=20, dz=30, rot=-10, m=SKIN, p=2.1)
    s.ell(hx_ - 10, hy_ + 18, 22, 9, z=30, dz=12, rot=-10, m=BELLY, p=2.2, clip=lambda lx, ly: ly < -0.2)   # the pale jaw line
    s.ell(hx_ - 22, hy_ + 10, 10, 1.4, z=52, dz=1, rot=-8, m=DARK)                                   # the mouth line
    # THE TUSK: a long spiral lance pointing at the crew, threaded with the planks of three ships
    tp = [(hx_ - 30, hy_ + 4), (hx_ - 160, hy_ - 14)]
    s.tube([(tp[0][0], tp[0][1], 48, 7.5), (tp[0][0] + (tp[1][0] - tp[0][0]) * 0.5, tp[0][1] + (tp[1][1] - tp[0][1]) * 0.5, 48, 5.0), (tp[1][0], tp[1][1], 48, 1.2)], m=TUSK)
    for k, (u, w_, h_) in enumerate([(0.3, 8, 22), (0.48, 7, 18), (0.66, 6, 14)]):                    # shattered planks threaded on it
        x = tp[0][0] + (tp[1][0] - tp[0][0]) * u; y = tp[0][1] + (tp[1][1] - tp[0][1]) * u
        s.face([(x - w_ / 2, y - h_ * 0.55), (x + w_ / 2, y - h_ * 0.5 - 2), (x + w_ / 2 + 1, y + h_ * 0.45), (x - w_ / 2 + 2, y + h_ * 0.5 + 3), (x - w_ / 2 - 1, y + h_ * 0.2)],
               n=(0.2, -0.1, 0.97), z=56 + k, m=WOOD)
        s.ell(x, y, 2, 2, z=62 + k, dz=1, m=DARK)
    rope(s, [(tp[0][0] - 62, tp[0][1] - 4, 60), (tp[0][0] - 74, tp[0][1] + 20, 62), (tp[0][0] - 68, tp[0][1] + 46, 62), (tp[0][0] - 80, tp[0][1] + 70, 62)], 1.4, ROPE)
    # the eye: pale, ancient, under a heavy scarred brow
    s.ell(hx_ - 6, hy_ - 4, 6, 5.4, z=52, dz=3, m=DARK)
    s.ell(hx_ - 6, hy_ - 4, 4.4, 4, z=54, dz=1, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(hx_ - 16, hy_ - 6), (hx_ + 6, hy_ - 13), (hx_ + 6, hy_ - 9), (hx_ - 16, hy_ - 2)], n=(-0.2, -0.8, 0.6), z=58, m=SKIN)
    # scars: white rake marks (other narwhals, ships' keels) on the head and back
    for (x0, y0, x1, y1) in [(-62, -148, -32, -152), (-66, -140, -38, -144), (-6, -108, 34, -118), (4, -98, 48, -108), (44, -88, 84, -96)]:
        s.tube([(x0, y0, 64, 1.1), ((x0 + x1) / 2, (y0 + y1) / 2 - 2, 64, 1.3), (x1, y1, 64, 1.0)], m=SCAR, dzk=0.2)
    # the near flipper propping it up on the deck
    s.tube([(-20, -64, 50, 13), (-40, -30, 54, 11), (-54, -6, 54, 8)], m=SKIN)
    s.ell(-58, -4, 20, 5, z=54, dz=4, rot=-6, m=SKIN, p=2.0)
    rng = np.random.default_rng(3)
    for (cx, cy, n, sp) in [(40, -104, 8, 20), (-36, -146, 5, 10), (100, -44, 4, 10)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3)
            i, j = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= j < W and s.M[i, j] == SKIN:
                s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)

    light = dict(x=LX_, y=LY_, z=60, col='#A8E0FF', power=1.5, reach=70, shadow=False, mix=(0.0, 0.36, 0.54, 0.72),
                 ramp=['#1A2E4A', '#3E6EA8', '#A8D8FF'], skip=[TUSK])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.6, plight=light, rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), (LX_ * K, LY_ * K)


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    img.save(os.path.join(out, 'narwhal-art.png')); hero(img, 3).save(os.path.join(out, 'narwhal-hero.png')); print(img.getbbox())

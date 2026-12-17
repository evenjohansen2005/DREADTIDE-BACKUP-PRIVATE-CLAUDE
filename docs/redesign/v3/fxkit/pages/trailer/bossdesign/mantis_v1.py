"""THUNDERCLAP: a mantis shrimp the size of a longboat (new sea boss, designed the Bishop way; Opus 5.5, 2026-12-16).
A sea creature first: stalk eyes, armoured segments, a fan tail, and two folded clubs that punch so fast the water boils.
ONE story light: the charged heel of its striking club, white-blue (a real mantis shrimp's punch makes a flash of light).
ONE focal glow: the banded stalk eyes. Faces LEFT (toward the crew)."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 0.9
W, H, OX, OY = 300, 250, 160, 240
CX_, CY_ = -46, -104          # the charged club heel (story light), pre-scale


def segs(c):
    """plate bands along a segment (local v) with a dark rear lip."""
    v = c['V']
    t = np.zeros(np.shape(v), int)
    t[v > 0.7] -= 2
    t[(v > 0.45) & (v <= 0.7)] -= 1
    t[v < -0.6] += 1
    return t


def build(pose=None):
    s = Sculpt(W, H, OX, OY)
    s.floor = 0
    s.k = K
    SHELL, LIMB, CLUB, EYE, HEEL, DARK, BARN, FAN, STALK, PALE, IRON, WOOD = range(12)
    shell = Mat(['#06120E', '#0C2018', '#143024', '#1E4430', '#2C5C3E', '#40784C', '#5A945C'], tex=segs, lit=1.3, spec=0.4, hi='#B8E0A8')
    limb = Mat(['#1A0806', '#300E0A', '#4C1810', '#6E2616', '#92381C', '#B85226'], lit=1.2)
    club = Mat(['#160A10', '#2A1220', '#421C30', '#5E2A44', '#7E3C58', '#A2546E'], lit=1.4, spec=0.6, hi='#F0C8D8')

    def eye_e(c):   # banded compound eye: a mid-band of three glowing rows
        u, v = c['U'], c['V']
        r = np.hypot(u, v)
        band = np.abs(v) < 0.22
        return np.where(band, np.where(np.abs(v) < 0.08, 3, 2), np.where(r < 0.85, 1, 0))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#0A1A12', '#2E6A3E', '#E8E070', '#FFFFD8'], lit=0, rim=False)

    def heel_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.35, 3, np.where(r < 0.62, 2, np.where(r < 0.86, 1, 0)))
    heel = Mat(['#000000'], emis=heel_e, emisRamp=['#1A2E5A', '#3C7AD8', '#A8D8FF', '#F4FCFF'], lit=0, rim=False)
    dark = Mat(['#020304', '#06080A', '#0C0E12'])
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    fan = Mat(['#1A0806', '#300E0A', '#4C1810', '#6E2616', '#92381C', '#B85226'], lit=1.2)
    stalk = Mat(['#06120E', '#0C2018', '#143024', '#1E4430', '#2C5C3E'], lit=1.2)
    pale = Mat(['#2A2620', '#4A4438', '#716858', '#9C9280', '#C8BCAC'], lit=1.2)
    iron = Mat(['#08090E', '#12141C', '#1E222E', '#2E3444', '#454E62', '#6A7690'], spec=0.6)
    wood = Mat(['#0E0806', '#1A100A', '#28180E', '#3A2414', '#50341C'])
    mats = [shell, limb, club, eye, heel, dark, barn, fan, stalk, pale, iron, wood]

    # ================= BEHIND: the abdomen curling down to the deck, the fan tail =================
    abd = [(44, -58), (60, -46), (74, -32), (86, -18), (98, -9)]
    for i, (x, y) in enumerate(abd):
        s.ell(x, y, 15 - i * 1.2, 11 - i * 0.6, z=-10 - i * 2, dz=12, rot=40 + i * 8, m=SHELL, p=2.4)
    # telson + uropods: the fan, spread on the deck behind
    s.ell(118, -10, 14, 7, z=-22, dz=4, rot=-14, m=FAN, p=2.0)
    for a in (-42, -20, 4):
        r = np.radians(a)
        s.ell(108 + np.cos(r) * 16, -14 + np.sin(r) * 16, 12, 4.5, z=-26, dz=3, rot=a, m=FAN, p=1.6)
    for a in (-38, -16, 6):
        r = np.radians(a)
        s.tube([(108 + np.cos(r) * 8, -14 + np.sin(r) * 8, -18, 0.8), (108 + np.cos(r) * 26, -14 + np.sin(r) * 26, -18, 0.8)], m=DARK, dzk=0.1)
    # walking legs (thoracic), thin and red, spread for a wide stance
    for i, (x0, x1) in enumerate([(30, 52), (16, 30), (2, -12)]):
        z = -6 + i * 8
        s.tube([(x0, -60, z, 3.2), ((x0 + x1) / 2, -40, z, 3.0), (x1, -2, z, 2.2)], m=LIMB)
        s.ell(x1, -2, 4, 2, z=z, dz=2, m=LIMB)
    # far club (folded, behind)
    s.tube([(-8, -110, -14, 7), (-26, -126, -14, 6.5)], m=CLUB)
    s.tube([(-26, -126, -16, 6.2), (-38, -100, -16, 5.5), (-36, -82, -16, 4)], m=CLUB)
    # ================= THE THORAX: an upright stack of armoured segments =================
    for i in range(5):
        y = -62 - i * 14
        s.ell(10 - i * 4, y, 26 - i * 1.5, 10, z=4 + i * 2, dz=20, rot=-12, m=SHELL, p=2.4)
    # the carapace: a broad shield over the upper thorax, with a keel ridge and a barnacled rim
    s.ell(-6, -128, 30, 17, z=14, dz=20, rot=-18, m=SHELL, p=2.6)
    s.tube([(-28, -136, 32, 2.0), (-4, -142, 34, 2.4), (20, -134, 30, 2.0)], m=SHELL)
    # a cutlass stuck in the carapace: someone tried
    s.tube([(10, -140, 40, 1.6), (34, -170, 40, 1.4)], m=IRON)
    s.ell(9, -139, 4.5, 1.6, z=42, dz=1.5, rot=-50, m=IRON)
    s.tube([(9, -139, 44, 1.8), (4, -133, 44, 1.8)], m=WOOD)
    # ================= THE HEAD: rostrum, antennae, antennal scales, STALK EYES =================
    s.ell(-36, -144, 14, 9, z=24, dz=10, rot=-24, m=SHELL, p=2.4)
    s.face([(-48, -150), (-62, -152), (-46, -144)], n=(-0.4, -0.6, 0.7), z=34, m=SHELL)          # rostrum
    for (ax, ay, z) in [(-44, -150, 30), (-40, -148, 18)]:                                         # antennae whips sweeping back
        tentacle(s, [(ax, ay, z), (ax - 14, ay - 22, z), (ax + 2, ay - 46, z), (ax + 34, ay - 58, z), (ax + 64, ay - 54, z)], 1.6, 0.6, LIMB)
    for (sx, sy, rr, z) in [(-58, -146, 8, 26), (-52, -138, 7, 14)]:                                # antennal scales (paddles)
        s.ell(sx, sy, rr * 1.6, rr * 0.55, z=z, dz=2, rot=-28, m=FAN, p=1.8)
    # stalk eyes: two thick stalks, big banded eyes looking at the crew
    for (bx, by, ex, ey, r, z) in [(-40, -150, -50, -172, 7.5, 30), (-32, -152, -34, -176, 6.8, 20)]:
        s.tube([(bx, by, z, 3.4), ((bx + ex) / 2, (by + ey) / 2, z, 3.2), (ex, ey + r * 0.6, z, 3.0)], m=STALK)
        s.ell(ex, ey, r, r * 1.08, z=z + 2, dz=5, rot=-20, m=EYE, uv=lambda lx, ly: (lx, ly))
    # mouthparts: small pale maxillipeds folded under the head
    for k in range(3):
        s.tube([(-30 + k * 3, -134, 36, 1.6), (-38 + k * 3, -122, 38, 1.4), (-34 + k * 3, -116, 38, 1)], m=PALE)

    # ================= THE NEAR CLUB: cocked back, the heel charged (the tell before the punch) =================
    s.tube([(-6, -112, 44, 8.5), (-24, -120, 48, 8)], m=CLUB)                                     # merus
    s.tube([(-24, -120, 50, 8), (-40, -112, 52, 8.5)], m=CLUB)                                    # carpus
    s.ell(CX_, CY_, 11, 9.5, z=56, dz=9, m=CLUB, p=2.2)                                          # the club (propodus heel)
    s.ell(CX_ - 2, CY_ + 1, 6.5, 6, z=64, dz=2, m=HEEL, uv=lambda lx, ly: (lx, ly))              # the charged heel
    s.tube([(CX_ + 4, CY_ + 8, 62, 3.6), (CX_ + 14, CY_ + 22, 62, 3.0), (CX_ + 10, CY_ + 30, 62, 2.0)], m=CLUB)   # dactyl folded under
    s.tube([(CX_ + 2, CY_ - 8, 64, 1.0), (CX_ - 8, CY_ - 4, 64, 1.0)], m=DARK, dzk=0.1)          # a crack in the club
    # barnacles on the carapace and the abdomen
    rng = np.random.default_rng(9)
    for (cx, cy, n, sp) in [(-8, -126, 6, 14), (60, -44, 4, 10), (14, -76, 3, 8)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3)
            i, j = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= j < W and s.M[i, j] == SHELL:
                s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)

    light = dict(x=CX_ - 2, y=CY_ + 1, z=80, col='#A8D8FF', power=1.6, reach=34, shadow=False, mix=(0.0, 0.4, 0.58, 0.76),
                 ramp=['#1A2E4A', '#3E6EA8', '#A8D8FF'], skip=[HEEL])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.55, plight=light,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), ((CX_ - 2) * K, (CY_ + 1) * K)


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    img.save(os.path.join(out, 'mantis-art.png'))
    hero(img, 3).save(os.path.join(out, 'mantis-hero.png'))
    print(img.getbbox())

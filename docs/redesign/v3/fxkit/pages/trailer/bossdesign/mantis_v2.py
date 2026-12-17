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
CX_, CY_ = -54, -100          # the charged club heel (story light), pre-scale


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
    club = Mat(['#160A10', '#2A1220', '#421C30', '#5E2A44', '#7E3C58', '#A2546E'], lit=0.8, spec=0.6, hi='#F0C8D8')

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

    # v2 (after v1 read as 'a stack of tyres on stilts'): a heavy arched body lying on the deck, the thorax reared up,
    # both clubs raised like a boxer, short legs, bigger eyes. Segments are bands on one body, not separate rings.
    def bands(t, v):
        return np.full(np.shape(v), SHELL, int)
    # far club (raised, behind)
    s.tube([(-4, -104, -16, 7), (-30, -92, -16, 6.5), (-40, -110, -16, 7)], m=CLUB)
    s.ell(-42, -118, 8, 7, z=-12, dz=6, m=CLUB, p=2.2)
    # fan tail on the deck behind: telson + spread uropods with spines
    s.ell(124, -8, 15, 6, z=-22, dz=4, rot=-8, m=FAN, p=2.0)
    for a_ in (-40, -18, 6):
        r = np.radians(a_)
        s.ell(112 + np.cos(r) * 18, -12 + np.sin(r) * 18, 13, 5, z=-26, dz=3, rot=a_, m=FAN, p=1.6)
        s.tube([(112 + np.cos(r) * 10, -12 + np.sin(r) * 10, -18, 0.9), (112 + np.cos(r) * 30, -12 + np.sin(r) * 30, -18, 0.6)], m=DARK, dzk=0.1)
    # the body: abdomen lying on the deck, arching up into the reared thorax (one tube, banded)
    Bp = spline([(108, -12, -10), (80, -16, -4), (50, -30, 4), (26, -54, 10), (8, -82, 14), (-6, -106, 18)], 90)
    # armoured segments: overlapping plates along the arched body (front ones overlap the ones behind)
    for k in range(9):
        i = 4 + k * 10
        p, q = Bp[min(89, i)], Bp[min(89, i + 2)]
        ang = np.degrees(np.arctan2(q[1] - p[1], q[0] - p[0]))
        r = 11 + 10 * np.sin(np.pi * min(1, i / 74))
        s.ell(p[0], p[1], 8.5 + r * 0.25, r, z=p[2] + (9 - k) * 0.0 + k * 1.6, dz=r * 0.9, rot=ang, m=SHELL, p=2.6)
        s.ell(p[0], p[1] - r * 0.55, 6, 1.6, z=p[2] + k * 1.6 + r * 0.6, dz=1, rot=ang, m=STALK)      # the spotted ridge on each plate
    # short walking legs + swimmerets
    for i, (x0, x1) in enumerate([(40, 30), (26, 14), (12, -2)]):
        z = 16 + i * 6
        s.tube([(x0, -40 + i * 4, z, 3.6), ((x0 + x1) / 2 - 4, -18, z, 3.2), (x1 - 6, -2, z, 2.4)], m=LIMB)
    for k in range(4):
        x = 92 - k * 13
        s.ell(x, -6 - k * 2, 6, 3, z=14, dz=2, rot=-20, m=FAN, p=1.8)
    # the carapace shield over the thorax and head, with a keel and a cutlass stuck in it (someone tried)
    s.ell(-14, -118, 28, 17, z=22, dz=20, rot=-28, m=SHELL, p=2.6)
    s.tube([(-34, -128, 42, 2.0), (-14, -136, 44, 2.4), (8, -126, 40, 2.0)], m=SHELL)
    s.tube([(6, -130, 46, 1.6), (30, -164, 46, 1.4)], m=IRON)
    s.ell(5, -129, 4.5, 1.6, z=48, dz=1.5, rot=-55, m=IRON)
    s.tube([(5, -129, 50, 1.8), (0, -123, 50, 1.8)], m=WOOD)
    # the head, rostrum, antennae, antennal scales, STALK EYES
    s.ell(-38, -134, 14, 10, z=34, dz=10, rot=-30, m=SHELL, p=2.4)
    s.face([(-48, -142), (-64, -144), (-48, -134)], n=(-0.4, -0.6, 0.7), z=44, m=SHELL)
    for (ax, ay, z) in [(-46, -142, 40), (-42, -140, 26)]:
        tentacle(s, [(ax, ay, z), (ax - 18, ay - 16, z), (ax - 22, ay - 38, z), (ax - 10, ay - 54, z)], 1.6, 0.6, LIMB)
    for (sx, sy, rr, z) in [(-62, -136, 9, 36), (-56, -128, 8, 24)]:
        s.ell(sx, sy, rr * 1.6, rr * 0.55, z=z, dz=2, rot=-24, m=FAN, p=1.8)
    for (bx, by, ex, ey, r, z) in [(-42, -142, -54, -162, 9.5, 40), (-34, -144, -36, -168, 8.5, 28)]:
        s.tube([(bx, by, z, 3.8), ((bx + ex) / 2, (by + ey) / 2, z, 3.6), (ex, ey + r * 0.6, z, 3.4)], m=STALK)
        s.ell(ex, ey, r, r * 1.08, z=z + 2, dz=5, rot=-20, m=EYE, uv=lambda lx, ly: (lx, ly))
    for k in range(3):
        s.tube([(-34 + k * 3, -126, 46, 1.6), (-42 + k * 3, -114, 48, 1.4), (-38 + k * 3, -108, 48, 1)], m=PALE)
    # THE NEAR CLUB: raised like a boxer's fist, heel charged toward the crew (the tell before the punch)
    s.tube([(-6, -100, 50, 9), (-34, -84, 54, 8.5)], m=CLUB)                                       # merus (forearm, down-forward)
    s.tube([(-34, -84, 56, 8.5), (CX_ + 4, CY_ + 6, 58, 9)], m=CLUB)                                # carpus up to the club
    s.ell(CX_, CY_, 12.5, 11, z=62, dz=10, m=CLUB, p=2.2)                                          # the club (propodus heel)
    s.ell(CX_ - 3, CY_ + 1, 7, 6.5, z=70, dz=2, m=HEEL, uv=lambda lx, ly: (lx, ly))               # the charged heel
    s.tube([(CX_ + 6, CY_ - 8, 68, 3.6), (CX_ + 16, CY_ - 18, 68, 3.0), (CX_ + 14, CY_ - 28, 68, 2.0)], m=CLUB)   # dactyl folded up
    s.tube([(CX_ + 3, CY_ + 8, 72, 1.0), (CX_ - 6, CY_ + 5, 72, 1.0)], m=DARK, dzk=0.1)
    # barnacles on the carapace and the abdomen
    rng = np.random.default_rng(9)
    for (cx, cy, n, sp) in [(-12, -120, 6, 14), (70, -24, 5, 12), (20, -66, 3, 8)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3)
            i, j = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= j < W and s.M[i, j] == SHELL:
                s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)

    light = dict(x=CX_ - 2, y=CY_ + 1, z=80, col='#A8D8FF', power=1.4, reach=30, shadow=False, mix=(0.0, 0.4, 0.58, 0.76),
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

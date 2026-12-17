"""THE TRENCH KNIGHT: a giant deep-sea isopod in armour of its own plates, reared up on our deck (round 266 sea boss, Opus 5.5, 2026-12-17).
A sea creature first: pale violet overlapping armour plates, seven pairs of hooked legs, a broad head shield, twin fan tail, antennae.
ONE story light: cold teal light leaking from the SEAMS between its plates (it glows brighter when it curls). ONE focal glow: the huge
black compound eyes with a white-gold rim of light. Faces LEFT."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 0.95
W, H, OX, OY = 360, 250, 190, 240
LX_, LY_ = 10, -96


def build(pose=None):
    s = Sculpt(W, H, OX, OY); s.floor = 0; s.k = K
    PLATE, LEG, SEAM, EYE, DARK, BARN, FAN, ANT = range(8)
    plate = Mat(['#14101E', '#221A30', '#342846', '#4A3A60', '#64527C', '#82709A', '#A694B8'], lit=1.0, spec=0.4, hi='#D8CCE8')
    leg = Mat(['#1A1420', '#2C2234', '#42344C', '#5C4C66', '#7A6884'], lit=1.0)

    def seam_e(c):
        return np.where(np.abs(c['V']) < 0.35, 3, np.where(np.abs(c['V']) < 0.7, 2, 1))
    seam = Mat(['#000000'], emis=seam_e, emisRamp=['#0E3A3A', '#2A9A90', '#8AF0E0', '#E8FFF8'], lit=0, rim=False)

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        facet = ((np.floor(c['U'] * 6) + np.floor(c['V'] * 6)) % 2 == 0)
        return np.where(r > 0.82, 3, np.where(r > 0.7, 2, np.where(facet, 1, 0)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#06060A', '#16141E', '#C8A860', '#FFF4C8'], lit=0, rim=False)
    dark = Mat(['#030304', '#08060A', '#0E0A10'])
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    fan = Mat(['#14101E', '#221A30', '#342846', '#4A3A60', '#64527C'], lit=1.0)
    ant = Mat(['#1A1420', '#2C2234', '#42344C', '#5C4C66'], lit=1.0)
    mats = [plate, leg, seam, eye, dark, barn, fan, ant]

    # the body arches from the tail on the deck up to the reared head: overlapping plates along a spline, glowing seams between
    B = spline([(110, -10, 0), (84, -18, 2), (56, -36, 4), (34, -64, 6), (16, -94, 8), (0, -122, 10)], 90)
    # far legs (behind) and the twin fan tail
    for k in range(4):
        i = 20 + k * 14; p = B[i]
        s.tube([(p[0], p[1] + 8, -24, 3.2), (p[0] - 8, p[1] + 26, -24, 2.6), (p[0] - 14 + k * 2, -3, -24, 1.4)], m=LEG)
    s.ell(126, -8, 18, 6, z=-6, dz=4, rot=-10, m=FAN, p=1.8)
    s.ell(122, -16, 16, 5, z=-10, dz=4, rot=-30, m=FAN, p=1.8)
    nseg = 9
    for k in range(nseg):
        i = 4 + k * 10
        p, q = B[min(89, i)], B[min(89, i + 2)]
        ang = np.degrees(np.arctan2(q[1] - p[1], q[0] - p[0]))
        r = 18 + 10 * np.sin(np.pi * min(1, i / 80))
        # the glowing seam first (slightly behind), then the plate over it
        s.ell(p[0], p[1], 9.5 + r * 0.25, r * 0.98, z=p[2] + k * 1.6 - 1.5, dz=r * 0.85, rot=ang, m=SEAM, p=2.4, uv=lambda lx, ly: (ly, lx))
        s.ell(p[0] + np.cos(np.radians(ang)) * 4, p[1] + np.sin(np.radians(ang)) * 4, 7.0 + r * 0.22, r, z=p[2] + k * 1.6, dz=r * 0.9, rot=ang, m=PLATE, p=2.6)
        # side spike on each plate
        nx_, ny_ = np.sin(np.radians(ang)), -np.cos(np.radians(ang))
        s.tube([(p[0] - nx_ * r * 0.2 + 4, p[1] + r * 0.85, p[2] + k * 1.6 + 6, 2.4), (p[0] + 2, p[1] + r + 6, p[2] + k * 1.6 + 6, 0.6)], m=PLATE)
    # near legs: seven hooked legs, the front pairs raised and reaching
    for k in range(6):
        i = 18 + k * 12; p = B[i]
        if k < 2:
            p = B[60 + k * 10]
            s.tube([(p[0] - 6, p[1] + 8, 40, 4.2), (p[0] - 34, p[1] - 8 + k * 8, 44, 3.4), (p[0] - 54, p[1] + 2 + k * 8, 44, 2.2), (p[0] - 52, p[1] + 12 + k * 8, 44, 0.8)], m=LEG)
        else:
            s.tube([(p[0] - 4, p[1] + 12, 40, 3.6), (p[0] - 14, p[1] + 30, 44, 3.0), (p[0] - 22 + k * 2, -3, 44, 1.6)], m=LEG)
    # the head shield, the eyes, the antennae
    hx_, hy_ = -10, -130
    s.ell(hx_, hy_, 26, 16, z=24, dz=18, rot=-30, m=PLATE, p=2.4)
    s.ell(hx_ - 14, hy_ + 2, 12, 12.5, z=40, dz=6, rot=-30, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(hx_ - 30, hy_ - 4), (hx_ + 2, hy_ - 18), (hx_ + 2, hy_ - 13), (hx_ - 30, hy_ + 0)], n=(-0.2, -0.8, 0.6), z=48, m=PLATE)
    for (a0, z) in ((-160, 36), (-140, 20)):
        tentacle(s, [(hx_ - 22, hy_ + 10, z), (hx_ - 50, hy_ + 2, z), (hx_ - 74, hy_ - 20, z), (hx_ - 80, hy_ - 50, z), (hx_ - 70, hy_ - 70, z)], 2.4, 0.8, ANT)
    for k in range(3):   # mouthparts
        s.tube([(hx_ - 18 + k * 3, hy_ + 14, 44, 1.6), (hx_ - 24 + k * 3, hy_ + 24, 44, 1.2), (hx_ - 20 + k * 3, hy_ + 28, 44, 0.6)], m=LEG)
    rng = np.random.default_rng(2)
    for (cx, cy, n, sp) in [(30, -80, 6, 16), (70, -30, 5, 14), (-4, -132, 3, 6)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3)
            i, j = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= j < W and s.M[i, j] == PLATE:
                s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)

    light = dict(x=LX_, y=LY_, z=70, col='#8AF0E0', power=1.0, reach=60, shadow=False, mix=(0.0, 0.22, 0.34, 0.46),
                 ramp=['#0E2A30', '#2A7A78', '#8AE0D0'], skip=[SEAM])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.6, plight=light, rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), (LX_ * K, LY_ * K)


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    img.save(os.path.join(out, 'isopod-art.png')); hero(img, 3).save(os.path.join(out, 'isopod-hero.png')); print(img.getbbox())

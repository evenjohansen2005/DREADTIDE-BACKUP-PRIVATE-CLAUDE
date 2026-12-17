"""OLD SNAPJAW: an alligator snapping turtle the size of a longboat, living on wrecks (round 266 sea boss, Opus 5.5, 2026-12-17).
A sea creature first: a spiked, moss-hung shell with a ship's cannon grown into it, a hooked beak, thick clawed legs, a spiked tail.
ONE story light: the LURE, the glowing worm on its tongue, coral-pink, lighting the inside of its beak. ONE focal glow: small gold eyes. Faces LEFT."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 1.28
W, H, OX, OY = 400, 250, 200, 240
LX_, LY_ = -96, -78           # the lure (story light), pre-scale


def scutes(c):
    """the shell's plates: a hex-like grid of seams in part-local coords, with growth rings."""
    u, v = c['U'] / 30.0, c['V'] / 17.0
    row = np.floor(v); off = (row % 2) * 0.5
    fu = (u + off) - np.floor(u + off); fv = v - row
    t = np.zeros(np.shape(u), int)
    t[(fu < 0.08) | (fv < 0.1)] -= 2
    t[((fu > 0.3) & (fu < 0.36)) | ((fv > 0.45) & (fv < 0.52))] -= 1
    return t


def scales(c):
    xi = np.floor(c['X'] / 3 + np.floor(c['Y'] / 3) * 0.5).astype(np.int64); yi = np.floor(c['Y'] / 3).astype(np.int64)
    t = np.zeros(xi.shape, int)
    t[(((xi * 7 + yi * 13) % 5) == 0)] -= 1
    return t


def build(pose=None):
    s = Sculpt(W, H, OX, OY); s.floor = 0; s.k = K
    SHELL, SKIN, BEAK, MOSS, EYE, LURE, GUM, DARK, BARN, IRON, SPIKE = range(11)
    shell = Mat(['#0E0C08', '#1C180E', '#2C2614', '#3E361C', '#544A26', '#6C6032', '#8A7C44'], tex=scutes, lit=1.0)
    skin = Mat(['#0C0E0A', '#181C12', '#26301C', '#364428', '#4A5A34', '#627444'], lit=0.7)
    beak = Mat(['#120E0A', '#241C12', '#3A2E1C', '#52422A', '#6E5A3A', '#8C764C'], spec=0.4, lit=0.6)
    moss = Mat(['#081208', '#10200E', '#1A3216', '#28461E', '#3A5E28'], rim=True)

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        star = (np.abs(c['U']) < 0.18) | (np.abs(c['V']) < 0.18)
        return np.where(star & (r < 0.7), 0, np.where(r < 0.5, 3, np.where(r < 0.8, 2, 1)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#140A04', '#8A5A10', '#FFC83A', '#FFF0A8'], lit=0, rim=False)

    def lure_e(c):
        r = np.abs(c['V'])
        return np.where(r < 0.3, 3, np.where(r < 0.6, 2, 1))
    lure = Mat(['#000000'], emis=lure_e, emisRamp=['#5A1420', '#C83A4A', '#FF7A7A', '#FFE0D8'], lit=0, rim=False)
    gum = Mat(['#14060A', '#2C0C14', '#4A1420', '#6C2030', '#8E3040'], lit=1.4)
    dark = Mat(['#030304', '#08060A', '#0E0A10'])
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    iron = Mat(['#08090E', '#12141C', '#1E222E', '#2E3444', '#454E62', '#6A7690'], spec=0.6)
    spike = Mat(['#0E0C08', '#1C180E', '#2C2614', '#3E361C', '#544A26', '#6C6032'], lit=1.0)
    mats = [shell, skin, beak, moss, eye, lure, gum, dark, barn, iron, spike]

    # far legs + tail (behind)
    s.tube([(52, -36, -30, 13), (66, -18, -30, 12), (70, -4, -30, 10)], m=SKIN)
    s.tube([(-22, -36, -30, 12), (-36, -18, -30, 11), (-40, -4, -30, 10)], m=SKIN)
    T = spline([(70, -30, -20), (100, -24, -22), (124, -14, -24), (140, -6, -24)], 40)
    s.tube([(p[0], p[1], p[2], 11 * (1 - i / 39) + 2) for i, p in enumerate(T)], m=SKIN)
    for i in range(4, 36, 6):                                                                     # tail spikes
        p = T[i]; r = 11 * (1 - i / 39) + 2
        s.tube([(p[0], p[1] - r * 0.7, p[2] + 2, 3.2 * (1 - i / 50)), (p[0] + 4, p[1] - r - 7, p[2] + 2, 0.6)], m=SPIKE)
    # the shell: a high spiked dome with three keels of tall spikes
    s.ell(14, -66, 66, 44, z=0, dz=40, rot=-4, m=SHELL, p=2.2, clip=lambda lx, ly: ly > 0.78)
    s.ell(14, -30, 70, 9, z=6, dz=36, rot=-3, m=SHELL, p=3.0)                                    # the marginal rim
    for row, (yy, h, n) in enumerate([(-104, 16, 7), (-92, 12, 7), (-76, 9, 6)]):
        for k in range(n):
            x = -40 + k * 16 + row * 6
            yb = yy + abs(x - 14) * abs(x - 14) * 0.008
            z = 24 + row * 10
            s.tube([(x, yb + 4, z, 5.0 - row), (x + 3, yb - h, z, 0.8)], m=SPIKE)
    # a ship's cannon grown into the shell (it ate the ship), and barnacles, moss hanging from the rim
    s.tube([(46, -90, 34, 6), (70, -104, 34, 5)], m=IRON)
    s.ell(71, -104, 4.5, 4.5, z=38, dz=2, m=DARK)
    s.ell(42, -88, 7, 6, z=30, dz=3, m=IRON)
    for k in range(13):
        x = -50 + k * 10 + (k % 3) * 2
        L = 8 + (k * 7) % 11
        s.tube([(x + np.sin(j * 0.9 + k) * 1.2, -28 + j * 2, 44, 1.6 - j * 0.06) for j in range(int(L / 2))], m=MOSS)
    rng = np.random.default_rng(7)
    for (cx, cy, n, sp) in [(-10, -92, 8, 18), (40, -70, 7, 16), (0, -50, 5, 14)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3.2)
            i, j = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= j < W and s.M[i, j] == SHELL:
                s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)
    # near legs: thick, clawed, planted wide
    for (x0, x1, z) in [(-18, -36, 30), (48, 56, 28)]:
        s.tube([(x0, -32, z, 14), (x1, -12, z, 12), (x1 - 2, -4, z, 11)], m=SKIN)
        for k in range(4):
            s.tube([(x1 - 10 + k * 5, -3, z + 10, 2.2), (x1 - 13 + k * 5, 0, z + 10, 0.8)], m=BEAK)
    # the neck and the HEAD: a huge blocky skull, a hooked beak, the mouth open on its lure
    s.tube([(-26, -54, 40, 19), (-50, -66, 44, 17)], m=SKIN)
    hx_, hy_ = -74, -80
    s.ell(hx_ + 6, hy_ - 6, 28, 20, z=44, dz=20, rot=-6, m=SKIN, p=2.4)                         # skull
    s.ell(hx_ - 20, hy_ - 4, 14, 10, z=50, dz=10, rot=-14, m=BEAK, p=2.2)                        # upper beak
    s.tube([(hx_ - 26, hy_ - 2, 56, 5), (hx_ - 36, hy_ + 4, 56, 3.6), (hx_ - 36, hy_ + 12, 56, 1.4)], m=BEAK)   # the hook
    s.ell(hx_ - 8, hy_ + 18, 24, 7, z=48, dz=8, rot=14, m=BEAK, p=2.2)                           # lower beak, dropped
    s.face([(hx_ - 32, hy_ + 4), (hx_ + 10, hy_ + 2), (hx_ + 12, hy_ + 12), (hx_ - 28, hy_ + 14)], n=(0, 0, 1), z=46, m=GUM)   # mouth
    # the lure: a pink worm wriggling on its tongue
    tentacle(s, [(LX_ + 12, LY_ + 4, 58), (LX_ + 6, LY_ - 1, 60), (LX_ + 1, LY_ + 2, 60), (LX_ - 4, LY_ - 2, 60), (LX_ - 7, LY_ + 1, 60)], 2.8, 1.6, LURE)
    # eye: small, gold, star pupil, under a knobbed brow
    s.ell(hx_ - 2, hy_ - 14, 4.6, 4.2, z=64, dz=2, m=DARK)
    s.ell(hx_ - 2, hy_ - 14, 3.4, 3.2, z=66, dz=1, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(hx_ - 10, hy_ - 16), (hx_ + 8, hy_ - 22), (hx_ + 8, hy_ - 18), (hx_ - 10, hy_ - 13)], n=(-0.2, -0.8, 0.6), z=68, m=SKIN)
    for k in range(5):                                                                            # knobs on the skull
        s.ell(hx_ + 2 + k * 6, hy_ - 22 + abs(k - 2), 2.6, 2.2, z=60, dz=2, m=SKIN)

    light = dict(x=LX_, y=LY_, z=70, col='#FF7A7A', power=1.4, reach=26, shadow=False, mix=(0.0, 0.42, 0.6, 0.78),
                 ramp=['#4A1420', '#A23A44', '#FF9A90'], skip=[LURE])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.55, plight=light, rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), (LX_ * K, LY_ * K)


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    img.save(os.path.join(out, 'snapjaw-art.png')); hero(img, 3).save(os.path.join(out, 'snapjaw-hero.png')); print(img.getbbox())

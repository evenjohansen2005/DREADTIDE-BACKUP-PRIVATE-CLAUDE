"""THE RED REGENT: a lionfish the size of a sloop, standing on its fan fins like a mane of banners (round 266 sea boss, Opus 5.5, 2026-12-17).
A sea creature first: red-and-cream banded body, a crown of venomous dorsal spines, two huge feathered pectoral fans, a frilled mouth.
ONE story light: the VENOM glowing violet in the tips of its crown spines. ONE focal glow: red-gold eyes. Faces LEFT."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, tentacle, rope, twist, chain, spline

K = 0.8
W, H, OX, OY = 340, 260, 170, 250
LX_, LY_ = 6, -168           # the centre of the venom crown (story light), pre-scale


def bands(c):
    """red and cream vertical bands across the body (screen x, swayed by y)."""
    x = c['X'] + np.sin(c['Y'] * 0.08) * 3
    k = np.floor(x / 5.5).astype(int) % 3
    return np.where(k == 0, 0, np.where(k == 1, 0, 0))


def build(pose=None):
    s = Sculpt(W, H, OX, OY); s.floor = 0; s.k = K
    RED, CREAM, FINW, SPINE, EYE, VEN, DARK, BARN, GUM, FINR = range(10)
    red = Mat(['#1A0608', '#320A10', '#4E1218', '#701C22', '#94302E', '#B84A3A'], lit=1.0)
    cream = Mat(['#2A2018', '#4A3A2A', '#6E5A44', '#968060', '#BCA684', '#DCCCA8'], lit=1.0)
    finw = Mat(['#1E1418', '#382428', '#583C3C', '#7C5A54', '#A47E70', '#C8A890'], lit=1.2)
    spine = Mat(['#1A0A0E', '#341418', '#562428', '#7A3A3A', '#A05A50'], lit=1.3)

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(np.abs(c['V']) < 0.12, 0, np.where(r < 0.5, 3, np.where(r < 0.8, 2, 1)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=['#200404', '#A0200C', '#FF7A2A', '#FFE08A'], lit=0, rim=False)

    def ven_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.4, 3, np.where(r < 0.75, 2, 1))
    ven = Mat(['#000000'], emis=ven_e, emisRamp=['#3A0E4A', '#9A3ACA', '#E08AFF', '#FFE6FF'], lit=0, rim=False)
    dark = Mat(['#030304', '#08060A', '#0E0A10'])
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    gum = Mat(['#14060A', '#2C0C14', '#4A1420', '#6C2030', '#8E3040'])
    finr = Mat(['#1A0608', '#320A10', '#4E1218', '#701C22', '#94302E'], lit=1.1)
    mats = [red, cream, finw, spine, eye, ven, dark, barn, gum, finr]

    def fan(cx, cy, a0, a1, n, L, z, m_ray, m_web, droop=0.0):
        """a feathered fin: rays from (cx, cy) between angles a0..a1, webbing in between, banded rays."""
        for k in range(n):
            a = np.radians(a0 + (a1 - a0) * k / (n - 1))
            Lk = L * (0.75 + 0.25 * np.sin(np.pi * k / (n - 1)))
            pts = []
            for j in range(8):
                u = j / 7
                pts.append((cx + np.cos(a) * Lk * u, cy + np.sin(a) * Lk * u + droop * Lk * u * u, z, 2.2 - 1.6 * u))
            s.tube(pts, m=m_ray if k % 2 == 0 else FINR)
            # webbing between this ray and the next: thin pale membrane, a little shorter
            if k < n - 1:
                b = np.radians(a0 + (a1 - a0) * (k + 0.5) / (n - 1))
                Lw = Lk * 0.78
                s.face([(cx, cy), (cx + np.cos(a) * Lw, cy + np.sin(a) * Lw + droop * Lw), (cx + np.cos(b) * Lw * 0.86, cy + np.sin(b) * Lw * 0.86 + droop * Lw * 0.8),
                        (cx + np.cos(np.radians(a0 + (a1 - a0) * (k + 1) / (n - 1))) * Lw, cy + np.sin(np.radians(a0 + (a1 - a0) * (k + 1) / (n - 1))) * Lw + droop * Lw)],
                       n=(0.1, -0.2, 0.97), z=z - 3, m=m_web)

    # far pectoral fan (behind, to the right, down to the deck: it stands on it)
    fan(30, -84, -20, 95, 9, 96, -30, CREAM, FINW, droop=0.25)
    # the tail fin
    fan(70, -98, -40, 40, 6, 40, -24, CREAM, FINW)
    # the body: a deep, banded fish body, head down-left
    def body_m(t, v):
        return np.full(np.shape(v), RED, int)
    s.ell(16, -110, 52, 34, z=0, dz=26, rot=-8, m=RED, p=2.1)
    for k in range(6):                                                                          # cream bands conforming to the body
        lo = -0.86 + k * 0.32
        s.ell(16, -110, 52, 34, z=0.6, dz=26, rot=-8, m=CREAM, p=2.1, clip=lambda lx, ly, lo=lo: ~((lx + ly * 0.15 > lo) & (lx + ly * 0.15 < lo + 0.11)))
    s.ell(-10, -94, 34, 14, z=10, dz=18, rot=-10, m=CREAM, p=2.2, clip=lambda lx, ly: ly < 0)      # pale belly
    # the venom crown: long dorsal spines fanned up like a crown, banded, venom glowing in the tips
    for k in range(11):
        a = np.radians(-150 + k * 11)
        bx, by = -10 + k * 7, -138 + abs(k - 4) * 1.6
        L = 58 + 14 * np.sin(np.pi * k / 10) - (8 if k > 8 else 0)
        ex, ey = bx + np.cos(a) * L * 0.35, by + np.sin(a) * L
        pts = [(bx + (ex - bx) * u, by + (ey - by) * u, -6 + k * 0.5, 2.4 - 1.6 * u) for u in np.linspace(0, 1, 10)]
        for j in range(len(pts) - 1):
            s.tube([pts[j], pts[j + 1]], m=SPINE if j % 2 == 0 else CREAM)
        s.ell(ex, ey, 2.6, 2.6, z=-2 + k * 0.5, dz=2, m=VEN, uv=lambda lx, ly: (lx, ly))
        if k < 10:   # a torn web between the crown spines
            ex2, ey2 = -10 + (k + 1) * 7 + np.cos(np.radians(-150 + (k + 1) * 11)) * 20, -138 + np.sin(np.radians(-150 + (k + 1) * 11)) * 50
            s.face([(bx, by), (bx + np.cos(a) * L * 0.12, by + np.sin(a) * L * 0.36), (ex2, ey2 * 0.4 + by * 0.6)], n=(0, -0.2, 0.98), z=-10, m=FINW)
    # the head: a heavy, frilled, downturned face, mouth open
    hx_, hy_ = -38, -108
    s.ell(hx_, hy_, 24, 22, z=14, dz=20, rot=-14, m=RED, p=2.2)
    for k in range(3):
        s.ell(hx_ + 4 + k * 7, hy_ + 2 - k, 2.6, 18 - k * 2, z=18, dz=18, rot=-14, m=CREAM, p=2.0)
    s.ell(hx_ - 22, hy_ + 10, 10, 7, z=30, dz=6, rot=20, m=GUM)                                   # the mouth, open
    s.ell(hx_ - 24, hy_ + 3, 11, 4, z=32, dz=5, rot=10, m=RED, p=2.2)                             # upper lip
    s.ell(hx_ - 22, hy_ + 17, 10, 4, z=32, dz=5, rot=30, m=CREAM, p=2.2)                          # lower lip
    for k in range(5):                                                                             # frilled tentacles on the chin + brow
        tentacle(s, [(hx_ - 18 + k * 4, hy_ + 18, 34), (hx_ - 22 + k * 4, hy_ + 26, 34), (hx_ - 20 + k * 5, hy_ + 32, 34)], 1.6, 0.6, FINW)
    for k in range(3):
        tentacle(s, [(hx_ - 4 + k * 5, hy_ - 18, 30), (hx_ - 12 + k * 4, hy_ - 30, 30), (hx_ - 6 + k * 6, hy_ - 38, 30)], 1.8, 0.6, FINW)
    s.ell(hx_ - 6, hy_ - 6, 6.5, 6, z=40, dz=3, m=DARK)                                            # the eye
    s.ell(hx_ - 6, hy_ - 6, 5, 4.6, z=42, dz=1, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([(hx_ - 16, hy_ - 9), (hx_ + 4, hy_ - 15), (hx_ + 4, hy_ - 11), (hx_ - 16, hy_ - 5)], n=(-0.2, -0.8, 0.6), z=46, m=RED)
    # near pectoral fan: spread wide and down to the deck in front (it stands on it like a banner)
    fan(-4, -96, 40, 150, 10, 104, 40, CREAM, FINW, droop=0.18)
    # barnacles on the brow, a hooked line still in its lip
    s.tube([(hx_ - 28, hy_ + 6, 38, 1.0), (hx_ - 31, hy_ + 9, 38, 1.0), (hx_ - 30, hy_ + 13, 38, 0.8)], m=BARN)

    light = dict(x=LX_, y=LY_, z=40, col='#E08AFF', power=1.2, reach=40, shadow=False, mix=(0.0, 0.36, 0.54, 0.72),
                 ramp=['#3A1A4A', '#8A4AA8', '#E0A8FF'], skip=[VEN])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.6, plight=light, rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), (LX_ * K, LY_ * K)


if __name__ == '__main__':
    from sheet import hero
    img, feet, L = build()
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    img.save(os.path.join(out, 'lionfish-art.png')); hero(img, 3).save(os.path.join(out, 'lionfish-hero.png')); print(img.getbbox())

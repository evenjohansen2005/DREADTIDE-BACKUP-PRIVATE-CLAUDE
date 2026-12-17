"""OLD LANCE, posable (Opus 5.5, 2026-12-17). The same body the owner liked (narwhal.py); only a rig is added (owner entry 268:
"I like the narwhal, it seems like it can attack with its horn, also perhaps like shoot a beam with it?").
build(pose) -> (RGBA art image, feet (x, y) in the image, tusk tip (x, y) art px from the feet, light (x, y)).
Pose keys: t (ms, idle), hx, hy (head, pre-scale; rest -46, -126), ang (head + tusk tilt, deg, - = tip down), body (deg added to the body's tilt),
glow (0..1.8 tusk brightness), fill (0..1: how far the spiral is lit from root to tip), eyes (0..1), tusk (True/False), only ('tusk' = draw the tusk alone),
flip (0..1 the near flipper lifts), breath (-1..1)."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px3d import Sculpt, Mat, rope, twist, spline
from narwhal import mottle

K = 1.05
H, OY = 260, 250
REST = (-46, -126)


def hx(c):
    c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float)


def mixramp(a, b, k):
    k = min(1.0, max(0.0, k))
    return ['#%02X%02X%02X' % tuple(int(round(v)) for v in hx(x) * (1 - k) + hx(y) * k) for x, y in zip(a, b)]


BRIGHT = ['#2A4A6A', '#5A9ACA', '#A8E0FF', '#F0FCFF']
DIM = ['#1E2228', '#3A4048', '#5E666E', '#848C92']


def build(pose=None):
    P = dict(t=0, hx=REST[0], hy=REST[1], ang=0, body=0, glow=0.55, fill=1.0, eyes=1.0, tusk=True, only=None, flip=0, breath=0, planks=True)
    P.update(pose or {})
    t = P['t']
    W, OX = 520, 300
    s = Sculpt(W, H, OX, OY); s.floor = 0; s.k = K
    SKIN, BELLY, TUSK, EYE, DARK, SCAR, WOOD, BARN, ROPE, TUSKD = range(10)
    skin = Mat(['#14161E', '#22262E', '#343A44', '#4A525C', '#646E76', '#848E94', '#A8B0B2'], tex=mottle, lit=1.1)
    belly = Mat(['#2A2C30', '#44484C', '#646A6C', '#8A9090', '#B0B6B4', '#D4D8D2'], lit=1.0)

    def tusk_e(c):
        b = np.sin(c['U'] * 0.9 + c['V'] * 3.2)
        return np.where(b > 0.6, 3, np.where(b > 0.0, 2, np.where(b > -0.6, 1, 0)))
    g = P['glow']
    tusk = Mat(['#000000'], emis=tusk_e, emisRamp=mixramp(DIM, BRIGHT, g), lit=0, rim=False)
    tuskd = Mat(['#000000'], emis=tusk_e, emisRamp=DIM, lit=0, rim=False)

    def eye_e(c):
        r = np.hypot(c['U'], c['V'])
        return np.where(r < 0.35, 3, np.where(r < 0.65, 2, np.where(r < 0.88, 1, 0)))
    eye = Mat(['#000000'], emis=eye_e, emisRamp=mixramp(['#06080A', '#10161C', '#1C2630', '#26323C'], ['#0A1018', '#4A6A84', '#C8E4F4', '#FFFFFF'], P['eyes']), lit=0, rim=False)
    dark = Mat(['#030304', '#08060A', '#0E0A10'])
    scar = Mat(['#4E4A4C', '#706A6A', '#968E8A', '#BCB4AC', '#DCD4CA'])
    wood = Mat(['#0E0806', '#1A100A', '#28180E', '#3A2414', '#50341C', '#6C4826'], lit=1.4)
    barn = Mat(['#1E1C26', '#36333F', '#57535F', '#7E7984', '#ABA5A8'])
    ropem = Mat(['#22180E', '#3E2C18', '#5E4426', '#826038', '#A8804E'], tex=twist(4))
    mats = [skin, belly, tusk, eye, dark, scar, wood, barn, ropem, tuskd]
    w = lambda i, j=0, a=1.0: np.sin(t / 700.0 + i * 1.7 + j * 0.9) * a
    br = P['breath']
    hx_, hy_ = P['hx'], P['hy']
    ra = np.radians(P['ang']); ca, sa = np.cos(ra), np.sin(ra)

    def HP(x, y):   # head frame: offsets from the head centre, rotated with the head
        return (hx_ + x * ca - y * sa, hy_ + x * sa + y * ca)

    ROOT = [HP(-30, 4)]

    def tusk_parts():
        r0, r1 = HP(-30, 4), HP(-160, -14)
        mid = ((r0[0] + r1[0]) / 2, (r0[1] + r1[1]) / 2)
        fill = P['fill']
        s.tube([(r0[0], r0[1], 48, 7.5), (mid[0], mid[1], 48, 5.0), (r1[0], r1[1], 48, 1.2)], m=TUSK,
               mfun=lambda tt, v: np.full(np.shape(v), TUSK if tt <= fill else TUSKD, int))
        for k, (u, w_, h_) in enumerate([(0.3, 8, 22), (0.48, 7, 18), (0.66, 6, 14)] if P['planks'] else []):
            x = r0[0] + (r1[0] - r0[0]) * u; y = r0[1] + (r1[1] - r0[1]) * u
            s.face([(x - w_ / 2, y - h_ * 0.55), (x + w_ / 2, y - h_ * 0.5 - 2), (x + w_ / 2 + 1, y + h_ * 0.45), (x - w_ / 2 + 2, y + h_ * 0.5 + 3), (x - w_ / 2 - 1, y + h_ * 0.2)],
                   n=(0.2, -0.1, 0.97), z=56 + k, m=WOOD)
            s.ell(x, y, 2, 2, z=62 + k, dz=1, m=DARK)
        a = HP(-92, -6)
        rope(s, [(a[0], a[1], 60), (a[0] - 12 + w(1, 0, 2), a[1] + 24, 62), (a[0] - 6 + w(2, 1, 3), a[1] + 50, 62), (a[0] - 18 + w(3, 2, 4), a[1] + 74, 62)], 1.4, ROPE)
        return r1

    if P['only'] == 'tusk':
        tip = tusk_parts()
        img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.2, ks=0.6, plight=None, rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
        return img, (OX, OY), (tip[0] * K, tip[1] * K), (0, 0), (ROOT[0][0] * K, ROOT[0][1] * K)

    bt = 22 + P['body']
    # flukes + far flipper (behind)
    T = spline([(80, -32, -20), (120, -18, -22), (150, -14 + w(0, 0, 2), -24), (170, -30 + w(1, 0, 3), -24), (176 + w(2, 1, 2), -56 + w(3, 1, 4), -24)], 50)
    s.tube([(p[0], p[1], p[2], 20 * (1 - i / 49) + 4) for i, p in enumerate(T)], m=SKIN)
    fx, fy = T[-1][0], T[-1][1]
    s.face([(fx, fy), (fx - 26, fy - 22), (fx - 18, fy - 28), (fx + 2, fy - 16), (fx + 10, fy - 14)], n=(-0.3, -0.5, 0.8), z=-14, m=SKIN)
    s.face([(fx, fy), (fx + 28, fy - 20), (fx + 22, fy - 26), (fx + 8, fy - 14), (fx, fy - 10)], n=(0.4, -0.4, 0.8), z=-14, m=SKIN)
    s.ell(-30, -30, 26, 8, z=-24, dz=6, rot=-30, m=SKIN, p=2.0)
    # the body (the one he liked), breathing; it tilts with `body`
    s.ell(24, -74 - 1.5 * br, 78, 46 + 1.5 * br, z=0, dz=40, rot=bt, m=SKIN, p=2.1)
    s.ell(4, -60 - 1.2 * br, 66, 24, z=16, dz=26, rot=bt, m=BELLY, p=2.2, clip=lambda lx, ly: ly < -0.1)
    nk = HP(16, 14)
    s.tube([(-30, -100 - 1.5 * br, 14, 30), (nk[0], nk[1], 18, 28)], m=SKIN)
    # the head (in its own frame)
    q = HP(0, 0); s.ell(q[0], q[1], 34, 28, z=20, dz=30, rot=-10 + P['ang'], m=SKIN, p=2.1)
    q = HP(-10, 18); s.ell(q[0], q[1], 22, 9, z=30, dz=12, rot=-10 + P['ang'], m=BELLY, p=2.2, clip=lambda lx, ly: ly < -0.2)
    q = HP(-22, 10); s.ell(q[0], q[1], 10, 1.4, z=52, dz=1, rot=-8 + P['ang'], m=DARK)
    tip = tusk_parts() if P['tusk'] else HP(-160, -14)
    if not P['tusk']:   # the snapped stump
        q = HP(-32, 4); s.ell(q[0], q[1], 6, 6, z=50, dz=4, m=SCAR)
    q = HP(-6, -4); s.ell(q[0], q[1], 6, 5.4, z=52, dz=3, m=DARK)
    s.ell(q[0], q[1], 4.4, 4, z=54, dz=1, m=EYE, uv=lambda lx, ly: (lx, ly))
    s.face([HP(-16, -6), HP(6, -13), HP(6, -9), HP(-16, -2)], n=(-0.2, -0.8, 0.6), z=58, m=SKIN)
    for (x0, y0, x1, y1) in [(-16, -22, 14, -26), (-20, -14, 8, -18)]:
        a, b = HP(x0, y0), HP(x1, y1); s.tube([(a[0], a[1], 64, 1.1), (b[0], b[1], 64, 1.1)], m=SCAR, dzk=0.2)
    for (x0, y0, x1, y1) in [(-6, -108, 34, -118), (4, -98, 48, -108), (44, -88, 84, -96)]:
        s.tube([(x0, y0, 64, 1.1), ((x0 + x1) / 2, (y0 + y1) / 2 - 2, 64, 1.3), (x1, y1, 64, 1.0)], m=SCAR, dzk=0.2)
    # the near flipper propping him up (lifts with `flip` for a stamp)
    fl = P['flip']
    s.tube([(-20, -64, 50, 13), (-40, -30 - 16 * fl, 54, 11), (-54, -6 - 26 * fl, 54, 8)], m=SKIN)
    s.ell(-58, -4 - 26 * fl, 20, 5, z=54, dz=4, rot=-6 - 20 * fl, m=SKIN, p=2.0)
    rng = np.random.default_rng(3)
    for (cx, cy, n, sp) in [(40, -104, 8, 20), (100, -44, 4, 10)]:
        for k in range(n):
            x = cx + rng.uniform(-sp, sp); y = cy + rng.uniform(-sp * 0.5, sp * 0.5); r = rng.uniform(1.6, 3)
            i, j = int(y * K + OY), int(x * K + OX)
            if 0 <= i < H and 0 <= j < W and s.M[i, j] == SKIN:
                s.ell(x, y, r, r * 0.9, z=s.Z[i, j] / K + 0.5, dz=r * 0.8, m=BARN, clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.12) if r > 2.4 else None)
    # THE STORY LIGHT: the tusk. It lights his face and the front of his body; in the beam it is a floodlight.
    lp = HP(-60 - 40 * min(1, P['fill']), -2)
    light = dict(x=lp[0], y=lp[1], z=60, col='#A8E0FF', power=1.0 + 1.0 * g, reach=50 + 50 * g, shadow=False, mix=(0.0, 0.36, 0.54, 0.72),
                 ramp=['#1A2E4A', '#3E6EA8', '#A8D8FF'], skip=[TUSK, TUSKD])
    img = s.bake(mats, key=(-0.5, -0.75, 0.45), amb=0.1, ks=0.6, plight=light if (P['tusk'] and g > 0.05) else None,
                 rim=dict(dir=(0.6, -0.8), col='#E8968A', k=0.7, w=1), inkThr=6)
    return img, (OX, OY), (tip[0] * K, tip[1] * K), (lp[0] * K, lp[1] * K), (ROOT[0][0] * K, ROOT[0][1] * K)


if __name__ == '__main__':
    from sheet import hero
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    tests = {'rest': {}, 'back': dict(hx=-30, hy=-140, ang=-14, body=6), 'thrust': dict(hx=-58, hy=-110, ang=8, body=-6),
             'charge50': dict(fill=0.5, glow=1.2), 'beam': dict(glow=1.8, fill=1, ang=4), 'dead': dict(hx=-64, hy=-44, ang=24, body=-14, eyes=0.1, glow=0.1, tusk=False)}
    for k, p in tests.items():
        img, feet, tip, L, root = build(p)
        hero(img, 2).save(os.path.join(out, 'lance-%s.png' % k))
    img, feet, tip, L, root = build(dict(only='tusk', ang=30))
    hero(img, 2).save(os.path.join(out, 'lance-tuskprop.png'))

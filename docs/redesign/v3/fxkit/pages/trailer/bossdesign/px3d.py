"""px3d.py: a pixel-art 'sculpt' renderer for DECK BOSS model sheets (Opus 5.5, 2026-12-16, boss designer).
Python port of the idea behind art/seaking/sculpt.js (the Lantern Maw's baker), tuned to the game's deck style:
  - every part is a 3D primitive (ellipsoid, swept tube, flat polygon) written into a depth buffer at ART resolution
    (1 art px = 2x2 screen px in the game), so the result sits on the game's grid by construction;
  - shading = ambient + one dusk KEY light + ONE coloured STORY LIGHT (a point light: lantern, furnace, wound) + a SKY RIM;
  - every material is a flat ramp of 5-7 tones (no noise, no dither), the story light picks from a lit copy of the ramp
    in 2 flat steps, the rim is one tone;
  - ink lines where a nearer part overlaps a farther one, and the game's shared 1-art-px outline #0A1226 around the whole.
Coordinates: art px, x right, y DOWN (negative = up), z toward the viewer. The boss's feet centre is (0, 0)."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

OUTLINE = '#0A1226'


def hx(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)


def mixc(a, b, k):
    return a + (b - a) * k


class Mat:
    """ramp: dark -> light hex list (5-7). ink: interior line colour. tex(c) -> int array of ramp-step offsets.
    emis(c) -> int array: -1 = not emissive, else index into emisRamp. spec: shininess 0..1 (metal). rim: allow rim.
    lit: how strongly the story light tints this material (0..1). flat: ignore key light (cloth/smoke look)."""

    def __init__(self, ramp, ink=None, tex=None, emis=None, emisRamp=None, spec=0, rim=True, lit=1.0, outline=True,
                 hi=None, inkline=True, amb=None):
        self.ramp = [hx(c) for c in ramp]
        self.ink = hx(ink) if ink else mixc(self.ramp[0], hx(OUTLINE), 0.6)
        self.tex, self.emis, self.spec, self.rim, self.lit, self.outline = tex, emis, spec, rim, lit, outline
        self.emisRamp = [hx(c) for c in (emisRamp or [])]
        self.hi = hx(hi) if hi else None
        self.inkline = inkline
        self.amb = amb


class Sculpt:
    def __init__(self, W, H, ox, oy):
        self.W, self.H, self.ox, self.oy = W, H, ox, oy
        self.Z = np.full((H, W), -1e9)
        self.M = np.full((H, W), -1, int)
        self.N = np.zeros((H, W, 3))
        self.U = np.zeros((H, W))
        self.V = np.zeros((H, W))
        self.P = np.zeros((H, W), int)
        self.serial = 0
        self.k = 1.0        # global model scale (applied to every coordinate and size)
        self.floor = None   # pixels below this y (art px, boss space) are never written (the deck)
        yy, xx = np.mgrid[0:H, 0:W]
        self.X = xx - ox + 0.5
        self.Y = yy - oy + 0.5

    # ---- writing -------------------------------------------------------------------------------------------
    def _box(self, x0, y0, x1, y1):
        X0 = max(0, int(np.floor(x0 + self.ox)) - 1); X1 = min(self.W, int(np.ceil(x1 + self.ox)) + 2)
        Y0 = max(0, int(np.floor(y0 + self.oy)) - 1); Y1 = min(self.H, int(np.ceil(y1 + self.oy)) + 2)
        return slice(Y0, Y1), slice(X0, X1)

    def _put(self, sl, mask, z, m, nx, ny, nz, u, v, p):
        if self.floor is not None:
            mask = mask & (self.Y[sl] <= self.floor)
        Zs = self.Z[sl]
        w = mask & (z > Zs)
        if not w.any():
            return
        Zs[w] = z[w] if np.ndim(z) else z
        Ms = self.M[sl]
        Ms[w] = m[w] if np.ndim(m) else m
        Ns = self.N[sl]
        Ns[..., 0][w] = nx[w]; Ns[..., 1][w] = ny[w]; Ns[..., 2][w] = nz[w]
        self.U[sl][w] = u[w] if np.ndim(u) else u
        self.V[sl][w] = v[w] if np.ndim(v) else v
        self.P[sl][w] = p

    def ell(self, cx, cy, rx, ry, z=0, dz=None, rot=0, m=0, clip=None, uv=None, p=2.0):
        """(super)ellipsoid. rot in degrees (screen plane). p = 2 round, 3-5 = boxy armour plate.
        clip(lx, ly) -> bool mask of pixels to DROP (local unit coords). Default u, v = local px (rotated frame)."""
        k_ = self.k
        cx, cy, rx, ry, z = cx * k_, cy * k_, rx * k_, ry * k_, z * k_
        dz = dz * k_ if dz is not None else min(rx, ry)
        R = max(rx, ry) * 1.42 + 1
        sl = self._box(cx - R, cy - R, cx + R, cy + R)
        gx = self.X[sl] - cx; gy = self.Y[sl] - cy
        a = np.radians(rot); cr, sr = np.cos(a), np.sin(a)
        lx = (gx * cr + gy * sr) / rx; ly = (-gx * sr + gy * cr) / ry
        ax, ay = np.abs(lx), np.abs(ly)
        d = ax ** p + ay ** p
        mask = d < 1
        if clip is not None:
            mask &= ~clip(lx, ly)
        hh = np.clip(1 - d, 0, 1) ** (1.0 / p)
        gxl = np.sign(lx) * ax ** (p - 1) / rx; gyl = np.sign(ly) * ay ** (p - 1) / ry; gz = hh ** (p - 1) / dz
        nx = gxl * cr - gyl * sr; ny = gxl * sr + gyl * cr; nz = gz
        L = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-12
        self.serial += 1
        u, v = (lx * rx, ly * ry) if uv is None else uv(lx, ly)
        self._put(sl, mask, z + hh * dz, m, nx / L, ny / L, nz / L, u, v, self.serial)
        return self

    def face(self, pts, n, z=0, m=0, dzdx=0.0, dzdy=0.0):
        """a flat facet (hard-surface armour): screen polygon, normal n, depth z + dzdx*x + dzdy*y; u, v = screen x, y."""
        k_ = self.k
        return self.poly(pts, n=n, m=m, zf=lambda X, Y: z * k_ + dzdx * X + dzdy * Y)

    def tube(self, pts, m=0, dzk=1.0, step=0.35, capped=False, mfun=None, same=True):
        """swept sphere along control points [(x, y, z, r), ...] (linear interpolation, dense sampling).
        u = arc length, v = across (-1..1). mfun(t, v) -> material id array (optional)."""
        P = np.array(pts, float) * self.k
        seg = np.hypot(np.diff(P[:, 0]), np.diff(P[:, 1]))
        L = seg.sum()
        cum = np.concatenate([[0], np.cumsum(seg)])
        self.serial += 1
        p = self.serial
        s = 0.0
        while s <= L + 1e-6:
            k = min(np.searchsorted(cum, s, side='right') - 1, len(seg) - 1)
            a = (s - cum[k]) / max(seg[k], 1e-6)
            x, y, zc, r = P[k] + (P[k + 1] - P[k]) * a
            tx, ty = (P[k + 1, 0] - P[k, 0]) / max(seg[k], 1e-6), (P[k + 1, 1] - P[k, 1]) / max(seg[k], 1e-6)
            t = s / max(L, 1e-6)
            sl = self._box(x - r - 1, y - r - 1, x + r + 1, y + r + 1)
            gx = self.X[sl] - x; gy = self.Y[sl] - y
            d2 = (gx * gx + gy * gy) / (r * r)
            mask = d2 < 1
            if capped:
                along = gx * tx + gy * ty
                if t <= 0.001: mask &= along >= 0
                if t >= 0.999: mask &= along <= 0
            hh = np.sqrt(np.clip(1 - d2, 0, 1))
            v = (gx * -ty + gy * tx) / r
            nx = gx / r * dzk; ny = gy / r * dzk; nz = hh
            nl = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9
            mm = mfun(t, v) if mfun else m
            if not same:
                self.serial += 1; p = self.serial
            self._put(sl, mask, zc + hh * r * dzk, mm, nx / nl, ny / nl, nz / nl, np.full(gx.shape, s), v, p)
            s += max(0.4, r * step / 2)
        return self

    def poly(self, pts, z=0, n=(0, 0, 1), m=0, zf=None, uvf=None):
        """flat polygon at depth z (or zf(X, Y)), one normal."""
        img = Image.new('L', (self.W, self.H), 0)
        ImageDraw.Draw(img).polygon([(x * self.k + self.ox, y * self.k + self.oy) for x, y in pts], fill=1)
        mask = np.array(img, bool)
        sl = (slice(0, self.H), slice(0, self.W))
        n = np.array(n, float); n /= np.linalg.norm(n)
        zz = zf(self.X, self.Y) if zf else np.full(mask.shape, float(z) * self.k)
        ones = np.ones(mask.shape)
        self.serial += 1
        u, v = (self.X, self.Y) if uvf is None else uvf(self.X, self.Y)
        self._put(sl, mask, zz, m, ones * n[0], ones * n[1], ones * n[2], u, v, self.serial)
        return self

    def cyl(self, x0, y0, x1, y1, r, z=0, m=0, cap=None, dzk=1.0):
        """a straight cylinder (barrel, mast, bone) from (x0,y0) to (x1,y1); round across, flat along."""
        return self.tube([(x0, y0, z, r), (x1, y1, z, r)], m=m, dzk=dzk)

    # ---- baking --------------------------------------------------------------------------------------------
    def bake(self, mats, key=(-0.5, -0.7, 0.6), amb=0.22, wrap=0.3, plight=None, rim=None, inkThr=5, ao=0.6,
             outline=OUTLINE, shadow=True, ks=None):
        """plight = dict(x, y, z, col (hex), power, reach) : the ONE story light.
        rim = dict(dir=(dx, dy), col=hex, nz=0.55, k=0.45) : the dusk sky rim (edges facing dir)."""
        H, W = self.H, self.W
        M, Z, N = self.M, self.Z, self.N
        on = M >= 0
        nx, ny, nz = N[..., 0], N[..., 1], N[..., 2]
        K = np.array(key, float); K /= np.linalg.norm(K)
        dif = (nx * K[0] + ny * K[1] + nz * K[2] + wrap) / (1 + wrap)
        dif = np.clip(dif, 0, 1)
        # cast shadow from the key light (screen-space march)
        if shadow:
            lxy = np.hypot(K[0], K[1]); sx, sy, slope = K[0] / lxy, K[1] / lxy, K[2] / lxy
            sh = np.zeros((H, W), bool)
            yy, xx = np.mgrid[0:H, 0:W]
            for k in range(2, 30, 2):
                qx = np.clip(np.round(xx + sx * k).astype(int), 0, W - 1); qy = np.clip(np.round(yy + sy * k).astype(int), 0, H - 1)
                blk = on[qy, qx] & (Z[qy, qx] > Z + slope * k + 3) & (self.P[qy, qx] != self.P)
                sh |= blk
            dif = np.where(sh, dif * 0.25, dif)
        # crevices: pixels lower than their neighbourhood
        Zc = np.where(on, Z, np.nan)
        Zf = np.where(on, Z, -1e9)
        zmax = ndimage.maximum_filter(Zf, size=9)
        occ = np.clip((zmax - Z - 4) / 14.0, 0, 1) * ao
        occ = np.where(on, occ, 0)
        ks = (1 - amb) if ks is None else ks
        lum = amb + ks * dif
        lum = lum * (1 - 0.7 * occ)
        # story light
        pl = np.zeros((H, W))
        if plight:
            lx = plight['x'] * self.k - self.X; ly = plight['y'] * self.k - self.Y; lz = plight.get('z', 30) * self.k - Z
            d = np.sqrt(lx * lx + ly * ly + lz * lz) + 1e-6
            ndl = np.clip((nx * lx + ny * ly + nz * lz) / d + 0.15, 0, 1)
            reach = plight.get('reach', 60) * self.k
            dxy = np.sqrt(lx * lx + ly * ly)
            att = 1.0 / (1 + (dxy / reach) ** 2)
            pl = ndl * att * plight.get('power', 1.6)
            # occlusion of the story light (march toward it)
            blkall = np.zeros((H, W), bool)
            for k in (range(3, 60, 2) if plight.get('shadow', True) else []):
                t = k / d
                qx = np.clip(np.round(self.X + lx * t + self.ox - 0.5).astype(int), 0, W - 1)
                qy = np.clip(np.round(self.Y + ly * t + self.oy - 0.5).astype(int), 0, H - 1)
                zq = Z + lz * t
                blk = on[qy, qx] & (Z[qy, qx] > zq + 3) & (self.P[qy, qx] != self.P) & (t < 1) & ~np.isin(M[qy, qx], plight.get('skip', []))
                blkall |= blk
            pl = np.where(blkall, pl * 0.3, pl)
        self.pl = pl
        out = np.zeros((H, W, 4))
        c = dict(U=self.U, V=self.V, X=self.X, Y=self.Y, nx=nx, ny=ny, nz=nz, lum=lum, pl=pl, Z=Z, P=self.P)
        PLC = hx(plight['col']) if plight else None
        RIMC = hx(rim['col']) if rim else None
        EDGE = np.zeros((H, W), bool)
        if rim:
            rdx, rdy = rim['dir']
            sx_, sy_ = int(np.sign(rdx)) if abs(rdx) > 0.25 else 0, int(np.sign(rdy)) if abs(rdy) > 0.25 else 0
            for k in range(1, rim.get('w', 1) + 1):
                for (dx_, dy_) in ((sx_, 0), (0, sy_)):
                    if dx_ == 0 and dy_ == 0:
                        continue
                    nb_ = np.roll(np.roll(on, -dy_ * k, 0), -dx_ * k, 1)
                    EDGE |= on & ~nb_
        for mi, mt in enumerate(mats):
            sel = M == mi
            if not sel.any():
                continue
            n = len(mt.ramp)
            lm = lum if mt.amb is None else (mt.amb + ks * dif) * (1 - 0.7 * occ)
            idx = np.round(np.clip(lm, 0, 1.0) * (n - 1)).astype(int)
            if mt.tex:
                idx = idx + mt.tex(c)
            idx = np.clip(idx, 0, n - 1)
            ramp = np.array(mt.ramp)
            col = ramp[idx]
            # specular glint (metal): one tone
            if mt.spec:
                Hh = K + np.array([0, 0, 1.0]); Hh /= np.linalg.norm(Hh)
                nh = nx * Hh[0] + ny * Hh[1] + nz * Hh[2]
                g = (nh > 1 - mt.spec * 0.08) & (dif > 0.4)
                col = np.where(g[..., None], (mt.hi if mt.hi is not None else ramp[-1]), col)
            # story light: up to 3 flat steps; each step lifts the tone one notch and warms it toward the light colour
            if plight and mt.lit > 0:
                q = np.zeros(idx.shape, int)
                for th in plight.get('steps', (0.3, 0.6, 1.0)):
                    q += (pl * mt.lit > th)
                i2 = np.clip(idx + q, 0, n - 1)
                kq = np.array(plight.get('mix', (0.0, 0.34, 0.56, 0.76)))[np.clip(q, 0, 3)][..., None]
                if 'ramp' in plight:
                    LR = np.array([PLC * 0] + [hx(c_) for c_ in plight['ramp']])
                    tgt = LR[np.clip(q, 0, 3)] * (0.8 + 0.4 * i2[..., None] / (n - 1))
                else:
                    tgt = PLC * (0.45 + 0.55 * i2[..., None] / (n - 1))
                warm = ramp[i2] * (1 - kq) + tgt * kq
                col = np.where((q > 0)[..., None], np.clip(warm, 0, 255), col)
            # sky rim: only on the outer silhouette (within rim['w'] px of the outside) and on edges facing the sky
            if rim and mt.rim:
                rd = np.array(rim['dir'], float); rd /= np.linalg.norm(rd)
                facing = (nx * rd[0] + ny * rd[1]) / (np.hypot(nx, ny) + 1e-6)
                r = EDGE
                col = np.where(r[..., None], mixc(col, RIMC, rim.get('k', 0.6)), col)
            if mt.emis:
                e = mt.emis(c)
                er = np.array(mt.emisRamp)
                col = np.where((e >= 0)[..., None], er[np.clip(e, 0, len(er) - 1)], col)
            out[sel, :3] = col[sel]
            out[sel, 3] = 255
        # ink: a nearer part overlaps a farther one (draw the ink on the farther side)
        ink = np.zeros((H, W), bool)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            Zn = np.roll(np.roll(Z, dy, 0), dx, 1)
            Mn = np.roll(np.roll(M, dy, 0), dx, 1)
            ink |= on & (Mn >= 0) & (Zn - Z > inkThr)
        inkok = np.zeros((H, W), bool)
        for mi, mt in enumerate(mats):
            if mt.inkline:
                inkok |= M == mi
        ink &= inkok
        for mi, mt in enumerate(mats):
            s = ink & (M == mi)
            out[s, :3] = mt.ink
        # outline outside the silhouette
        olok = np.zeros((H, W), bool)
        for mi, mt in enumerate(mats):
            if mt.outline:
                olok |= M == mi
        nb = np.zeros((H, W), bool)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            nb |= np.roll(np.roll(olok, dy, 0), dx, 1)
        ol = nb & ~on
        out[ol, :3] = hx(outline)
        out[ol, 3] = 255
        self.out = out
        return Image.fromarray(out.astype(np.uint8), 'RGBA')


def glow_pool(W, H, cx, cy, col, radii, alphas):
    """a soft light pool cut into flat rings (allowed: soft light pools, 3-4 flat rings)."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = tuple(int(v) for v in hx(col))
    for r, a in zip(radii, alphas):
        d.ellipse([cx - r, cy - r * 0.75, cx + r, cy + r * 0.75], fill=c + (a,))
    return im


def add_light(base, pool):
    """additive blend of a light pool over an RGBA image (keeps alpha of base)."""
    b = np.array(base).astype(float)
    p = np.array(pool).astype(float)
    a = p[..., 3:4] / 255.0
    b[..., :3] = np.clip(b[..., :3] + p[..., :3] * a * 0.6, 0, 255)
    return Image.fromarray(b.astype(np.uint8), 'RGBA')


# ---- part helpers -------------------------------------------------------------------------------------------
def spline(ctrl, n=40):
    """Catmull-Rom through control points [(x, y, z), ...] -> n points."""
    P = np.array(ctrl, float)
    P = np.vstack([P[0] * 2 - P[1], P, P[-1] * 2 - P[-2]])
    out = []
    segs = len(P) - 3
    for i in range(n):
        t = i / (n - 1) * segs
        k = min(int(t), segs - 1); u = t - k
        p0, p1, p2, p3 = P[k], P[k + 1], P[k + 2], P[k + 3]
        out.append(0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3))
    return np.array(out)


def tentacle(s, ctrl, r0, r1, m, sucker=None, side=1, n=48, every=3, sr=0.45):
    """a tapering limb along a spline; suckers (small discs) on one side."""
    P = spline(ctrl, n)
    pts = [(p[0], p[1], p[2], r0 + (r1 - r0) * i / (n - 1)) for i, p in enumerate(P)]
    s.tube(pts, m=m)
    if sucker is not None:
        for i in range(2, n - 2, every):
            p, q = P[i], P[i + 1]
            tx, ty = q[0] - p[0], q[1] - p[1]; L = np.hypot(tx, ty) or 1
            nx_, ny_ = -ty / L * side, tx / L * side
            r = r0 + (r1 - r0) * i / (n - 1)
            if r < 1.6:
                continue
            s.ell(p[0] + nx_ * r * 0.7, p[1] + ny_ * r * 0.7, max(1.0, r * sr), max(1.0, r * sr), z=p[2] + r * 0.8, dz=1.2, m=sucker,
                  clip=(lambda lx, ly: (lx * lx + ly * ly) < 0.2) if r * sr > 1.6 else None)
    return P


def rope(s, ctrl, r, m, n=30, sag=0):
    P = spline(ctrl, n)
    s.tube([(p[0], p[1], p[2], r) for p in P], m=m)
    return P


def twist(step=4):
    """rope texture: diagonal twist bands along u."""
    def f(c):
        k = np.floor(c['U'] + c['V'] * 2.5).astype(int) % step
        t = np.zeros(k.shape, int)
        t[k == 0] -= 2
        t[k == 1] += 1
        return t
    return f


def chain(s, p0, p1, m, link=3.4, z=0):
    x0, y0 = p0; x1, y1 = p1
    L = np.hypot(x1 - x0, y1 - y0); n = max(2, int(L / (link * 1.15)))
    ang = np.degrees(np.arctan2(y1 - y0, x1 - x0))
    for i in range(n):
        t = (i + 0.5) / n
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        if i % 2 == 0:
            s.ell(x, y, link * 0.75, link * 0.55, z=z, dz=1.8, rot=ang, m=m, clip=lambda lx, ly: (lx * lx + ly * ly) < 0.22)
        else:
            s.ell(x, y, link * 0.75, link * 0.28, z=z + 0.5, dz=1.5, rot=ang, m=m)

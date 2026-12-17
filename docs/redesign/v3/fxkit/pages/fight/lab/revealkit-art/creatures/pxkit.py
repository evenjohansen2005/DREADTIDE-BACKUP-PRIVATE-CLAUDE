"""pxkit: tiny pixel-art helpers for the reveal kit (artist B, 2026-12-16).
Everything works on numpy RGBA uint8 arrays at 1 art px = 1 array px.
No anti-aliasing anywhere: shapes are hard masks, light is quantised into stepped bands.
"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def hx(s, a=255):
    s = s.lstrip('#')
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def new(w, h, col=None):
    a = np.zeros((h, w, 4), np.uint8)
    if col is not None:
        a[:, :] = hx(col) if isinstance(col, str) else col
    return a


def put(img, mask, col):
    c = hx(col) if isinstance(col, str) else col
    img[mask] = c


def save(img, path):
    Image.fromarray(img, 'RGBA').save(path)


def load(path):
    return np.array(Image.open(path).convert('RGBA'))


def blit(dst, src, x, y):
    """alpha-over with hard alpha (src alpha 0 or not)."""
    h, w = src.shape[:2]
    H, W = dst.shape[:2]
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0:
        return
    s = src[y0 - y:y1 - y, x0 - x:x1 - x]
    d = dst[y0:y1, x0:x1]
    a = s[:, :, 3:4].astype(np.float32) / 255.0
    d[:, :, :3] = (s[:, :, :3] * a + d[:, :, :3] * (1 - a)).astype(np.uint8)
    d[:, :, 3] = np.maximum(d[:, :, 3], s[:, :, 3])


def mask_draw(w, h, fn):
    """fn(ImageDraw) draws white shapes; returns bool mask (no AA)."""
    m = Image.new('L', (w, h), 0)
    fn(ImageDraw.Draw(m))
    return np.array(m) > 127


def grow(mask, n=1, diag=False):
    m = mask.copy()
    for _ in range(n):
        g = m.copy()
        g[1:, :] |= m[:-1, :]
        g[:-1, :] |= m[1:, :]
        g[:, 1:] |= m[:, :-1]
        g[:, :-1] |= m[:, 1:]
        if diag:
            g[1:, 1:] |= m[:-1, :-1]
            g[:-1, :-1] |= m[1:, 1:]
            g[1:, :-1] |= m[:-1, 1:]
            g[:-1, 1:] |= m[1:, :-1]
        m = g
    return m


def shrink(mask, n=1):
    return ~grow(~mask, n)


def outline(img, col, diag=False):
    """1 px outline around every opaque pixel."""
    m = img[:, :, 3] > 0
    o = grow(m, 1, diag) & ~m
    put(img, o, col)
    return img


def edge_in(mask, side):
    """pixels of mask whose neighbour on side ('t','b','l','r') is outside."""
    e = np.zeros_like(mask)
    if side == 't':
        e[1:] = mask[1:] & ~mask[:-1]; e[0] = mask[0]
    if side == 'b':
        e[:-1] = mask[:-1] & ~mask[1:]; e[-1] = mask[-1]
    if side == 'l':
        e[:, 1:] = mask[:, 1:] & ~mask[:, :-1]; e[:, 0] = mask[:, 0]
    if side == 'r':
        e[:, :-1] = mask[:, :-1] & ~mask[:, 1:]; e[:, -1] = mask[:, -1]
    return e


BAYER4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) / 16.0 + 1 / 32.0


def quant(v, n, dither=0.0, ox=0, oy=0):
    """v in 0..1 -> int band 0..n-1. dither>0 = ordered dither only near band borders (width = dither of one band)."""
    x = np.clip(v, 0, 0.9999) * n
    if dither > 0:
        h, w = v.shape
        t = np.tile(BAYER4, (h // 4 + 2, w // 4 + 2))[oy % 4:oy % 4 + h, ox % 4:ox % 4 + w]
        f = x - np.floor(x)
        # inside the dither zone near the upper border the pixel may step up
        x = np.floor(x) + ((f > 1 - dither) & ((f - (1 - dither)) / dither > t)).astype(np.float32)
    return np.clip(np.floor(x), 0, n - 1).astype(np.int32)


def paint_ramp(img, mask, band, ramp):
    for i, c in enumerate(ramp):
        put(img, mask & (band == i), c)


def grid(img, x, y, rows, pal):
    """hand-placed pixels: rows of chars, '.' = skip."""
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch == '.' or ch == ' ':
                continue
            yy, xx = y + j, x + i
            if 0 <= yy < img.shape[0] and 0 <= xx < img.shape[1]:
                img[yy, xx] = hx(pal[ch]) if isinstance(pal[ch], str) else pal[ch]


def flip(img):
    return img[:, ::-1].copy()


def sheet(frames):
    h = max(f.shape[0] for f in frames)
    w = frames[0].shape[1]
    s = new(w * len(frames), h)
    for i, f in enumerate(frames):
        s[:f.shape[0], i * w:i * w + f.shape[1]] = f
    return s


def norm(v):
    v = np.array(v, np.float32)
    return v / np.linalg.norm(v)


class Sculpt:
    """a mini depth-buffer sculpt (the Lantern Maw method, reduced): stamp height
    primitives, then light ONCE and quantise into a stepped hue-shifted ramp."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.z = np.full((h, w), -1e9, np.float32)
        self.nx = np.zeros((h, w), np.float32)
        self.ny = np.zeros((h, w), np.float32)
        self.nz = np.ones((h, w), np.float32)
        self.mat = np.full((h, w), -1, np.int32)
        self.u = np.zeros((h, w), np.float32)   # param along a tube
        self.v = np.zeros((h, w), np.float32)   # signed lateral -1..1 across a tube
        self.yy, self.xx = np.mgrid[0:h, 0:w].astype(np.float32)

    def ellipsoid(self, cx, cy, rx, ry, rz, mat, z0=0.0):
        x0, x1 = int(max(0, cx - rx - 1)), int(min(self.w, cx + rx + 2))
        y0, y1 = int(max(0, cy - ry - 1)), int(min(self.h, cy + ry + 2))
        if x1 <= x0 or y1 <= y0:
            return
        X = (self.xx[y0:y1, x0:x1] + 0.5 - cx) / rx
        Y = (self.yy[y0:y1, x0:x1] + 0.5 - cy) / ry
        d = X * X + Y * Y
        inside = d < 1
        h = np.sqrt(np.clip(1 - d, 0, 1))
        z = z0 + h * rz
        win = inside & (z > self.z[y0:y1, x0:x1])
        n = np.stack([X / rx, Y / ry, h / rz + 1e-6], -1)
        n /= np.linalg.norm(n, axis=-1, keepdims=True)
        for arr, val in ((self.z, z), (self.nx, n[..., 0]), (self.ny, n[..., 1]), (self.nz, n[..., 2])):
            a = arr[y0:y1, x0:x1]
            a[win] = val[win]
        m = self.mat[y0:y1, x0:x1]
        m[win] = mat

    def tube(self, pts, radii, mat, z0=0.0, zr=1.0, steps=None):
        """pts: list of (x,y) control points (Catmull-Rom through them), radii: per control point."""
        P = np.array(pts, np.float32)
        R = np.array(radii, np.float32)
        n = len(P)
        L = sum(np.linalg.norm(P[i + 1] - P[i]) for i in range(n - 1))
        steps = steps or int(L * 2) + 2
        samples = []
        for s in range(steps + 1):
            t = s / steps * (n - 1)
            i = min(int(t), n - 2)
            f = t - i
            p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n - 1)]
            f2, f3 = f * f, f * f * f
            pt = 0.5 * ((2 * p1) + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 + (-p0 + 3 * p1 - 3 * p2 + p3) * f3)
            r = R[i] * (1 - f) + R[i + 1] * f
            samples.append((pt, r, s / steps))
        for k, (pt, r, u) in enumerate(samples):
            a = samples[max(k - 1, 0)][0]
            b = samples[min(k + 1, len(samples) - 1)][0]
            tang = b - a
            tl = np.linalg.norm(tang) + 1e-6
            tang = tang / tl
            perp = np.array([-tang[1], tang[0]])
            cx, cy = pt
            x0, x1 = int(max(0, cx - r - 1)), int(min(self.w, cx + r + 2))
            y0, y1 = int(max(0, cy - r - 1)), int(min(self.h, cy + r + 2))
            if x1 <= x0 or y1 <= y0:
                continue
            X = self.xx[y0:y1, x0:x1] + 0.5 - cx
            Y = self.yy[y0:y1, x0:x1] + 0.5 - cy
            d = np.sqrt(X * X + Y * Y) / max(r, 0.5)
            inside = d < 1
            h = np.sqrt(np.clip(1 - d * d, 0, 1))
            z = z0 + h * r * zr
            win = inside & (z > self.z[y0:y1, x0:x1])
            nn = np.stack([X / max(r, .5), Y / max(r, .5), h / zr + 1e-6], -1)
            nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
            lat = (X * perp[0] + Y * perp[1]) / max(r, .5)
            for arr, val in ((self.z, z), (self.nx, nn[..., 0]), (self.ny, nn[..., 1]), (self.nz, nn[..., 2]), (self.v, lat)):
                aa = arr[y0:y1, x0:x1]
                aa[win] = val[win]
            uu = self.u[y0:y1, x0:x1]
            uu[win] = u
            m = self.mat[y0:y1, x0:x1]
            m[win] = mat
        return samples

    def light(self, L, amb=0.15, wrap=0.2):
        L = norm(L)
        d = self.nx * L[0] + self.ny * L[1] + self.nz * L[2]
        d = (d + wrap) / (1 + wrap)
        return np.clip(amb + (1 - amb) * np.clip(d, 0, 1), 0, 1)


def scale2x(a):
    """EPX/Scale2x on RGBA, exact colour compare (keeps the palette)."""
    h, w = a.shape[:2]
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)), mode='edge')
    E = p[1:-1, 1:-1]; B = p[:-2, 1:-1]; D = p[1:-1, :-2]; F = p[1:-1, 2:]; H = p[2:, 1:-1]
    eq = lambda x, y: np.all(x == y, axis=-1)
    c = ~eq(B, H) & ~eq(D, F)
    E0 = np.where((c & eq(D, B))[..., None], D, E)
    E1 = np.where((c & eq(B, F))[..., None], F, E)
    E2 = np.where((c & eq(D, H))[..., None], D, E)
    E3 = np.where((c & eq(H, F))[..., None], F, E)
    out = np.zeros((h * 2, w * 2, 4), np.uint8)
    out[0::2, 0::2] = E0; out[0::2, 1::2] = E1; out[1::2, 0::2] = E2; out[1::2, 1::2] = E3
    return out


def rotsprite(a, deg, pad=None, cx=None, cy=None):
    """RotSprite-style rotation: scale2x x3 (8x), rotate nearest, sample back at 1x.
    deg > 0 = clockwise on screen. Output keeps the input size (+pad on every side)."""
    if pad:
        a = np.pad(a, ((pad, pad), (pad, pad), (0, 0)), mode='constant')
    h, w = a.shape[:2]
    b = scale2x(scale2x(scale2x(a)))
    H, W = b.shape[:2]
    cx = (w / 2 if cx is None else cx + (pad or 0))
    cy = (h / 2 if cy is None else cy + (pad or 0))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = math.radians(deg)
    X = xx + 0.5 - cx; Y = yy + 0.5 - cy
    sx = (math.cos(t) * X + math.sin(t) * Y + cx) * 8
    sy = (-math.sin(t) * X + math.cos(t) * Y + cy) * 8
    ix = np.floor(sx).astype(int); iy = np.floor(sy).astype(int)
    ok = (ix >= 0) & (ix < W) & (iy >= 0) & (iy < H)
    out = np.zeros((h, w, 4), np.uint8)
    out[ok] = b[iy[ok], ix[ok]]
    return out


# ---------------------------------------------------------------- preview helpers (labels are for humans, not game art)
def label_sheet(items, scale=3, bg=(20, 18, 28, 255), maxw=2400, pad=16):
    """items: list of (title, RGBA ndarray). Lays them out in rows at `scale`, a text label above each."""
    from PIL import Image as I, ImageDraw as D
    try:
        font = ImageFont.load_default(size=16)
    except TypeError:
        font = ImageFont.load_default()
    tiles = []
    for t, a in items:
        im = I.fromarray(a, 'RGBA')
        im = im.resize((im.width * scale, im.height * scale), I.NEAREST)
        tiles.append((t, im))
    rows, row, x, rh = [], [], 0, 0
    for t, im in tiles:
        w = max(im.width, int(font.getlength(t)) + 8) + pad
        if row and x + w > maxw:
            rows.append((row, rh)); row, x, rh = [], 0, 0
        row.append((t, im)); x += w; rh = max(rh, im.height + 24)
    if row:
        rows.append((row, rh))
    Wt = max(sum(max(im.width, int(font.getlength(t)) + 8) + pad for t, im in r) for r, _ in rows) + pad
    Ht = sum(h + pad for _, h in rows) + pad
    out = I.new('RGBA', (Wt, Ht), bg)
    d = D.Draw(out)
    y = pad
    for r, h in rows:
        x = pad
        for t, im in r:
            d.text((x, y), t, fill=(232, 255, 249, 255), font=font)
            out.alpha_composite(im, (x, y + 22))
            x += max(im.width, int(font.getlength(t)) + 8) + pad
        y += h + pad
    return out

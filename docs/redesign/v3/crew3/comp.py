# crew3/comp.py: the toon compositor. Takes a figure's G-buffer from lib.render (flat colour, normals, ids, depth, key light, AO,
# all at 4x) and draws the finished cel: two tones with a hard edge, class highlights, and INK from id / depth / normal edges.
# usage: python3 comp.py <dir> <name> [look]      look: ink (default) | thin | soft      -> <name>.png (256 x 384) and <name>_g.png
import sys, json, numpy as np
from PIL import Image, ImageFilter

INK = np.array([30, 16, 7], np.float32) / 255
TINT = {1: (0.86, 0.60, 0.55), 2: (0.60, 0.55, 0.76), 3: (0.56, 0.52, 0.74), 4: (0.52, 0.56, 0.74), 5: (0.55, 0.50, 0.70), 6: (0.70, 0.62, 0.72), 7: (1, 1, 1)}      # what a colour becomes in shadow, by class


def load(p): return np.asarray(Image.open(p)).astype(np.float32)
def sstep(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def blur(m, sig): return np.asarray(Image.fromarray(np.uint8(np.clip(m, 0, 1) * 255)).filter(ImageFilter.GaussianBlur(sig))).astype(np.float32) / 255
def line(mask, w):
    """a round brush line of half-width w pixels along a thin edge mask"""
    sig = max(0.6, w / 1.5); t = 2 / (sig * 2.5066) * np.exp(-1.125); b = blur(mask, sig); return sstep(t * 0.80, t * 1.20, b)
def nb(x):      # pairs with the right and lower neighbour
    return [(x, np.roll(x, -1, 1)), (x, np.roll(x, -1, 0))]
def edge(cond_fn, *arrs):
    out = np.zeros(arrs[0].shape[:2], bool)
    for ax in (1, 0):
        rolled = [np.roll(a, -1, ax) for a in arrs]; c = cond_fn(arrs, rolled); out |= c | np.roll(c, 1, ax)
    return out


def comp(d, name, look='ink', ss=4):
    meta = json.load(open('%s/%s.json' % (d, name)))
    A = load('%s/%s_albedo.png' % (d, name)) / 255; I = load('%s/%s_id.png' % (d, name)); N = load('%s/%s_normal.png' % (d, name)) / 255
    K = load('%s/%s_key.png' % (d, name)) / 255; O = load('%s/%s_ao.png' % (d, name)) / 255; Z = load('%s/%s_depth.png' % (d, name)) / 65535
    a = A[..., 3]; alb = A[..., :3]; pid = np.rint(I[..., 0]).astype(np.int32) * (I[..., 3] > 127); cls = np.rint(I[..., 1]).astype(np.int32); em = I[..., 2] / 255 * (cls == 7)
    n = N[..., :3] * 2 - 1; n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6); z = Z * (meta['far'] - meta['near']) + meta['near']
    key = K[..., 0]; ao = O[..., 0]; Lc = np.array(meta['light_cam'], np.float32); Lc /= np.linalg.norm(Lc); H = Lc + np.array([0, 0, 1], np.float32); H /= np.linalg.norm(H)
    nh = n @ H; nl = n @ Lc
    # two tones, hard edge. The key pass already holds the cast shadows (a hat brim on a face, an arm on a chest)
    lit = sstep(0.10, 0.16, key) if look != 'soft' else sstep(0.0, 0.55, key)
    tint = np.ones_like(alb)
    for c, t in TINT.items(): tint[cls == c] = t
    deep = sstep(0.62, 0.38, ao)      # crevices: a second, darker tone
    shade = lit * (1 - 0.0 * deep)
    col = alb * (tint + (1 - tint) * shade[..., None])
    col *= (1 - (0.22 if look != 'soft' else 0.35) * deep * (1 - 0.5 * lit))[..., None]
    hair = cls == 3; metal = cls == 4; gloss = cls == 5
    sp = sstep(0.905, 0.925, nh) * lit
    col = np.where(hair[..., None], col + (1 - col) * 0.30 * sstep(0.86, 0.88, nh)[..., None] * lit[..., None], col)
    mband = sstep(0.60, 0.63, nh)      # metal: a dark and a light band, and a white glint
    col = np.where(metal[..., None], alb * (0.50 + 0.50 * mband[..., None]) * (tint + (1 - tint) * (0.4 + 0.6 * lit[..., None])) + sp[..., None] * 0.9, col)
    col = np.where(gloss[..., None], col + (1 - col) * 0.55 * sp[..., None], col)
    col = np.where((cls == 7)[..., None], alb, col)      # glowing parts are never shaded
    rim = sstep(0.60, 0.70, 1 - n[..., 2]) * sstep(0.0, 0.2, nl) * lit      # a thin lighter edge on the lit side
    col = col + (1 - col) * 0.22 * rim[..., None] * (cls != 7)[..., None]
    col = np.clip(col, 0, 1)
    # ink
    solid = pid > 0
    e_out = edge(lambda p, q: (p[0] > 0) != (q[0] > 0), pid)
    e_id = edge(lambda p, q: (p[0] != q[0]) & (p[0] > 0) & (q[0] > 0), pid)
    e_z = edge(lambda p, q: (np.abs(p[0] - q[0]) > 0.10) & (p[1] > 0) & (q[1] > 0), z, pid)
    e_n = edge(lambda p, q: (np.sum(p[0] * q[0], axis=2) < 0.55) & (p[1] == q[1]) & (p[1] > 0), n, pid)
    W = {'ink': (7.0, 4.2, 2.6), 'thin': (4.0, 2.6, 1.8), 'soft': (0, 0, 0)}[look]
    if W[0]:
        Lo = line(e_out, W[0]); Li = line(e_id | e_z, W[1]) * blur(solid.astype(np.float32), 1.0); Ln = line(e_n & ~e_id & ~e_z, W[2]) * solid
        inner = INK * 0.80 + alb * 0.20 * 0.5
        col = col * (1 - 0.75 * Ln[..., None]) + (alb * 0.30) * 0.75 * Ln[..., None]
        col = col * (1 - Li[..., None]) + inner * Li[..., None]
        col = col * (1 - Lo[..., None]) + INK * Lo[..., None]
        a = np.maximum(a, Lo)
    # down to the cell, colour weighted by alpha
    h, w = a.shape; hh, ww = h // ss, w // ss
    def down(x): return x.reshape(hh, ss, ww, ss, -1).mean(axis=(1, 3))
    pa = down(a[..., None]); pc = down(col * a[..., None]) / np.maximum(pa, 1e-5)
    out = np.dstack([np.clip(pc, 0, 1), pa]); Image.fromarray(np.uint8(np.rint(out * 255)), 'RGBA').save('%s/%s.png' % (d, name))
    gn = down(n * a[..., None]) / np.maximum(pa, 1e-5); ge = down((em * a)[..., None])
    g = np.dstack([gn[..., 0] * 0.5 + 0.5, gn[..., 1] * 0.5 + 0.5, ge[..., 0], pa[..., 0]]); Image.fromarray(np.uint8(np.rint(np.clip(g, 0, 1) * 255)), 'RGBA').save('%s/%s_g.png' % (d, name))
    return meta


if __name__ == '__main__':
    comp(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'ink')

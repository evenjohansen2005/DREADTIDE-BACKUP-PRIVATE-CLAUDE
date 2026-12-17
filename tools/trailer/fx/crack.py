#!/usr/bin/env python3
"""crack.py: a pixel-art CRACKED-GLASS screen effect (FOURTH WALL) for DREADTIDE shorts.
Written 2026-12-16 by Opus 5.5 (editor E10, brief 208). Pure code (PIL + numpy), no image AI.

The glass is drawn at ART resolution (output / px, e.g. 360x640 for px 3) with 1-art-pixel lines, then scaled up
with NEAREST, so every line is a hard pixel staircase (never a smooth vector line). Each impact point grows radial
cracks + spider-web rings in STEPS (each step snaps out in ~0.1 s), with a dark under-shadow, glints that twinkle,
a crushed white star at the impact, and an impact flash. In --comp mode each glass shard is also nudged 0-2 art px
and brightened/darkened a little (broken-glass refraction), shards can FALL OUT (gravity, darkening) and the holes
show a second picture BEHIND the glass (e.g. a monster eye in the deep).

USAGE
  python3 crack.py spec.json --still 2.5 out.png [--front f.mp4|img.png] [--behind b.mp4|'dir/*.png']   one frame, to look at
  python3 crack.py spec.json --overlay outdir              RGBA frames c00001.png.. (lines + flash + sheen) to lay over anything
  python3 crack.py spec.json --comp front behind|none outdir [--every n] [--procs 2]
        front/behind: an .mp4 (read from 0 s at spec fps), a 'dir/*.png' glob (frame k = file k) or one still .png.
        Sizes are scaled to the output size with NEAREST. Writes outdir/f00001.png.. (RGB) for cut.py ("src": "outdir/f*.png",
        "frame": {"mode": "fill"}), plus outdir/cues.json (every step and shard-fall time: put glass sounds there).
  From Python: from crack import Crack; C = Crack(spec); C.overlay(t) -> RGBA; C.comp(front, behind, t) -> RGB (PIL images).

SPEC (all times in seconds from the start of the clip, positions in OUTPUT pixels)
{ "size": [1080, 1920], "px": 3, "fps": 30, "dur": 8.0, "seed": 7,
  "impacts": [ { "x": 540, "y": 860,             # impact point (may sit on an edge: cracks then fan inward)
                 "rays": 14,                      # radial cracks
                 "rings": [14, 32, 58, 92, 135, 190],   # web rings, art px from the impact (default: this list)
                 "steps": [[0.0, 0.25], [1.1, 0.6], [2.0, 1.0]],   # [time, reach] reach 1 = to the far screen edge
                 "holes": [[2.0, 2, 1.0], [3.7, 3, 0.6]],          # [time, rings, chance]: shards inside ring N fall out
                 "flash": 1.0 } ],                # impact flash strength (0 = none)
  "screen_flash": 0.35,    # a white full-screen flash on each impact's first step (0 = none)
  "shift": 2, "sheen": 0.10, # shard nudge in art px, shard brightness jitter
  "behind_dim": 1.0, "front_dim": [[2.0, 1.0], [3.0, 0.7]],   # brightness keys for the front picture once it is broken
  "colors": {"line": "#DDF6FF", "glint": "#FFFFFF", "shadow": "#05070F", "rim": "#9AF4EA"} }

TIPS: one impact + 3 steps reads best; put a glass sound on each step (cues.json). For a HUD-edge crack put the impact on
the frame edge (x 1060) with rays 9. Steps snap; do not animate reach slowly (glass does not creep).
"""
import json, math, os, sys, glob, subprocess, tempfile, shutil
import numpy as np
from PIL import Image, ImageDraw

def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def line_px(a, b):
    """Integer pixels from a to b (DDA, 1 px, 8-connected)."""
    (x0, y0), (x1, y1) = a, b
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    xs = np.rint(np.linspace(x0, x1, n)).astype(int); ys = np.rint(np.linspace(y0, y1, n)).astype(int)
    return xs, ys

class Impact:
    def __init__(self, d, W, H, P, rng):
        self.d = d; self.x = d['x'] / P; self.y = d['y'] / P
        self.rings = d.get('rings', [14, 32, 58, 92, 135, 190])
        self.steps = sorted(d.get('steps', [[0.0, 1.0]]))
        self.flash = d.get('flash', 1.0)
        N = d.get('rays', 14); rot = rng.uniform(0, 2 * math.pi)
        far = math.hypot(W, H) * 1.2
        # rays: jagged polylines with arc length s
        self.rays = []
        for i in range(N):
            base = rot + 2 * math.pi * (i + rng.uniform(-0.3, 0.3)) / N
            pts = [(self.x, self.y)]; ss = [0.0]; h = base; x, y = self.x, self.y; s = 0.0
            while s < far:
                st = rng.uniform(3, 8) if s < 60 else rng.uniform(5, 13)
                h = base + max(-0.32, min(0.32, (h - base) + rng.uniform(-0.22, 0.22)))
                x += math.cos(h) * st; y += math.sin(h) * st; s += st
                pts.append((x, y)); ss.append(s)
                if (x < -20 or x > W + 20 or y < -20 or y > H + 20) and s > max(self.rings) * 1.3: break
            # push the last point far out so the outer shard polygons close outside the screen
            pts.append((x + math.cos(h) * far, y + math.sin(h) * far)); ss.append(s + far)
            self.rays.append((np.array(pts), np.array(ss)))
        self.N = N
        self.dmax = max(min(s[-2], math.hypot(max(self.x, W - self.x), max(self.y, H - self.y)) * 1.05) for _, s in self.rays)
        self.ring_on = {}
        hole_r = max([h[1] for h in d.get('holes', [])] + [0])
        for j in range(len(self.rings)):
            for i in range(N):
                self.ring_on[(i, j)] = j < 3 or j <= hole_r or rng.random() < (0.8 if j < 5 else 0.55)
        self.ring_jit = {(i, j): (rng.uniform(0.08, 0.2), rng.uniform(-0.15, 0.15), rng.uniform(0.95, 1.08)) for i in range(N) for j in range(len(self.rings))}

    def at(self, i, s):
        pts, ss = self.rays[i % self.N]; k = np.searchsorted(ss, s); k = max(1, min(len(ss) - 1, k))
        u = (s - ss[k - 1]) / max(1e-6, ss[k] - ss[k - 1]); return tuple(pts[k - 1] + (pts[k] - pts[k - 1]) * u)

    def ring_seg(self, i, j):
        """the web segment between ray i and ray i+1 at ring j: [A, M, B] (sags toward the impact)."""
        sag, jit, f = self.ring_jit[(i, j)]; r = self.rings[j]
        A = self.at(i, r); B = self.at(i + 1, r * f)
        mx, my = (A[0] + B[0]) / 2, (A[1] + B[1]) / 2
        mx += (self.x - mx) * sag + (B[1] - A[1]) * jit * 0.3; my += (self.y - my) * sag - (B[0] - A[0]) * jit * 0.3
        return [A, (mx, my), B], r * min(1.0, f)

    def reach(self, t, grow=0.1):
        """reach in art px at time t (steps snap out with an ease-out over `grow` s)."""
        r = 0.0; prev = 0.0
        for ts, fr in self.steps:
            if t < ts: break
            u = min(1.0, (t - ts) / grow); u = 1 - (1 - u) ** 3
            r = prev + (fr - prev) * u; prev = fr
        return r * self.dmax

    def first(self):
        return self.steps[0][0]

class Crack:
    def __init__(self, spec):
        self.spec = spec; self.W, self.H = spec.get('size', [1080, 1920]); self.P = spec.get('px', 3)
        self.fps = spec.get('fps', 30); self.aw = self.W // self.P; self.ah = self.H // self.P
        rng = __import__('random').Random(spec.get('seed', 7)); self.rng = rng
        c = spec.get('colors', {})
        self.col = {k: hexrgb(c.get(k, v)) for k, v in {'line': '#DDF6FF', 'glint': '#FFFFFF', 'shadow': '#05070F', 'rim': '#9AF4EA'}.items()}
        self.imps = [Impact(d, self.aw, self.ah, self.P, rng) for d in spec['impacts']]
        self._build()

    # ---- static geometry: every line pixel with the reach it needs, and the shard label maps
    def _build(self):
        aw, ah = self.aw, self.ah; X = []; Y = []; NEED = []; IMP = []; GL = []
        def add(xs, ys, need, k, glint_every=5):
            m = (xs >= 0) & (xs < aw) & (ys >= 0) & (ys < ah)
            X.append(xs[m]); Y.append(ys[m]); NEED.append(np.broadcast_to(need, xs.shape)[m].astype(float)); IMP.append(np.full(m.sum(), k))
            g = np.zeros(xs.shape, bool); g[self.rng.randrange(glint_every)::glint_every] = True; GL.append(g[m])
        self.labels = []; self.cells = []
        for k, im in enumerate(self.imps):
            for i in range(im.N):
                pts, ss = im.rays[i]
                for a in range(len(pts) - 1):
                    xs, ys = line_px(pts[a], pts[a + 1]); need = np.linspace(ss[a], ss[a + 1], len(xs))
                    add(xs, ys, need, k)
                # branches: short side cracks
                for _ in range(self.rng.randint(1, 3)):
                    s0 = self.rng.uniform(12, im.dmax * 0.8); A = im.at(i, s0); pA = im.at(i, s0 + 2)
                    h = math.atan2(pA[1] - A[1], pA[0] - A[0]) + self.rng.choice([-1, 1]) * self.rng.uniform(0.45, 0.9)
                    L = self.rng.uniform(8, 34); x, y = A; s = s0
                    for _ in range(int(L // 4)):
                        nx, ny = x + math.cos(h) * 4, y + math.sin(h) * 4; h += self.rng.uniform(-0.3, 0.3)
                        xs, ys = line_px((x, y), (nx, ny)); add(xs, ys, np.linspace(s, s + 4, len(xs)), k, 7); x, y, s = nx, ny, s + 4
            for j in range(len(im.rings)):
                for i in range(im.N):
                    if not im.ring_on[(i, j)]: continue
                    seg, r = im.ring_seg(i, j)
                    for a in range(2):
                        xs, ys = line_px(seg[a], seg[a + 1]); add(xs, ys, np.full(len(xs), im.rings[j] * 1.15), k, 6)
            # crushed star at the impact
            cx, cy = int(round(im.x)), int(round(im.y))
            for _ in range(70):
                a = self.rng.uniform(0, 2 * math.pi); r = self.rng.uniform(0, 6) ** 1.0
                xs = np.array([int(round(cx + math.cos(a) * r))]); ys = np.array([int(round(cy + math.sin(a) * r))]); add(xs, ys, np.array([0.0]), k, 2)
            # shard labels: cell (i, j) = between rays i, i+1 and rings j-1, j  (j = len(rings) -> the outer shard to the edge)
            lab = Image.new('I', (aw, ah), 0); dr = ImageDraw.Draw(lab); cells = {}
            nR = len(im.rings)
            for j in range(nR + 1):
                for i in range(im.N):
                    r0 = im.rings[j - 1] if j > 0 else 0.0; r1 = im.rings[j] if j < nR else None
                    a_pts = [im.at(i, s) for s in np.linspace(r0, r1 if r1 else im.rays[i][1][-1], 12)]
                    if r1 is None:
                        b_end = im.rays[(i + 1) % im.N][1][-1]
                        b_pts = [im.at(i + 1, s) for s in np.linspace(b_end, r0 * (im.ring_jit[(i, j - 1)][2] if j > 0 else 1), 12)]
                    else:
                        segO, _ = im.ring_seg(i, j); a_pts += segO[1:]
                        b_pts = [im.at(i + 1, s) for s in np.linspace(r1 * im.ring_jit[(i, j)][2], r0 * (im.ring_jit[(i, j - 1)][2] if j > 0 else 1), 12)]
                    poly = a_pts + b_pts
                    if j > 0: segI, _ = im.ring_seg(i, j - 1); poly += segI[::-1][1:-1]
                    cid = 1 + j * im.N + i; cells[cid] = (i, j)
                    dr.polygon([(round(x), round(y)) for x, y in poly], fill=cid)
            L = np.array(lab, dtype=np.int32); self.labels.append(L)
            # per-shard nudge, brightness, hole time
            sh = self.spec.get('shift', 2); sn = self.spec.get('sheen', 0.10)
            info = {}
            for cid, (i, j) in cells.items():
                outer = im.rings[j] if j < nR else im.dmax * 0.98
                info[cid] = {'need': outer, 'dx': self.rng.randint(-sh, sh), 'dy': self.rng.randint(-sh, sh), 'b': self.rng.uniform(-sn, sn), 'fall': None,
                             'vx': self.rng.uniform(-40, 40), 'spin': self.rng.uniform(0.6, 1.0)}
            for tt, nr, ch in sorted(im.d.get('holes', []), key=lambda h: h[0]):
                for cid, (i, j) in cells.items():
                    if j < nr and info[cid]['fall'] is None and (j == 0 or self.rng.random() < ch):
                        info[cid]['fall'] = tt + self.rng.uniform(0, 0.12) * j
            self.cells.append(info)
        self.X = np.concatenate(X); self.Y = np.concatenate(Y); self.NEED = np.concatenate(NEED); self.IMP = np.concatenate(IMP); self.GL = np.concatenate(GL)
        # lookups per impact for fast per-frame maps
        self.lut = []
        for k, info in enumerate(self.cells):
            n = max(info) + 1
            self.lut.append({kk: np.zeros(n, dtype=v) for kk, v in (('need', float), ('dx', np.int32), ('dy', np.int32), ('b', float), ('fall', float))})
            self.lut[k]['fall'][:] = 1e9; self.lut[k]['need'][:] = 1e9   # label 0 = gaps between shards: never a hole, never nudged
            for cid, c in info.items():
                for kk in ('need', 'dx', 'dy', 'b'): self.lut[k][kk][cid] = c[kk]
                self.lut[k]['fall'][cid] = c['fall'] if c['fall'] is not None else 1e9

    def cues(self):
        out = []
        for k, im in enumerate(self.imps):
            for n, (ts, fr) in enumerate(im.steps): out.append({'t': ts, 'what': 'impact' if n == 0 else 'step', 'impact': k, 'reach': fr})
            falls = sorted(set(round(c['fall'], 2) for c in self.cells[k].values() if c['fall'] is not None))
            if falls: out.append({'t': falls[0], 'what': 'shards fall', 'impact': k, 'until': falls[-1] + 0.45})
        return sorted(out, key=lambda c: c['t'])

    # ---- per-frame pieces at art resolution
    def _hole_maps(self, t):
        """(hole mask, falling list) at art res. A hole = a shard whose fall time has passed."""
        hole = np.zeros((self.ah, self.aw), bool); falling = []
        for k, L in enumerate(self.labels):
            f = self.lut[k]['fall']; hole |= f[L] <= t
            for cid, c in self.cells[k].items():
                if c['fall'] is not None and 0 <= t - c['fall'] < 0.5: falling.append((k, cid, t - c['fall'], c))
        return hole, falling

    def _lines(self, t, hole):
        """RGBA art-res overlay of the crack lines (with shadow, glints, rim along holes, flashes)."""
        aw, ah = self.aw, self.ah; A = np.zeros((ah, aw, 4), np.float32)
        reach = np.array([im.reach(t) for im in self.imps])
        vis = self.NEED <= reach[self.IMP]
        xs, ys, gl = self.X[vis], self.Y[vis], self.GL[vis]
        # shadow (down-right), then the line, then glints that twinkle
        sx, sy = np.clip(xs + 1, 0, aw - 1), np.clip(ys + 1, 0, ah - 1)
        A[sy, sx] = (*self.col['shadow'], 190)
        A[ys, xs] = (*self.col['line'], 240)
        tw = ((xs * 7 + ys * 13 + int(t * 10)) % 9) < 3
        g = gl & tw; A[ys[g], xs[g]] = (*self.col['glint'], 255)
        if hole.any():   # no glass inside the holes; a bright rim on the glass edge around them
            from numpy.lib.stride_tricks import sliding_window_view as sw
            hp = np.pad(hole, 1); n8 = sw(hp, (3, 3)).reshape(ah, aw, 9)
            interior = n8.all(axis=2); edge = (~hole) & n8.any(axis=2)
            A[interior] = 0
            A[edge] = (*self.col['rim'], 235)
        # impact flashes: a hard white disc + rings on the first step, a small pop on later steps
        for im in self.imps:
            for n, (ts, fr) in enumerate(im.steps):
                ln = 0.22 if n == 0 else 0.12; u = (t - ts) / ln
                if 0 <= u < 1 and im.flash > 0:
                    R0 = (6 + 26 * u) * (1.0 if n == 0 else 0.6) * im.flash
                    yy, xx = np.ogrid[:ah, :aw]; d = np.hypot(xx - im.x, yy - im.y)
                    a = (1 - u)
                    disc = d < R0 * 0.55; ring = (np.abs(d - R0) < 1.5) | (np.abs(d - R0 * 1.6) < 1.0)
                    A[disc] = (255, 255, 255, 255 * a); A[ring & ~disc] = (*self.col['line'], 200 * a)
        return A

    def overlay(self, t):
        hole, _ = self._hole_maps(t)
        A = self._lines(t, hole)
        img = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8), 'RGBA')
        sf = self._screen_flash(t)
        if sf > 0:
            w = Image.new('RGBA', img.size, (255, 255, 255, int(255 * sf))); img = Image.alpha_composite(w, img)
        return img.resize((self.W, self.H), Image.NEAREST)

    def _screen_flash(self, t):
        s = self.spec.get('screen_flash', 0.35); v = 0.0
        for im in self.imps:
            u = (t - im.first()) / 0.12
            if 0 <= u < 1: v = max(v, s * (1 - u))
        return v

    def _key(self, keys, t, default=1.0):
        if not keys: return default
        keys = sorted(keys)
        if t <= keys[0][0]: return keys[0][1]
        for (a, va), (b, vb) in zip(keys, keys[1:]):
            if t < b: return va + (vb - va) * (t - a) / (b - a)
        return keys[-1][1]

    def comp(self, front, behind, t):
        """front, behind: PIL RGB at output size (behind may be None = black). Returns the composited RGB frame."""
        P = self.P; W, H = self.W, self.H
        F = np.asarray(front.convert('RGB'), dtype=np.float32)
        B = np.asarray(behind.convert('RGB'), dtype=np.float32) * self.spec.get('behind_dim', 1.0) if behind is not None else np.zeros_like(F)
        F = F * self._key(self.spec.get('front_dim'), t)
        hole, falling = self._hole_maps(t)
        # shard nudge + brightness (only for shards already enclosed by the crack)
        DX = np.zeros((self.ah, self.aw), np.int32); DY = np.zeros_like(DX); BR = np.zeros((self.ah, self.aw), np.float32)
        for k, L in enumerate(self.labels):
            im = self.imps[k]; r = im.reach(t); lut = self.lut[k]
            on = (lut['need'][L] <= r) & (L > 0)
            DX += np.where(on, lut['dx'][L], 0); DY += np.where(on, lut['dy'][L], 0); BR += np.where(on, lut['b'][L], 0)
        up = lambda a: np.repeat(np.repeat(a, P, 0), P, 1)
        DXo, DYo, BRo, Ho = up(DX) * P, up(DY) * P, up(BR), up(hole)
        yy, xx = np.mgrid[0:H, 0:W]
        sx = np.clip(xx - DXo, 0, W - 1); sy = np.clip(yy - DYo, 0, H - 1)
        out = F[sy, sx] * (1 + BRo)[..., None]
        out[Ho] = B[Ho]
        # falling shards: the shard's own pixels drop with gravity and darken, drawn over the hole
        for k, cid, a, c in falling:
            L = self.labels[k]; m = L == cid
            if not m.any(): continue
            ys_, xs_ = np.nonzero(m); y0, y1, x0, x1 = ys_.min(), ys_.max() + 1, xs_.min(), xs_.max() + 1
            dy = int(round((40 * a + 900 * a * a) / P)); dx = int(round(c['vx'] * a / P))
            mm = up(m[y0:y1, x0:x1]); src = F[y0 * P:y1 * P, x0 * P:x1 * P] * (1 - 0.8 * a / 0.5) * c['spin']
            ty0, tx0 = (y0 + dy) * P, (x0 + dx) * P
            h, w = mm.shape; cy0, cx0 = max(0, ty0), max(0, tx0); cy1, cx1 = min(H, ty0 + h), min(W, tx0 + w)
            if cy1 <= cy0 or cx1 <= cx0: continue
            sub_m = mm[cy0 - ty0:cy1 - ty0, cx0 - tx0:cx1 - tx0]; sub_s = src[cy0 - ty0:cy1 - ty0, cx0 - tx0:cx1 - tx0]
            reg = out[cy0:cy1, cx0:cx1]; reg[sub_m] = sub_s[sub_m]
        img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGB')
        sf = self._screen_flash(t)
        if sf > 0: img = Image.blend(img, Image.new('RGB', img.size, (255, 255, 255)), sf)
        A = self._lines(t, hole)
        ov = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8), 'RGBA').resize((W, H), Image.NEAREST)
        return Image.alpha_composite(img.convert('RGBA'), ov).convert('RGB')

# ---- frame sources
class Src:
    def __init__(self, s, W, H, fps, n):
        self.s = s; self.W, self.H = W, H; self.files = None; self.still = None; self.tmp = None
        if s in (None, 'none'): return
        if s.endswith(('.mp4', '.mov', '.webm')):
            self.tmp = tempfile.mkdtemp(prefix='crack-')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, '-vf', 'fps=%d' % fps, '-frames:v', str(n), os.path.join(self.tmp, 'x%05d.png')], check=True)
            self.files = sorted(glob.glob(os.path.join(self.tmp, 'x*.png')))
        elif '*' in s: self.files = sorted(glob.glob(s))
        else: self.still = s
    def get(self, k):
        if self.s in (None, 'none'): return None
        f = self.still or self.files[min(k, len(self.files) - 1)]
        im = Image.open(f).convert('RGB')
        return im if im.size == (self.W, self.H) else im.resize((self.W, self.H), Image.NEAREST)
    def close(self):
        if self.tmp: shutil.rmtree(self.tmp, ignore_errors=True)

_G = {}
def _work(k):
    C, fr, be, od = _G['C'], _G['fr'], _G['be'], _G['od']
    t = k / C.fps
    C.comp(fr.get(k), be.get(k), t).save(os.path.join(od, 'f%05d.png' % (k + 1)), compress_level=1)
    return k

def main():
    a = sys.argv[1:]; spec = json.load(open(a[0])); C = Crack(spec); W, H, fps = C.W, C.H, C.fps
    n = int(round(spec.get('dur', 8.0) * fps))
    if '--still' in a:
        i = a.index('--still'); t = float(a[i + 1]); out = a[i + 2]; k = int(round(t * fps))
        fr = Src(a[a.index('--front') + 1] if '--front' in a else None, W, H, fps, k + 1)
        be = Src(a[a.index('--behind') + 1] if '--behind' in a else None, W, H, fps, k + 1)
        f = fr.get(k) or Image.new('RGB', (W, H), (20, 26, 40))
        C.comp(f, be.get(k), t).save(out); fr.close(); be.close(); print('wrote', out); return
    if '--overlay' in a:
        od = a[a.index('--overlay') + 1]; os.makedirs(od, exist_ok=True)
        for k in range(n): C.overlay(k / fps).save(os.path.join(od, 'c%05d.png' % (k + 1)))
        json.dump(C.cues(), open(os.path.join(od, 'cues.json'), 'w'), indent=1); print('wrote', n, 'overlay frames to', od); return
    if '--comp' in a:
        i = a.index('--comp'); fr, be, od = a[i + 1], a[i + 2], a[i + 3]; os.makedirs(od, exist_ok=True)
        every = int(a[a.index('--every') + 1]) if '--every' in a else 1
        procs = int(a[a.index('--procs') + 1]) if '--procs' in a else 2
        _G.update(C=C, fr=Src(fr, W, H, fps, n), be=Src(be, W, H, fps, n), od=od)
        ks = list(range(0, n, every))
        if procs > 1:
            import multiprocessing as mp
            with mp.get_context('fork').Pool(procs) as pool: pool.map(_work, ks, chunksize=4)
        else:
            for k in ks: _work(k)
        _G['fr'].close(); _G['be'].close()
        json.dump(C.cues(), open(os.path.join(od, 'cues.json'), 'w'), indent=1); print('wrote', len(ks), 'frames to', od); return
    print(__doc__)

if __name__ == '__main__':
    main()

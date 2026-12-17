# crew3/face.py: the crew's faces are DRAWN (like a Roblox face, like an anime figure's faceplate) and printed on the head.
# One function, face(spec) -> RGBA picture. Coordinates: x -1..1 across the head (viewer's left to right), y -1..1 chin to crown.
# Plain Python + Pillow, so it runs both inside Blender (if Pillow is there) and outside. usage: python3 face.py <out.png> '<json spec>'
import math, json, sys
from PIL import Image, ImageDraw

INK = (44, 24, 12, 255)
SS = 4


class Pen:
    def __init__(self, size):
        self.W = size * SS; self.im = Image.new('RGBA', (self.W, self.W), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def P(self, x, y): return ((x * 0.5 + 0.5) * self.W, (0.5 - y * 0.5) * self.W)
    def L(self, v): return v * 0.5 * self.W
    def poly(self, pts, fill): self.d.polygon([self.P(*p) for p in pts], fill=fill)
    def dot(self, x, y, r, fill):
        cx, cy = self.P(x, y); rr = self.L(r); self.d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=fill)
    def oval(self, x, y, rx, ry, fill, rot=0.0, n=48):
        c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        self.poly([(x + rx * math.cos(a) * c - ry * math.sin(a) * s, y + rx * math.cos(a) * s + ry * math.sin(a) * c) for a in [2 * math.pi * i / n for i in range(n)]], fill)
    def stroke(self, pts, w0, w1=None, fill=INK):
        """a brush line through points, width w0 at the start to w1 at the end"""
        w1 = w0 if w1 is None else w1; n = len(pts)
        for i in range(n - 1):
            (ax, ay), (bx, by) = pts[i], pts[i + 1]; steps = 8
            for k in range(steps + 1):
                t = (i + k / steps) / (n - 1); u = k / steps
                self.dot(ax + (bx - ax) * u, ay + (by - ay) * u, (w0 + (w1 - w0) * t) / 2, fill)
    def out(self, size): return self.im.resize((size, size), Image.LANCZOS)


def bez(p0, p1, p2, n=18): return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]]


def eye(pen, s, e):
    """one eye. s = -1 the viewer's left, +1 the viewer's right"""
    kind = e.get('kind', 'round'); cx = s * e.get('dx', 0.36); cy = e.get('y', -0.05); rx = e.get('rx', 0.17); ry = e.get('ry', 0.20)
    iris = tuple(e.get('iris', (44, 24, 12))) + (255,); look = e.get('look', (0.0, 0.0)); lid = e.get('lid', 0.045); slant = e.get('slant', 0.0)
    if kind == 'dot':      # a bead eye: one dark oval and a glint
        pen.oval(cx, cy, rx, ry, INK); pen.dot(cx - 0.3 * rx + 0.0, cy + 0.35 * ry, rx * 0.30, (255, 255, 255, 255)); return
    if kind == 'happy':      # shut in a smile
        pen.stroke(bez((cx - rx, cy - 0.3 * ry), (cx, cy + ry * 1.1), (cx + rx, cy - 0.3 * ry)), lid * 1.3); return
    if kind == 'shut':      # shut, calm or winking
        pen.stroke(bez((cx - rx, cy + 0.15 * ry), (cx, cy - ry * 0.7), (cx + rx, cy + 0.15 * ry)), lid * 1.3); return
    inner = (cx - s * rx, cy - s * 0 - slant * ry * 0.5); outer = (cx + s * rx, cy + slant * ry * 0.5)
    top = e.get('top', 1.0); bot = e.get('bot', 1.0)
    up = bez(inner, (cx + s * rx * e.get('peak', 0.1), cy + ry * 1.9 * top), outer); lo = bez(outer, (cx, cy - ry * 1.9 * bot), inner)
    shape = up + lo
    mask = Image.new('L', (pen.W, pen.W), 0); ImageDraw.Draw(mask).polygon([pen.P(*p) for p in shape], fill=255)
    lay = Image.new('RGBA', (pen.W, pen.W), (0, 0, 0, 0)); sub = Pen.__new__(Pen); sub.W = pen.W; sub.im = lay; sub.d = ImageDraw.Draw(lay)
    sub.poly(shape, (255, 255, 255, 255))
    ir = e.get('ir', 0.62) * min(rx, ry); px = cx + look[0] * rx; py = cy + look[1] * ry + e.get('iy', 0.0) * ry
    sub.oval(px, py, ir, ir * e.get('itall', 1.15), iris)
    if e.get('pupil', False): sub.oval(px, py, ir * 0.5, ir * 0.6, INK)
    sub.dot(px - ir * 0.35, py + ir * 0.45, ir * 0.30, (255, 255, 255, 255))
    lay.putalpha(Image.composite(lay.getchannel('A'), Image.new('L', (pen.W, pen.W), 0), mask)); pen.im.alpha_composite(lay); pen.d = ImageDraw.Draw(pen.im)
    pen.stroke(up, lid * 0.8, lid * 1.5)      # the upper lid, heavier at the outer corner
    pen.stroke(lo, lid * 0.45)
    if e.get('lash'):
        for k, (dx, dy) in enumerate([(1.25, 0.55), (1.38, 0.2)][:e['lash']]): pen.stroke([outer, (cx + s * rx * dx, cy + ry * dy + slant * ry * 0.5)], lid * 1.1, lid * 0.3)
    if e.get('bag'): pen.stroke(bez((cx - rx * 0.8, cy - ry * 1.25), (cx, cy - ry * 1.6), (cx + rx * 0.8, cy - ry * 1.25)), lid * 0.5, fill=(120, 70, 70, 200))


def brow(pen, s, b, e):
    cx = s * (e.get('dx', 0.36) + b.get('dx', 0.0)); y = e.get('y', -0.05) + e.get('ry', 0.2) + b.get('gap', 0.16); w = b.get('w', 0.24); tilt = b.get('tilt', 0.0); th = b.get('th', 0.08); arch = b.get('arch', 0.04)
    col = tuple(b.get('col', INK[:3])) + (255,)
    inner = (cx - s * w, y - tilt * w); outer = (cx + s * w, y + tilt * w)
    pen.stroke(bez(inner, (cx, y + arch), outer), th, th * b.get('taper', 0.45), fill=col)


def mouth(pen, m):
    kind = m.get('kind', 'smile'); y = m.get('y', -0.52); w = m.get('w', 0.30); x = m.get('x', 0.0); th = m.get('th', 0.05); up = m.get('up', 0.0)
    L = (x - w, y - up * 0.5); R = (x + w, y + up * 0.5)
    if kind == 'smile': pen.stroke(bez(L, (x, y - m.get('curve', 0.16)), R), th)
    elif kind == 'frown': pen.stroke(bez(L, (x, y + m.get('curve', 0.10)), R), th)
    elif kind == 'line': pen.stroke([L, R], th)
    elif kind == 'smirk':
        pen.stroke(bez(L, (x + w * 0.2, y - 0.10), R), th); pen.stroke([R, (R[0] + 0.03, R[1] + 0.06)], th, th * 0.5)
    elif kind in ('grin', 'open', 'teeth'):
        d = m.get('deep', 0.22); top = bez(L, (x, y + m.get('topc', 0.02)), R); bot = bez(R, (x, y - d * 2), L)
        pen.poly(top + bot, (255, 255, 255, 255) if kind != 'open' else (110, 36, 30, 255))
        if kind == 'open': pen.oval(x, y - d * 0.78, w * 0.5, d * 0.35, (226, 104, 98, 255))
        if kind == 'grin': pen.stroke([(x - w * 0.86, y - d * 0.48 - up * 0.4), (x + w * 0.86, y - d * 0.48 + up * 0.4)], th * 0.5)
        if kind == 'teeth':
            for k in range(1, 4): pen.stroke([(x - w + 2 * w * k / 4, y - 0.01), (x - w + 2 * w * k / 4, y - d * 0.9)], th * 0.4)
        pen.stroke(top, th); pen.stroke(bot, th)
    if m.get('fang'):
        for sx in (-1, 1): pen.poly([(x + sx * w * 0.62, y - 0.01), (x + sx * w * 0.40, y - 0.01), (x + sx * w * 0.52, y + 0.13)], (255, 255, 255, 255)); pen.stroke([(x + sx * w * 0.62, y - 0.01), (x + sx * w * 0.52, y + 0.13), (x + sx * w * 0.40, y - 0.01)], th * 0.5)


def face(spec, size=512):
    pen = Pen(size); e = spec.get('eyes', {}); wink = spec.get('wink', 0)
    for s in (-1, 1):
        ee = dict(e)
        if wink == s: ee['kind'] = 'shut'
        if spec.get('blush'): pen.oval(s * (e.get('dx', 0.36) + 0.10), e.get('y', -0.05) - 0.34, 0.15, 0.085, tuple(spec['blush']) + (150,))
        eye(pen, s, ee)
        if spec.get('brows') is not None: brow(pen, s, spec['brows'], e)
    n = spec.get('nose', 'line'); ny = spec.get('nose_y', -0.30)
    if n == 'line': pen.stroke(bez((0.02, ny + 0.08), (0.07, ny), (0.0, ny - 0.02), 8), 0.03, 0.02, fill=(150, 84, 60, 255))
    elif n == 'dot': pen.dot(0, ny, 0.035, (150, 84, 60, 255))
    elif n == 'big': pen.oval(0, ny, 0.12, 0.085, tuple(spec.get('nose_col', (30, 20, 20))) + (255,)); pen.dot(-0.04, ny + 0.03, 0.03, (255, 255, 255, 230))
    if spec.get('mouth') is not None: mouth(pen, spec['mouth'])
    for x in spec.get('extra', []):
        k = x[0]
        if k == 'scar': pen.stroke([x[1], x[2]], x[3] if len(x) > 3 else 0.035, fill=(150, 60, 50, 255))
        elif k == 'stroke': pen.stroke(x[1], x[2], x[3] if len(x) > 3 else None, fill=tuple(x[4]) + (255,) if len(x) > 4 else INK)
        elif k == 'oval': pen.oval(x[1], x[2], x[3], x[4], tuple(x[5]) + (255,))
        elif k == 'poly': pen.poly(x[1], tuple(x[2]) + (255,))
    return pen.out(size)


if __name__ == '__main__':
    face(json.loads(sys.argv[2])).save(sys.argv[1])

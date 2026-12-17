# px.py: a tiny hard-pixel sprite kit for w2's weapons (Opus 5.5, weapon artist w2, 2026-12-16).
# A Sprite is a dict of pixels (x, y) -> (hex colour, emissive flag). Everything is integer, no AA, no blending.
from PIL import Image
import math


def hx(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Sprite:
    def __init__(self, w, h, ink):
        self.w, self.h, self.ink = w, h, ink
        self.p = {}       # (x, y) -> colour
        self.emit = set() # emissive pixels
        self.grip = (w // 2, h - 6)
        self.guard_y = h - 10   # rows at or above this row are the temper's fill zone

    def set(self, x, y, c, e=False):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.p[(x, y)] = c
            if e: self.emit.add((x, y))
            else: self.emit.discard((x, y))

    def get(self, x, y): return self.p.get((x, y))
    def has(self, x, y): return (x, y) in self.p

    def rect(self, x0, y0, x1, y1, c, e=False):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): self.set(x, y, c, e)

    def line(self, x0, y0, x1, y1, c, e=False):
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))
        dx, dy = abs(x1 - x0), -abs(y1 - y0); sx = 1 if x0 < x1 else -1; sy = 1 if y0 < y1 else -1; er = dx + dy
        while True:
            self.set(x0, y0, c, e)
            if x0 == x1 and y0 == y1: break
            e2 = 2 * er
            if e2 >= dy: er += dy; x0 += sx
            if e2 <= dx: er += dx; y0 += sy

    def poly(self, pts, c, e=False):
        ys = [p[1] for p in pts]
        for y in range(int(math.floor(min(ys))), int(math.ceil(max(ys))) + 1):
            xs = []
            yc = y + 0.5
            for i in range(len(pts)):
                a, b = pts[i], pts[(i + 1) % len(pts)]
                if (a[1] <= yc < b[1]) or (b[1] <= yc < a[1]):
                    xs.append(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]))
            xs.sort()
            for i in range(0, len(xs) - 1, 2):
                for x in range(int(math.floor(xs[i] + 0.5)), int(math.floor(xs[i + 1] + 0.5))):
                    self.set(x, y, c, e)

    def disc(self, cx, cy, r, c, e=False):
        for y in range(int(cy - r - 1), int(cy + r + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r + r * 0.6: self.set(x, y, c, e)

    def recolour(self, pred, c, e=None):
        for k in list(self.p):
            if pred(k[0], k[1], self.p[k]):
                self.p[k] = c
                if e is True: self.emit.add(k)
                elif e is False: self.emit.discard(k)

    def outline(self, ink=None, diag=False):
        ink = ink or self.ink; add = []
        nb = [(-1, 0), (1, 0), (0, -1), (0, 1)] + ([(-1, -1), (1, -1), (-1, 1), (1, 1)] if diag else [])
        for (x, y) in list(self.p):
            for dx, dy in nb:
                q = (x + dx, y + dy)
                if q not in self.p and 0 <= q[0] < self.w and 0 <= q[1] < self.h: add.append(q)
        for q in add: self.p[q] = ink

    def bbox(self):
        xs = [k[0] for k in self.p]; ys = [k[1] for k in self.p]
        return min(xs), min(ys), max(xs), max(ys)

    def image(self):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for (x, y), c in self.p.items(): im.putpixel((x, y), hx(c) + (255,))
        return im

    def mask(self):
        """THE TEMPER mask: R = fill order 1..255 from the guard (hilt end) to the tip, 0 = not filled (grip, pommel);
           G = 255 on emissive pixels; B = 0; A = 255 wherever the sprite has a pixel."""
        x0, y0, x1, y1 = self.bbox(); top = y0; gy = self.guard_y
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for (x, y), c in self.p.items():
            r = 0
            if y <= gy: r = 1 + int(round(254 * (gy - y) / max(1, gy - top)))
            im.putpixel((x, y), (r, 255 if (x, y) in self.emit else 0, 0, 255))
        return im

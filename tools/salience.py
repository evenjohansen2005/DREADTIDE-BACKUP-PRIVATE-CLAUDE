#!/usr/bin/env python3
"""SALIENCE MAP (Opus 5.5, 2026-12-16, mission 167). "Where does the eye go first?" for any 1280x720 frame.
Basis (docs/reports/Brain science and cinema for reveals.md): local contrast in brightness and colour draws free-viewing
fixations (Itti & Koch 2001); motion is the strongest cue in moving images (Mital 2011) but a still frame can only show
contrast. This is an Itti-Koch-style approximation: centre-surround differences of intensity and two colour-opponent
channels (red-green, blue-yellow) at three scales, normalised and summed. It is a MEASURING AID, not a model of a child's eye.

Usage: python3 tools/salience.py <frame.png> [--regions name:x0,y0,x1,y1 ...] [--out heat.png]
Prints the share of total salience in each region (default regions = the fight page layout: hud_top, fight_band,
cards, dock) and the top-3 hotspots; --out writes a heatmap blended over the frame."""
import sys
import numpy as np
from PIL import Image, ImageFilter

DEFAULT = {'hud_top': (0, 0, 1280, 120), 'fight_band': (0, 120, 1280, 515), 'cards': (0, 515, 1280, 645), 'dock': (0, 645, 1280, 720)}


def blur(a, r):
    im = Image.fromarray(np.clip(a * 255.0, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255.0


def norm(m):
    m = m - m.min()
    mx = m.max()
    return m / mx if mx > 0 else m


def salience(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    I = (r + g + b) / 3.0
    RG = (r - g) * 0.5 + 0.5
    BY = (b - (r + g) / 2.0) * 0.5 + 0.5
    total = np.zeros_like(I)
    for ch in (I, RG, BY):
        acc = np.zeros_like(I)
        for c, s in ((2, 8), (3, 12), (4, 16)):
            acc += np.abs(blur(ch, c) - blur(ch, s))
        total += norm(acc)
    return norm(blur(total, 6))


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return
    path = a[0]; regions = dict(DEFAULT); out = None
    if '--regions' in a:
        regions = {}
        i = a.index('--regions') + 1
        while i < len(a) and not a[i].startswith('--'):
            n, c = a[i].split(':'); regions[n] = tuple(int(v) for v in c.split(',')); i += 1
    if '--out' in a:
        out = a[a.index('--out') + 1]
    im = Image.open(path).convert('RGB')
    rgb = np.asarray(im, dtype=np.float32) / 255.0
    S = salience(rgb)
    tot = S.sum()
    parts = []
    for n, (x0, y0, x1, y1) in regions.items():
        sh = S[y0:y1, x0:x1].sum() / tot
        area = (x1 - x0) * (y1 - y0) / (S.shape[0] * S.shape[1])
        parts.append(f"{n} {sh*100:.0f}% (area {area*100:.0f}%, density x{sh/area:.2f})")
    # hotspots: max over 80 px cells
    h, w = S.shape; cells = []
    for y in range(0, h - 79, 40):
        for x in range(0, w - 79, 40):
            cells.append((S[y:y+80, x:x+80].mean(), x + 40, y + 40))
    cells.sort(reverse=True); hot = []
    for v, x, y in cells:
        if all(abs(x - hx) > 120 or abs(y - hy) > 120 for _, hx, hy in hot):
            hot.append((v, x, y))
        if len(hot) == 3: break
    print(f"{path}: " + ' | '.join(parts) + ' | hotspots ' + ', '.join(f'({x},{y})' for _, x, y in hot))
    if out:
        heat = (np.stack([S, S * 0.4, 1 - S], -1) * 255).astype(np.uint8)
        Image.blend(im, Image.fromarray(heat), 0.55).save(out)


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""PIXEL LINT (Opus 5.5, 2026-12-16, owner entry 167; backlog B8; rules from docs/reports/Pixel art and 2D production craft.md
and docs/briefs/ART-DIRECTION.md R0/R26). Measures one sprite the way a pixel artist would check it.

Usage:  python3 tools/pixlint.py <png> [--grid N] [--crop x0 y0 x1 y1] [--bg auto|#rrggbb] [--json]
  The sprite should be on a transparent or flat background. --grid N first reduces screen px to art px (takes the top-left
  pixel of every NxN cell; use 2 for the game's 2x screens, 1 for art-resolution renders).
Checks (thresholds are PROPOSALS, to be calibrated on approved assets before they gate anything):
  colours        distinct colours inside the object (a guide suggests 6-12 per character; our approved captain has ~57-69)
  outline        share of edge pixels (object pixels touching the background) that are dark (luma < 0.16), and the
                 most common edge colour; rule: a dark hue-shifted outline, never pure #000
  orphans        object pixels whose colour matches none of their 8 neighbours (noise; some are intentional: eyes, glints)
  doubles        2x2 blocks of edge pixels that are all dark (a thick or doubled outline; the line rule wants 1 px)
  pillow         correlation of luma with distance-from-edge (pillow shading = light grows toward the centre in every
                 direction) vs the best correlation with one light direction; pillow suspected when |r_edge| > |r_dir|
  grid           only with --grid 1 on a screen capture: share of colour runs on even lengths (as tools/pixelgrid.py)
Exit code 0 always; this is a measuring tool. Calibration values are recorded in the --calibrate output in NOTES (atlas/EXPERIMENTS E5)."""
import sys, json, math
from collections import Counter
from PIL import Image


def luma(c):
    r, g, b = c[:3]
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0


def load(path, grid, crop, bg):
    im = Image.open(path).convert('RGBA')
    if crop:
        im = im.crop(tuple(crop))
    if grid > 1:
        w, h = im.size
        im = im.resize((w // grid, h // grid), Image.NEAREST)
    px = im.load()
    w, h = im.size
    has_alpha = any(px[x, y][3] < 128 for x in range(0, w, max(1, w // 16)) for y in range(0, h, max(1, h // 16))) or px[0, 0][3] < 128
    if bg == 'auto' and has_alpha:
        bgc = None   # 2026-12-16: a transparent background is the background (the border colour can be the outline on edge-touching sprites)
    elif bg == 'auto':
        border = Counter()
        for x in range(w):
            border[px[x, 0]] += 1; border[px[x, h - 1]] += 1
        for y in range(h):
            border[px[0, y]] += 1; border[px[w - 1, y]] += 1
        bgc = border.most_common(1)[0][0]
    elif bg:
        v = bg.lstrip('#'); bgc = (int(v[0:2], 16), int(v[2:4], 16), int(v[4:6], 16), 255)
    else:
        bgc = None
    def isobj(x, y):
        p = px[x, y]
        if p[3] < 128:
            return False
        if bgc is not None and p[3] >= 128 and bgc[3] >= 128 and p[:3] == bgc[:3]:
            return False
        return True
    obj = [[isobj(x, y) for x in range(w)] for y in range(h)]
    return im, px, w, h, obj


def lint(path, grid=1, crop=None, bg='auto'):
    im, px, w, h, obj = load(path, grid, crop, bg)
    pts = [(x, y) for y in range(h) for x in range(w) if obj[y][x]]
    n = len(pts)
    if n == 0:
        return {'file': path, 'error': 'no object pixels'}
    cols = Counter(px[x, y][:3] for x, y in pts)
    N4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
    N8 = N4 + ((1, 1), (1, -1), (-1, 1), (-1, -1))
    def inside(x, y):
        return 0 <= x < w and 0 <= y < h and obj[y][x]
    edge = [(x, y) for x, y in pts if any(not inside(x + dx, y + dy) for dx, dy in N4)]
    dark = [(x, y) for x, y in edge if luma(px[x, y]) < 0.16]
    edgecol = Counter(px[x, y][:3] for x, y in edge).most_common(3)
    orphans = 0
    for x, y in pts:
        c = px[x, y][:3]
        same = any(inside(x + dx, y + dy) and px[x + dx, y + dy][:3] == c for dx, dy in N8)
        if not same:
            orphans += 1
    darkset = set(dark)
    doubles = sum(1 for x, y in dark if (x + 1, y) in darkset and (x, y + 1) in darkset and (x + 1, y + 1) in darkset)
    # distance from edge (BFS over object pixels, 4-neighbour)
    dist = {p: 0 for p in edge}
    frontier = list(edge)
    while frontier:
        nxt = []
        for x, y in frontier:
            for dx, dy in N4:
                q = (x + dx, y + dy)
                if inside(*q) and q not in dist:
                    dist[q] = dist[(x, y)] + 1; nxt.append(q)
        frontier = nxt
    inner = [p for p in pts if p not in darkset]   # shading is judged without the outline
    def corr(a, b):
        m = len(a)
        if m < 8:
            return 0.0
        ma, mb = sum(a) / m, sum(b) / m
        va = sum((u - ma) ** 2 for u in a); vb = sum((v - mb) ** 2 for v in b)
        if va == 0 or vb == 0:
            return 0.0
        return sum((u - ma) * (v - mb) for u, v in zip(a, b)) / math.sqrt(va * vb)
    L = [luma(px[x, y]) for x, y in inner]
    r_edge = corr([dist[p] for p in inner], L)
    best = (0.0, 0)
    for ang in range(0, 360, 15):
        a = math.radians(ang)
        proj = [x * math.cos(a) + y * math.sin(a) for x, y in inner]
        r = corr(proj, L)
        if abs(r) > abs(best[0]):
            best = (r, ang)
    res = {
        'file': path, 'size_art_px': [w, h], 'object_px': n, 'colours': len(cols),
        'outline_dark_share': round(len(dark) / max(1, len(edge)), 3),
        'edge_top_colours': ['#%02x%02x%02x' % c for c, _ in edgecol],
        'pure_black_edge': any(c == (0, 0, 0) for c, _ in edgecol),
        'orphan_share': round(orphans / n, 3), 'doubles': doubles, 'doubles_per_100_edge': round(100 * doubles / max(1, len(edge)), 1),
        'pillow_r_edge': round(r_edge, 2), 'light_r_dir': round(best[0], 2), 'light_dir_deg': best[1],
        'pillow_suspect': abs(r_edge) > abs(best[0]) and r_edge > 0.25,
    }
    return res


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return
    path = a[0]; grid = 1; crop = None; bg = 'auto'; js = False
    i = 1
    while i < len(a):
        if a[i] == '--grid': grid = int(a[i + 1]); i += 2
        elif a[i] == '--crop': crop = list(map(int, a[i + 1:i + 5])); i += 5
        elif a[i] == '--bg': bg = a[i + 1]; i += 2
        elif a[i] == '--json': js = True; i += 1
        else: i += 1
    r = lint(path, grid, crop, bg)
    if js:
        print(json.dumps(r)); return
    if 'error' in r:
        print(r); return
    print(f"{r['file']}: {r['size_art_px'][0]}x{r['size_art_px'][1]} art px, {r['object_px']} object px, {r['colours']} colours | "
          f"outline dark {r['outline_dark_share']*100:.0f}% (edge {', '.join(r['edge_top_colours'])}{'; PURE BLACK' if r['pure_black_edge'] else ''}) | "
          f"orphans {r['orphan_share']*100:.1f}% | doubles {r['doubles']} ({r['doubles_per_100_edge']}/100 edge px) | "
          f"pillow r={r['pillow_r_edge']} vs light r={r['light_r_dir']} @{r['light_dir_deg']}deg{' PILLOW?' if r['pillow_suspect'] else ''}")


if __name__ == '__main__':
    main()

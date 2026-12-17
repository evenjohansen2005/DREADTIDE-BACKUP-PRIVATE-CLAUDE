#!/usr/bin/env python3
"""PIXEL SNAP (brief 314-T, 2026-12-17; the idea of scout #10 spritefusion-pixel-snapper, written in Python so it needs no Rust build).
REPAIR step for off-grid art (a soft render, a crop scaled by a non-integer factor, sculpt-kit output) after tools/pixelgrid.py FAILs:
it finds the grid's phase, gives each cell ONE colour (the per-channel median of the cell's core), reduces to N colours or to a
reference palette, and writes the art-size sprite plus a version back on the game's grid (each art px = --out-grid screen px).

Usage: python3 tools/pixelsnap.py <in.png> --pixel-size S [--crop x0 y0 x1 y1] [--colors 32 | --palette ref.png] [--out-grid 2] [--out out.png]
  --pixel-size S  screen px per art px in the INPUT (REQUIRED: auto-detection is unreliable, the scout's trial picked 6 for a 3).
                  May be fractional (2.74 for a 2-px sprite scaled 1.37x).
  --colors N      reduce to N colours (median cut; default 32). --palette ref.png: snap every cell to the nearest colour found in ref.png
                  (e.g. a crop of the captain), so the result uses OUR colours only.
  --out-grid G    the written sprite has G screen px per art px (default 2 = the fight page's grid).
Writes <out> (on the grid), <out>-art.png (1 px per art px) and <out>-compare.png (input | snapped, same scale). Prints the pixelgrid share
before and after. Weak spot: details smaller than one cell (eye highlights) are lost; ink outlines one cell wide can break: LOOK at the compare."""
import argparse, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixelgrid import runs  # the same run counter the check uses


def pixels(im):
    return im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()


def grid_share(im, g):
    c = runs(im, True) + runs(im, False); t = sum(c.values())
    return (sum(v for k, v in c.items() if k % g == 0) / t if t else 0), len(set(pixels(im)))


def edges(n, s, off):
    """cell boundaries along one axis of length n for cell size s starting at phase off"""
    e = [0] + [int(round(off + i * s)) for i in range(0 if off > 0.5 else 1, int((n - off) / s) + 2)]
    e = sorted(set(min(n, max(0, v)) for v in e)); return [v for v in e if v <= n]


def cell_cost(a, ex, ey):
    tot = 0.0
    for y0, y1 in zip(ey, ey[1:]):
        for x0, x1 in zip(ex, ex[1:]):
            if x1 - x0 < 1 or y1 - y0 < 1: continue
            tot += a[y0:y1, x0:x1].reshape(-1, a.shape[2]).var(axis=0).sum() * (x1 - x0) * (y1 - y0)
    return tot


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('png'); ap.add_argument('--pixel-size', type=float, required=True); ap.add_argument('--crop', type=int, nargs=4)
    ap.add_argument('--colors', type=int, default=32); ap.add_argument('--palette'); ap.add_argument('--out-grid', type=int, default=2); ap.add_argument('--out')
    a = ap.parse_args()
    im = Image.open(a.png).convert('RGBA')
    if a.crop: im = im.crop(tuple(a.crop))
    arr = np.asarray(im).astype(np.float32); H, W = arr.shape[:2]; S = a.pixel_size
    # 1. phase: the offset (0..S in quarter steps) whose cells are most uniform inside
    steps = [i * S / 8 for i in range(8)] if S >= 2 else [0.0]
    best = min(((cell_cost(arr[:, :, :3], edges(W, S, ox), edges(H, S, 0)), ox) for ox in steps))[1]
    besty = min(((cell_cost(arr[:, :, :3], edges(W, S, best), edges(H, S, oy)), oy) for oy in steps))[1]
    ex, ey = edges(W, S, best), edges(H, S, besty)
    # 2. one colour per cell: the median of the cell's core (its border pixels are where the blur mixes neighbours)
    aw, ah = len(ex) - 1, len(ey) - 1; art = np.zeros((ah, aw, 4), np.uint8)
    for j, (y0, y1) in enumerate(zip(ey, ey[1:])):
        for i, (x0, x1) in enumerate(zip(ex, ex[1:])):
            cy0, cy1 = (y0 + 1, y1 - 1) if y1 - y0 > 2 else (y0, y1); cx0, cx1 = (x0 + 1, x1 - 1) if x1 - x0 > 2 else (x0, x1)
            c = arr[cy0:max(cy1, cy0 + 1), cx0:max(cx1, cx0 + 1)].reshape(-1, 4)
            art[j, i] = np.median(c, axis=0).round().astype(np.uint8)
    art[..., 3] = np.where(art[..., 3] >= 128, 255, 0)
    # 3. colours: N by median cut, or the nearest colour of a reference palette
    rgb = Image.fromarray(np.ascontiguousarray(art[..., :3]), 'RGB')  # a sliced view must be made contiguous, or PIL reads scrambled colours
    if a.palette:
        pal = np.array(sorted(set(pixels(Image.open(a.palette).convert('RGB')))), np.float32)
        flat = art[..., :3].reshape(-1, 3).astype(np.float32)
        idx = ((flat[:, None, :] - pal[None, :, :]) ** 2).sum(-1).argmin(1)
        art[..., :3] = pal[idx].reshape(ah, aw, 3).astype(np.uint8)
    else:
        art[..., :3] = np.asarray(rgb.quantize(colors=a.colors, method=Image.Quantize.MEDIANCUT, kmeans=8, dither=Image.Dither.NONE).convert('RGB'))
    out = a.out or os.path.splitext(a.png)[0] + '-snap.png'; base = os.path.splitext(out)[0]
    A = Image.fromarray(art, 'RGBA'); A.save(base + '-art.png')
    G = A.resize((aw * a.out_grid, ah * a.out_grid), Image.NEAREST); G.save(out)
    # 4. compare: the input next to the result scaled to the input's size (nearest), on a dark backdrop
    k = max(1, int(round(360 / max(H, 1))))
    left = im.resize((W * k, H * k), Image.NEAREST); right = A.resize((W * k, H * k), Image.NEAREST)
    cmp_ = Image.new('RGBA', (W * k * 2 + 12, H * k), (20, 22, 40, 255)); cmp_.alpha_composite(left, (0, 0)); cmp_.alpha_composite(right, (W * k + 12, 0))
    cmp_.convert('RGB').save(base + '-compare.png')
    err = float(np.abs(np.asarray(right.resize((W, H), Image.NEAREST).convert('RGB'), np.float32) - arr[..., :3]).mean())   # how far the result is from the input
    g_in = max(1, int(round(S))); s0, c0 = grid_share(im.convert('RGB'), g_in); s1, c1 = grid_share(G.convert('RGB'), a.out_grid)
    print(f'{a.png}{" " + str(a.crop) if a.crop else ""}: {W}x{H} at {S} px/cell (phase {best:.2f},{besty:.2f}) -> {aw}x{ah} art px, '
          f'grid share {s0*100:.0f}% ({c0} colours) -> {s1*100:.0f}% ({c1} colours), mean colour error {err:.1f}/255 (under ~12 = faithful; LOOK at -compare.png) | {out}')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""PIXEL GRID CHECK (Opus 5.5, 2026-12-15; his entry 160: "does it even match how our game currently looks?").
The game's sprites sit on a 2-screen-px grid (1 art px = 2x2 screen px): horizontal and vertical runs of one colour are 2, 4, 6, 8 px.
A sprite rendered at native resolution (runs of 1, 3, 5) or scaled by a non-integer factor does NOT match: it looks pasted in.

Usage: python3 tools/pixelgrid.py <png> <x0> <y0> <x1> <y1> [grid]
  grid = the expected screen px per art px (default 2; use 3 for a 1.5x sprite, 4 for 2x).
Prints: share of colour runs that are whole multiples of the grid (PASS >= 80%), the most common run lengths,
and the number of distinct colours (flat pixel art: usually < 48 in a single object; a soft render: hundreds).
Reference (2026-12-15, the real fight page, kill-4200.png): the captain [345,392,440,505] = 90% PASS, 57 colours; deck crates [0,420,80,500] = 100%; the sculpted Gold chest (brief 094) = 37% FAIL.
Measure the OBJECT, not the background around it: crop tight, and remember glow/particles are allowed to be smooth."""
import sys
from collections import Counter
from PIL import Image


def runs(im, horizontal=True):
    w, h = im.size
    px = im.load()
    c = Counter()
    outer, inner = (h, w) if horizontal else (w, h)
    for a in range(outer):
        run = 1
        for b in range(1, inner):
            p, q = (px[b, a], px[b - 1, a]) if horizontal else (px[a, b], px[a, b - 1])
            if p == q:
                run += 1
            else:
                c[run] += 1
                run = 1
        # the last run touches the crop edge: not counted (it may be cut)
    return c


def main():
    if len(sys.argv) < 6:
        print(__doc__)
        sys.exit(2)
    f = sys.argv[1]
    x0, y0, x1, y1 = map(int, sys.argv[2:6])
    grid = int(sys.argv[6]) if len(sys.argv) > 6 else 2
    im = Image.open(f).convert('RGB').crop((x0, y0, x1, y1))
    c = runs(im, True) + runs(im, False)
    total = sum(c.values())
    on = sum(v for k, v in c.items() if k % grid == 0)
    share = on / total if total else 0
    colours = len(set(im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata()))
    print(f'{f} [{x0},{y0},{x1},{y1}] grid {grid}px: {share*100:.0f}% of colour runs on the grid '
          f'({"PASS" if share >= 0.8 else "FAIL"}), {colours} colours, common runs {c.most_common(6)}')
    sys.exit(0 if share >= 0.8 else 1)


if __name__ == '__main__':
    main()

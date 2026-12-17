#!/usr/bin/env python3
# figures/kit/sheetmeta.py: where a figure stands inside its sprite cell, so a page can put its FEET on a mark (the owner saw a figure standing beside its floor ring).
#   python3 kit/sheetmeta.py <sheet.png> [cols rows]   -> foot offset from the cell's middle as a fraction of the cell's width (+ = right), and the figure's box
import sys
import numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); cols, rows = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (8, 4); cw, ch = im.width // cols, im.height // rows
a = np.asarray(im.crop((0, 0, cw, ch)))[..., 3] > 127; ys, xs = np.nonzero(a); bottom = ys.max(); feet = xs[ys > bottom - ch * 0.05]
print('foot offset %.4f | figure box x %.3f..%.3f y %.3f..%.3f of the cell' % ((feet.min() + feet.max()) / 2 / cw - 0.5, xs.min() / cw, xs.max() / cw, ys.min() / ch, ys.max() / ch))

# every cell: the figure must stay inside its frame in EVERY pose (the Sniper's waving hand touched the edge: it would have been cut off mid-wave)
worst = 1.0
for r in range(rows):
    for c in range(cols):
        b = np.asarray(im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)))[..., 3] > 40
        if not b.any(): continue
        yy, xx = np.nonzero(b); worst = min(worst, xx.min() / cw, 1 - (xx.max() + 1) / cw, yy.min() / ch)
print('smallest margin to the left, right or top edge over all cells: %.3f of the cell %s' % (worst, '(OK)' if worst >= 0.02 else '(TOO CLOSE: move the stage camera sideways, or the pose will be cut off)'))

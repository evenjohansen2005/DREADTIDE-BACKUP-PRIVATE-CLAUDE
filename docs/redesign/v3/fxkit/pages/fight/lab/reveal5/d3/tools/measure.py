"""d3 measurements on a 30 fps dump (tools/dump30.js): python3 tools/measure.py <dir> [<dir> ...]
BLACK: the longest run where EVERY pixel is near black (max channel <= 10).  FLASH: big brightness flips (mean luma jumps > 50/255
between consecutive frames), the most in any 1 s window (the flash guard: max 3)."""
import sys, glob, os, re
import numpy as np
from PIL import Image
for d in sys.argv[1:]:
    fs = sorted(glob.glob(os.path.join(d, 'f*ms.png')))
    ts = [int(re.search(r'-(\d+)ms', f).group(1)) for f in fs]
    lum, blk = [], []
    for f in fs:
        a = np.asarray(Image.open(f).convert('RGB'), dtype=np.int16)
        lum.append(float((0.3 * a[..., 0] + 0.59 * a[..., 1] + 0.11 * a[..., 2]).mean())); blk.append(bool(a.max() <= 10))
    best, run, start, bs = 0, 0, 0, 0
    for i, b in enumerate(blk):
        if b: run += 1; start = start if run > 1 else ts[i]
        else: run = 0
        if run and ts[i] - start + 33 > best: best = ts[i] - start + 33; bs = start
    flips = [ts[i] for i in range(1, len(lum)) if abs(lum[i] - lum[i - 1]) > 50]
    mx, at = 0, 0
    for t0 in flips:
        n = sum(1 for t in flips if t0 <= t < t0 + 1000)
        if n > mx: mx, at = n, t0
    print('%s: frames %d | longest full black %d ms from %d ms | big flips %d, max %d in 1 s (at %d ms) %s' % (os.path.basename(d), len(fs), best, bs, len(flips), mx, at, 'PASS' if mx <= 3 else 'FAIL'))

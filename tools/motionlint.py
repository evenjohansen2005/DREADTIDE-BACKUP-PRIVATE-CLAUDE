#!/usr/bin/env python3
"""MOTION LINT (Opus 5.5, 2026-12-16, after his 169: "choppy, bad, not planned out"; audit atlas/audits/AUDIT-2026-12-16-reveal-v3.md).
Reads a folder of consecutive frames (a 30 fps dump named like f0001-33ms.png) and reports what a contact sheet hides:
  STILL      runs where the focal region barely changes (< 0.5% of its pixels) for longer than --still ms (default 400):
             a held breath can be still on purpose, but long stillness everywhere = a slideshow.
  CUTS       frames where most of the screen changes at once (> 55% of pixels): hard cuts; for each, how far the focal
             subject's centre moves and how much its size changes (a cut that moves/rescales the subject breaks continuity).
  STEPS      the mean share of pixels changing per frame inside the focal region (0 = frozen; a few % = living motion).
Usage: python3 tools/motionlint.py <frames_dir> [--focal x0,y0,x1,y1] [--from ms] [--to ms] [--still 400]
Default focal region = the centre 50% of the frame. A measuring aid; LOOK at a strip of consecutive frames too."""
import sys, os, re, glob
import numpy as np
from PIL import Image


def load(f, size=(320, 180)):
    return np.asarray(Image.open(f).convert('RGB').resize(size, Image.NEAREST), dtype=np.int16)


def subject_box(a, thr=60):
    # the brightest-and-most-saturated blob approximates the lit subject
    mx = a.max(axis=2); mn = a.min(axis=2)
    score = mx.astype(np.float32) + (mx - mn) * 0.8
    m = score > np.percentile(score, 92)
    ys, xs = np.nonzero(m)
    if len(xs) < 20:
        return None
    return xs.mean(), ys.mean(), xs.std() * ys.std()


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return
    d = a[0]
    fr = sorted(glob.glob(os.path.join(d, '*.png')), key=lambda f: int(re.search(r'-(\d+)ms', f).group(1)) if re.search(r'-(\d+)ms', f) else 0)
    t = [int(re.search(r'-(\d+)ms', f).group(1)) for f in fr]
    t0 = int(a[a.index('--from') + 1]) if '--from' in a else -1
    t1 = int(a[a.index('--to') + 1]) if '--to' in a else 10 ** 9
    still_ms = int(a[a.index('--still') + 1]) if '--still' in a else 400
    keep = [(f, x) for f, x in zip(fr, t) if t0 <= x <= t1]
    if len(keep) < 3:
        print('not enough frames'); return
    W, H = 320, 180
    if '--focal' in a:
        x0, y0, x1, y1 = [int(v) // 4 for v in a[a.index('--focal') + 1].split(',')]
    else:
        x0, y0, x1, y1 = W // 4, H // 4, 3 * W // 4, 3 * H // 4
    prev = load(keep[0][0]); stills = []; run0 = None; cuts = []; steps = []
    pb = subject_box(prev)
    for f, x in keep[1:]:
        cur = load(f)
        diff = (np.abs(cur - prev).sum(axis=2) > 24)
        whole = diff.mean(); foc = diff[y0:y1, x0:x1].mean()
        steps.append(foc)
        if foc < 0.005:
            if run0 is None: run0 = x
        else:
            if run0 is not None and x - run0 >= still_ms: stills.append((run0, x))
            run0 = None
        cb = subject_box(cur)
        if whole > 0.55:
            mv = sz = None
            if pb and cb:
                mv = ((cb[0] - pb[0]) ** 2 + (cb[1] - pb[1]) ** 2) ** 0.5 * 4
                sz = (cb[2] / pb[2]) ** 0.5 if pb[2] > 0 else None
            cuts.append((x, mv, sz))
        prev, pb = cur, cb
    if run0 is not None and keep[-1][1] - run0 >= still_ms: stills.append((run0, keep[-1][1]))
    dur = keep[-1][1] - keep[0][1]
    still_total = sum(b - a_ for a_, b in stills)
    print(f"{d}: {len(keep)} frames, {dur} ms | focal motion mean {np.mean(steps)*100:.1f}% px/frame | still runs >= {still_ms} ms: {len(stills)} ({still_total} ms = {still_total/max(1,dur)*100:.0f}% of the time) | hard cuts: {len(cuts)}")
    for s in stills:
        print(f"  STILL {s[0]}-{s[1]} ms ({s[1]-s[0]} ms)")
    for c in cuts:
        mv = 'n/a' if c[1] is None else f"{c[1]:.0f} px"
        sz = 'n/a' if c[2] is None else f"x{c[2]:.2f}"
        flag = '  <- MOVES/RESCALES THE SUBJECT' if (c[1] and c[1] > 60) or (c[2] and abs(c[2] - 1) > 0.25) else ''
        print(f"  CUT at {c[0]} ms: subject moves {mv}, size {sz}{flag}")


if __name__ == '__main__':
    main()

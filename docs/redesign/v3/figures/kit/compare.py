#!/usr/bin/env python3
# figures/kit/compare.py: how much of the detailed render survives in the Roblox version. Plain Python (not Blender).
#   python3 kit/compare.py <folder of sprite frames> <folder of game frames> <prefix of the game frames> [sheet.jpg]
# Both sets must come from the same camera at the same size. For every frame: how well the outlines agree (1.00 = the same shape)
# and how far the colours are apart inside the shared shape (0 = identical, 255 = black against white).
import sys, os, glob
import numpy as np
from PIL import Image


def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)


def one(a, b):
    ma = a[..., 3] > 127; mb = b[..., 3] > 127; both = ma & mb; either = ma | mb
    iou = both.sum() / max(1, either.sum()); d = np.abs(a[..., :3] - b[..., :3]).mean(-1)
    return float(iou), float(d[both].mean()) if both.any() else 255.0, d, both, either


def main(sprites, game, prefix, sheet=None):
    A = sorted(glob.glob(os.path.join(sprites, 'f*.png'))); B = sorted(glob.glob(os.path.join(game, prefix + '_f*.png'))); n = min(len(A), len(B)); rows = []
    for i in range(n):
        iou, diff, _, _, _ = one(load(A[i]), load(B[i])); rows.append((i, iou, diff))
    ious = [r[1] for r in rows]; diffs = [r[2] for r in rows]; worst = max(rows, key=lambda r: r[2])
    print('frames %d | outline agreement: mean %.3f, worst %.3f | colour difference (0-255): mean %.1f, worst %.1f (frame %d)' % (n, np.mean(ious), min(ious), np.mean(diffs), max(diffs), worst[0]))
    if sheet:
        a = load(A[0]); b = load(B[0]); _, _, d, both, either = one(a, b); h, w = d.shape; bg = np.array([34, 36, 46], dtype=np.float32)
        def flat(x): al = x[..., 3:4] / 255.0; return x[..., :3] * al + bg * (1 - al)
        heat = np.zeros((h, w, 3), dtype=np.float32) + bg; heat[both] = np.stack([np.clip(d[both] * 6, 0, 255), np.clip(60 - d[both], 0, 60), np.zeros(both.sum())], -1); heat[either & ~both] = (255, 255, 255)
        out = np.concatenate([flat(a), flat(b), heat], 1); Image.fromarray(out.astype(np.uint8)).save(sheet, quality=90)
    return rows


if __name__ == '__main__': main(*sys.argv[1:5])

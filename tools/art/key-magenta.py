# Key out the magenta ViewportFrame background and despill the edges; crop to content.
import sys, glob, numpy as np
from PIL import Image
def key(src, dst, pad=6):
    a = np.asarray(Image.open(src).convert('RGB'), np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # magenta-ness: high r and b, low g
    m = np.clip(((np.minimum(r, b) - g) - 60) / 120, 0, 1)
    alpha = 1 - m
    # remove magenta spill: pull r and b down toward g where partially keyed
    spill = np.clip(np.minimum(r, b) - g, 0, None) * m
    out = a.copy(); out[..., 0] -= spill; out[..., 2] -= spill
    rgba = np.dstack([np.clip(out, 0, 255), alpha * 255]).astype('uint8')
    im = Image.fromarray(rgba, 'RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    im = im.crop((max(bb[0]-pad,0), max(bb[1]-pad,0), min(bb[2]+pad, im.width), min(bb[3]+pad, im.height)))
    im.save(dst); return im.size
for f in sorted(glob.glob('vf_*.png')):
    print(f, key(f, 'k_' + f[3:]))

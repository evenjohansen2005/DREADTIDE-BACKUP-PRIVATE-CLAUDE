# pack the captured real-game frames for the piece (lossless WebP). Run from f1/: python3 cap/pack.py
from PIL import Image
import os, json
O = 'frames'; os.makedirs(O, exist_ok=True)
def comp(r, n):
    w = Image.open('cap/%s/w-%04d.png' % (r, n)).convert('RGBA'); h = Image.open('cap/%s/h-%04d.png' % (r, n)).convert('RGBA'); w.alpha_composite(h); return w.convert('RGB')
F = list(range(62, 152)); D = list(range(152, 201)); RET = list(range(226, 331))
for i, n in enumerate(F): comp('raw', n).save('%s/f-%03d.webp' % (O, i), lossless=True, quality=60, method=4)
for i, n in enumerate(D): Image.open('cap/raw/w-%04d.png' % n).convert('RGB').save('%s/d-%03d.webp' % (O, i), lossless=True, quality=60, method=4)
Image.open('cap/raw/h-0151.png').save('%s/hud-exit.png' % O, optimize=True)
for i, n in enumerate(RET):
    Image.open('cap/raw2/w-%04d.png' % n).convert('RGB').save('%s/r-%03d.webp' % (O, i), lossless=True, quality=60, method=4)
    Image.open('cap/raw2/h-%04d.png' % n).save('%s/rh-%03d.webp' % (O, i), lossless=True, quality=60, method=4)
json.dump({'F': len(F), 'D': len(D), 'R': len(RET), 'src': {'F': [F[0], F[-1]], 'D': [D[0], D[-1]], 'R': [RET[0], RET[-1]], 'runs': 'raw = ?boss=1 (deadFrame 152), raw2 = ?boss=1&wpn=spyglass + hook.js (deadFrame 121)'}}, open(O + '/frames.json', 'w'))
print('ok')

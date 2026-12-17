# erase the real game's small boss chest (it drops at frame ~185 at the Warden's spot) from run-1 world frames, so OUR chest is the only chest:
# inside the box, pixels that differ from frame 182 (light-corrected by the box border's colour ratio) are replaced by frame 182's pixel x ratio.
import numpy as np
from PIL import Image
X0, Y0, X1, Y1 = 812, 300, 968, 516
ref = np.array(Image.open('raw/w-0182.png').convert('RGB')).astype(float)
def border(a): return np.concatenate([a[Y0:Y1, X0:X0+6].reshape(-1,3), a[Y0:Y1, X1-6:X1].reshape(-1,3), a[Y0:Y0+6, X0:X1].reshape(-1,3)]).mean(0)
def patched(n):
    a = np.array(Image.open('raw/w-%04d.png' % n).convert('RGB')).astype(float)
    if n <= 182: return a
    ratio = border(a) / np.maximum(1, border(ref)); r = ref[Y0:Y1, X0:X1] * ratio; cur = a[Y0:Y1, X0:X1]
    m = np.abs(cur - r).sum(2) > 60; cur[m] = r[m]; a[Y0:Y1, X0:X1] = cur; return a
if __name__ == '__main__':
    o = np.concatenate([np.concatenate([patched(n)[250:560, 600:1150] for n in (186, 200)], 1), np.concatenate([np.array(Image.open('raw/w-%04d.png' % n).convert('RGB')).astype(float)[250:560, 600:1150] for n in (186, 200)], 1)], 0)
    Image.fromarray(np.clip(o, 0, 255).astype('uint8')).save('/tmp/claude-0/s/856526756403/scratchpad/patch.png')

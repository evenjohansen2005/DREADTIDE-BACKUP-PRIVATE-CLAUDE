# Packs the renders into the sheets the board uses: the spinning mystery fruit (6x4), its light (white + alpha, 6x4), and the revealed fruits (4x2).
import numpy as np, os
from PIL import Image, ImageEnhance, ImageFilter
os.makedirs('up', exist_ok=True)
C = 384
import sys
ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
spin = Image.new('RGBA', (C * 6, C * 4)); glow = Image.new('RGBA', (C * 6, C * 4))
for f in (range(24) if ONLY != 'fruits' else []):
    b = Image.open('out/spin/mystery_beauty_%02d.png' % f).convert('RGBA'); spin.paste(b, ((f % 6) * C, (f // 6) * C))
    g = np.asarray(Image.open('out/spin/mystery_glow_%02d.png' % f).convert('RGBA')).astype(float) / 255
    lum = np.clip(g[..., :3].max(2) * g[..., 3], 0, 1)
    core = Image.fromarray((lum * 255).astype('uint8')); bloom = np.asarray(core.filter(ImageFilter.GaussianBlur(8))).astype(float) / 255
    a = np.clip(np.maximum(lum, bloom * 1.3), 0, 1)
    out = np.zeros((C, C, 4), dtype='uint8'); out[..., :3] = 255; out[..., 3] = (a * 255).astype('uint8')
    glow.paste(Image.fromarray(out), ((f % 6) * C, (f // 6) * C))
if ONLY != 'fruits': spin.save('up/spin.webp', quality=90, method=6); glow.save('up/glow.webp', quality=88, method=6)
def punch(im, k):
    r, g, b, a = im.split(); rgb = Image.merge('RGB', (r, g, b))
    sat = {'bomb': 1.15, 'magma': 1.35, 'flameawk': 1.3}.get(k, 1.75); bri = {'bomb': 1.1, 'magma': 1.15, 'sungod': 1.25, 'flameawk': 1.15}.get(k, 1.18)
    rgb = ImageEnhance.Contrast(ImageEnhance.Brightness(ImageEnhance.Color(rgb).enhance(sat)).enhance(bri)).enhance(1.12)
    return Image.merge('RGBA', (*rgb.split(), a))
fr = Image.new('RGBA', (C * 4, C * 2))
for i, k in enumerate(['bomb', 'bubble', 'ice', 'flame', 'magma', 'flameawk', 'sungod', 'lightning']):
    fr.paste(punch(Image.open('out/%s_beauty_00.png' % k).convert('RGBA'), k), ((i % 4) * C, (i // 4) * C))
fr.save('up/fruits.webp', quality=92, method=6)
for n in (('fruits',) if ONLY == 'fruits' else ('spin', 'glow', 'fruits')): print(n, os.path.getsize('up/%s.webp' % n) // 1024, 'KB')

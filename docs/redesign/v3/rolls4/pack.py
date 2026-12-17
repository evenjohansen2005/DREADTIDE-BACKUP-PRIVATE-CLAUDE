# Packs the Rolls page art: the seven hero fruits (4x2 of 640), their small icons (4x2 of 128), the plain fruit's spin (6x4 of 384),
# and writes where each fruit sits in its cell (centre and size of what is drawn) into meta.json. usage: python pack.py
import numpy as np, os, json
from PIL import Image, ImageEnhance, ImageFilter
os.makedirs('up', exist_ok=True)
KS = ['bomb', 'flower', 'ice', 'flame', 'darkness', 'lightning', 'sungod']
PUNCH = {'flame': (1.35, 1.0), 'flower': (1.2, 1.0), 'ice': (1.15, 1.0), 'lightning': (1.25, 1.0), 'bomb': (1.15, 1.05), 'darkness': (1.15, 1.0), 'sungod': (1.1, 1.0)}
C = 640
big = Image.new('RGBA', (C * 4, C * 2)); small = Image.new('RGBA', (128 * 4, 128 * 2)); meta = {}
for i, k in enumerate(KS):
    im = Image.open('out/hero/%s_00.png' % k).convert('RGBA')
    r, g, b, a = im.split(); rgb = Image.merge('RGB', (r, g, b)); sat, bri = PUNCH[k]
    rgb = ImageEnhance.Contrast(ImageEnhance.Brightness(ImageEnhance.Color(rgb).enhance(sat)).enhance(bri)).enhance(1.06)
    im = Image.merge('RGBA', (*rgb.split(), a))
    al = np.asarray(a); ys, xs = np.where(al > 24)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    meta[k] = [round((x0 + x1) / 2), round((y0 + y1) / 2), x1 - x0, y1 - y0]
    big.paste(im, ((i % 4) * C, (i // 4) * C))
    # the icon: the drawn part, fitted into 128 with a little air
    crop = im.crop((x0, y0, x1 + 1, y1 + 1)); s = 116 / max(crop.size); ic = crop.resize((max(1, round(crop.size[0] * s)), max(1, round(crop.size[1] * s))), Image.LANCZOS)
    small.paste(ic, ((i % 4) * 128 + (128 - ic.size[0]) // 2, (i // 4) * 128 + (128 - ic.size[1]) // 2))
big.save('up/fruits.webp', quality=92, method=6); small.save('up/icons.webp', quality=92, method=6)
if os.path.exists('out/blank/blank_beauty_23.png'):
    sp = Image.new('RGBA', (384 * 6, 384 * 4))
    for f in range(24): sp.paste(Image.open('out/blank/blank_beauty_%02d.png' % f).convert('RGBA'), ((f % 6) * 384, (f // 6) * 384))
    sp.save('up/blank.webp', quality=90, method=6)
json.dump(meta, open('up/meta.json', 'w'))
for n in ('fruits', 'icons', 'blank'):
    if os.path.exists('up/%s.webp' % n): print(n, os.path.getsize('up/%s.webp' % n) // 1024, 'KB')
print(meta)

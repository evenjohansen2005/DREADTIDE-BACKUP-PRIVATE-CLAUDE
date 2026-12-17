# Packs the chest frames: up/chest_s.webp (4x2, the chest) and up/chest_m.webp (4x2, the light as white with alpha, softly bloomed)
from PIL import Image, ImageFilter, ImageChops
import os
frames = [Image.open('out/chest_%d.png' % i).convert('RGBA') for i in range(8)]
masks = []
for i in range(8):
    m = Image.open('out/chestM_%d.png' % i).convert('RGBA'); r, g, b, a = m.split()
    lum = ImageChops.multiply(ImageChops.lighter(r, ImageChops.lighter(g, b)), a)
    soft = ImageChops.lighter(lum, lum.filter(ImageFilter.GaussianBlur(7)).point(lambda v: min(255, int(v * 1.5))))
    soft = ImageChops.lighter(soft, lum.filter(ImageFilter.GaussianBlur(22)).point(lambda v: min(255, int(v * 0.9))))
    w = Image.new('RGBA', m.size, (255, 255, 255, 0)); w.putalpha(soft); masks.append(w)
w, h = frames[0].size
def sheet(fr, out):
    sh = Image.new('RGBA', (4 * w, 2 * h), (0, 0, 0, 0))
    for i, f in enumerate(fr): sh.paste(f, ((i % 4) * w, (i // 4) * h))
    sh.save(out, quality=90, method=6)
sheet(frames, 'up/chest_s.webp'); sheet(masks, 'up/chest_m.webp')
look = Image.new('RGBA', (8 * 260, 2 * 260), (26, 18, 52, 255))
for i in range(8):
    f = frames[i].resize((260, 260), Image.LANCZOS); look.alpha_composite(f, (i * 260, 0))
    for j, c in enumerate([(255, 196, 64)]):
        t = Image.new('RGBA', masks[i].size, c + (255,)); t.putalpha(masks[i].split()[3]); g2 = frames[i].copy(); g2.alpha_composite(t); look.alpha_composite(g2.resize((260, 260), Image.LANCZOS), (i * 260, 260))
look.convert('RGB').save('look_chest.png')
print({f: os.path.getsize('up/' + f) for f in ('chest_s.webp', 'chest_m.webp')})

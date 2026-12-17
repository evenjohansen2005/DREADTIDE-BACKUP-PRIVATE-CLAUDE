# Packs Blender frames into sprite sheets and bakes a bloom around the hot cracks.
# usage: python sheets.py <kind>   ->  up/<kind>_s.webp (3x2 stages), up/<kind>_b.webp (4x3 shatter), up/<kind>_t.png (thumb)
import sys, os
from PIL import Image, ImageFilter, ImageChops
kind = sys.argv[1]
HOT = (255, 150, 40) if len(sys.argv) < 3 else tuple(int(v) for v in sys.argv[2].split(','))

def bloom(im, small, big):
    im = im.convert('RGBA'); r, g, b, a = im.split()
    # heat: red well above blue, i.e. the glowing cut faces and core
    # heat: strongly coloured AND bright, i.e. the glowing cut faces and core (orange or violet), not stone, wood or brass
    top = ImageChops.lighter(r, b); heat = ImageChops.subtract(top, g).point(lambda v: 0 if v < 84 else min(255, (v - 84) * 3)); heat = ImageChops.multiply(heat, top.point(lambda v: 0 if v < 150 else 255)); heat = ImageChops.multiply(heat, a)
    def layer(radius, k):
        m = heat.filter(ImageFilter.GaussianBlur(radius)).point(lambda v: min(255, int(v * k))); lay = Image.new('RGBA', im.size, HOT + (0,)); lay.putalpha(m); return lay
    out = layer(big, 1.5); out = Image.alpha_composite(out, layer(small, 1.6)); out = Image.alpha_composite(out, im)
    return Image.alpha_composite(out, layer(small * 0.6, 0.55))

def sheet(names, cols, rows, small, big, out, quality=90):
    frames = [bloom(Image.open('out/%s_%s.png' % (kind, n)), small, big) for n in names]; w, h = frames[0].size
    sh = Image.new('RGBA', (cols * w, rows * h), (0, 0, 0, 0))
    for i, f in enumerate(frames): sh.paste(f, ((i % cols) * w, (i // cols) * h))
    sh.save(out, quality=quality, method=6); return frames

os.makedirs('up', exist_ok=True)
st = sheet(['s%d' % i for i in range(6)], 3, 2, 5, 16, 'up/%s_s.webp' % kind)
bo = sheet(['b%02d' % i for i in range(12)], 4, 3, 7, 22, 'up/%s_b.webp' % kind, 86)
t = st[0].resize((112, 112), Image.LANCZOS); t.save('up/%s_t.png' % kind)
# a look sheet on the painting's blue
look = Image.new('RGBA', (6 * 300, 600), (18, 30, 62, 255))
for i, f in enumerate(st): look.alpha_composite(f.resize((300, 300), Image.LANCZOS), (i * 300, 0))
for i, f in enumerate(bo[:12:2]): look.alpha_composite(f.resize((300, 300), Image.LANCZOS), (i * 300, 300))
look.convert('RGB').save('look_%s.png' % kind)
print(kind, {f: os.path.getsize('up/' + f) for f in os.listdir('up') if f.startswith(kind + '_')})

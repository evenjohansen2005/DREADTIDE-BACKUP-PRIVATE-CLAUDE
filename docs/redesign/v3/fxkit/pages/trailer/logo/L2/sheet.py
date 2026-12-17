# python3 sheet.py <framedir> <out.png> : the reveal every 250 ms (16x9 and 9x16 stills from shoot.js), time under each
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
rows = []
for tag, w in (('16x9', 320), ('9x16', 135)):
    fs = sorted(glob.glob(f'{d}/s-{tag}-*.png'))
    ims = [Image.open(f).convert('RGB').resize((w, int(Image.open(f).height * w / Image.open(f).width)), Image.NEAREST) for f in fs]
    rows.append((ims, [int(os.path.basename(f)[-8:-4]) for f in fs]))
cols = 5; pad = 6; lab = 16
W = max(cols * (r[0][0].width + pad) for r in rows) + pad
H = sum(((len(r[0]) + cols - 1) // cols) * (r[0][0].height + lab + pad) for r in rows) + pad
sh = Image.new('RGB', (W, H), (20, 20, 26)); dr = ImageDraw.Draw(sh); y = pad
for ims, ts in rows:
    for i, (im, t) in enumerate(zip(ims, ts)):
        x = pad + (i % cols) * (im.width + pad); yy = y + (i // cols) * (im.height + lab + pad)
        sh.paste(im, (x, yy)); dr.text((x + 2, yy + im.height + 2), f'{t} ms', fill=(230, 230, 230))
    y += ((len(ims) + cols - 1) // cols) * (ims[0].height + lab + pad)
sh.save(out)

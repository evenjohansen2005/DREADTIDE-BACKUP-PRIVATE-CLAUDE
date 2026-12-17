# python3 sheet.py <dir-with-s-*.png> <out.png>: the reveal every 250 ms with the time under each frame
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
rows = []
for tag, tw in (('16x9', 320), ('9x16', 135)):
    fs = sorted(glob.glob(f'{d}/s-{tag}-*.png'))
    ims = [Image.open(f).convert('RGB') for f in fs]
    th = int(ims[0].height * tw / ims[0].width)
    rows.append((tag, tw, th, ims, [int(os.path.basename(f).split('-')[-1][:4]) for f in fs]))
cols = 7
W = cols * (320 + 8) + 8
H = 8
for tag, tw, th, ims, ts in rows:
    n = (len(ims) + (cols if tag == '16x9' else 14) - 1) // (cols if tag == '16x9' else 14)
    H += n * (th + 26)
sheet = Image.new('RGB', (max(W, 14 * (135 + 8) + 8), H), (20, 20, 26))
dr = ImageDraw.Draw(sheet); y = 8
for tag, tw, th, ims, ts in rows:
    c = cols if tag == '16x9' else 14
    for i, (im, t) in enumerate(zip(ims, ts)):
        x = 8 + (i % c) * (tw + 8); yy = y + (i // c) * (th + 26)
        sheet.paste(im.resize((tw, th), Image.NEAREST), (x, yy))
        dr.text((x + 4, yy + th + 6), f'{tag}  t={t} ms', fill=(230, 230, 230))
    y += ((len(ims) + c - 1) // c) * (th + 26)
sheet.save(out)

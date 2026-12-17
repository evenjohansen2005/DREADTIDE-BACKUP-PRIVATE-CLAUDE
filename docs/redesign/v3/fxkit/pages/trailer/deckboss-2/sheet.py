# python3 sheet.py <framedir f-16x9|f-9x16> <out.png> : the film every 250 ms (frame i*7.5 at 30 fps), time printed under each tile
import sys, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(d + '/f*.png')); im0 = Image.open(fs[0]); vert = im0.height > im0.width
tw = 216 if vert else 384; th = round(im0.height * tw / im0.width); cols = 8 if vert else 5; lab = 18; pad = 6
ts = list(range(0, round(len(fs) / 30 * 1000), 250)); rows = (len(ts) + cols - 1) // cols
sh = Image.new('RGB', (cols * (tw + pad) + pad, rows * (th + lab + pad) + pad), (20, 20, 26)); dr = ImageDraw.Draw(sh)
for k, t in enumerate(ts):
    i = min(len(fs) - 1, round(t * 30 / 1000)); im = Image.open(fs[i]).convert('RGB').resize((tw, th), Image.BILINEAR)
    x = pad + (k % cols) * (tw + pad); y = pad + (k // cols) * (th + lab + pad); sh.paste(im, (x, y)); dr.text((x + 2, y + th + 3), f'{t} ms', fill=(230, 230, 230))
sh.save(out); print(out, sh.size)

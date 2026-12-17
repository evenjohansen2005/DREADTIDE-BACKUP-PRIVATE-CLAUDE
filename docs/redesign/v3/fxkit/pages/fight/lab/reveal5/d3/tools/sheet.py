"""d3 contact sheet: python3 tools/sheet.py <framesdir> <out.png> [cols=6] [scale=0.25] [title]
Every f_<ms>.png in order, labelled with its time."""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
sc = float(sys.argv[4]) if len(sys.argv) > 4 else 0.25
title = sys.argv[5] if len(sys.argv) > 5 else os.path.basename(d.rstrip('/'))
fs = sorted(glob.glob(os.path.join(d, 'f_*.png')))
w, h = int(1280 * sc), int(720 * sc)
rows = (len(fs) + cols - 1) // cols
img = Image.new('RGB', (cols * (w + 4) + 4, rows * (h + 18) + 30), (12, 10, 20))
dr = ImageDraw.Draw(img)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception: font = ImageFont.load_default()
dr.text((6, 6), title, fill=(255, 230, 128), font=font)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h), Image.NEAREST)
    x, y = 4 + (i % cols) * (w + 4), 30 + (i // cols) * (h + 18)
    img.paste(im, (x, y + 16))
    dr.text((x, y + 1), '%d ms' % int(os.path.basename(f)[2:8]), fill=(220, 220, 230), font=font)
img.save(out)
print(out, img.size)

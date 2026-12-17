# b12 helper: python3 sheet.py <dir> <out.png> [cols] [tw]: contact sheet of the PNGs in <dir> (labelled by ms)
import sys, glob, os, re
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6; tw = int(sys.argv[4]) if len(sys.argv) > 4 else 320
fs = sorted(glob.glob(os.path.join(d, 'f*.png'))); th = tw * 9 // 16; rows = (len(fs) + cols - 1) // cols
o = Image.new('RGB', (cols * tw, rows * (th + 14)), (16, 12, 22)); g = ImageDraw.Draw(o)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((tw, th), Image.NEAREST); x, y = (i % cols) * tw, (i // cols) * (th + 14); o.paste(im, (x, y + 14)); g.text((x + 3, y + 1), re.search(r'-(\d+)ms', f).group(1) + ' ms', fill=(255, 220, 120))
o.save(out)

#!/usr/bin/env python3
"""watch sheet: a frame every 250 ms (30 fps frames f00000.png ...), 6 columns of 426 x 240, each labelled with its time from the KILL."""
import sys, glob
from PIL import Image, ImageDraw, ImageFont
d, out, kill = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3] not in ('null', 'None') else 0.0
fs = sorted(glob.glob(d + '/f*.png')); idx = []; k = 0
while round(k * 7.5) < len(fs): idx.append(int(round(k * 7.5))); k += 1
cols, w, h = 6, 426, 240; rows = (len(idx) + cols - 1) // cols; S = Image.new('RGB', (cols * w, rows * h), '#000')
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: font = ImageFont.load_default()
D = ImageDraw.Draw(S)
for i, fi in enumerate(idx):
    im = Image.open(fs[fi]).convert('RGB').resize((w, h), Image.LANCZOS); x, y = (i % cols) * w, (i // cols) * h; S.paste(im, (x, y)); t = fi / 30.0 - kill
    lab = ('%+.2f s' % t); D.rectangle((x + w - 78, y + h - 20, x + w - 1, y + h - 1), fill='#000'); D.text((x + w - 74, y + h - 19), lab, fill='#FFE27A', font=font)
S.save(out); print(out, S.size, len(idx), 'frames')

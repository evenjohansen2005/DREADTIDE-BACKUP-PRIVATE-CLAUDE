# python3 sheet.py <dumpdir> <out.png> [cols] [scale] [title] : a labelled contact sheet of the dumped frames (label = ms from the file name).
import sys, os, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6; sc = float(sys.argv[4]) if len(sys.argv) > 4 else 0.25; title = sys.argv[5] if len(sys.argv) > 5 else ''
fs = sorted(glob.glob(os.path.join(d, 'f*.png')))
if not fs: sys.exit('no frames')
w, h = int(1280 * sc), int(720 * sc); rows = (len(fs) + cols - 1) // cols; top = 18 if title else 0
S = Image.new('RGB', (cols * w, rows * h + top), (10, 8, 16)); D = ImageDraw.Draw(S)
if title: D.text((4, 3), title, fill=(255, 240, 180))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h), Image.NEAREST if sc >= 0.5 else Image.BOX)
    x, y = (i % cols) * w, (i // cols) * h + top; S.paste(im, (x, y)); ms = int(os.path.basename(f).split('-')[1].split('ms')[0])
    D.rectangle((x, y + h - 13, x + 58, y + h), fill=(0, 0, 0)); D.text((x + 3, y + h - 12), '%d ms' % ms, fill=(255, 255, 0))
S.save(out); print(out, S.size, len(fs), 'frames')

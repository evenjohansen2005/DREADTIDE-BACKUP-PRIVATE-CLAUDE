# python3 sheet.py <dumpdir> <out.png> [cols] [scale] [title] : a labelled contact sheet of the dumped frames (label = film time from the file name).
# reveal-vertical: the frame size is read from the first frame (1080x1920 here); the time is printed UNDER each frame.
import sys, os, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6; sc = float(sys.argv[4]) if len(sys.argv) > 4 else 0.25; title = sys.argv[5] if len(sys.argv) > 5 else ''
fs = sorted(glob.glob(os.path.join(d, 'f*.png')))
if not fs: sys.exit('no frames')
W0, H0 = Image.open(fs[0]).size; w, h = int(W0 * sc), int(H0 * sc); lab = 16; rows = (len(fs) + cols - 1) // cols; top = 18 if title else 0
S = Image.new('RGB', (cols * w, rows * (h + lab) + top), (10, 8, 16)); D = ImageDraw.Draw(S)
if title: D.text((4, 3), title, fill=(255, 240, 180))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h), Image.NEAREST if sc >= 0.5 else Image.BOX)
    x, y = (i % cols) * w, (i // cols) * (h + lab) + top; S.paste(im, (x, y)); ms = int(os.path.basename(f).split('-')[1].split('ms')[0])
    D.text((x + 4, y + h + 2), '%.2f s' % (ms / 1000), fill=(255, 255, 0))
S.save(out); print(out, S.size, len(fs), 'frames')

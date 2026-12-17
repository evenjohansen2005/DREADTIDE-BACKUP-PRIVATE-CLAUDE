# sheets.py <piece dir> [stripAtMs]: watch.png (every 250 ms, labelled) and strip.png (36 consecutive frames at stripAtMs) from <dir>/dump
import sys, os, glob, re
from PIL import Image, ImageDraw
d = sys.argv[1]; at = int(float(sys.argv[2])) if len(sys.argv) > 2 else None
fs = sorted(glob.glob(os.path.join(d, 'dump', 'f*.png'))); ms = [int(re.search(r'-(\d+)ms', f).group(1)) for f in fs]
def sheet(sel, out, cols, tw):
    th = tw * 9 // 16; rows = (len(sel) + cols - 1) // cols; o = Image.new('RGB', (cols * tw, rows * (th + 14)), (16, 12, 22)); g = ImageDraw.Draw(o)
    for i, (f, m) in enumerate(sel):
        im = Image.open(f).convert('RGB').resize((tw, th), Image.BILINEAR); x, y = (i % cols) * tw, (i // cols) * (th + 14); o.paste(im, (x, y + 14)); g.text((x + 3, y + 1), '%d ms' % m, fill=(255, 220, 120))
    o.save(out)
sel = []; nxt = 0
for f, m in zip(fs, ms):
    if m >= nxt: sel.append((f, m)); nxt += 250
sheet(sel, os.path.join(d, 'watch.png'), 8, 240)
if at is not None:
    k = min(range(len(ms)), key=lambda j: abs(ms[j] - at)); a = max(0, k - 12); sheet(list(zip(fs, ms))[a:a + 36], os.path.join(d, 'strip.png'), 9, 256)
print('sheets written in', d)

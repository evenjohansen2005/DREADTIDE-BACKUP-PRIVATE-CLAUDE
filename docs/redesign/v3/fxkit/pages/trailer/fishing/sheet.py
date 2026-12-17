# python3 sheet.py <framedir> <out.png> [every_ms=250] [cols=8] [w=320]: a watch sheet, one frame every 250 ms with its time printed
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]; ev = int(sys.argv[3]) if len(sys.argv) > 3 else 250; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 8; W = int(sys.argv[5]) if len(sys.argv) > 5 else 320
fs = sorted(glob.glob(os.path.join(d, 'f*.png'))); n = len(fs)
picks = []; t = 0
while True:
    i = round(t * 30 / 1000)
    if i >= n: break
    picks.append((t, fs[i])); t += ev
im0 = Image.open(fs[0]); H = round(W * im0.height / im0.width)
rows = (len(picks) + cols - 1) // cols; sh = Image.new('RGB', (cols * W, rows * H), (20, 20, 20))
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
except Exception: font = None
for k, (t, f) in enumerate(picks):
    im = Image.open(f).convert('RGB').resize((W, H), Image.BILINEAR); dr = ImageDraw.Draw(im); dr.rectangle([0, 0, 64, 20], fill=(0, 0, 0)); dr.text((3, 1), '%.2fs' % (t / 1000), fill=(255, 255, 0), font=font)
    sh.paste(im, ((k % cols) * W, (k // cols) * H))
sh.save(out); print(out, len(picks), 'frames', sh.size)

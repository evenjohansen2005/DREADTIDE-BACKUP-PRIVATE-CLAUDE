# python3 sheet.py <framedir> <out.png> <cols> : a watch sheet, one tile per frame file t<ms>.png, time printed under each
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, out, cols = sys.argv[1], sys.argv[2], int(sys.argv[3])
fs = sorted(glob.glob(os.path.join(d, 't*.png'))); im0 = Image.open(fs[0]); tw = 180 if im0.height > im0.width else 240; th = round(im0.height * tw / im0.width)
rows = (len(fs) + cols - 1) // cols; S = Image.new('RGB', (cols * tw, rows * (th + 18)), (20, 20, 28)); D = ImageDraw.Draw(S)
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
except Exception: F = None
for k, f in enumerate(fs):
    t = int(os.path.basename(f)[1:-4]); im = Image.open(f).convert('RGB').resize((tw, th), Image.LANCZOS)
    x, y = (k % cols) * tw, (k // cols) * (th + 18); S.paste(im, (x, y)); D.text((x + 4, y + th + 2), '%.2f s' % (t / 1000), fill=(255, 230, 120), font=F)
S.save(out); print(out, S.size)

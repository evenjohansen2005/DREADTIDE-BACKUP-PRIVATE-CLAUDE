"""d3: compose a sheet from dump/sheets/<set>/ (labels from file names): python3 tools/compose.py <out.png> <cols> <scale> <title> <set> [<set> ...]"""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
out, cols, sc, title, sets = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5:]
fs = []
for s in sets: fs += sorted(glob.glob('dump/sheets/%s/*.png' % s))
w, h = int(1280 * sc), int(720 * sc); rows = (len(fs) + cols - 1) // cols
img = Image.new('RGB', (cols * (w + 6) + 6, rows * (h + 24) + 34), (12, 10, 20)); dr = ImageDraw.Draw(img)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
except Exception: font = ImageFont.load_default()
dr.text((8, 8), title, fill=(255, 230, 128), font=font)
for i, f in enumerate(fs):
    x, y = 6 + (i % cols) * (w + 6), 34 + (i // cols) * (h + 24)
    img.paste(Image.open(f).convert('RGB').resize((w, h), Image.NEAREST), (x, y + 20))
    dr.text((x, y + 2), os.path.basename(f)[3:-4].replace('_', ' '), fill=(230, 230, 240), font=font)
img.save(out); print(out, img.size)

# Compose first5.png (12 frames, 4 x 3, half size) and sizes.png (3 sizes side by side) from run.js output. Usage: python3 pics.py <scratch dir>
import sys, json, base64, io, os
from PIL import Image
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
def load(n): return [Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB') for b in json.load(open(os.path.join(src, n)))]
fr = load('f_first5.json'); w, h = 640, 360; sheet = Image.new('RGB', (w * 4 + 30, h * 3 + 20), (5, 7, 15))
for i, im in enumerate(fr): sheet.paste(im.resize((w, h), Image.NEAREST), ((i % 4) * (w + 10), (i // 4) * (h + 10)))
sheet.save(os.path.join(here, 'first5.png'))
sz = load('f_sizes.json'); sheet = Image.new('RGB', (w * 3 + 20, h), (5, 7, 15))
for i, im in enumerate(sz): sheet.paste(im.resize((w, h), Image.NEAREST), (i * (w + 10), 0))
sheet.save(os.path.join(here, 'sizes.png'))

# Builds sheet.png: the reveal every 250 ms with the time under each frame. python3 sheet.py <frames-dir>
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(os.path.join(sys.argv[1], 's*.png'))); w, h = 427, 240; cols = 4; rows = (len(fs) + cols - 1) // cols
sh = Image.new('RGB', (cols * w, rows * (h + 20)), (16, 16, 16)); d = ImageDraw.Draw(sh)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h), Image.NEAREST); x = (i % cols) * w; y = (i // cols) * (h + 20)
    sh.paste(im, (x, y)); d.text((x + 6, y + h + 4), '%d ms' % int(os.path.basename(f)[1:6]), fill=(255, 255, 255))
sh.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sheet.png'))

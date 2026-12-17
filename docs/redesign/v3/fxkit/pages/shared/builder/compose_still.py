# still_test.png: our takes (a screenshot of sheets.html?s=takes at 7 screen px per art px) beside the two reference sprites at the same scale.
# The reference pictures are for comparison only and are never used in the game.  python3 compose_still.py takes.png still_test.png "title"
import sys
from PIL import Image, ImageDraw, ImageFont
src, out, title = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else '')
ref = '/home/user/Ny mappe/docs/research/apl-art/gg-heroes/'
t = Image.open(src).convert('RGBA'); a = Image.open(ref + 'bald.webp').convert('RGBA'); b = Image.open(ref + 'archer.webp').convert('RGBA')
W = a.width + b.width + t.width + 120; H = 620
im = Image.new('RGBA', (W, H), (35, 43, 69, 255))
im.alpha_composite(a, (30, 500 - a.height)); im.alpha_composite(b, (60 + a.width, 500 - b.height)); im.alpha_composite(t.crop((0, 0, t.width, 520)), (90 + a.width + b.width, 30))
d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: f = ImageFont.load_default()
d.text((30, 520), 'REFERENCE sprites (comparison only)', fill=(232, 236, 246), font=f); d.text((90 + a.width + b.width, 560), 'OURS: ' + title, fill=(255, 217, 90), font=f)
d.text((30, 580), 'same scale: one art pixel = 7 screen pixels', fill=(159, 176, 208), font=f)
im.convert('RGB').save(out)

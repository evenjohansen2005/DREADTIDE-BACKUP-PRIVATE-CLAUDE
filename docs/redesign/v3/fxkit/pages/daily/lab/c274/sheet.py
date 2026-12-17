"""The contact sheet of the three DAILY concepts (brief 274): python3 sheet.py  (after shots.js). Row 1 the main screens, row 2 the claim pay-off (GOLD), row 3 tomorrow teased."""
from PIL import Image, ImageDraw, ImageFont
import os
H = os.path.dirname(os.path.abspath(__file__)); N = [('haul', 'A  THE DEEP HAUL'), ('chart', 'B  THE VOYAGE CHART'), ('shareout', 'C  THE SHARE-OUT')]
R = [('main', 'MAIN (day 3)'), ('claim_slam', 'CLAIM pay-off'), ('ruby_slam', 'DAY 7 pay-off (bigger)'), ('after', 'AFTER: tomorrow teased')]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
W, hh = 1280, 720; im = Image.new('RGB', (W * 3 + 40, 60 + (hh + 34) * len(R) + 10), '#05040C'); d = ImageDraw.Draw(im)
for i, (n, t) in enumerate(N):
    d.text((10 + i * (W + 10) + 8, 12), t, font=f, fill='#FFE08A')
    for j, (s, lab) in enumerate(R):
        a = Image.open(os.path.join(H, n, 'shots', s + '.png')); x = 10 + i * (W + 10); y = 60 + j * (hh + 34); im.paste(a, (x, y + 28)); d.text((x + 8, y + 2), lab, font=f2, fill='#C8D0DC')
im.save(os.path.join(H, 'sheet.png')); print(im.size)

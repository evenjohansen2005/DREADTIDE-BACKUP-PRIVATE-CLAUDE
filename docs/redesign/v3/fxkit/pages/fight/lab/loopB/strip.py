# python3 strip.py : joins shots/m0..m5.png into minute.png (six frames across one minute, with the game clock on each)
import json
from PIL import Image, ImageDraw, ImageFont
d = json.load(open('shots/capture.json')); W, H = 640, 360
im = Image.new('RGB', (W * 3, H * 2), (5, 7, 15)); dr = ImageDraw.Draw(im)
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: font = ImageFont.load_default()
for i in range(6):
    a = Image.open('shots/m%d.png' % i).convert('RGB').resize((W, H), Image.LANCZOS); x, y = (i % 3) * W, (i // 3) * H; im.paste(a, (x, y))
    lab = 'second %d' % round(d['frames'][i]['t']); dr.rectangle([x + W - 150, y + H - 118, x + W - 6, y + H - 88], fill=(255, 210, 63)); dr.text((x + W - 144, y + H - 116), lab, fill=(10, 14, 28), font=font)
im.save('minute.png')

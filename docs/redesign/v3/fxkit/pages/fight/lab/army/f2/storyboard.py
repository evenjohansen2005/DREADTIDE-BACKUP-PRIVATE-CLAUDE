# f2 STORYBOARD: 16 key frames of the flow, in order, one line each (what the player sees and feels). python3 storyboard.py <dump dir> -> STORYBOARD.png
import sys, os, glob, re
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1] if len(sys.argv) > 1 else 'dump'
fs = sorted(glob.glob(os.path.join(d, 'f*.png'))); ms = [int(re.search(r'-(\d+)ms', f).group(1)) for f in fs]
B = [
 (1200, 'THE FIGHT, 1:1: the Warden is in BREAK!, every button where it lives'),
 (2900, 'The blow lands. The HUD leaves: cards dealt off the bottom, the plate splits'),
 (3700, 'BOSS DEFEATED. Slow motion, bars close in: we are in the cinema now'),
 (5150, 'REWARD! The luck counter is born: BOSS SLAIN x3'),
 (11000, "Night. The KRAKEN carries the chest across the moon: FULL MOON x12"),
 (15100, "The KRAKEN'S CHEST under a cone of moonlight: x720 luck"),
 (18450, 'Seals snap fast (this chest makes the low steps certain): RARE'),
 (21330, 'EPIC is DOWN: gravity lets go, then the slam breaks the deck'),
 (23900, 'Omen: flying fish cross the sun. Something golden is coming'),
 (28200, "LEGENDARY is UP: heaven's galleon sails out of the sun"),
 (31500, 'The crown comes down on its anchor chain: LEGENDARY'),
 (32900, "The crew's comic page: tears, the wrench, the grin"),
 (37200, "Resolve: under the hull the kraken's eyes SNAP onto us"),
 (45000, 'THE ECLIPSE: the chest alone in colour inside the black sun. MYTHICAL'),
 (60500, "The temper hit S. KRAKEN'S FANG, +212% vs yours, 1 in 6,742. EQUIP NOW"),
 (64200, 'Back in the game: the HUD returns, WEAPON says FANG (NEW), he swings it'),
]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
tw, th, cap, cols = 480, 270, 40, 4; rows = (len(B) + cols - 1) // cols
o = Image.new('RGB', (cols * tw + (cols + 1) * 8, rows * (th + cap) + (rows + 1) * 8 + 40), (14, 10, 22)); g = ImageDraw.Draw(o)
g.text((10, 10), "f2 THE BIG NIGHT: the KRAKEN'S chest climbs to MYTHICAL (mockup, frames from film.mp4; times = seconds in the film)", fill=(255, 220, 120), font=font)
for i, (t, c) in enumerate(B):
    k = min(range(len(ms)), key=lambda j: abs(ms[j] - t)); x = 8 + (i % cols) * (tw + 8); y = 40 + 8 + (i // cols) * (th + cap + 8)
    o.paste(Image.open(fs[k]).convert('RGB').resize((tw, th), Image.BILINEAR), (x, y))
    import textwrap
    for li, ln in enumerate(textwrap.wrap('%d  %.1fs  %s' % (i + 1, ms[k] / 1000, c), 62)[:2]): g.text((x + 2, y + th + 3 + li * 17), ln, fill=(240, 232, 216), font=small)
o.save(os.path.join(os.path.dirname(os.path.abspath(d)), 'STORYBOARD.png')); print('STORYBOARD.png', o.size)

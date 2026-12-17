# storyboard.py (f3): STORYBOARD.png = 16 key frames of the final film (from f3/dump), in order, each with a one-line caption.
import os, glob, re
from PIL import Image, ImageDraw, ImageFont
D = os.path.join(os.path.dirname(__file__), '..'); fs = sorted(glob.glob(os.path.join(D, 'dump', 'f*.png'))); ms = [int(re.search(r'-(\d+)ms', f).group(1)) for f in fs]
def at(t): return fs[min(range(len(ms)), key=lambda j: abs(ms[j] - t))]
B = [
 (1500, "THE GAME, 1:1: the Warden's last seconds; every button is the real page."),
 (3600, "The last blow in slow motion; then a freeze-frame hit on the kill."),
 (5300, "The HUD leaves piece by piece; the WEAPON card hesitates, then goes. BOSS DEFEATED."),
 (7700, "VICTORY: SEA 1 CLEARED; gold +200 and XP tick up. Time to feel 'I won'."),
 (10300, "REWARD!: a sealed BOSS CHEST and a CLAIM button. The player taps it."),
 (15000, "Night falls. Lights under the sea, an eye, then the arm carries the chest across the moon."),
 (23000, "KRAKEN'S CHEST. THE BIG LUCK: the chest's own luck, x1,000, rolls up in the centre, huge."),
 (26800, "The seals: a DOUBLE snaps COMMON to RARE (certain steps fly by)."),
 (30000, "EPIC: gravity lets go, then the slam."),
 (37500, "LEGENDARY: the gold fish cross the sun; the chest rises to heaven; the crew cheer."),
 (48600, "The eyes under the hull -> MYTHICAL: the world becomes a print; the chest bursts through before the red moon."),
 (50900, "THE BIG LUCK 2: MYTHICAL x2 -> x2,000, reels lock digit by digit."),
 (57500, "THE BREAK: the sea empties; the world freezes, the luck shatters, the world falls as glass; black; one teal pixel."),
 (71300, "THE CALAMITY ARRIVAL: the sea stands up and freezes; the throne; BIG LUCK 3: CALAMITY x10 -> x20,000."),
 (88100, "THE GREAT WAVE tempered to S; 1 in 20,000; EQUIP NOW."),
 (92300, "Tap. The HUD comes back; the WEAPON card is THE GREAT WAVE (NEW!), he holds it; STAGE II."),
]
cols, tw, th, cap = 4, 480, 270, 74
rows = (len(B) + cols - 1) // cols; o = Image.new('RGB', (cols * tw, rows * (th + cap)), (14, 12, 22)); g = ImageDraw.Draw(o)
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
except Exception: f = ImageFont.load_default()
for i, (t, s) in enumerate(B):
    x, y = (i % cols) * tw, (i // cols) * (th + cap); o.paste(Image.open(at(t)).convert('RGB').resize((tw, th), Image.BILINEAR), (x, y))
    words, line, lines = s.split(), '', []
    for w in words:
        if g.textlength(line + ' ' + w, font=f) > tw - 90: lines.append(line); line = w
        else: line = (line + ' ' + w).strip()
    lines.append(line)
    g.text((x + 8, y + th + 4), '%d  %4.1f s' % (i + 1, t / 1000), font=f, fill=(255, 214, 110))
    for k, l in enumerate(lines[:3]): g.text((x + 92, y + th + 4 + k * 22), l, font=f, fill=(235, 235, 240))
o.save(os.path.join(D, 'STORYBOARD.png')); print('STORYBOARD.png', o.size)

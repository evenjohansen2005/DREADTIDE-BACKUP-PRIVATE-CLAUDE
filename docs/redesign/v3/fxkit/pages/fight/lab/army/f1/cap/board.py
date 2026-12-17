# STORYBOARD.png from dump/ (run from f1/): python3 cap/board.py
import glob, re, textwrap
from PIL import Image, ImageDraw, ImageFont
fs = sorted(glob.glob('dump/f*.png')); ms = [int(re.search(r'-(\d+)ms', f).group(1)) for f in fs]
def at(t): k = min(range(len(ms)), key=lambda j: abs(ms[j] - t)); return fs[k], ms[k]
B = [(1500, 'THE REAL GAME, 1:1: the Warden in STAGE III, BREAK! open, every button there.'),
     (3250, 'THE KILL: the finisher, a FREEZE-FRAME on the hit, then the fall at 0.24x. The real HUD stays: its plate breaks, its coins fly.'),
     (4600, 'DEFEATED stamps; the crew cheer (the captain and Wren pop up). Time to think: I killed a boss.'),
     (6200, 'VICTORY: SEA 1 CLEARED, the ship sails on to SEA 2; XP +60 into the chip, gold counts into the real purse.'),
     (7300, 'REWARD! ... then the word shrinks into a star while the warm low sun wipes in (a GOLD chest is coming).'),
     (9500, 'The comet lands on the real deck: the GOLD CHEST as its own event, a CLAIM button with the AUTO ring draining.'),
     (10600, 'The player taps CLAIM: only now does the HUD leave, piece by piece, and the letterbox closes.'),
     (12300, 'Close shot (chest 354 px). LUCK comes in BIG: GOLD CHEST x4, the reel locks on x4, then it docks.'),
     (14100, 'Seal 1: the luck streams into the seal; glow, crack, throb (the same for every outcome).'),
     (15300, 'SNAP: UNCOMMON. Luck goes to the middle again: UNCOMMON! x1.25 -> x5.'),
     (17600, 'Seal 2: SNAP and a sigh: grey smoke, the chest sinks 1 px. Nothing promised, nothing lost.'),
     (19800, 'Seal 3: RARE arrives as LIGHT: blue light catches plank edges, posts, the wreck, the chest rim; rays turn.'),
     (20900, 'Luck to the middle: RARE! x1.79 -> x9. Luck x9 is the weapon\'s 1 in 9.'),
     (23400, 'Knocks, the lid flies, the weapon rises as a black silhouette and the camera tilts up with it; it ignites tip-first.'),
     (29800, 'He holds the WHALER\'S HARPOON (tempered F->B). The card: POWER 860, B, +39% vs yours, LUCK x9 = 1 IN 9, EQUIP NOW.'),
     (32300, 'EQUIP NOW -> the real game again: the HUD returns, WEAPON card = HARPOON (NEW), he fights with it; the next Warden comes.')]
tw, th, cap = 480, 270, 58; cols = 4; rows = (len(B) + cols - 1) // cols
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: F = FB = ImageFont.load_default()
O = Image.new('RGB', (cols * tw + (cols + 1) * 8, 44 + rows * (th + cap + 8) + 8), (16, 12, 22)); g = ImageDraw.Draw(O)
g.text((10, 12), 'f1 THE EVERYDAY FLOW: GOLD chest, COMMON -> UNCOMMON -> RARE (mockup; real game frames captured 1:1 from slice2)', font=FB, fill=(255, 220, 120))
for i, (t, s) in enumerate(B):
    f, m = at(t); x = 8 + (i % cols) * (tw + 8); y = 44 + (i // cols) * (th + cap + 8)
    O.paste(Image.open(f).convert('RGB').resize((tw, th), Image.LANCZOS), (x, y)); g.rectangle([x, y, x + 46, y + 18], fill=(16, 12, 22)); g.text((x + 4, y + 2), '%d' % (i + 1), font=FB, fill=(255, 220, 120))
    g.text((x + tw - 70, y + 2), '%.1f s' % (m / 1000), font=F, fill=(255, 220, 120))
    for k, line in enumerate(textwrap.wrap(s, 56)[:3]): g.text((x + 2, y + th + 3 + k * 18), line, font=F, fill=(230, 226, 240))
O.save('STORYBOARD.png'); print('ok', O.size)

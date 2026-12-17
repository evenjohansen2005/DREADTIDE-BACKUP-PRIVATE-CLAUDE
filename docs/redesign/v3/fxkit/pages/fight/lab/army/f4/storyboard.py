# f4: STORYBOARD.png from the film's frames (dump/), 16 key frames with one-line captions. usage: python3 storyboard.py
import glob, re, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); fs = sorted(glob.glob(D + '/dump/f*.png')); T = [int(re.search(r'-(\d+)ms', f).group(1)) for f in fs]
def at(ms): i = min(range(len(T)), key=lambda k: abs(T[k] - ms)); return fs[i], T[i]
B = [(1500, 'THE REAL GAME, 1:1: the Warden\'s last stage, BREAK!, KEEL BREAKER fires'),
     (3700, 'SLOW MOTION: the finisher lands, 902'),
     (5900, 'BOSS DEFEATED: the stage plate itself drops in; skulls fell off it'),
     (7300, 'VICTORY: SEA 1 CLEARED stamped, gold 366 -> 556, +80 XP fills the LV bar'),
     (9100, 'REWARD! (the plate again); snow: a DIAMOND chest is coming'),
     (11300, 'the chest is born from ice spikes; the HUD is still up'),
     (13450, 'DMG/S became LUCK: it leaps to the centre, DIAMOND CHEST x11 slams in'),
     (16250, 'the FIGHT tab is now CLAIM: it rings, the player taps it'),
     (16950, 'a shockwave from the chest knocks the HUD off its edges; cards flip away'),
     (24450, 'a seal surged to RARE: LUCK x11 -> reels -> x13 (RARE x1.18)'),
     (28000, 'EPIC: the chest floated, then SLAMMED (gravity, b10)'),
     (34300, 'LEGENDARY: the LV portrait zoomed into the captain\'s face'),
     (38950, 'the sunburst; the skill cards came back as the crew; LUCK locks x90'),
     (49900, 'THE NOONBLADE in his hand: the temper stops at A'),
     (55300, 'the card: POWER 1,540, +148% vs yours, 1 in 90 (= your LUCK), EQUIP NOW'),
     (59000, 'back in the game: the cards are skills again, NOONBLADE + NEW, SEA 2')]
W, H, CAP = 480, 270, 46; out = Image.new('RGB', (4 * W, 4 * (H + CAP)), (12, 10, 20)); dr = ImageDraw.Draw(out)
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); F2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception: F = F2 = ImageFont.load_default()
for j, (ms, cap) in enumerate(B):
    f, t = at(ms); x, y = (j % 4) * W, (j // 4) * (H + CAP); out.paste(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS), (x, y))
    dr.text((x + 6, y + H + 4), '%d  %.1f s' % (j + 1, t / 1000), font=F2, fill=(255, 210, 60))
    words = cap.split(' '); l1 = ''; l2 = ''
    for w in words:
        if dr.textlength(l1 + ' ' + w, font=F) < W - 100 and not l2: l1 = (l1 + ' ' + w).strip()
        else: l2 = (l2 + ' ' + w).strip()
    dr.text((x + 92, y + H + 4), l1, font=F, fill=(235, 230, 220)); dr.text((x + 6, y + H + 24), l2, font=F, fill=(235, 230, 220))
out.save(D + '/STORYBOARD.png'); print('ok', out.size)

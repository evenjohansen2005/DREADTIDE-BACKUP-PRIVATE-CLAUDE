"""sheets.py: contact sheets of the baked atlas at FIGHT SCALE (2 screen px per art px), each frame beside the captain (same scale), on the deck.
python3 sheets.py [boss]  ->  spriteboss/check/<boss>-<move>.png (every 2nd frame + every contact frame, contact frames boxed in gold)."""
import os, sys, json
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
boss = sys.argv[1] if len(sys.argv) > 1 else 'bishop'
AT = os.path.join(HERE, 'atlas', boss); OUT = os.path.join(HERE, 'check'); os.makedirs(OUT, exist_ok=True)
man = json.load(open(os.path.join(AT, 'manifest.json')))
cap = Image.open(os.path.join(HERE, 'assets', 'captain.png')).convert('RGBA').crop((0, 0, 49, 63))
deck = Image.open(os.path.join(HERE, 'assets', 'deck.png')).convert('RGBA')
S = man['pxPerArt']
for name, mv in man['moves'].items():
    sh = Image.open(os.path.join(AT, mv['sheet'])).convert('RGBA'); fr = mv['frames']
    keep = sorted(set(list(range(0, len(fr), 2)) + mv['contactFrames']))
    L = max(f['ax'] for f in fr) + 60; R = max(f['w'] - f['ax'] for f in fr) + 8; T = max(f['ay'] for f in fr) + 8
    tw, th = (L + R) * S, (T + 14) * S
    cols = 6 if tw < 700 else 3; rows = (len(keep) + cols - 1) // cols
    out = Image.new('RGBA', (cols * (tw + 6) + 6, rows * (th + 26) + 6), (16, 18, 28, 255)); d = ImageDraw.Draw(out)
    for k, i in enumerate(keep):
        f = fr[i]; x0 = 6 + (k % cols) * (tw + 6); y0 = 6 + (k // cols) * (th + 26)
        tile = Image.new('RGBA', (L + R, T + 14), (0, 0, 0, 255)); x_ = max(0, 640 - (L + R)); tile.alpha_composite(deck.crop((x_, 253 - T, x_ + L + R, 253 + 14)))
        tile.alpha_composite(cap, (6, T - 63 + 2))
        tile.alpha_composite(sh.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])), (L - f['ax'], T - f['ay']))
        out.alpha_composite(tile.resize((tw, th), Image.NEAREST), (x0, y0))
        c = i in mv['contactFrames']
        if c:
            d.rectangle([x0 - 3, y0 - 3, x0 + tw + 2, y0 + th + 2], outline=(255, 210, 60, 255), width=3)
        d.text((x0 + 2, y0 + th + 6), '%s #%d  %d ms%s' % (name, i, int(i * man['frameMs']), '  CONTACT' if c else ''), fill=(255, 214, 120) if c else (230, 222, 206))
    out.convert('RGB').save(os.path.join(OUT, '%s-%s.png' % (boss, name.replace('@', '-'))))
    print(name, len(keep), out.size)

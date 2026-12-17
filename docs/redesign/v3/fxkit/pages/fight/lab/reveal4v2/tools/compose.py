# python3 compose.py : builds the reveal4v2-*.png pictures from ../dump (made by outputs.js).
import os, glob, re
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); DUMP = os.path.join(HERE, '..', 'dump'); OUT = os.path.join(HERE, '..')
def ms(f): return int(re.search(r'-(\d+)ms', f).group(1))
def sheet(frames, out, cols, sc, title='', labels=None):
    w, h = int(1280 * sc), int(720 * sc); rows = (len(frames) + cols - 1) // cols; top = 20 if title else 0
    S = Image.new('RGB', (cols * w, rows * (h + 14) + top), (10, 8, 16)); D = ImageDraw.Draw(S)
    if title: D.text((4, 4), title, fill=(255, 240, 180))
    for i, f in enumerate(frames):
        im = Image.open(f).convert('RGB').resize((w, h), Image.NEAREST if sc >= 0.5 else Image.BOX); x, y = (i % cols) * w, (i // cols) * (h + 14) + top; S.paste(im, (x, y))
        D.text((x + 3, y + h + 1), (labels[i] + '  ' if labels else '') + '%d ms' % ms(f), fill=(255, 255, 0))
    S.save(out); print(os.path.basename(out), S.size, len(frames))
for k in ['regular-common', 'gold-rare', 'diamond-epic', 'kraken-mythical', 'kraken-calamity']:
    fs = sorted(glob.glob(os.path.join(DUMP, 'watch-' + k, '*.png')))
    if fs: sheet(fs, os.path.join(OUT, 'reveal4v2-watch-%s.png' % k), 8, 0.25, 'reveal4v2 WATCH %s: one frame every 250 ms, the clean film picture (%.1f s to the end screen with its buttons)' % (k, ms(fs[-1]) / 1000))
fs = sorted(glob.glob(os.path.join(DUMP, 'ladder', '*.png')))
if fs: sheet(fs, os.path.join(OUT, 'reveal4v2-ladder.png'), 4, 0.5, 'reveal4v2 LADDER (KRAKEN\'S chest): each rung at its name moment, then the black screen, the cracks, the break, the wide', ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY', 'the black screen', 'the cracks', 'the glass breaks', 'the vortex dive', 'the frozen throne'][:len(fs)])
fs = sorted(glob.glob(os.path.join(DUMP, 'gap', '*.png')))
if fs: sheet(fs, os.path.join(OUT, 'reveal4v2-gap.png'), 7, 0.25, 'reveal4v2 GAP: top row a REGULAR chest, bottom row the KRAKEN\'S chest, the same seven moments', ['REGULAR'] * 7 + ["KRAKEN'S"] * 7)
fs = sorted(glob.glob(os.path.join(DUMP, 'grade', '*.png')))
if fs: sheet(fs, os.path.join(OUT, 'reveal4v2-grade-FvsS.png'), 2, 0.5, 'reveal4v2 GRADE: the same MYTHICAL weapon at F (top) and at S (bottom): the temper at its seal, and the end screen', ['F temper', 'F end', 'S temper', 'S end'])
fs = sorted(glob.glob(os.path.join(DUMP, 'end', '*.png')))
if fs: Image.open(fs[0]).save(os.path.join(OUT, 'reveal4v2-end.png')); print('reveal4v2-end.png')

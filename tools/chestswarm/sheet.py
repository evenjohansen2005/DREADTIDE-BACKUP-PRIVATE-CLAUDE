# CHEST SWARM SHEET (2026-12-16 16:21 UTC, Opus 5.5; owner entries 173-174). Makes every designer's chests comparable.
# usage: python3 tools/chestswarm/sheet.py <designer folder>
# Reads <folder>/c<N>-closed.png and c<N>-open.png (N = 1..9) and ladder-<K>.png (K = 1..5), all at 1x (one PNG pixel = one art pixel,
# transparent background). Writes:
#   <folder>/sheet.png : row 1 = HIS REFERENCE chest beside each of your OPEN chests at the same height (the test: does yours feel as rewarding?),
#                        row 2 = your CLOSED chests, row 3 = the ladder (the same chest getting richer), all at integer scales, on his pale background.
#   <folder>/deck.png  : 1280x720, your c1 closed and open on our dusk deck at the reveal size (about 260 px tall), integer scale.
import sys, os, glob
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(ROOT, 'docs/research/references/chests/owner-ref-173.png')
DECK = os.path.join(ROOT, 'docs/redesign/v3/fxkit/pages/fight/lab/chest')
d = sys.argv[1]
def load(p): return Image.open(p).convert('RGBA')
def bbox_crop(im):
    b = im.getbbox(); return im.crop(b) if b else im
SCALE = {}
def scale_to(im, target_h, key='sheet'):
    s = SCALE.get(key) or max(1, round(target_h / im.height)); return im.resize((im.width * s, im.height * s), Image.NEAREST), s
ref = Image.open(REF).convert('RGB').crop((22, 52, 165, 198))     # his chest, cut from the stock picture (already upscaled there)
ref = ref.resize((int(ref.width * 200 / ref.height), 200), Image.NEAREST)
opens = sorted(glob.glob(os.path.join(d, 'c[0-9]-open.png'))); closed = sorted(glob.glob(os.path.join(d, 'c[0-9]-closed.png')))
ladder = sorted(glob.glob(os.path.join(d, 'ladder-[0-9].png')))
if not opens and not closed: sys.exit('no c<N>-open.png / c<N>-closed.png in ' + d)
BG = (252, 233, 224); H = 200; PAD = 24
_all = [bbox_crop(load(p)) for p in opens + closed]
SCALE['sheet'] = max(1, round(H / max(i.height for i in _all)))          # ONE scale for every chest on the sheet (same art px = same size)
SCALE['deck'] = max(1, round(260 / max(i.height for i in _all)))
rows = []
def row(label, ims, with_ref):
    tiles = []
    if with_ref: tiles.append(('HIS REFERENCE', ref))
    for p in ims:
        im = bbox_crop(load(p)); big, s = scale_to(im, H); tiles.append(('%s  %dx%d art px, x%d' % (os.path.basename(p)[:-4], im.width, im.height, s), big))
    w = PAD + sum(t[1].width + PAD for t in tiles); img = Image.new('RGB', (max(w, 400), H + 70), BG); g = ImageDraw.Draw(img)
    g.text((PAD, 6), label, fill=(60, 40, 40)); x = PAD
    for name, t in tiles:
        img.paste(t, (x, 30 + H - t.height), t if t.mode == 'RGBA' else None); g.text((x, 36 + H), name, fill=(60, 40, 40)); x += t.width + PAD
    rows.append(img)
row('OPEN (left: his reference at the same height)', opens, True)
if closed: row('CLOSED', closed, False)
if ladder: row('LADDER: the same chest getting richer', ladder, False)
W = max(r.width for r in rows); out = Image.new('RGB', (W, sum(r.height for r in rows)), BG); y = 0
for r in rows: out.paste(r, (0, y)); y += r.height
out.save(os.path.join(d, 'sheet.png'))
# deck
bg = Image.new('RGBA', (640, 360), (0, 0, 0, 255))
for n in ('deck-sky.png', 'deck-ship.png', 'deck-deck.png', 'deck-us.png'):
    p = os.path.join(DECK, n)
    if os.path.exists(p): L = load(p); bg.alpha_composite(L)
bg = bg.resize((1280, 720), Image.NEAREST)
pair = [p for p in (os.path.join(d, 'c1-closed.png'), os.path.join(d, 'c1-open.png')) if os.path.exists(p)]
for i, p in enumerate(pair):
    im = bbox_crop(load(p)); big, s = scale_to(im, 260, 'deck')
    cx = 400 + i * 480; bg.alpha_composite(big, (cx - big.width // 2, 560 - big.height))
bg.convert('RGB').save(os.path.join(d, 'deck.png'))
print('wrote', os.path.join(d, 'sheet.png'), 'and deck.png')

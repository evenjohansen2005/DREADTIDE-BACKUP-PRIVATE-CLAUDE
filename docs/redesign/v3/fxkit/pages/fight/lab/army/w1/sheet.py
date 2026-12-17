# sheet.py: the seven weapons at POSE SIZE (6 screen px per art px) on the deck, a black-silhouette row, and a temper row (each weapon filled to 55%).
# python3 sheet.py [names...]  -> sheet.png (the 7 picks) ; python3 sheet.py --variants -> variants.png (mythical a/b, calamity a/b)
import sys, os, json
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, 'weapons')
LAB = os.path.abspath(os.path.join(HERE, '..', '..'))
K = 6
NAMES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity']
COL = {'common': '#C8D0DC', 'uncommon': '#5CE06A', 'rare': '#4AA0FF', 'epic': '#B060FF', 'legendary': '#FFD23C', 'mythical': '#FF2E63', 'calamity': '#19D3C5'}
INKD = (22, 20, 40)

def deck():
    c = Image.new('RGBA', (640, 360), (0, 0, 0, 255))
    for n in ('sky', 'ship', 'deck', 'us'):
        p = os.path.join(LAB, 'chest', 'deck-' + n + '.png')
        if os.path.exists(p): c.alpha_composite(Image.open(p).convert('RGBA'))
    return c

def temper(im, mk, f, dark=0.62):
    """the temper at fraction f (0..1): mask pixels with order <= f keep the TRUE sprite; the rest of the mask is darkened toward ink (never tinted)."""
    o = im.copy(); P = o.load(); M = mk.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            a = M[x, y]
            if a[3] == 0: continue
            q = (a[0] - 1) / 254.0
            r, g, b, al = P[x, y]
            if q > f: P[x, y] = (int(r + (INKD[0] - r) * dark), int(g + (INKD[1] - g) * dark), int(b + (INKD[2] - b) * dark), al)
            elif q > f - 0.035: P[x, y] = (255, 244, 216, al)   # the hot front
    return o

def sil(im):
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); P = o.load(); S = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            if S[x, y][3] > 0: P[x, y] = (0, 0, 0, 255)
    return o

def build(names, out, rows=('art', 'sil', 'temper')):
    imgs = [(n, Image.open(os.path.join(W, n + '.png')).convert('RGBA'), Image.open(os.path.join(W, n + '-fill.png')).convert('RGBA')) for n in names]
    cw = max(i.size[0] for _, i, _ in imgs) * K + 24; ch = max(i.size[1] for _, i, _ in imgs) * K + 40
    sheet = Image.new('RGBA', (cw * len(names), ch * len(rows)), (16, 12, 22, 255))
    bg = deck().resize((1920, 1080), Image.NEAREST)
    g = ImageDraw.Draw(sheet)
    for r, row in enumerate(rows):
        for i, (n, im, mk) in enumerate(imgs):
            x0, y0 = i * cw, r * ch
            if row == 'sil': sheet.paste((236, 230, 220, 255), (x0, y0, x0 + cw, y0 + ch))
            else: sheet.paste(bg.crop((300 + i * 160, 1080 - ch - 40, 300 + i * 160 + cw, 1080 - 40)), (x0, y0))
            src = im if row == 'art' else sil(im) if row == 'sil' else temper(im, mk, 0.55)
            big = src.resize((im.size[0] * K, im.size[1] * K), Image.NEAREST)
            sheet.alpha_composite(big, (x0 + (cw - big.size[0]) // 2, y0 + 30))
            g.rectangle((x0, y0, x0 + cw, y0 + 22), fill=(16, 12, 22, 255)); g.text((x0 + 6, y0 + 5), (n.upper() + '  ' + row), fill=COL.get(n.split('-')[0], '#fff'))
    sheet.convert('RGB').save(out); print('wrote', out, sheet.size)

if __name__ == '__main__':
    if '--variants' in sys.argv: build(['mythical', 'mythical-ivory', 'mythical-b', 'calamity', 'calamity-b'], os.path.join(HERE, 'variants.png'))
    else: build(NAMES, os.path.join(HERE, 'sheet.png'))

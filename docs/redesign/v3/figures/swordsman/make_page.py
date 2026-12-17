#!/usr/bin/env python3
# swordsman/make_page.py: builds the progress page (page/) from the latest outputs: pictures, the model files for the live view, and the numbers.
#   python3 swordsman/make_page.py        (run from figures/; needs stage 6 and stage 7 done for hero and small)
import os, sys, json, shutil, glob
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, 'work'); G = os.path.join(HERE, 'game'); P = os.path.join(HERE, 'page'); Q = os.path.join(HERE, 'qa')
sys.path.insert(0, os.path.join(HERE, '..', 'kit')); import compare
BG = (42, 53, 80)


def flat(p, bg=BG, size=None, box=None):
    im = Image.open(p).convert('RGBA') if isinstance(p, str) else p.convert('RGBA')
    if box: im = im.crop(box)
    b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im); im = b.convert('RGB')
    return im.resize(size, Image.LANCZOS) if size else im


def row(ims, gap=14, bg=BG):
    h = max(i.height for i in ims); out = Image.new('RGB', (sum(i.width for i in ims) + gap * (len(ims) - 1), h), bg); x = 0
    for i in ims: out.paste(i, (x, h - i.height)); x += i.width + gap
    return out


os.makedirs(os.path.join(P, 'model'), exist_ok=True)
# pictures
v1 = flat(Image.open(os.path.join(Q, 'v1_idle_cabin_16.png')).crop((0, 0, 256, 384)), size=(384, 576)); v2 = flat(os.path.join(W, 'idle_cabin', 'f00.png')); box = (90, 150, 300, 360)
row([v1.crop(box).resize((630, 630), Image.LANCZOS), v2.crop(box).resize((630, 630), Image.LANCZOS)], gap=20).save(os.path.join(P, 'fix.jpg'), quality=88)
row([flat(os.path.join(W, 's5_%s.png' % v), size=(480, 720)) for v in ('front', 'q34', 'back')], gap=0).save(os.path.join(P, 'turn.jpg'), quality=88)
row([flat(os.path.join(W, 'idle_cabin', 'f00.png')), flat(os.path.join(W, 'game_hero', 'cabin_f00.png')), Image.new('RGB', (10, 576), BG), flat(os.path.join(W, 'idle_studio', 'f00.png')), flat(os.path.join(W, 'game_hero', 'studio_f00.png'))], gap=0).save(os.path.join(P, 'match.jpg'), quality=90)
row([Image.open(os.path.join(Q, 'v1_game_atlas.jpg')).convert('RGB').resize((640, 640), Image.LANCZOS), Image.open(os.path.join(G, 'swordsman_hero_cabin.png')).convert('RGB').resize((640, 640), Image.LANCZOS)], gap=16, bg=(0, 0, 0)).save(os.path.join(P, 'atlas.jpg'), quality=86)
flat(os.path.join(W, 'game_hero', 'cabin_f00.png')).save(os.path.join(P, 'still_model.jpg'), quality=88)
cabin = Image.open(os.path.join(Q, 'crewsw_cabin.jpg')); cabin.resize((1280, 776), Image.LANCZOS).save(os.path.join(P, 'cabin.jpg'), quality=86)
groups = []
for tall in (236, 158):      # the crew page's two sizes; the figure fills about 0.93 of a frame's height
    fh = int(round(tall / 0.93)); fw = int(round(fh * 2 / 3))
    groups.append(row([flat(os.path.join(W, d, f), bg=(26, 22, 34), size=(fw, fh)) for d, f in (('idle_cabin', 'f00.png'), ('game_hero', 'cabin_f00.png'), ('game_small', 'cabin_f00.png'))], gap=6, bg=(26, 22, 34)))
row(groups, gap=40, bg=(26, 22, 34)).save(os.path.join(P, 'sizes.png'))
shutil.copy(os.path.join(HERE, 'swordsman_idle_cabin.png'), os.path.join(P, 'idle_cabin.png'))
# the model files for the live view
for size in ('hero', 'small'):
    assert os.path.exists(os.path.join(P, 'model', 'swordsman_%s.json' % size)), 'run kit/webmodel.py for %s first (see the README)' % size
    for t in ('cabin', 'studio', 'neutral', 'cabin_blink'): shutil.copy(os.path.join(G, 'swordsman_%s_%s.png' % (size, t)), os.path.join(P, 'model', '%s_%s.png' % (size, t)))
# the numbers
R = {s: json.load(open(os.path.join(G, 'report_%s.json' % s))) for s in ('hero', 'small')}; PF = {s: json.load(open(os.path.join(G, 'swordsman_%s_preflight.json' % s))) for s in ('hero', 'small')}
M = {}
for s in ('hero', 'small'):
    rows = compare.main(os.path.join(W, 'idle_cabin'), os.path.join(W, 'game_' + s), 'cabin'); M[s] = (sum(r[1] for r in rows) / len(rows), sum(r[2] for r in rows) / len(rows))
pre = lambda s: '%d of %d pass' % (sum(1 for r in PF[s]['rules'] if r['ok']), len(PF[s]['rules']))
tok = {'HERO_TRI': '{:,}'.format(R['hero']['triangles']), 'SMALL_TRI': '{:,}'.format(R['small']['triangles']), 'HERO_IOU': '%.1f%%' % (M['hero'][0] * 100), 'SMALL_IOU': '%.1f%%' % (M['small'][0] * 100),
       'HERO_DIFF': '%.1f%%' % (M['hero'][1] / 2.55), 'SMALL_DIFF': '%.1f%%' % (M['small'][1] / 2.55), 'SMALL_PRE': pre('small'), 'HERO_PRE': pre('hero'), 'ISLANDS': str(R['hero']['texture_islands'])}
html = open(os.path.join(P, 'index.src.html')).read()
for k, v in tok.items(): html = html.replace('%%' + k + '%%', v)
assert '%%' not in html, 'a number is missing'
open(os.path.join(P, 'index.html'), 'w').write(html); print('page built', tok, 'bytes', sum(os.path.getsize(f) for f in glob.glob(os.path.join(P, '**', '*'), recursive=True) if os.path.isfile(f)))

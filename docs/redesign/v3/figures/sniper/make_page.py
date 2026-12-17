#!/usr/bin/env python3
# sniper/make_page.py: builds his progress page (page/) from the latest outputs. Run from figures/ after stages 6 and 7 (hero and small), pre-flight and webmodel.
import os, sys, json, shutil, glob
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(HERE, 'work'); G = os.path.join(HERE, 'game'); P = os.path.join(HERE, 'page'); Q = os.path.join(HERE, 'qa'); SW = os.path.join(HERE, '..', 'swordsman')
sys.path.insert(0, os.path.join(HERE, '..', 'kit')); import compare
BG = (42, 53, 80); DARK = (26, 22, 34)
def flat(p, bg=BG, size=None):
    im = Image.open(p).convert('RGBA'); b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im); im = b.convert('RGB'); return im.resize(size, Image.LANCZOS) if size else im
def row(ims, gap=0, bg=BG):
    h = max(i.height for i in ims); out = Image.new('RGB', (sum(i.width for i in ims) + gap * (len(ims) - 1), h), bg); x = 0
    for i in ims: out.paste(i, (x, h - i.height)); x += i.width + gap
    return out
os.makedirs(os.path.join(P, 'model'), exist_ok=True)
row([flat(os.path.join(W, 's5_%s.png' % v), size=(480, 720)) for v in ('front', 'q34', 'back')]).save(os.path.join(P, 'turn.jpg'), quality=88)
flat(os.path.join(W, 's5_face.png'), size=(640, 640)).save(os.path.join(P, 'face.jpg'), quality=88)
NV = os.path.join(HERE, '..', 'navigator')
row([flat(os.path.join(SW, 'work', 'idle_cabin', 'f00.png'), bg=DARK), flat(os.path.join(NV, 'work', 'idle_cabin', 'f00.png'), bg=DARK), flat(os.path.join(W, 'idle_cabin', 'f00.png'), bg=DARK)], bg=DARK).save(os.path.join(P, 'three.jpg'), quality=90)
row([flat(os.path.join(W, 'idle_cabin', 'f00.png')), flat(os.path.join(W, 'game_hero', 'cabin_f00.png')), Image.new('RGB', (10, 576), BG), flat(os.path.join(W, 'idle_studio', 'f00.png')), flat(os.path.join(W, 'game_hero', 'studio_f00.png'))]).save(os.path.join(P, 'match.jpg'), quality=90)
flat(os.path.join(W, 'game_hero', 'cabin_f00.png')).save(os.path.join(P, 'still_model.jpg'), quality=88)
shutil.copy(os.path.join(Q, 'cabin.jpg'), os.path.join(P, 'cabin.jpg'))
shutil.copy(os.path.join(HERE, 'sniper_idle_cabin.png'), os.path.join(P, 'idle_cabin.png'))
for size in ('hero', 'small'):
    assert os.path.exists(os.path.join(P, 'model', 'sniper_%s.json' % size)), 'run kit/webmodel.py for %s first' % size
    for t in ('cabin', 'studio', 'neutral', 'cabin_blink'): shutil.copy(os.path.join(G, 'sniper_%s_%s.png' % (size, t)), os.path.join(P, 'model', '%s_%s.png' % (size, t)))
R = {s: json.load(open(os.path.join(G, 'report_%s.json' % s))) for s in ('hero', 'small')}; PF = {s: json.load(open(os.path.join(G, 'sniper_%s_preflight.json' % s))) for s in ('hero', 'small')}; M = {}
for s in ('hero', 'small'):
    rows = compare.main(os.path.join(W, 'idle_cabin'), os.path.join(W, 'game_' + s), 'cabin'); M[s] = (sum(r[1] for r in rows) / len(rows), sum(r[2] for r in rows) / len(rows))
pre = lambda s: '%d of %d pass' % (sum(1 for r in PF[s]['rules'] if r['ok']), len(PF[s]['rules']))
tok = {'HERO_TRI': '{:,}'.format(R['hero']['triangles']), 'SMALL_TRI': '{:,}'.format(R['small']['triangles']), 'HERO_IOU': '%.1f%%' % (M['hero'][0] * 100), 'SMALL_IOU': '%.1f%%' % (M['small'][0] * 100),
       'HERO_DIFF': '%.1f%%' % (M['hero'][1] / 2.55), 'SMALL_DIFF': '%.1f%%' % (M['small'][1] / 2.55), 'SMALL_PRE': pre('small'), 'HERO_PRE': pre('hero'), 'BONES': str(R['hero']['bones']), 'FULL_TRI': open(os.path.join(W, 'full_tris.txt')).read().strip()}
tok['FAULTS'] = open(os.path.join(HERE, 'faults.html')).read().rstrip()
import re
vj = os.path.join(P, 'viewer.js'); vs = open(vj).read(); vs = re.sub(r'new THREE\.Vector3\([-0-9.]+, 0\.93, 0\)', 'new THREE.Vector3(%.4f, 0.93, 0)' % R['hero']['stage_x'], vs); open(vj, 'w').write(vs)      # the live view looks from where the sprites were rendered
html = open(os.path.join(P, 'index.src.html')).read()
for k, v in tok.items(): html = html.replace('%%' + k + '%%', v)
assert '%%' not in html, 'a number is missing'
open(os.path.join(P, 'index.html'), 'w').write(html); print('page built', tok)

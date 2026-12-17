# Judge's comparison sheets. Reads evidence/<design>/*.png (1 art px each) and composes same-scale sheets. Reference sprites: comparison only.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); EV = os.path.join(H, 'evidence'); REF = '/home/user/Ny mappe/docs/research/apl-art/'
D = ['paperdoll', 'rig', 'maker', 'threed']
BG = (58, 66, 92); BG2 = (38, 44, 64); INK = (240, 236, 220)
try: FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
except Exception: FONT = FS = ImageFont.load_default()
meta = {d: json.load(open(os.path.join(EV, d, 'meta.json'))) for d in D}
def load(d, n):
    p = os.path.join(EV, d, n + '.png'); return Image.open(p).convert('RGBA') if os.path.exists(p) else None
def crop(im, pad=1, ground=None):
    bb = im.getbbox()
    if not bb: return im, 0
    l, t, r, b = bb
    if ground is not None: b = max(b, ground + 1)
    l = max(0, l - pad); t = max(0, t - pad); r = min(im.width, r + pad); b = min(im.height, b + pad)
    return im.crop((l, t, r, b)), (ground - t if ground is not None else b - t)
def up(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
def ref(name, k, artpx=7.0):
    im = Image.open(REF + name).convert('RGBA'); s = k / artpx
    return im.resize((round(im.width * s), round(im.height * s)), Image.BICUBIC)
def figh(im):  # height of the solid figure in art px (alpha > 200), bbox
    a = im.split()[3].point(lambda v: 255 if v > 200 else 0); bb = a.getbbox(); return (bb[3] - bb[1]) if bb else 0
def sheet(cells, path, title, cols=None, pad=24, bg=BG, valign='bottom', note=None):
    # cells: list of rows; each row = list of (image, label) ; images bottom aligned per row
    rows = cells; W = 0; Ht = 60
    rh = []
    for r in rows:
        w = sum(c[0].width + pad for c in r) + pad; W = max(W, w); h = max(c[0].height for c in r) + 34 + pad; rh.append(h); Ht += h
    if note: Ht += 26 * len(note)
    out = Image.new('RGB', (W, Ht), bg); dr = ImageDraw.Draw(out); dr.text((pad, 14), title, font=FONT, fill=INK)
    y = 60
    for r, h in zip(rows, rh):
        x = pad; dr.rectangle((0, y, W, y + h - 6), fill=BG2 if rows.index(r) % 2 else bg)
        for im, lab in r:
            iy = y + (h - 34 - pad) - im.height + pad // 2
            out.paste(im, (x, iy), im); dr.text((x, y + h - 34), lab, font=FS, fill=INK); x += im.width + pad
        y += h
    if note:
        for i, n in enumerate(note): dr.text((pad, y + 26 * i), n, font=FS, fill=INK)
    out.save(path); print(path, out.size)
gy = 190
info = {}
# ---- cmp_hero: 8x
row = []
for d in D:
    im = load(d, 'hero'); info[d] = {'hero_h': figh(im)}; c, _ = crop(im, 2, gy); row.append((up(c, 8), '%s  starter, %d art px tall, 8x' % (d, info[d]['hero_h'])))
row.append((ref('gg-heroes/bald.webp', 8), 'REFERENCE A (comparison only) ~60 art px, 8x')); row.append((ref('gg-heroes/archer.webp', 8), 'REFERENCE B (comparison only)'))
sheet([row], os.path.join(H, 'cmp_hero.png'), 'cmp_hero: the starter hero of each design, same art-pixel scale (8 screen px per art px), judge capture from the engines')
# ---- cmp_legendary: 6x would lose detail; 8x asked
r1 = []; r2 = []
for d in D:
    c, _ = crop(load(d, 'best'), 2, gy); r1.append((up(c, 8), '%s  highest rarity in every slot' % d))
    c, _ = crop(load(d, 'leg'), 2, gy); r2.append((up(c, 8), '%s  legendary in every slot' % d))
r1.append((ref('gg-heroes/bald-evo.webp', 8, 4.0), 'REFERENCE A awakened (~4 file px per art px)')); r2.append((ref('gg-heroes/archer-evo.webp', 8, 4.0), 'REFERENCE B awakened'))
sheet([r1, r2], os.path.join(H, 'cmp_legendary.png'), 'cmp_legendary: best outfit at 8x. Row 1 = top rarity per slot (mythical). Row 2 = legendary per slot.')
# ---- cmp_attack: 6x, every frame (10 per second)
rows = []
for d in D:
    n = meta[d]['attackLen']; fr = [load(d, 'atk_%d' % i) for i in range(n)]
    l = min(f.getbbox()[0] for f in fr); t = min(f.getbbox()[1] for f in fr); r = max(f.getbbox()[2] for f in fr); b = max(max(f.getbbox()[3] for f in fr), gy + 1)
    rows.append([(up(f.crop((l, t, r, b)), 6), '%s f%d' % (d, i) if i else '%s  attack, %d frames, f0' % (d, n)) for i, f in enumerate(fr)])
sheet(rows, os.path.join(H, 'cmp_attack.png'), 'cmp_attack: starter hero attack, EVERY frame at 6x (each engine stepped one tick at a time)')
rows = []
for d in D:
    n = meta[d]['attackLenBest']; fr = [load(d, 'atkbest_%d' % i) for i in range(n)]
    l = min(f.getbbox()[0] for f in fr); t = min(f.getbbox()[1] for f in fr); r = max(f.getbbox()[2] for f in fr); b = max(max(f.getbbox()[3] for f in fr), gy + 1)
    rows.append([(up(f.crop((l, t, r, b)), 4), '%s f%d' % (d, i)) for i, f in enumerate(fr)])
sheet(rows, os.path.join(H, 'evidence', 'attack_best_outfit.png'), 'attack in the top-rarity outfit, every frame at 4x (does the gear follow, does the wind-up still read?)')
for who in ['boss', 'grunt']:
    rows = []
    for d in D:
        n = meta[d]['foes'].get(who, 0); fr = [load(d, 'foeatk_%s_%d' % (who, i)) for i in range(n)]; fr = [f for f in fr if f is not None and f.getbbox()]
        if not fr: continue
        l = min(f.getbbox()[0] for f in fr); t = min(f.getbbox()[1] for f in fr); r = max(f.getbbox()[2] for f in fr); b = max(f.getbbox()[3] for f in fr)
        rows.append([(up(f.crop((l, t, r, b)), 3 if who == 'boss' else 5), '%s f%d' % (d, i)) for i, f in enumerate(fr)])
    sheet(rows, os.path.join(H, 'evidence', 'attack_%s.png' % who), '%s attack, every frame (the wind-up the player must read)' % who)
# ---- cmp_foes: 4x, hero beside three enemies and the boss
rows = []
for d in D:
    hero = load(d, 'hero'); hc, _ = crop(hero, 1, gy); hh = info[d]['hero_h']; r = [(up(hc, 4), '%s hero %d px' % (d, hh))]
    for k, lab in [('grunt', 'grunt'), ('brute', 'brute'), ('fish', 'sea-born'), ('beast', 'beast'), ('boss', 'boss'), ('boss2', 'boss phase 2'), ('bossB', '2nd boss')]:
        im = load(d, 'foe_' + k)
        if im is None or not im.getbbox(): continue
        g = meta[d]['g'].get('foe_' + k) or [0, im.height - 1]; fh = figh(im); c, _ = crop(im, 1, g[1]); r.append((up(c, 4), '%s %d px = %.1fx hero' % (lab, fh, fh / hh))); info[d]['foe_' + k] = fh
    rows.append(r)
rows.append([(ref('gg-heroes/bald.webp', 4), 'REFERENCE hero A, 4x'), (ref('gg-heroes/archer.webp', 4), 'REFERENCE hero B, 4x'), (ref('gg-bosses/rb-golem.webp', 4, 4.0), 'REFERENCE boss (pixel size uncertain)')])
sheet(rows, os.path.join(H, 'cmp_foes.png'), 'cmp_foes: hero, three or four enemies, boss phase 1 and 2 at 4x, heights measured on the solid pixels')
# ---- cmp_outfits: 12 random outfits (same seeded dice per design) at 3x
rows = []
for d in D:
    r = []
    for i in range(12):
        c, _ = crop(load(d, 'outfit_%d' % i), 1, gy); r.append((up(c, 3), '%d' % (i + 1)))
    rows.append(r)
    rows[-1][0] = (rows[-1][0][0], d + ' 1')
sheet(rows, os.path.join(H, 'cmp_outfits.png'), 'cmp_outfits: 12 random outfits per design (judge dice, seed 20261214; aura on about a third), 3x', pad=10)
# ---- cmp_small: the list / hall figure. native height, and a crowd of 24 at the whole-number scale nearest to 48 screen px
W = 1320; out = Image.new('RGB', (W, 60 + 4 * 330), BG); dr = ImageDraw.Draw(out); dr.text((20, 14), 'cmp_small: the small figure. Left: native x1 x2 x3 x4 with screen heights. Right: 24 in a row on a 1280 stage at the scale nearest 48 px.', font=FS, fill=INK)
y = 60
for d in D:
    src = 'small'; note = ''
    sm = load(d, 'small')
    if sm is None: sm = load(d, 'hero'); src = 'hero'; note = ' (NO small figure in this design: the full figure shown)'
    g = meta[d]['g'].get('small') or [130, gy]
    c, _ = crop(sm, 0, None); h = figh(sm); info[d]['small_h'] = h; info[d]['small_src'] = src
    k = max(1, round(48 / h)); dr.rectangle((0, y, W, y + 324), fill=BG2 if D.index(d) % 2 else BG)
    dr.text((20, y + 6), '%s: small figure %d art px tall%s. Nearest whole scale to 48 px: x%d = %d px' % (d, h, note, k, h * k), font=FS, fill=INK)
    x = 20
    for s in [1, 2, 3, 4]:
        if h * s > 160: continue
        im = up(c, s); out.paste(im, (x, y + 180 - im.height), im); dr.text((x, y + 184), 'x%d=%dpx' % (s, h * s), font=FS, fill=INK); x += max(im.width, 80) + 24
    # crowd: 24 across 1280, a hall floor band
    dr.rectangle((20, y + 214, 1300, y + 310), fill=(96, 74, 52)); dr.rectangle((20, y + 296, 1300, y + 310), fill=(64, 48, 36))
    ims = []
    for i in range(6):
        im = load(d, ('smalloutfit_%d' % i) if src == 'small' else ('outfit_%d' % i))
        if im is not None and im.getbbox(): ims.append(crop(im, 0, None)[0])
    ims = [c, crop(load(d, 'small_best') if src == 'small' else load(d, 'best'), 0, None)[0]] + ims
    for i in range(24):
        im = up(ims[i % len(ims)], k); cx = 20 + 26 + i * 53; out.paste(im, (cx - im.width // 2, y + 298 - im.height), im)
    y += 330
out.save(os.path.join(H, 'cmp_small.png')); print('cmp_small', out.size)
json.dump(info, open(os.path.join(EV, 'measure.json'), 'w'), indent=1); print(json.dumps(info))

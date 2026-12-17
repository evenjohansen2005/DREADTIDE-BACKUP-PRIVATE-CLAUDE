# REVEAL KIT ART, ARTIST A: CHEST SEALS (brief 138). Opus 5.5, 2026-12-16.
# Chains wrapped across a chest's front, each locked by a wax seal with the skull mark. 4 qualities:
# iron wax (REGULAR), gold wax (GOLD/DIAMOND), gem seal (RUBY/DEEP-SEA), kraken-beak seal (KRAKEN'S).
# Per seal: idle, "next" glow (2), strain/crack (3), SNAP (4: wax shatters, chain whips loose), DOUBLE! explosion (5),
# plus chain strips, falling chain pieces and the DOUBLE! word. Same canvas + outline rules as ../busts/make.py.
# usage: python3 make.py -> seal_<q>.png, double_<q>.png, chains.png, chain_pieces.png, double_word.png, manifest.json, preview.png, preview-scene.png
import os, sys, math, json, random, importlib.util
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('bustkit', os.path.join(HERE, '..', 'busts', 'make.py'))
K = importlib.util.module_from_spec(spec); spec.loader.exec_module(K)
Img, render, PAL, ramp, hx, mix, inpoly, OL = K.Img, K.render, K.PAL, K.ramp, K.hx, K.mix, K.inpoly, K.OL
CHEST = os.path.join(HERE, '..', '..', 'chestswarm')

PAL.update({
    'ironwax': ramp('1a1c2a', '343850', '565c78', '828aa6', 'b8c2dc'),
    'goldwax': ramp('6a2410', 'b8561a', 'f09e26', 'ffd448', 'fff6b8'),
    'redwax': ramp('2a0614', '5e0e22', '9a1a30', 'cc3a44', 'f07a6a'),
    'gem': ramp('1a0a4a', '3a1e9a', '6a4ae8', 'a08aff', 'e8e0ff'),
    'silver': ramp('262c46', '56607e', '98a6c4', 'd2dcf0', 'ffffff'),
    'krakwax': ramp('1e0a24', '3e1446', '6a2a6e', '9a4a9a', 'd08ad0'),
    'beak': ramp('1a1018', '3a2a2a', 'cfc8b0', 'ece6d2', 'ffffff'),
    'sucker': ramp('0a3a3a', '0e7a86', '19D3C5', '8ef0e6', 'E8FFF9'),
    'chainI': ramp('14161e', '2c3040', '505870', '8890a8', 'c8d0e0'),
    'chainG': ramp('4a1a08', '8a4a12', 'd8982a', 'ffd448', 'fff6b8'),
    'chainK': ramp('0a1418', '1a3038', '2e5560', '4f8a90', '9ad8d0'),
    'hot': ramp('ffb040', 'ffd870', 'fff2b0', 'ffffff', 'ffffff'),
    'glow': ramp('c8a040', 'ffe080', 'fff6d0', 'ffffff', 'ffffff'),
})

Q = {
    'iron': dict(wax='ironwax', chain='chainI', acc=hx('C8D0DC'), name='IRON WAX (regular chest)'),
    'gold': dict(wax='redwax', chain='chainG', acc=hx('FFD23C'), name='GOLD SEAL (gold / diamond chest): royal red wax, gold rim, gold skull'),
    'gem': dict(wax='silver', chain='chainI', acc=hx('B060FF'), name='GEM SEAL (ruby / deep-sea chest)'),
    'kraken': dict(wax='krakwax', chain='chainK', acc=hx('19D3C5'), name="KRAKEN-BEAK SEAL (kraken's chest)"),
}

FW, FH = 48, 40          # one frame; the seal sits at the centre (24, 20)
CX, CY = 24, 20
SKULL_S = [".KKK.",
           "KsKsK",
           "KsssK",
           ".KsK."]
SKULL = [".KKKKK.",
         "KsssssK",
         "KsKsKsK",
         "KsssssK",
         ".KsKsK.",
         "..KKK.."]


SIZE = {'big': 6.6, 'small': 4.8}
CUR = {'size': 'big'}


def seal(img, q, cx=CX, cy=CY, crack=0, jolt=0, bulge=0):
    """the medallion. crack 0..3 = how far the cracks have run; bulge = the swell before the snap. CUR['size'] = big (13 px) or small (10 px, for 5-6 seal chests)"""
    w = Q[q]['wax']; cx += jolt
    p = img.part('seal')
    small = CUR['size'] == 'small'
    r = SIZE[CUR['size']] + bulge
    if q == 'gem':
        for k in range(8):
            a = k * math.pi / 4 + math.pi / 8
            img.ell(cx + math.cos(a) * (r + .6), cy + math.sin(a) * (r + .6), 1.4, 1.4, 'silver', 1, p)
        img.ell(cx, cy, r, r, 'silver', 0, p)
        img.autoshade(p, d=(1, 1), t=-1, hl=(1, 1), hlt=1)
        g = img.part('gem')
        img.ell(cx, cy, r - 2.2, r - 2.2, 'gem', 0, g)
        img.tpoly([(cx - 5, cy - 1), (cx, cy - 5), (cx + 1, cy - 1), (cx - 1, cy + 1)], 1, {g})
        img.tpoly([(cx + 1, cy + 1), (cx + 5, cy + 1), (cx + 1, cy + 5)], -1, {g})
        img.put(cx - 2, cy - 3, 'gem', 2, g); img.put(cx - 3, cy - 2, 'gem', 2, g); img.put(cx - 2, cy - 2, 'white', 0, g)
        for (x, y) in ((cx - 1, cy), (cx + 1, cy), (cx, cy + 2)): img.put(x, y, 'gem', -2, g)   # the tiny engraved skull: eyes + nose
    else:
        img.ell(cx, cy, r + .6, r, w, 0, p)
        for k in range(7):
            a = k * 2 * math.pi / 7 + .4
            img.ell(cx + math.cos(a) * (r + .2), cy + math.sin(a) * (r - .4), 2, 1.8, w, 0, p)
        img.autoshade(p, d=(1, 1), t=-1, hl=(1, 1), hlt=1)
        ring = [(x, y) for (x, y) in list(img.px) if img.px[(x, y)][2] == p and abs(math.hypot(x + .5 - cx, y + .5 - cy) - (r - 2.2)) < .7]
        for (x, y) in ring: img.px[(x, y)] = (w, -1 if (x - cx) + (y - cy) > 0 else 1, p)
        if q == 'gold':   # a gold rim pressed into red wax: contrast on gold chests
            for (x, y) in ring: img.px[(x, y)] = ('goldwax', 0 if (x - cx) + (y - cy) > 0 else 1, p)
        sk = {'K': (w, -2), 's': ('goldwax', 1) if q == 'gold' else (w, 1)}
        if small: img.grid(cx - 2, cy - 2, SKULL_S, sk, p)
        else: img.grid(cx - 3, cy - 3, SKULL, sk, p); img.put(cx - 2, cy - 2, 'goldwax' if q == 'gold' else w, 2, p)
        if q == 'kraken':
            b = img.part('beak')
            sb = .7 if small else 1
            img.poly([(cx - 4 * sb, cy + 3 * sb), (cx + 4 * sb, cy + 3 * sb), (cx + 3 * sb, cy + 7 * sb), (cx, cy + 10 * sb), (cx - 1, cy + 7 * sb)], 'beak', 0, b)
            img.poly([(cx - 3 * sb, cy + 6 * sb), (cx + 3 * sb, cy + 6 * sb), (cx + 1, cy + 9 * sb), (cx - 1, cy + 9 * sb)], 'beak', -1, b)
            img.put(cx - 2, cy + 4, 'beak', 1, b); img.put(cx - 1, cy + 4, 'beak', 1, b)
            for k in range(6):
                a = k * math.pi / 3 + math.pi / 6
                if 0.4 < a < 2.6: continue
                img.put(cx + round(math.cos(a) * (r + 1.5)), cy + round(math.sin(a) * (r + 1)), 'sucker', 0, 'fx', True)
    if crack:
        paths = [[(cx - 7, cy - 3), (cx - 4, cy - 2), (cx - 2, cy + 1), (cx, cy)],
                 [(cx + 6, cy - 5), (cx + 3, cy - 2), (cx + 1, cy - 1)],
                 [(cx + 2, cy + 7), (cx + 1, cy + 4), (cx + 3, cy + 2), (cx, cy)],
                 [(cx - 3, cy + 6), (cx - 2, cy + 3)],
                 [(cx + 1, cy - 7), (cx, cy - 4), (cx - 1, cy - 2)]]
        if small: paths = [[(cx + (x - cx) * .7, cy + (y - cy) * .7) for (x, y) in pth] for pth in paths]
        for path in paths[:[0, 1, 3, 5][crack]]:
            n = len(path) if crack > 1 else 2
            for (a, b) in zip(path[:n], path[1:n]):
                for (x, y) in K.bres(a, b):
                    if (x, y) in img.px and img.px[(x, y)][2] in (p, 'gem'):
                        img.put(x, y, 'hot', 1 if crack == 3 else 0, 'crack', True)
                        if crack >= 2:
                            for dx, dy in ((1, 0), (0, 1)):
                                qq = img.px.get((x + dx, y + dy))
                                if qq and qq[2] in (p, 'gem'): img.px[(x + dx, y + dy)] = (qq[0], -2, qq[2])
    return p


def chain_links(img, pts, mat, part='chain', fx=False, start=0):
    """links along a polyline: an open oval link (5 px), then a link seen edge-on (3 px)"""
    path = []
    for (a, b) in zip(pts, pts[1:]):
        seg = K.bres(a, b)
        path += seg if not path else seg[1:]
    for i, (x, y) in enumerate(path):
        ph = (i + start) % 8
        if ph < 5:
            if ph in (0, 4): img.put(x, y, mat, 0, part, fx); img.put(x, y - 1, mat, 1, part, fx); img.put(x, y + 1, mat, -1, part, fx)
            else: img.put(x, y - 2, mat, 1 if ph == 1 else 0, part, fx); img.put(x, y + 2, mat, -1, part, fx)
        else:
            img.put(x, y, mat, 1 if ph == 5 else 0, part, fx); img.put(x, y - 1, mat, 0, part, fx)
    return path


def frame(fn, q, light=None):
    img = Img(FW, FH); img.lightline = 0
    fn(img, q)
    return render(img, light)


def f_idle(img, q): seal(img, q)


def f_next(img, q, k=0):
    r = 9 + k
    for a in range(0, 360, 6):
        x = CX + round(math.cos(math.radians(a)) * r); y = CY + round(math.sin(math.radians(a)) * (r - .6))
        img.put(x, y, 'glow', 1 if (a // 6) % 3 else 0, 'fx', True)
    for a in (45, 135, 225, 315):
        x = CX + round(math.cos(math.radians(a)) * (r + 3)); y = CY + round(math.sin(math.radians(a)) * (r + 3))
        n = 2 if k else 1
        for d in range(-n, n + 1): img.put(x + d, y, 'glow', 1, 'fx', True); img.put(x, y + d, 'glow', 1, 'fx', True)
    seal(img, q, bulge=.3 * k)
    if k:
        for (x, y), qq in list(img.px.items()):
            if qq[2] == 'seal' and qq[1] >= 1: img.px[(x, y)] = (qq[0], 2, qq[2])


def f_crack(img, q, k=1):
    seal(img, q, crack=k, jolt=[0, 1, -1, 1][k], bulge=[0, 0, .3, .6][k])
    if k == 3:
        for a in (-30, 40, 150, 215, 300):
            for d in range(9, 13):
                x = CX + 1 + round(math.cos(math.radians(a)) * d); y = CY + round(math.sin(math.radians(a)) * d)
                img.put(x, y, 'hot', 1 if d < 11 else 0, 'fx', True)


def f_snap(img, q, k=0):
    w = Q[q]['wax'] if q != 'gem' else 'gem'; ch = Q[q]['chain']
    rnd = random.Random(7 + k)
    if k == 0:
        img.ell(CX, CY, 8.5, 8, 'white', 0, 'flash')
        chain_links(img, [(CX - 9, CY), (0, CY - 2)], ch, 'chainL'); chain_links(img, [(CX + 9, CY), (47, CY - 2)], ch, 'chainR')
        for a in range(0, 360, 45):
            for d in (11, 12, 13):
                img.put(CX + round(math.cos(math.radians(a)) * d), CY + round(math.sin(math.radians(a)) * d * .85), 'hot', 1, 'fx', True)
        return
    dist = [0, 9, 15, 20][k]; sz = [0, 3, 2, 1][k]
    for i in range(9):
        a = i * 2 * math.pi / 9 + rnd.uniform(-.25, .25)
        x = CX + math.cos(a) * dist * rnd.uniform(.8, 1.15); y = CY + math.sin(a) * dist * .8 * rnd.uniform(.8, 1.15) + (k - 1) * 2 * k
        pts = [(x + math.cos(a + 2.1) * sz, y + math.sin(a + 2.1) * sz), (x + math.cos(a) * (sz + 1.5), y + math.sin(a) * (sz + 1.5)), (x + math.cos(a - 2.1) * sz, y + math.sin(a - 2.1) * sz)]
        if sz >= 2: img.poly(pts, w, rnd.choice((-1, 0, 1)), 'shard%d' % i)
        else: img.put(x, y, w, 0, 'shard%d' % i)
    if k == 1:
        L = [(CX - 4, CY), (CX - 12, CY - 8), (CX - 20, CY - 10), (1, CY - 6)]; R = [(CX + 4, CY), (CX + 12, CY - 9), (CX + 20, CY - 7), (46, CY - 3)]
    elif k == 2:
        L = [(1, CY - 2), (CX - 16, CY - 4), (CX - 10, CY + 2), (CX - 8, CY + 9)]; R = [(46, CY - 1), (CX + 16, CY - 3), (CX + 11, CY + 3), (CX + 9, CY + 10)]
    else:
        L = [(1, CY), (CX - 16, CY + 2), (CX - 14, CY + 10), (CX - 14, CY + 18)]; R = [(46, CY), (CX + 16, CY + 2), (CX + 14, CY + 10), (CX + 14, CY + 18)]
    chain_links(img, L, ch, 'chainL'); chain_links(img, R, ch, 'chainR', start=3)
    if k == 1:
        for a in range(0, 360, 30):
            d = 6 + (a // 30) % 2 * 2
            img.put(CX + round(math.cos(math.radians(a)) * d), CY + round(math.sin(math.radians(a)) * d), 'hot', 0, 'fx', True)
    if k == 3:
        for i in range(5): img.put(CX - 6 + i * 3, CY + 4 + (i % 2) * 3, 'glow', 0, 'fx', True)


DW, DH = 64, 64


def outline_alpha(im, n=1, diag=False):
    P = im.load(); wd, ht = im.size
    nb = ((1, 0), (-1, 0), (0, 1), (0, -1)) + (((1, 1), (-1, 1), (1, -1), (-1, -1)) if diag else ())
    for _ in range(n):
        A = im.split()[3].load(); add = []
        for y in range(ht):
            for x in range(wd):
                if A[x, y] == 0 and any(0 <= x + dx < wd and 0 <= y + dy < ht and A[x + dx, y + dy] for dx, dy in nb): add.append((x, y))
        for (x, y) in add: P[x, y] = OL + (255,)


def double_frames(q):
    acc = Q[q]['acc']; out = []
    w = Q[q]['wax'] if q != 'gem' else 'gem'
    for k in range(5):
        im = Image.new('RGBA', (DW, DH), (0, 0, 0, 0)); P = im.load(); c = (DW // 2, DH // 2)
        def put(x, y, col):
            if 0 <= x < DW and 0 <= y < DH: P[x, y] = col + (255,)
        if k == 0:
            sub = frame(lambda img, qq: seal(img, qq, bulge=1.4, crack=3), q)
            im.alpha_composite(sub, (c[0] - CX, c[1] - CY))
            for r, col in ((14, (255, 255, 255)), (18, acc)):
                for a in range(0, 360, 3): put(c[0] + round(math.cos(math.radians(a)) * r), c[1] + round(math.sin(math.radians(a)) * r), col)
        else:
            sp = [0, 30, 28, 22, 12][k]; rings = [0, (10, 16), (18, 25), (25, 31), (30, 34)][k]
            for i in range(16):
                a = i * math.pi / 8 + (.1 if k % 2 else 0)
                L = sp if i % 2 == 0 else sp * .55
                wd = 3 if k < 3 else 2
                for d in range(int(L)):
                    t = d / max(1, L); ww = max(0, int(round(wd * (1 - t))))
                    if k >= 3 and d < L * .4: continue
                    for o in range(-ww, ww + 1):
                        x = c[0] + round(math.cos(a) * d - math.sin(a) * o * .5); y = c[1] + round(math.sin(a) * d + math.cos(a) * o * .5)
                        put(x, y, (255, 255, 255) if (i % 2 or d < L * .35) else acc)
            for j, r in enumerate(rings):
                col = (255, 255, 255) if j == 0 else acc
                for a in range(0, 360, 2):
                    if k == 4 and (a // 10) % 2: continue
                    put(c[0] + round(math.cos(math.radians(a)) * r), c[1] + round(math.sin(math.radians(a)) * r * .9), col)
            if k <= 2:
                for r in range(0, [0, 7, 4][k]):
                    for a in range(0, 360, 4): put(c[0] + round(math.cos(math.radians(a)) * r), c[1] + round(math.sin(math.radians(a)) * r), (255, 255, 255))
            rnd = random.Random(k)
            for i in range(12):
                a = i * 2 * math.pi / 12 + rnd.uniform(-.2, .2); d = [0, 12, 20, 26, 30][k] * rnd.uniform(.85, 1.1)
                x = c[0] + round(math.cos(a) * d); y = c[1] + round(math.sin(a) * d) + k
                col = PAL[w][rnd.choice((-1, 0, 1))]; s = 2 if k < 3 else 1
                for dx in range(s):
                    for dy in range(s): put(x + dx, y + dy, col)
        outline_alpha(im)
        out.append(im)
    return out


FONT = {
    'D': ["1111..", "11.11.", "11..11", "11..11", "11..11", "11.11.", "1111.."],
    'O': [".111.", "11.11", "11.11", "11.11", "11.11", "11.11", ".111."],
    'U': ["11.11", "11.11", "11.11", "11.11", "11.11", "11.11", ".111."],
    'B': ["1111.", "11.11", "11.11", "1111.", "11.11", "11.11", "1111."],
    'L': ["11...", "11...", "11...", "11...", "11...", "11...", "11111"],
    'E': ["11111", "11...", "11...", "1111.", "11...", "11...", "11111"],
    '!': ["11", "11", "11", "11", "11", "..", "11"],
}


def double_word(acc=hx('FFD23C')):
    text = 'DOUBLE!'; sc = 2; gap = 1
    wd = sum((len(FONT[ch][0]) + gap) * sc for ch in text) + 12; ht = 7 * sc + 8
    im = Image.new('RGBA', (wd, ht), (0, 0, 0, 0)); P = im.load(); x0 = 3
    for ch in text:
        g = FONT[ch]
        for y, row in enumerate(g):
            for x, v in enumerate(row):
                if v != '1': continue
                for dx in range(sc):
                    for dy in range(sc):
                        yy = 4 + y * sc + dy; xx = x0 + x * sc + dx - (yy // 4) + 4
                        col = (255, 255, 255) if yy < 4 + 3 * sc else (acc if yy < 4 + 5 * sc else mix(acc, (200, 90, 20), .5))
                        P[xx, yy] = col + (255,)
        x0 += (len(g[0]) + gap) * sc
    outline_alpha(im, 2, True)
    return im


def chain_strip(q, length=80):
    img = Img(length + 2, 9); chain_links(img, [(1, 4), (length, 4)], Q[q]['chain'], 'chain')
    return render(img)


def chain_piece(q, n):
    img = Img(20, 14)
    pts = {0: [(8, 7), (12, 7)], 1: [(4, 6), (14, 8)], 2: [(2, 4), (9, 8), (17, 10)], 3: [(6, 3), (8, 11)]}[n]
    chain_links(img, pts, Q[q]['chain'], 'chain', start=n)
    return render(img)


ROWS = [('idle', [lambda img, q: f_idle(img, q)]),
        ('next', [lambda img, q: f_next(img, q, 0), lambda img, q: f_next(img, q, 1)]),
        ('crack', [lambda img, q, k=k: f_crack(img, q, k) for k in (1, 2, 3)]),
        ('snap', [lambda img, q, k=k: f_snap(img, q, k) for k in range(4)])]
NOTES = {'idle': 'the seal at rest (sits ON the chain strip; anchor = seal centre)',
         'next': 'the NEXT seal: a pulsing glow ring + glints (2 frames, 6 fps). No words, no numbers.',
         'crack': 'the 300 ms strain after a tap: cracks of light, a 1-px jolt, the seal swells (3 frames, ~10 fps)',
         'snap': 'SNAP: white flash, the wax shatters, the chain ends whip up then hang loose (4 frames, 12 fps); hide the chain strip under the seal from frame 0'}


def big(im, k=3, bg=(24, 26, 40)):
    b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im)
    return b.resize((im.width * k, im.height * k), Image.NEAREST)


def place_on_chest(chest, q, n, states=None, yfrac=.74):
    """a chest with n seals on a chain across its front; states: {seal index: frame image}"""
    cw, chh = chest.size; pad = 26
    sc = Image.new('RGBA', (cw + pad * 2, chh + pad * 2), (0, 0, 0, 0)); sc.alpha_composite(chest, (pad, pad))
    y = pad + int(chh * yfrac)
    sc.alpha_composite(chain_strip(q, cw + 2), (pad - 2, y - 4))
    CUR['size'] = 'small' if n >= 5 else 'big'
    idle = frame(f_idle, q)
    CUR['size'] = 'big'
    for i in range(n):
        x = pad + int(cw * (i + 1) / (n + 1))
        sc.alpha_composite((states or {}).get(i, idle), (x - CX, y - CY))
    return sc


def main():
    manifest = []; sheets = {}
    for q in Q:
        im = Image.new('RGBA', (FW * 4, FH * 8), (0, 0, 0, 0)); fr_all = {}
        for si, size in enumerate(('big', 'small')):
            CUR['size'] = size
            for r, (nm, fns) in enumerate(ROWS):
                frs = [frame(f, q) for f in fns]
                for c, fr in enumerate(frs): im.paste(fr, (c * FW, (si * 4 + r) * FH))
                if size == 'big': fr_all[nm] = frs
                else: fr_all[nm + '_small'] = frs
                manifest.append({'name': 'seal_%s_%s%s' % (q, nm, '' if size == 'big' else '_small'), 'file': 'seal_%s.png' % q, 'frameW': FW, 'frameH': FH, 'frames': len(frs), 'row': si * 4 + r, 'col': 0,
                                 'anchor': [CX, CY], 'fps': {'idle': 0, 'next': 6, 'crack': 10, 'snap': 12}[nm],
                                 'note': Q[q]['name'] + (' [SMALL, 10 px: for chests with 5-6 seals]' if size == 'small' else ' [13 px: 3-4 seals]') + ': ' + NOTES[nm]})
        CUR['size'] = 'big'
        im.save(os.path.join(HERE, 'seal_%s.png' % q))
        dfr = double_frames(q)
        dim = Image.new('RGBA', (DW * 5, DH), (0, 0, 0, 0))
        for c, fr in enumerate(dfr): dim.paste(fr, (c * DW, 0))
        dim.save(os.path.join(HERE, 'double_%s.png' % q))
        manifest.append({'name': 'seal_%s_double' % q, 'file': 'double_%s.png' % q, 'frameW': DW, 'frameH': DH, 'frames': 5, 'row': 0, 'col': 0, 'anchor': [DW // 2, DH // 2], 'fps': 14,
                         'note': Q[q]['name'] + ': the DOUBLE break (+2 tiers): the seal swells inside two rings, then a two-tone starburst with two rings racing out. Pair with double_word.'})
        sheets[q] = (fr_all, dfr)
    cs = Image.new('RGBA', (82, 9 * 4), (0, 0, 0, 0)); cp = Image.new('RGBA', (20 * 4, 14 * 4), (0, 0, 0, 0))
    for r, q in enumerate(Q):
        cs.paste(chain_strip(q), (0, r * 9))
        for n in range(4): cp.paste(chain_piece(q, n), (n * 20, r * 14))
        manifest.append({'name': 'chain_%s' % q, 'file': 'chains.png', 'frameW': 82, 'frameH': 9, 'frames': 1, 'row': r, 'col': 0, 'anchor': [1, 4], 'fps': 0,
                         'note': 'the chain across the chest front (80 px; links repeat every 8 px: crop or tile it); seals sit on it'})
        manifest.append({'name': 'chain_pieces_%s' % q, 'file': 'chain_pieces.png', 'frameW': 20, 'frameH': 14, 'frames': 4, 'row': r, 'col': 0, 'anchor': [10, 7], 'fps': 0,
                         'note': 'falling chain bits (4 shapes, not an animation): drop them with gravity when the last seal breaks'})
    cs.save(os.path.join(HERE, 'chains.png')); cp.save(os.path.join(HERE, 'chain_pieces.png'))
    dw = double_word(); dw.save(os.path.join(HERE, 'double_word.png'))
    manifest.append({'name': 'double_word', 'file': 'double_word.png', 'frameW': dw.width, 'frameH': dw.height, 'frames': 1, 'row': 0, 'col': 0, 'anchor': [dw.width // 2, dw.height // 2], 'fps': 0,
                     'note': 'the DOUBLE! stamp (gold): slam it in over the double burst, whole-px shake'})
    json.dump(manifest, open(os.path.join(HERE, 'manifest.json'), 'w'), indent=1)
    preview(sheets, dw); preview_scene()
    print('seals ok', len(manifest))


def preview(sheets, dw):
    k = 3; pad = 16; F = K.font
    im = Image.new('RGBA', (1560, 3600), (20, 22, 34, 255)); d = ImageDraw.Draw(im)
    d.text((pad, 12), 'REVEAL KIT ART A: SEALS at 3x (frame 48x40, anchor = seal centre)', fill=(255, 210, 60), font=F(22))
    y = 50
    for q in Q:
        fr_all, dfr = sheets[q]
        d.text((pad, y), Q[q]['name'], fill=(255, 255, 255), font=F(20)); y += 28
        x = pad
        for nm in [r_[0] for r_ in ROWS] + [r_[0] + '_small' for r_ in ROWS]:
            for i, fr in enumerate(fr_all[nm]):
                im.alpha_composite(big(fr, k), (x, y + 18)); d.text((x, y), '%s %d' % (nm, i), fill=(190, 200, 220), font=F(13)); x += FW * k + 4
                if x > 1560 - FW * k: x = pad; y += FH * k + 24
        y += FH * k + 26; x = pad
        for i, fr in enumerate(dfr):
            im.alpha_composite(big(fr, 2), (x, y + 18)); d.text((x, y), 'double %d (2x)' % i, fill=(190, 200, 220), font=F(13)); x += DW * 2 + 6
        y += DH * 2 + 30
    im.alpha_composite(big(dw, 3), (pad, y)); d.text((pad + dw.width * 3 + 20, y + 10), 'double_word (3x)', fill=(190, 200, 220), font=F(16)); y += dw.height * 3 + 20
    ch = Image.open(os.path.join(HERE, 'chains.png')); im.alpha_composite(big(ch, 3), (pad, y)); d.text((pad + 260, y + 10), 'chains: iron, gold, gem, kraken (3x)', fill=(190, 200, 220), font=F(16))
    cp = Image.open(os.path.join(HERE, 'chain_pieces.png')); im.alpha_composite(big(cp, 3), (pad + 700, y)); d.text((pad + 960, y + 10), 'chain pieces', fill=(190, 200, 220), font=F(16))
    y += 130
    d.text((pad, y), 'ON THE CHESTS at 3x: r2a c1, 3 iron seals | r2a c1, 4 gold seals (one NEXT, one cracking) | r2d c1, 6 kraken seals (one snapping)', fill=(255, 255, 255), font=F(16)); y += 26
    c1 = Image.open(os.path.join(CHEST, 'r2a', 'c1-closed.png')).convert('RGBA'); c2 = Image.open(os.path.join(CHEST, 'r2d', 'c1-closed.png')).convert('RGBA')
    a = place_on_chest(c1, 'iron', 3)
    b = place_on_chest(c1, 'gold', 4, {0: frame(lambda i, q: f_next(i, q, 1), 'gold'), 1: frame(lambda i, q: f_crack(i, q, 2), 'gold')})
    CUR['size'] = 'small'; st = {2: frame(lambda i, q: f_snap(i, q, 1), 'kraken'), 4: frame(lambda i, q: f_next(i, q, 1), 'kraken')}; CUR['size'] = 'big'
    c = place_on_chest(c2, 'kraken', 6, st)
    x = pad
    for s in (a, b, c): im.alpha_composite(big(s, 3, (40, 44, 64)), (x, y)); x += s.width * 3 + 12
    y += max(a.height, c.height) * 3 + 20
    im.crop((0, 0, 1560, y)).save(os.path.join(HERE, 'preview.png'))


def preview_scene():
    base = os.path.join(HERE, '..', '..', 'chest')
    sc = Image.new('RGBA', (640, 360), (0, 0, 0, 255))
    for l in ('deck-sky.png', 'deck-ship.png', 'deck-deck.png', 'deck-us.png'):
        p = os.path.join(base, l)
        if os.path.exists(p): sc.alpha_composite(Image.open(p).convert('RGBA'))
    c1 = Image.open(os.path.join(CHEST, 'r2a', 'c1-closed.png')).convert('RGBA'); c2 = Image.open(os.path.join(CHEST, 'r2d', 'c1-closed.png')).convert('RGBA')
    a = place_on_chest(c1, 'gold', 4, {1: frame(lambda i, q: f_next(i, q, 1), 'gold')})
    CUR['size'] = 'small'; st = {0: frame(lambda i, q: f_snap(i, q, 2), 'kraken'), 2: frame(lambda i, q: f_crack(i, q, 3), 'kraken')}; CUR['size'] = 'big'
    b = place_on_chest(c2, 'kraken', 6, st)
    sc.alpha_composite(a, (190 - a.width // 2, 300 - a.height + 26))
    sc.alpha_composite(b, (420 - b.width // 2, 300 - b.height + 26))
    sc.alpha_composite(double_frames('gem')[2], (560 - 32, 250 - 32))
    dw = double_word(); sc.alpha_composite(dw, (560 - dw.width // 2, 196))
    sc.resize((1280, 720), Image.NEAREST).save(os.path.join(HERE, 'preview-scene.png'))


if __name__ == '__main__':
    main()

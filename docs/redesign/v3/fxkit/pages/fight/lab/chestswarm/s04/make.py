# s04 TIER FAMILY chest maker (brief 132, 2026-12-16, Opus 5.5). One chest family, six tiers, flat front view, 1x PNGs.
# usage: python3 make.py   (writes c1..c4 closed/open, ladder-1..6 (closed), ladder-open-1..6 here)
import os, math
from PIL import Image
OUT = os.path.dirname(os.path.abspath(__file__))

HEX = dict(
    ol='#1c0e12', void='#120a10',
    # wood (hue-shifted: shadows redder/purple)
    w_sh='#2e1214', w_dk='#4a2219', w_md='#6e361d', w_li='#925026',
    # mythic crimson lacquer panels
    m_sh='#3a0a1e', m_dk='#5e0f2a', m_md='#8a1838', m_li='#b52548',
    # gold (shadow orange-red, highlight warm cream)
    g_sh='#8c3f12', g_dk='#c4691a', g_md='#f0a422', g_li='#ffd447', g_hi='#fff4b8',
    # iron (cool)
    i_sh='#2a2d3b', i_dk='#444b5e', i_md='#687389', i_li='#98a3b8', i_hi='#d4dbe6',
    # silver
    s_sh='#4a5068', s_dk='#6a7591', s_md='#a5b1c7', s_li='#d8e0ec',
    # copper coins
    c_dk='#7a3418', c_md='#b8612a', c_li='#e39a55',
    # gems (dark, mid, light) + shared white highlight
    r_dk='#6e0a24', r_md='#c8143c', r_li='#ff2e63',
    e_dk='#0d5a32', e_md='#22a84e', e_li='#7cf07a',
    b_dk='#123a8a', b_md='#2f7ae8', b_li='#8cc8ff',
    a_dk='#3e1478', a_md='#8a3ce0', a_li='#d29cff',
    wh='#ffffff',
)
RGB = {k: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) for k, v in HEX.items()}
MAT = {
    'iron':   dict(sh='i_sh', dk='i_dk', md='i_md', li='i_li', hi='i_hi'),
    'silver': dict(sh='s_sh', dk='s_dk', md='s_md', li='s_li', hi='wh'),
    'oak':    dict(sh='w_sh', dk='w_sh', md='w_dk', li='w_li', hi='w_li'),
    'gold':   dict(sh='g_sh', dk='g_dk', md='g_md', li='g_li', hi='g_hi'),
}
WOOD = dict(sh='w_sh', dk='w_dk', md='w_md', li='w_li')
LACQ = dict(sh='m_sh', dk='m_dk', md='m_md', li='m_li')
GEM = {'ruby': ('r_dk', 'r_md', 'r_li'), 'emerald': ('e_dk', 'e_md', 'e_li'),
       'sapphire': ('b_dk', 'b_md', 'b_li'), 'amethyst': ('a_dk', 'a_md', 'a_li'),
       'diamond': ('s_md', 's_li', 'wh'), 'pearl': ('s_md', 's_li', 'wh')}


class Cv:
    def __init__(s, w=150, h=150):
        s.w, s.h = w, h; s.a = [[None] * w for _ in range(h)]
    def px(s, x, y, c):
        if c and 0 <= x < s.w and 0 <= y < s.h: s.a[y][x] = c
    def get(s, x, y):
        return s.a[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.px(x, y, c)
    def grid(s, x0, y0, rows, key):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in key: s.px(x0 + i, y0 + j, key[ch])
    def outline(s, c='ol'):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.a[y][x] is None and any(s.get(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    add.append((x, y))
        for x, y in add: s.a[y][x] = c
    def save(s, path):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); p = im.load(); used = set()
        for y in range(s.h):
            for x in range(s.w):
                c = s.a[y][x]
                if c: p[x, y] = RGB[c] + (255,); used.add(c)
        im = im.crop(im.getbbox()); im.save(path); return len(used)


def gem(cv, cx, cy, r, kind, ring=True):
    dk, md, li = GEM[kind]
    R = int(math.ceil(r)) + 1
    if ring:
        for y in range(-R, R + 1):
            for x in range(-R, R + 1):
                if x * x + y * y <= (r + 1) ** 2 + 0.6: cv.px(cx + x, cy + y, 'ol')
    for y in range(-R, R + 1):
        for x in range(-R, R + 1):
            if x * x + y * y <= r * r + 0.6:
                s = (x + y) / max(r, 1)
                cv.px(cx + x, cy + y, dk if s > 0.55 else (li if s < -0.45 else md))
    h = max(1, int(r * 0.45))
    cv.px(cx - h, cy - h, 'wh')
    if r >= 3: cv.px(cx - h + 1, cy - h, 'wh'); cv.px(cx - h, cy - h + 1, 'wh')


def diamond_gem(cv, cx, cy, r, kind):
    dk, md, li = GEM[kind]
    for y in range(-r - 1, r + 2):
        for x in range(-r - 1, r + 2):
            if abs(x) + abs(y) <= r + 1: cv.px(cx + x, cy + y, 'ol')
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if abs(x) + abs(y) <= r:
                cv.px(cx + x, cy + y, li if (x <= 0 and y <= 0) else (md if x + y <= 0 or y < 0 else dk))
    cv.px(cx - 1, cy - 1 if r > 1 else cy, 'wh'); cv.px(cx, cy - r + 1, 'wh')


def coin(cv, x, y, metal, clip=None):
    m = {'gold': ('g_sh', 'g_dk', 'g_md', 'g_li', 'g_hi'), 'silver': ('s_sh', 's_dk', 's_md', 's_li', 'wh'),
         'copper': ('w_sh', 'c_dk', 'c_md', 'c_li', 'c_li')}[metal]
    rows = ['.LHLM.', 'LMMMMD', '.DDDD.']
    key = {'L': m[3], 'M': m[2], 'D': m[1], 'H': m[4]}
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch in key and (clip is None or clip(x + i, y + j)): cv.px(x + i, y + j, key[ch])


def hband(cv, xs, ytop, f, mat, hi_every=0):
    """horizontal band: for each column x in xs, rows ytop(x)..ytop(x)+f-1"""
    M = MAT[mat]
    for x in xs:
        y0 = ytop(x)
        for k in range(f):
            c = M['li'] if k == 0 else (M['dk'] if k == f - 1 else M['md'])
            if f >= 4 and k == f - 2: c = M['md']
            cv.px(x, y0 + k, c)
        if f >= 3: cv.px(x, y0 + f - 1, M['dk'])


def vband(cv, x0, w, y0, y1, mat):
    M = MAT[mat]
    for x in range(x0, x0 + w):
        k = x - x0
        c = M['li'] if k == 0 else (M['dk'] if k == w - 1 else M['md'])
        for y in range(y0, y1 + 1): cv.px(x, y, c)
    cv.px(x0, y0, M['hi'])


def panel(cv, x0, y0, x1, y1, wood):
    for y in range(y0, y1 + 1):
        k = y - y0
        if k == 0: c = wood['sh']
        else:
            p = (k - 1) % 4
            c = [wood['li'], wood['md'], wood['md'], wood['dk']][p]
            if y == y1 and p == 0: c = wood['md']
        for x in range(x0, x1 + 1): cv.px(x, y, c)
    for y in range(y0 + 1, y1 + 1): cv.px(x0, y, wood['dk'])     # cast shadow left side under the band


def rivet(cv, x, y, mat):
    M = MAT[mat]; cv.px(x, y, M['hi']); cv.px(x + 1, y, M['li']); cv.px(x, y + 1, M['li']); cv.px(x + 1, y + 1, M['dk'])


def stud(cv, x, y, kind='ruby'):
    dk, md, li = GEM[kind]
    cv.rect(x - 1, y - 1, x + 2, y + 2, 'ol')
    cv.px(x, y, 'wh'); cv.px(x + 1, y, li); cv.px(x, y + 1, md); cv.px(x + 1, y + 1, dk)


TIERS = [
    # name,       W, band,   f, corners, lidgem,     lockgem,   coins,     peak, studs, feet, crest, panels
    dict(n='common',    W=54, mat='iron',   frame='oak', f=2, corner=0, lidgem=None,       lock='iron',   coin='copper', peak=5,  studs=0, feet=0, crest=0, wood=WOOD),
    dict(n='uncommon',  W=56, mat='iron',   f=3, corner=5, lidgem='emerald',  lock='iron',   coin='silver', peak=9,  studs=0, feet=0, crest=0, wood=WOOD),
    dict(n='rare',      W=58, mat='silver', f=3, corner=6, lidgem='sapphire', lock='silver', coin='silver', peak=12,  studs=1, feet=0, crest=0, wood=WOOD),
    dict(n='epic',      W=60, mat='gold',   f=3, corner=7, lidgem='amethyst', lock='gold',   coin='gold',   peak=15, studs=1, feet=1, crest=0, wood=WOOD),
    dict(n='legendary', W=64, mat='gold',   f=4, corner=8, lidgem='ruby',     lock='gold',   coin='gold',   peak=19, studs=2, feet=1, crest=1, wood=WOOD),
    dict(n='mythical',  W=66, mat='gold',   f=4, corner=9, lidgem='ruby',     lock='gold',   coin='gold',   peak=21, studs=3, feet=2, crest=2, wood=LACQ),
]


def chest(T, opened, shape='flat', Wover=None, hmul=1.0, seed=0):
    cv = Cv(150, 150)
    W = Wover or T['W']; f = T['f']; mat = T['mat']; M = MAT[mat]; wood = T['wood']; fm = T.get('frame', mat)
    Lh = round(W * 0.25 * hmul); Bh = round(W * 0.37 * hmul); G = round(Lh * 1.0) if opened else 0
    dome = round(W * 0.22) if shape == 'dome' else round(W * 0.07)
    x0 = (150 - W) // 2; x1 = x0 + W - 1; cx = (x0 + x1) / 2
    oy = 26
    ly0 = oy; ly1 = oy + dome + Lh - 1                     # lid rows
    gy0 = ly1 + 1; gy1 = gy0 + G - 1                      # gap (open)
    by0 = gy1 + 1 if opened else ly1 + 1; by1 = by0 + Bh - 1
    def ytop(x):
        d = min(x - x0, x1 - x)
        y = ly0
        if dome:
            u = (x - cx) / (W / 2)
            y = ly0 + dome - round(dome * math.sqrt(max(0, 1 - u * u)) ** 0.8)
        if d == 0: y += 2
        elif d == 1: y += 1
        return y
    cols = range(x0, x1 + 1)
    qw = f                                             # quarter band width
    ql = x0 + round(W * 0.27) - qw // 2; qr = x0 + x1 - ql - qw + 1
    cw = f + 4 if T['lidgem'] else f + 2               # lid centre band width
    cl = round(cx - cw / 2 + 0.5)
    # ---------- open: gap (inside of box, dark) ----------
    if opened:
        for y in range(gy0 - 2, gy1 + 1):
            for x in range(x0 + 1, x1):
                k = y - gy0
                cv.px(x, y, 'ol' if (k % 5 == 4) else wood['sh'])
        cv.rect(x0, gy0, x0 + 1, gy1, M['dk']); cv.rect(x1 - 1, gy0, x1, gy1, M['dk'])
    # ---------- lid ----------
    for x in cols:
        for y in range(ytop(x), ly1 + 1): cv.px(x, y, wood['md'])
    for x in cols:     # panels below top band
        pass
    panel_rows0 = lambda x: ytop(x) + f
    for x in cols:
        y0 = panel_rows0(x)
        for y in range(y0, ly1 - f + 1):
            k = y - y0
            c = wood['sh'] if k == 0 else [wood['li'], wood['md'], wood['md'], wood['dk']][(k - 1) % 4]
            cv.px(x, y, c)
    hband(cv, cols, ytop, f, fm)                                       # top band
    hband(cv, cols, lambda x: ly1 - f + 1, f, fm)                       # lid rim band
    for bx in (ql, qr):
        vband(cv, bx, qw, ytop(bx), ly1, mat)
    vband(cv, x0, f, ytop(x0), ly1, fm); vband(cv, x1 - f + 1, f, ytop(x1), ly1, fm)
    vband(cv, cl, cw, ytop(cl), ly1, mat)
    # top highlight specks (bright top edge)
    for x in cols:
        if (x - x0) % 7 in (2, 3) and min(x - x0, x1 - x) > 2: cv.px(x, ytop(x), M['hi'])
    # lid corners
    if T['corner']:
        k = T['corner']
        for (sx, ex) in ((x0, 1), (x1, -1)):
            for j in range(k):
                for i in range(k - j):
                    x = sx + ex * i; y = ytop(x) + j
                    c = M['li'] if j == 0 or i == 0 else (M['dk'] if i + j == k - 1 else M['md'])
                    cv.px(x, y, c)
            if T['studs'] >= 2: stud(cv, sx + ex * 2 - (1 if ex < 0 else 0), ytop(sx + ex * 2) + 2)
            else: rivet(cv, sx + ex * 2 - (1 if ex < 0 else 0), ytop(sx + ex * 2) + 2, mat)
    # lid gem on centre band
    gx = int(round(cx)) - (0 if W % 2 else 1) + (1 if W % 2 == 0 else 0)
    gx = cl + cw // 2 - (1 if cw % 2 == 0 else 0)
    gcy = (ytop(gx) + ly1) // 2 + 1
    if T['lidgem']:
        r = 2 if T['n'] in ('uncommon', 'rare') else (3 if T['n'] in ('epic', 'legendary') else 4)
        if T['n'] in ('legendary', 'mythical'):   # gold setting behind gem
            gem(cv, gx, gcy, r + 1.4, 'diamond', ring=True)
            for y in range(-r - 2, r + 3):
                for x in range(-r - 2, r + 3):
                    if x * x + y * y <= (r + 1.4) ** 2 + 0.6:
                        cv.px(gx + x, gcy + y, M['md'] if x + y > -r else M['li'])
        gem(cv, gx, gcy, r, T['lidgem'])
    else:
        rivet(cv, gx - 1 + (0 if cw % 2 else 1), gcy, mat)
    # studs on top band (mythic: gems inlaid along top band)
    if T['studs'] >= 3:
        for bx in (ql, qr):
            stud(cv, bx + qw // 2 - 1, ytop(bx) + f // 2 - 1 + 1, 'sapphire' if bx == ql else 'emerald')
    # ---------- crest ----------
    if T['crest']:
        crest(cv, int(round(gx)), min(ytop(gx), ytop(gx)), T['crest'], mat)
    # ---------- body ----------
    x0 += 1; x1 -= 1; cols = range(x0, x1 + 1)
    for y in range(by0, by1 + 1):
        for x in cols: cv.px(x, y, wood['md'])
    panel(cv, x0 + f, by0 + f, x1 - f, by1 - f - 1, wood)
    hband(cv, cols, lambda x: by0, f, fm)
    hband(cv, cols, lambda x: by1 - f, f + 1, fm)
    for bx in (ql, qr): vband(cv, bx, qw, by0, by1, mat)
    vband(cv, x0, f, by0, by1, fm); vband(cv, x1 - f + 1, f, by0, by1, fm)
    for x in cols:
        if (x - x0) % 7 in (2, 3) and min(x - x0, x1 - x) > 2: cv.px(x, by0, M['hi'])
    # separation line lid/body (closed) or gap edges
    if not opened:
        for x in cols: cv.px(x, ly1 + 1 - 0, 'ol') if False else None
        for x in cols: cv.px(x, by0 - 1, 'ol')
        # make seam: last lid row dark
    # body corners
    if T['corner']:
        k = T['corner'] + 1
        for (sx, ex) in ((x0, 1), (x1, -1)):
            for j in range(k):
                for i in range(k - j):
                    x = sx + ex * i; y = by1 - j
                    c = M['dk'] if j == 0 else (M['li'] if i == 0 or i + j == k - 1 else M['md'])
                    if i + j == k - 1: c = M['li']
                    cv.px(x, y, c)
            sx2 = sx + ex * 2 - (1 if ex < 0 else 0)
            if T['studs']: stud(cv, sx2, by1 - 3)
            else: rivet(cv, sx2, by1 - 3, mat)
    # base studs
    if T['studs'] >= 2:
        for bx in (ql, qr): stud(cv, bx + qw // 2 - 1, by1 - f // 2 - 1, 'ruby')
    # rivets on quarter bands
    for bx in (ql, qr):
        rivet(cv, bx + qw // 2 - 1, by0 + f + 3, mat) if qw >= 3 else None
    # feet
    if T['feet']:
        fw = 7 + T['feet'] * 2; fh = 3 + T['feet']
        for (sx, ex) in ((x0 + 1, 1), (x1 - 1, -1)):
            for j in range(fh):
                for i in range(fw - j):
                    x = sx + ex * i; y = by1 + 1 + j
                    c = M['md'] if j < fh - 1 else M['dk']
                    if j == 0: c = M['li']
                    cv.px(x, y, c)
            for i in range(fw - fh + 1, fw - 1): cv.px(sx + ex * i, by1 + 1 + fh - 1, None)
    # ---------- lock ----------
    lock(cv, gx, by0, opened, T, cw)
    # ---------- open: treasure ----------
    if opened:
        lr = 2 if T['n'] in ('uncommon', 'rare') else (3 if T['n'] in ('epic', 'legendary') else 4)
        treasure(cv, x0, x1, by0, gcy + lr + (3 if T['n'] in ('legendary', 'mythical') else 2), T, seed)
        # hasp hanging from lid
    elif T['n'] in ('legendary', 'mythical'):
        seam_spill(cv, x0, x1, by0 - 1, T)
    cv.outline('ol')
    if opened and T['n'] == 'mythical':
        rays(cv, int(round(cx)), ly0 + 6, 7, 26, 5)
    return cv


def crest(cv, cx, ytop, level, mat):
    M = MAT[mat]
    if level == 1:   # small 3-point crown crest
        rows = ['..o...o...o..',
                '.oHo.oHo.oHo.',
                '.oLo.oLLo.oLo',
                'oLLMoLMMMoMMDo'[:13],
                'oLMMMMMMMMMDo',
                'oDDDDDDDDDDDo']
        rows = ['....o....o....o....'[3:16]]
        rows = ['.o....o....o.',
                'oHo..oHo..oHo',
                'oLo..oLo..oDo',
                'oLMooLMMooMDo',
                'oLMMMMMMMMMDo',
                'oDDDDDDDDDDDo']
        w = 13; x0 = cx - 6; y0 = ytop - 5
        cv.grid(x0, y0, rows, {'o': 'ol', 'H': M['hi'], 'L': M['li'], 'M': M['md'], 'D': M['dk']})
        gem(cv, cx, y0 + 2, 1, 'ruby')
    else:            # big crown crest with 5 points and gems
        rows = ['.o.....o...o.....o.',
                'oHo...oHo.oHo...oHo',
                'oLo..oLMo.oLMo..oDo',
                'oLMooLMMMoMMMDooMDo',
                'oLMMMMMMMMMMMMMMMDo',
                'oLMMMMMMMMMMMMMMMDo',
                'oDDDDDDDDDDDDDDDDDo']
        w = 19; x0 = cx - 9; y0 = ytop - 6
        cv.grid(x0, y0, rows, {'o': 'ol', 'H': M['hi'], 'L': M['li'], 'M': M['md'], 'D': M['dk']})
        gem(cv, cx, y0 + 4, 2, 'ruby')
        stud(cv, x0 + 3, y0 + 4, 'sapphire'); stud(cv, x0 + 14, y0 + 4, 'emerald')
        cv.px(x0 + 1, y0 + 1, 'wh'); cv.px(x0 + 17, y0 + 1, M['hi'])


def lock(cv, gx, by0, opened, T, cw):
    M = MAT[T['lock']]
    big = T['n'] in ('epic', 'legendary', 'mythical')
    w = 11 if not big else 13; h = 11 if not big else 14
    x0 = gx - w // 2; y0 = by0 - (5 if not opened else -1)
    for y in range(h + 2):
        inset = max(0, y - (h - 3)) * 2 if y > h - 3 else 0
        for x in range(-1 + inset, w + 1 - inset):
            cv.px(x0 + x, y0 - 1 + y, 'ol')
    for y in range(h):
        inset = max(0, y - (h - 4)) * 2 if y > h - 4 else 0
        for x in range(inset, w - inset):
            c = M['md']
            if y == 0 or x == inset: c = M['li']
            if x == w - 1 - inset or y == h - 1 or (inset and x in (inset, w - 1 - inset) and y == h - 1): c = M['dk']
            if x == w - 1 - inset: c = M['dk']
            cv.px(x0 + x, y0 + y, c)
    cv.px(x0, y0, M['hi']); cv.px(x0 + 1, y0, M['hi'])
    # keyhole
    kx = x0 + w // 2; ky = y0 + (h // 2) - (1 if big else 2)
    if big and T['n'] != 'epic':
        gem(cv, kx, y0 + 3, 1, T['lidgem'] if T['n'] != 'mythical' else 'emerald')
        ky += 2
    cv.rect(kx - 1, ky, kx + 1, ky + 2, 'ol'); cv.rect(kx, ky + 3, kx, ky + 4, 'ol')


def seam_spill(cv, x0, x1, sy, T):
    """closed but too full: coins and a gem stuck in the seam; mythic leaks light"""
    for (x, m) in ((x0 + 9, 'gold'), (x1 - 15, 'gold'), (x0 + 19, 'gold')):
        coin(cv, x, sy - 1, m)
    gem(cv, x1 - 22, sy, 1, 'emerald')


def treasure(cv, x0, x1, rim, ceil, T, seed):
    n = T['n']; peak = T['peak']; metal = T['coin']
    ix0, ix1 = x0 + 2, x1 - 2; cx = (ix0 + ix1) / 2; hw = (ix1 - ix0) / 2
    top = {}
    for x in range(ix0, ix1 + 1):
        u = (x - cx) / hw
        bump = 1.2 * math.sin(x * 1.7 + seed) + 0.8 * math.sin(x * 0.6 + seed * 2)
        h = peak * (1 - abs(u) ** 2.4) ** 0.9 + bump * min(1, peak / 8) + 2
        top[x] = rim - int(round(max(2, h)))
        if T['lidgem'] and abs(x - cx) < 9: top[x] = max(top[x], ceil)
    inside = lambda x, y: ix0 <= x <= ix1 and y <= rim + 1 and y >= top.get(x, 999) - 1
    base = {'gold': 'g_sh', 'silver': 's_sh', 'copper': 'w_sh'}[metal]
    for x in range(ix0, ix1 + 1):
        for y in range(top[x], rim): cv.px(x, y, base)
    mixes = {'copper': ['copper', 'copper', 'silver'], 'silver': ['silver', 'silver', 'copper', 'gold'] if n == 'uncommon' else ['silver', 'gold', 'gold'],
             'gold': ['gold', 'gold', 'silver', 'gold', 'gold'] if n != 'epic' else ['gold', 'gold', 'gold', 'silver']}[metal]
    i = 0
    ymin = min(top.values())
    for y in range(ymin - 1, rim + 2, 2):
        off = (y // 2 + seed) % 2
        for x in range(ix0 - 2 + off * 3 // 2, ix1, 5):
            if top.get(x + 2, 999) - 1 <= y + 1 <= rim + 1:
                i += 1
                m = mixes[(i * 7 + y) % len(mixes)]
                coin(cv, x, y, m, clip=lambda a, b: ix0 <= a <= ix1 and b <= rim - 1)
    T_ = lambda x: top[max(ix0, min(ix1, int(x)))]
    for x in range(ix0, ix1 + 1): cv.px(x, rim - 1, 'ol')          # the front rim's shadow line under the heap
    emb = {'common': 0, 'uncommon': 1, 'rare': 2, 'epic': 4, 'legendary': 6, 'mythical': 8}[n]
    kinds = {'uncommon': ['emerald'], 'rare': ['sapphire', 'emerald'], 'epic': ['amethyst', 'sapphire', 'diamond'],
             'legendary': ['ruby', 'emerald', 'sapphire', 'diamond'], 'mythical': ['ruby', 'emerald', 'sapphire', 'diamond']}.get(n, [])
    for k in range(emb):
        x = ix0 + 3 + (k * 17 + seed * 5) % (ix1 - ix0 - 6)
        span = rim - 3 - (top[x] + 3)
        if span < 0: continue
        y = top[x] + 3 + (k * 7 + seed) % (span + 1)
        kd = kinds[k % len(kinds)]
        if kd == 'diamond': diamond_gem(cv, x, y, 1, 'diamond')
        else: gem(cv, x, y, 1.5 if k % 3 == 0 else 1, kd)
    C = int(round(cx))
    # objects by tier
    if n in ('legendary', 'mythical'):
        sword(cv, C + 15, T_(C + 15) + 3, 13 if n == 'legendary' else 16)
        goblet(cv, C + 11, T_(C + 11) - 6)
    if n == 'epic':
        diamond_gem(cv, C + 8, T_(C + 8) + 1, 2, 'diamond')
    gems = {
        'common': [],
        'uncommon': [(2, 3, 'emerald')],
        'rare': [(-8, 3, 'sapphire'), (9, 2, 'emerald'), (1, 4, 'sapphire')],
        'epic': [(0, 5, 'amethyst'), (-13, 3, 'sapphire'), (14, 3, 'sapphire'), (-7, 2, 'amethyst')],
        'legendary': [(-12, 3, 'emerald'), (15, 3, 'sapphire'), (-20, 2, 'sapphire'), (21, 2, 'emerald'), (0, 6, 'ruby')],
        'mythical': [(-11, 3, 'emerald'), (10, 3, 'sapphire'), (-24, 2, 'sapphire'), (23, 2, 'emerald'), (-17, 2, 'ruby'), (1, 6, 'ruby')],
    }[n]
    for dx, r, k in gems:
        x = C + dx; y = T_(x) + max(0, r - 1)
        if k == 'diamond': diamond_gem(cv, x, y, 2, 'diamond')
        else: gem(cv, x, y, r, k)
    if n == 'mythical':
        crown(cv, C - 27, T_(C - 22) - 4)
    if n in ('legendary', 'mythical'):
        diamond_gem(cv, C - 8 if n == 'legendary' else C - 4, T_(C - 8) - 1, 2, 'diamond')
    # spill over the front rim
    if n in ('epic', 'legendary', 'mythical'):
        spots = {'epic': [-14, 9], 'legendary': [-18, -6, 10, 19], 'mythical': [-23, -12, -2, 7, 15, 22]}[n]
        for j, dx in enumerate(spots):
            coin(cv, C + dx, rim + 1 + (j % 2) * 2, 'gold')
    if n in ('legendary', 'mythical'):
        pearls(cv, C - 16, C + 3 if n == 'legendary' else C + 16, rim + 2, 5 if n == 'legendary' else 7)


def pearls(cv, xa, xb, y, sag):
    n = (xb - xa) // 3
    for i in range(n + 1):
        t = i / n; x = round(xa + (xb - xa) * t); yy = round(y + sag * 4 * t * (1 - t))
        cv.rect(x - 1, yy - 1, x + 2, yy + 2, 'ol')
    for i in range(n + 1):
        t = i / n; x = round(xa + (xb - xa) * t); yy = round(y + sag * 4 * t * (1 - t))
        cv.px(x, yy, 'wh'); cv.px(x + 1, yy, 's_li'); cv.px(x, yy + 1, 's_li'); cv.px(x + 1, yy + 1, 's_md')


def sword(cv, x, y, L):
    """a cutlass blade sticking up-right out of the heap (the weapon that will come out)"""
    pts = [(x + i, y - i) for i in range(L)]
    for (a, b) in pts:
        for dx in range(-1, 3):
            for dy in range(-1, 3): cv.px(a + dx, b + dy, 'ol')
    for (a, b) in pts:
        cv.px(a, b, 's_li'); cv.px(a + 1, b, 'wh'); cv.px(a, b + 1, 's_md'); cv.px(a + 1, b + 1, 's_dk')
    tx, ty = pts[-1]; cv.px(tx + 1, ty - 1, 'ol'); cv.px(tx + 2, ty - 1, 'ol')
    # crossguard + grip + pommel at the heap end
    gx, gy = x - 1, y + 1
    for i in range(-3, 4):
        cv.px(gx + i, gy + i, 'ol'); cv.px(gx + i + 1, gy + i, 'g_li'); cv.px(gx + i, gy + i + 1, 'g_dk')
    stud(cv, gx - 3, gy + 1, 'ruby')


def rays(cv, cx, cy, n_rays, R, spread):
    """stepped 3-tone light wedges behind the chest (mythic open only)"""
    for y in range(cy - R, cy + 1):
        for x in range(cx - R, cx + R + 1):
            dx, dy = x - cx, cy - y
            d = math.hypot(dx, dy)
            if d < 4 or d > R or cv.get(x, y): continue
            ang = math.degrees(math.atan2(dy, dx))
            for k in range(n_rays):
                a0 = 180 * (k + 0.5) / n_rays
                w = spread * (1 - d / R * 0.5)
                if abs(ang - a0) < w:
                    cv.px(x, y, 'g_hi' if d < R * 0.45 else ('g_li' if d < R * 0.75 else 'g_md'))


def goblet(cv, x, y):
    rows = ['ooooooooo',
            'oHLLLLMDo',
            'oLMMMMMDo',
            '.oLMMMDo.',
            '..oLMDo..',
            '...oMo...',
            '...oMo...',
            '..oLMDo..',
            '.oLMMMDo.']
    cv.grid(x - 4, y, rows, {'o': 'ol', 'H': 'g_hi', 'L': 'g_li', 'M': 'g_md', 'D': 'g_dk'})
    gem(cv, x, y + 2, 1, 'emerald', ring=False)


def crown(cv, x, y):
    rows = ['.o...o...o.',
            'oHo.oHo.oHo',
            'oLooLMooMDo',
            'oLMMMMMMMDo',
            'oLMMMMMMMDo',
            'oDDDDDDDDDo']
    cv.grid(x, y, rows, {'o': 'ol', 'H': 'g_hi', 'L': 'g_li', 'M': 'g_md', 'D': 'g_dk'})
    stud(cv, x + 4, y + 3, 'ruby')


if __name__ == '__main__':
    for i, T in enumerate(TIERS, 1):
        a = chest(T, False).save(os.path.join(OUT, 'ladder-%d.png' % i))
        b = chest(T, True, seed=i).save(os.path.join(OUT, 'ladder-open-%d.png' % i))
        print(T['n'], 'colours closed/open', a, b)
    variants = [
        (TIERS[4], 'flat', None, 1.0, 3),   # c1 legendary: the family's showpiece
        (TIERS[5], 'flat', None, 1.0, 5),   # c2 mythical
        (TIERS[4], 'dome', 62, 1.0, 2),     # c3 domed-lid sibling
        (TIERS[3], 'flat', 70, 0.85, 4),    # c4 wide strongbox (epic)
    ]
    for i, (T, sh, W, hm, sd) in enumerate(variants, 1):
        a = chest(T, False, sh, W, hm, sd).save(os.path.join(OUT, 'c%d-closed.png' % i))
        b = chest(T, True, sh, W, hm, sd).save(os.path.join(OUT, 'c%d-open.png' % i))
        print('c%d' % i, a, b)

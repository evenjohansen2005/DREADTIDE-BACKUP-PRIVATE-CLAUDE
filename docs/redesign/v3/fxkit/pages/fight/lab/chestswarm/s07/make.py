# s07 16-BIT CLASSIC chest maker (2026-12-16, designer s07, brief 132).
# Flat frontal SNES-era RPG reward chests, hard pixels, hue-shifted ramps. Writes 1x PNGs beside this file.
# run: python3 make.py
import os, random
from PIL import Image

OUT = os.path.dirname(os.path.abspath(__file__))

def hx(s):
    s = s.lstrip('#'); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)

# ---- ramps: index 0 = highlight ... last = deepest. Shadows go redder/cooler, highlights warmer.
GOLD   = [hx(c) for c in ('FFF8C8', 'FFE04A', 'F5B02A', 'D67A24', '9A461E', '5A2418')]
IRON   = [hx(c) for c in ('E4ECF4', 'A8B6CA', '7888A4', '525E7E', '343A58', '1E2036')]
BRONZE = [hx(c) for c in ('FFD9A0', 'E09E58', 'B87036', '8A4A26', '5C2C1E', '381A16')]
OAK    = [hx(c) for c in ('D89058', 'B0683A', '88482A', '622C22', '3E1818')]
STEEL  = [hx(c) for c in ('5A88C8', '34589A', '263E74', '1A2650')]   # blue-steel plates
CRIM   = [hx(c) for c in ('D8344A', 'A81C3E', '7E1236', '4E0A2C')]
EBONY  = [hx(c) for c in ('5E4C78', '42345C', '2E2244', '1E1430')]
RUBY   = [hx(c) for c in ('FFFFFF', 'FF8C8C', 'F0283C', 'A80E36', '5E0A2A')]
EMER   = [hx(c) for c in ('FFFFFF', '9CFF8C', '2CC85A', '107A48', '083E34')]
SAPH   = [hx(c) for c in ('FFFFFF', 'DCF4FF', '3A86F0', '1C40B0', '101E62')]
AMETH  = [hx(c) for c in ('FFFFFF', 'E0A8FF', 'A050F0', '6224B4', '30106A')]
DIAM   = [hx(c) for c in ('FFFFFF', 'DCF4FF', 'A0C4E0', '3A86F0', '1C40B0')]
PEARL  = [hx(c) for c in ('FFFFFF', 'F4EEF0', 'C8BCD0', '8C7CA0')]
INSIDE = [hx(c) for c in ('5C2838', '421A2E', '2C1024', '1C0A1A')]        # lid interior, warm-dark
OUT_C  = hx('1A0C14')
SPARK  = [hx('FFFFFF'), hx('FFF8C8')]
GEMS = {'ruby': RUBY, 'emer': EMER, 'saph': SAPH, 'ameth': AMETH, 'diam': DIAM}

class Canvas:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.p = [[None] * w for _ in range(h)]
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h and c is not None: s.p[y][x] = c
    def get(s, x, y):
        return s.p[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.set(x, y, c)
    def grid(s, x0, y0, rows, pal):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch != '.': s.set(x0 + i, y0 + j, pal[ch])
    def outline(s, c=OUT_C):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.p[y][x] is None and any(s.get(x + dx, y + dy) is not None for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    add.append((x, y))
        for x, y in add: s.p[y][x] = c
    def save(s, name):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        cols = set()
        for y in range(s.h):
            for x in range(s.w):
                if s.p[y][x]: im.putpixel((x, y), s.p[y][x]); cols.add(s.p[y][x])
        b = im.getbbox(); im = im.crop(b)
        im.save(os.path.join(OUT, name)); return im.size, len(cols)

# ---------------------------------------------------------------- sprites (o = local dark edge, H L M D = ramp)
GEM_BIG = ['...oooo...',
           '..oHLLMo..',
           '.oHHLMMMo.',
           'oLLLMMMMDo',
           'oLLMMMMMDo',
           'oMMMMMMDDo',
           '.oMMMMDDo.',
           '..oDDDDo..',
           '...oooo...']
GEM_MED = ['..ooo..',
           '.oHLMo.',
           'oHLMMDo',
           'oLMMMDo',
           'oMMMDDo',
           '.oDDDo.',
           '..ooo..']
GEM_CUT = ['.oooooo.',              # emerald cut, rectangular
           'oHLLLMMo',
           'oLHMMMDo',
           'oLMMMMDo',
           'oMMMMDDo',
           'oMDDDDDo',
           '.oooooo.']
GEM_SM = ['.oo.',
          'oHMo',
          'oMDo',
          '.oo.']
SHARD = ['...o...',
         '..oHo..',
         '.oHLMo.',
         '.oLLMo.',
         'oHLMMDo',
         'oLLMMDo',
         'oLMMDDo',
         '.oMMDo.',
         '..oDo..',
         '...o...']
COIN = ['.oooo.',
        'oHLLMo',
        'oLMMDo',
        'oMMDDo',
        '.oooo.']
COIN_EDGE = ['oHLLLLMo',
             'oMMMMDDo',
             '.oooooo.']
COIN_BIG = ['..oooo..',
            '.oHLLMo.',
            'oHLMMMDo',
            'oLMLMMDo',
            'oLMMMDDo',
            'oMMMDDDo',
            '.oDDDDo.',
            '..oooo..']
CROWN = ['o...o....o....o...o',
         'oHo.oHo.oRo.oHo.oHo',
         'oLLooLLooLooLLooLMo',
         'oLLLLLLLLLLLLLLLMMo',
         'oLMMMMMMMMMMMMMMMDo',
         'oHGHMMHGHMMHGHMMMDo',
         'oMMMMMMMMMMMMMMMDDo',
         'oDDDDDDDDDDDDDDDDDo',
         '.ooooooooooooooooo.']
GOBLET = ['ooooooooo',
          'oHLLLLMDo',
          'oLLMMMMDo',
          '.oLMMMDo.',
          '..oLMDo..',
          '...oMo...',
          '...oMo...',
          '..oLMDo..',
          '.ooooooo.']
INGOT = ['..oooooooo..',
         '.oHHLLLLLMo.',
         'oLLLLLLLMMDo',
         'oMMMMMMMMDDo',
         'oDDDDDDDDDDo',
         '.oooooooooo.']
KEYHOLE = ['.oo.', 'oooo', 'oooo', '.oo.', '.oo.', 'oooo']

def gpal(ramp, edge=None):
    # map H L M D o onto a gem/metal ramp
    return {'H': ramp[0], 'L': ramp[1], 'M': ramp[2], 'D': ramp[3], 'o': edge or ramp[-1]}

def sparkle(cv, x, y, big=True):
    cv.set(x, y, SPARK[0])
    for d in (1, 2) if big else (1,):
        c = SPARK[0] if d == 1 else SPARK[1]
        for dx, dy in ((d, 0), (-d, 0), (0, d), (0, -d)): cv.set(x + dx, y + dy, c)

# ---------------------------------------------------------------- chest body parts
def dome_top(x, W, dome):
    t = abs((x + 0.5) - W / 2) / (W / 2)
    return int(round(dome * t ** 2.4))

def panel(cv, x0, y0, x1, y1, wood, seam=6, seed=0):
    """recessed wooden panel: base, plank seams (dark line + lit bevel), shadow under the frame above and right of a band."""
    rnd = random.Random(seed)
    cv.rect(x0, y0, x1, y1, wood[1])
    y = y0 + seam - 1
    while y < y1 - 1:
        cv.rect(x0, y, x1, y, wood[3]); cv.rect(x0, y + 1, x1, y + 1, wood[0]); y += seam
    # grain clusters: short 2-3 px dashes in the mid-dark tone
    for _ in range((x1 - x0) * (y1 - y0) // 28):
        gx = rnd.randint(x0 + 1, max(x0 + 1, x1 - 3)); gy = rnd.randint(y0 + 2, y1 - 1)
        if cv.get(gx, gy) == wood[1] and cv.get(gx + 2, gy) == wood[1]:
            cv.set(gx, gy, wood[2]); cv.set(gx + 1, gy, wood[2])
            if rnd.random() < .5: cv.set(gx + 2, gy, wood[2])
    cv.rect(x0, y0, x1, y0 + 1, wood[3]); cv.rect(x0, y0 + 1, x1, y0 + 1, wood[2])    # cast shadow under frame
    cv.rect(x0, y0, x0 + 1, y1, wood[2]); cv.rect(x0, y0, x0, y1, wood[3])             # shadow right of left band

def vband(cv, x0, w, y0, y1, m):
    cv.rect(x0, y0, x0 + w - 1, y1, m[2])
    cv.rect(x0, y0, x0, y1, m[1])
    if w >= 4: cv.rect(x0 + 1, y0, x0 + 1, y1, m[1])
    cv.rect(x0 + w - 2, y0, x0 + w - 2, y1, m[3])
    cv.rect(x0 + w - 1, y0, x0 + w - 1, y1, m[4])

def hband(cv, x0, x1, y0, h, m):
    rows = {2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 2, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 2, 3, 4]}[h]
    for j, k in enumerate(rows): cv.rect(x0, y0 + j, x1, y0 + j, m[k])
    cv.set(x0, y0, m[1])

def stud(cv, x, y, ramp):
    cv.grid(x, y, GEM_SM, gpal(ramp, OUT_C))

def lock_plate(cv, cx, y0, w, h, m, gem, style='shield'):
    x0 = cx - w // 2
    for j in range(h):
        inset = 0
        if style == 'shield': inset = max(0, j - (h - 5)) * 1 + (1 if j == h - 1 else 0)
        if style == 'round': inset = max(0, j - (h - 4)) * 2
        if style == 'diamond': inset = abs(j - h // 2) * (w // 2) // (h // 2 + 1)
        xa, xb = x0 + inset, x0 + w - 1 - inset
        for x in range(xa - 1, xb + 2): cv.set(x, y0 + j, OUT_C)
        cv.rect(xa, y0 + j, xb, y0 + j, m[2])
        cv.set(xa, y0 + j, m[1]); cv.set(xb, y0 + j, m[3])
        if j == 0: cv.rect(xa, y0, xb, y0, m[1])
        if j == h - 1: cv.rect(xa, y0 + j, xb, y0 + j, m[3])
    for x in range(x0 + (2 if style == 'diamond' else 0), x0 + w - (2 if style == 'diamond' else 0)):
        if style != 'diamond': cv.set(x, y0 + h, OUT_C)
    if style == 'diamond': cv.set(cx - 1, y0 + h, OUT_C); cv.set(cx, y0 + h, OUT_C)
    gy = y0 + 2
    if gem:
        g = GEM_MED if w < 16 else GEM_BIG
        cv.grid(cx - len(g[0]) // 2, gy, g, gpal(GEMS[gem], OUT_C)); gy += len(g) + 1
    if style != 'diamond' or not gem:
        cv.grid(cx - 2, gy, KEYHOLE, {'o': OUT_C})

# ---------------------------------------------------------------- the chest
OAK = [hx(c) for c in ('B06C40', '8A4A2C', '6A3426', '46182C')]          # darkest wood shares the lid-inside tone (colour budget)
INSIDE = [hx(c) for c in ('46182C', '30102A', '1E0A1E')]

def lid_top(x, W, cfg):
    shape = cfg.get('shape', 'dome'); d = cfg.get('dome', 6)
    if shape == 'dome':
        t = abs((x + 0.5) - W / 2) / (W / 2); return int(round(d * t ** 2.2))
    if shape == 'chamfer':                     # flat top, 45-degree stepped shoulders
        return max(0, d - min(x, W - 1 - x))
    if shape == 'arch':                        # tall round arch
        t = abs((x + 0.5) - W / 2) / (W / 2); return int(round(d * (1 - (1 - t * t) ** 0.5)))
    return 0

def panel(cv, x0, y0, x1, y1, wood, seam=6, seed=0, grain=True):
    """recessed panel: base, plank seams (dark line + lit bevel row), grain clusters, cast shadow under/after the frame."""
    rnd = random.Random(seed)
    cv.rect(x0, y0, x1, y1, wood[1])
    y = y0 + seam
    while y < y1 - 1:
        cv.rect(x0, y, x1, y, wood[3]); cv.rect(x0, y + 1, x1, y + 1, wood[0]); y += seam
    if grain:
        for _ in range(max(1, (x1 - x0) * (y1 - y0) // 26)):
            gx = rnd.randint(x0 + 2, max(x0 + 2, x1 - 3)); gy = rnd.randint(y0 + 3, max(y0 + 3, y1 - 1))
            if all(cv.get(gx + k, gy) == wood[1] for k in range(3)):
                cv.set(gx, gy, wood[2]); cv.set(gx + 1, gy, wood[2])
                if rnd.random() < .5: cv.set(gx + 2, gy, wood[2])
    cv.rect(x0, y0, x1, y0, wood[3]); cv.rect(x0, y0 + 1, x1, y0 + 1, wood[2])

def vband(cv, x0, w, y0, y1, m):
    cv.rect(x0, y0, x0 + w - 1, y1, m[2])
    cv.rect(x0, y0, x0, y1, m[1])
    if w >= 5: cv.rect(x0 + 1, y0, x0 + 1, y1, m[1])
    cv.rect(x0 + w - 2, y0, x0 + w - 2, y1, m[3])
    cv.rect(x0 + w - 1, y0, x0 + w - 1, y1, m[4])
    cv.rect(x0 + w, y0, x0 + w, y1, None)

def hband(cv, x0, x1, y0, h, m):
    rows = {3: [0, 2, 3], 4: [0, 1, 2, 3], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 2, 3, 4]}[h]
    for j, k in enumerate(rows): cv.rect(x0, y0 + j, x1, y0 + j, m[k])

def gem(cv, kind, cx, y, name):
    spr = {'big': GEM_BIG, 'med': GEM_MED, 'sm': GEM_SM, 'cut': GEM_CUT, 'shard': SHARD}[kind]
    cv.grid(cx - len(spr[0]) // 2, y, spr, gpal(GEMS[name], OUT_C))

def lock_plate(cv, cx, y0, w, h, m, gname, style='shield'):
    x0 = cx - w // 2
    for j in range(h):
        if style == 'shield': inset = max(0, j - (h - 6)) * 2 // 1 if j > h - 6 else 0
        elif style == 'round': inset = max(0, j - (h - 5)) * 2
        elif style == 'diamond': inset = abs(j - h // 2) * (w // 2) // (h // 2 + 1)
        else: inset = 0
        inset = min(inset, w // 2 - 1)
        xa, xb = x0 + inset, x0 + w - 1 - inset
        cv.set(xa - 1, y0 + j, OUT_C); cv.set(xb + 1, y0 + j, OUT_C)
        cv.rect(xa, y0 + j, xb, y0 + j, m[2])
        cv.set(xa, y0 + j, m[1]); cv.set(xb, y0 + j, m[3])
        if j == 0: cv.rect(xa, y0, xb, y0, m[0])
        if j == 1: cv.rect(xa, y0 + 1, xb - 1, y0 + 1, m[1])
        if j == h - 1: cv.rect(xa, y0 + j, xb, y0 + j, m[3])
        if j == h - 1: cv.rect(xa, y0 + j + 1, xb, y0 + j + 1, OUT_C)
        if j < h - 1 and inset > 0:
            prev = None
    # fill the outline steps of the taper
    for j in range(1, h):
        pass
    gy = y0 + 2
    if gname:
        g = GEM_BIG if w >= 16 else GEM_MED
        cv.grid(cx - len(g[0]) // 2, gy, g, gpal(GEMS[gname], OUT_C)); gy += len(g)
    if not gname:
        cv.grid(cx - 2, gy + (1 if not gname else 0), ['.oo.', 'oooo', 'oooo', '.oo.', '.oo.'], {'o': OUT_C})

def chest(cfg, opened):
    W, LH, BH = cfg['W'], cfg['LH'], cfg['BH']
    fr, wood, bands = cfg['frame'], cfg['wood'], cfg['bands']
    lidbands = cfg.get('lidbands', bands)
    OH = cfg.get('OH', LH)                                    # open lid height (we look into it)
    face = opened and cfg.get('openlid', 'face') == 'face'
    OL = cfg.get('OL', LH - 6); GAP = cfg.get('gap', 7)
    top = 9 if cfg.get('crest') else 3
    ly0 = top
    if face: by0 = ly0 + OL + 1 + GAP
    elif opened: by0 = ly0 + OH + cfg.get('back', 4)
    else: by0 = ly0 + LH + 1
    H = by0 + BH + 4
    cv = Canvas(W + 4, H + 3); ox = 2
    T = lambda x: lid_top(x, W, cfg)
    def clip_lid():
        for x in range(W):
            for y in range(0, ly0 + T(x)): cv.p[y][ox + x] = None
    # ---------------- lid
    if not opened or face:
        L = OL if face else LH
        panel(cv, ox, ly0, ox + W - 1, ly0 + L - 1, wood, seam=cfg.get('lidseam', 5), seed=cfg['seed'], grain=cfg.get('grain', True))
        for bx, bw in lidbands: vband(cv, ox + bx, bw, ly0, ly0 + L - 1, fr)
        clip_lid()
        for x in range(W):                                    # rim following the curve: bright crown + shadow under it
            t = T(x)
            for j, k in enumerate((0, 1, 2, 3)): cv.set(ox + x, ly0 + t + j, fr[k])
            if cv.get(ox + x, ly0 + t + 4) in (wood[0], wood[1], wood[2]): cv.set(ox + x, ly0 + t + 4, wood[3])
        if cfg.get('lidmid') and not face: hband(cv, ox, ox + W - 1, ly0 + cfg['lidmid'], 3, fr)
        hband(cv, ox, ox + W - 1, ly0 + L - 5, 5, fr)          # heavy lid lip
        cv.rect(ox, ly0 + L, ox + W - 1, ly0 + L, OUT_C)      # seam lid / body
        for (gx, kind, gname, gy) in cfg.get('lid_gems', []):
            gy2 = gy if not face else L - {'big': 9, 'med': 7, 'sm': 4, 'cut': 7, 'shard': 10}[kind] + 2
            gem(cv, kind, ox + gx, ly0 + gy2, gname)
        if face:                                              # the dark mouth of the box
            cv.rect(ox, ly0 + L + 1, ox + W - 1, by0 - 1, INSIDE[2])
            cv.rect(ox, ly0 + L + 1, ox + W - 1, ly0 + L + 2, INSIDE[1 if False else 2])
            cv.rect(ox + 3, by0 - 3, ox + W - 4, by0 - 1, INSIDE[1])
            for (xa, xb) in ((0, 4), (W - 5, W - 1)):
                cv.rect(ox + xa, ly0 + L + 1, ox + xb, by0 - 1, fr[3]); cv.rect(ox + xa, ly0 + L + 1, ox + xa, by0 - 1, fr[2])
                cv.rect(ox + xb, ly0 + L + 1, ox + xb, by0 - 1, fr[4])
    else:
        for x in range(W):
            t = T(x)
            for y in range(ly0 + t, ly0 + OH):
                f = (y - ly0) / OH
                cv.set(ox + x, y, INSIDE[2] if f < .45 else (INSIDE[1] if f < .8 else INSIDE[0]))
        for bx, bw in lidbands:                                # strap backs: dark gold on the inside
            if 0 < bx < W - bw: cv.rect(ox + bx + 1, ly0, ox + bx + bw - 2, ly0 + OH - 1, fr[4])
        for bx, bw in lidbands:
            if bx == 0 or bx == W - bw: vband(cv, ox + bx, bw, ly0, ly0 + OH - 1, fr)
        clip_lid()
        for x in range(W):
            t = T(x)
            for j, k in enumerate((0, 1, 2, 3)): cv.set(ox + x, ly0 + t + j, fr[k])
        for (gx, kind, gname, gy) in cfg.get('lid_gems', []):
            if cfg.get('lidgem_open', True) and kind != 'sm': gem(cv, kind, ox + gx, ly0 + T(gx) - 1, gname)
        # hinge line + dark back wall of the box
        cv.rect(ox, ly0 + OH, ox + W - 1, ly0 + OH, OUT_C)
        cv.rect(ox + 4, ly0 + OH + 1, ox + W - 5, by0 - 1, INSIDE[2])
        cv.rect(ox, ly0 + OH + 1, ox + 3, by0 - 1, fr[3]); cv.rect(ox + W - 4, ly0 + OH + 1, ox + W - 1, by0 - 1, fr[3])
        cv.rect(ox, ly0 + OH + 1, ox, by0 - 1, fr[2]); cv.rect(ox + W - 1, ly0 + OH + 1, ox + W - 1, by0 - 1, fr[4])
    # ---------------- body
    panel(cv, ox, by0, ox + W - 1, by0 + BH - 1, wood, seam=cfg.get('seam', 6), seed=cfg['seed'] + 7, grain=cfg.get('grain', True))
    for bx, bw in bands: vband(cv, ox + bx, bw, by0, by0 + BH - 1, fr)
    hband(cv, ox, ox + W - 1, by0, 4, fr)
    if cfg.get('midband'): hband(cv, ox, ox + W - 1, by0 + cfg['midband'], 3, fr)
    hband(cv, ox, ox + W - 1, by0 + BH - 5, 5, fr)
    for (gx, kind, gname, gy) in cfg.get('body_gems', []): gem(cv, kind, ox + (gx if gx >= 0 else W + gx), by0 + (gy if gy >= 0 else BH + gy), gname)
    # feet
    fw = cfg.get('feet', 8)
    if fw:
        for fx in (0, W - fw):
            cv.rect(ox + fx, by0 + BH, ox + fx + fw - 1, by0 + BH + 2, fr[3]); cv.rect(ox + fx, by0 + BH, ox + fx + fw - 1, by0 + BH, fr[2])
            cv.rect(ox + fx + fw - 1, by0 + BH, ox + fx + fw - 1, by0 + BH + 2, fr[4])
    if cfg.get('inlay'): inlay(cv, cfg, ox, by0, BH)
    if opened: treasure(cv, cfg, ox, W, by0)
    lw, lh2 = cfg['lock']
    lock_plate(cv, ox + W // 2, by0 - (4 if not opened else -1) + cfg.get('lockdy', 0), lw, lh2, cfg.get('lockmat', fr), cfg.get('lockgem'), cfg.get('lockstyle', 'shield'))
    if cfg.get('crest'): crest(cv, cfg, ox + W // 2, ly0 + T(W // 2))
    cv.outline()
    for (sx, sy) in cfg.get('sparks_open' if opened else 'sparks', []): sparkle(cv, ox + sx, by0 + sy)
    return cv

def crest(cv, cfg, cx, y):
    fr = cfg['frame']
    rows = ['..o.........o..',
            '.oHo.......oMo.',
            '.oLMo.....oLMo.',
            '.oLLMoooooLLMo.',
            'oHLLMMMMMMMMMDo',
            'oLLMMMMMMMMMMDo']
    cv.grid(cx - 7, y - 5, rows, gpal(fr, OUT_C))
    gem(cv, 'med', cx, y - 6, cfg['crest'])

def inlay(cv, cfg, ox, by0, BH):
    fr = cfg['frame']
    for cx in cfg['inlay']:
        cy = by0 + 4 + (BH - 9) // 2
        cv.grid(ox + cx - 4, cy - 4, ['....o....', '...oHo...', '..oLMDo..', '.oLM.MDo.', 'oLM...MDo', '.oM...Do.', '..oM.Do..', '...oDo...', '....o....'],
                gpal(fr, OUT_C))
        gem(cv, 'sm', ox + cx, cy - 1, cfg['inlaygem'])

COIN_S = COIN
def treasure(cv, cfg, ox, W, by0):
    rnd = random.Random(cfg['seed'] * 31)
    cp = gpal(GOLD, GOLD[4]); sp = {'H': DIAM[0], 'L': DIAM[0], 'M': DIAM[1], 'D': DIAM[2], 'o': cfg.get('silveredge', GOLD[4])}
    m = cfg.get('heapmargin', 5)
    x0, x1 = ox + m, ox + W - 1 - m
    cx = ox + W // 2; half = (x1 - x0) / 2
    peak = cfg.get('peak', 12)
    prof = lambda x: int(peak * (1 - (abs(x - cx) / half) ** cfg.get('heapexp', 1.6))) + 1
    for x in range(x0, x1 + 1):
        for y in range(by0 - prof(x), by0 + 2): cv.set(x, y, GOLD[3] if y < by0 - 2 else GOLD[4])
    # coins, back rows first, then front rows (front coins overlap the back)
    ys = list(range(by0 - peak, by0 + 1, 3)) + [by0 + 2]
    for yy in ys:
        x = x0 - 2 + rnd.randint(0, 3)
        front = yy >= by0 - 1
        while x < x1 - 2:
            if by0 - prof(x + 3) <= yy + 1:
                spr = COIN_BIG if front else (COIN if rnd.random() < .7 else COIN_EDGE)
                pal = sp if rnd.random() < cfg.get('silver', .18) else cp
                cv.grid(x, yy - len(spr) + 3 + rnd.randint(-1, 1), spr, pal)
            x += (6 if front else 4) + rnd.randint(0, 2)
    for i in range(cfg.get('scatter', 0)):
        gx = rnd.randint(x0 + 2, x1 - 2); gy = by0 - rnd.randint(0, max(0, prof(gx) - 2))
        gem(cv, 'sm', gx, gy - 2, rnd.choice(cfg.get('scattergems', ['ruby', 'emer', 'saph', 'diam'])))
    for kind, dx, dy, mat in cfg['loot']:
        spr = {'big': GEM_BIG, 'med': GEM_MED, 'cut': GEM_CUT, 'sm': GEM_SM, 'shard': SHARD, 'coinbig': COIN_BIG,
               'crown': CROWN, 'goblet': GOBLET, 'ingot': INGOT, 'coin': COIN}[kind]
        ramp = GOLD if mat == 'gold' else GEMS[mat]
        p = gpal(ramp, OUT_C)
        if kind in ('coin', 'coinbig'): p['o'] = GOLD[4]
        if kind == 'crown': p.update({'R': RUBY[2], 'G': EMER[2], 'o': OUT_C})
        cv.grid(cx + dx - len(spr[0]) // 2, by0 + dy - len(spr), spr, p)
    for (ax, bx, sag) in cfg.get('pearls', []):
        n = (bx - ax) // 3
        for i in range(n + 1):
            t = i / n; px = ox + ax + i * 3; py = by0 + int(sag * 4 * t * (1 - t))
            cv.grid(px, py, ['oHo', 'oLMo'[:3], '.o.'] if False else ['HL', 'LM'], {'H': PEARL[0], 'L': PEARL[1], 'M': PEARL[2]})
            cv.set(px + 2, py + 1, PEARL[3])
    for (dx, dy, mat) in cfg.get('spill', []):
        cv.grid(ox + dx, by0 + dy, COIN, cp if mat == 'gold' else sp)

# ---------------------------------------------------------------- the four chests
C1 = dict(name='hero', W=66, LH=20, OL=15, BH=26, shape='dome', dome=6, frame=GOLD, wood=OAK, seed=3,
          bands=[(0, 7), (59, 7)], lidbands=[(0, 7), (17, 4), (29, 8), (45, 4), (59, 7)],
          lock=(18, 14), lockgem=None, lockstyle='round',
          lid_gems=[(33, 'big', 'ruby', 9)],
          body_gems=[(3, 'sm', 'ruby', -9), (-7, 'sm', 'ruby', -9)],
          loot=[('shard', 13, -9, 'diam'), ('cut', -13, -6, 'emer'), ('med', 21, -3, 'saph'), ('sm', -5, -10, 'saph'),
                ('coinbig', 5, -8, 'gold'), ('sm', 7, -11, 'emer'), ('med', -22, -1, 'saph'), ('shard', -21, -5, 'diam'),
                ('coinbig', 10, 2, 'gold'), ('coinbig', -9, 2, 'gold'), ('big', 0, 3, 'ruby'), ('sm', 26, 1, 'ruby'), ('cut', 18, 2, 'emer')],
          spill=[], scatter=18, peak=11, silver=.45, gap=15, heapexp=2.4, heapmargin=6,
          sparks_open=[(31, -5), (48, -13), (16, -9)], sparks=[(30, -17)])

C2 = dict(name='vault', W=70, LH=18, OL=14, BH=26, shape='chamfer', dome=5, frame=GOLD, wood=STEEL, seed=5, grain=False, seam=8, lidseam=7,
          bands=[(0, 7), (63, 7)], lidbands=[(0, 7), (30, 10), (63, 7)], midband=11,
          lock=(20, 18), lockgem='saph', lockstyle='round',
          lid_gems=[(35, 'cut', 'diam', 6)],
          body_gems=[(10, 'med', 'saph', 13), (-10, 'med', 'saph', 13)],
          loot=[('ingot', -12, -7, 'gold'), ('ingot', 12, -6, 'gold'), ('ingot', 0, -11, 'gold'), ('big', -22, -1, 'saph'),
                ('shard', 22, -5, 'diam'), ('med', 4, -1, 'saph'), ('sm', -4, -2, 'diam'), ('cut', 25, 1, 'saph')],
          scatter=12, scattergems=['saph', 'diam', 'ruby'], peak=10, silver=.5, gap=13,
          sparks_open=[(36, -14), (57, -8), (13, -4)], sparks=[(36, -15), (25, 10)])

C3 = dict(name='royal', W=58, LH=24, OL=18, BH=24, shape='arch', dome=11, frame=GOLD, wood=CRIM, seed=11, grain=False, seam=7, lidseam=6, lidmid=9,
          bands=[(0, 5), (53, 5)], lidbands=[(0, 5), (25, 8), (53, 5)],
          lock=(16, 15), lockgem='emer', lockstyle='diamond',
          lid_gems=[(29, 'med', 'emer', 14)],
          body_gems=[(9, 'sm', 'ruby', 9), (-13, 'sm', 'ruby', 9)],
          inlay=[12, 46], inlaygem='ruby',
          loot=[('crown', 0, -6, 'gold'), ('big', -16, -1, 'ruby'), ('cut', 15, -2, 'emer'), ('sm', 22, 0, 'ruby'), ('med', -21, -6, 'emer')],
          pearls=[(5, 26, 6), (32, 52, 5)],
          scatter=6, scattergems=['ruby', 'emer', 'diam'], peak=10, silver=.1, gap=12, heapmargin=4,
          sparks_open=[(29, -20), (10, -6), (48, -9)], sparks=[(29, -23), (14, 10)])

C4 = dict(name='dragon', W=64, LH=20, OL=15, BH=26, shape='dome', dome=6, frame=GOLD, wood=EBONY, seed=21, seam=7,
          bands=[(0, 6), (16, 4), (44, 4), (58, 6)], lidbands=[(0, 6), (16, 4), (28, 8), (44, 4), (58, 6)],
          crest='emer', lock=(18, 17), lockgem='ameth', lockstyle='shield',
          lid_gems=[],
          body_gems=[(3, 'sm', 'emer', -9), (-7, 'sm', 'emer', -9), (3, 'sm', 'emer', 5), (-7, 'sm', 'emer', 5)],
          loot=[('goblet', -13, -4, 'gold'), ('big', 12, -3, 'ameth'), ('cut', -23, 0, 'emer'), ('shard', 21, -6, 'diam'),
                ('med', 2, -8, 'emer'), ('sm', -4, -10, 'ameth'), ('coinbig', 24, 2, 'gold')],
          scatter=7, scattergems=['ameth', 'emer', 'diam'], peak=11, silver=.15, gap=13,
          sparks_open=[(32, -12), (12, -14), (52, -10)], sparks=[(32, -30), (50, 6)])

def ladder_cfg(step):
    c = dict(C1); c['sparks'] = []
    if step == 1:
        c.update(frame=IRON, lockgem=None, lock=(10, 12), lid_gems=[], body_gems=[], lidbands=C1['bands'])
    elif step == 2:
        c.update(frame=BRONZE, lockgem='saph', lock=(12, 14), lid_gems=[], body_gems=[(2, 'sm', 'saph', -9), (-6, 'sm', 'saph', -9)])
    elif step == 3:
        c.update(sparks=[(27, -19)])
    else:
        c.update(wood=CRIM, lock=(18, 17), lockgem='ruby', crest='emer', lid_gems=[], inlay=[7, 52], inlaygem='saph',
                 body_gems=[(2, 'sm', 'ruby', -9), (-6, 'sm', 'ruby', -9), (16, 'sm', 'emer', 8), (44, 'sm', 'emer', 8)],
                 sparks=[(27, -22), (4, -30), (55, 10)])
    return c

CHESTS = [C1, C2, C3, C4]
if __name__ == '__main__':
    for i, cfg in enumerate(CHESTS, 1):
        for st in ('closed', 'open'):
            sz, n = chest(cfg, st == 'open').save('c%d-%s.png' % (i, st)); print('c%d-%s' % (i, st), sz, n, 'colours', '!!OVER 24' if n > 24 else '')
    for k in range(1, 5):
        sz, n = chest(ladder_cfg(k), False).save('ladder-%d.png' % k); print('ladder-%d' % k, sz, n, '!!OVER 24' if n > 24 else '')

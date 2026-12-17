# REVEAL KIT ART, ARTIST A: CREW BUSTS (brief 138). Opus 5.5, 2026-12-16.
# Four crew busts (captain, Brakka, Tide, Wren), each with 5 expressions, gold-from-below and red-from-above lit versions,
# a 3-frame wind cycle (MYTHICAL), plus the comic PANEL frames. Every pixel comes from shapes and character grids below.
# usage: python3 make.py            -> busts_<who>.png, panels.png, manifest.json, preview.png, preview-scene.png
import os, sys, json, math, colorsys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SCR = os.environ.get('ARTA_SCRATCH', '/tmp/claude-0/s/856526756403/scratchpad/artA')
W, H = 96, 112


def hx(s):
    s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


OL = hx('0a1226')          # the game's outline navy (sampled from the captain sprite)

# ------------------------------------------------------------------ palettes: ramps -2..+2 (hue shifted: shadows cooler/redder, lights warmer)
def ramp(*cols):
    c = [hx(x) for x in cols]
    return {-2: c[0], -1: c[1], 0: c[2], 1: c[3], 2: c[4]}


PAL = {
    'skin2': ramp('8e3f3a', 'c86d46', 'eab58c', 'efcfb0', 'fbe6cc'),
    'skin3': ramp('6e2c2c', 'a8603e', 'cf8e5e', 'e6ae7c', 'f6d0a0'),
    'skin4': ramp('3e1e2a', '6e3e32', '96603e', 'b88058', 'd8a476'),
    'fishpale': ramp('4a5a86', '7e92b6', 'b9c9d6', 'd8e6ee', 'f2fbff'),
    'copper': ramp('5c1a10', '912f0f', 'e2671f', 'f0904a', 'ffc27a'),
    'beard': ramp('4a1414', '7e2420', 'c1452f', 'e2704a', 'ffa070'),
    'whitehair': ramp('4a4e78', '8a90b4', 'c8cede', 'e6eaf2', 'ffffff'),
    'coral': ramp('6a1c34', 'a83a42', 'e2705c', 'f8a07c', 'ffd0a8'),
    'shirt': ramp('6e5a6a', 'c0a78a', 'efeadb', 'f8f4ea', 'ffffff'),
    'ivory': ramp('6a6880', 'b8b0a8', 'f3eee0', 'fbf8f0', 'ffffff'),
    'scarf': ramp('063848', '0c596a', '17a79b', '3ee0a3', 'a8ffd8'),
    'strap': ramp('2a1410', '5d3617', '794b24', '9a6a3a', 'c09060'),
    'leather': ramp('241018', '4e2a22', '7b5337', '9e744c', 'c49a6a'),
    'brass': ramp('5a2a10', '9a5a1a', 'd89a2e', 'ffd23c', 'fff2b0'),
    'lens': ramp('0a2a3a', '1a5a6a', '3fb0a6', '8ee8d8', 'e8fff8'),
    'iron': ramp('1e2030', '3c4050', '626a80', '949db4', 'cdd6e6'),
    'plum': ramp('2a1236', '46225a', '6a3d79', '8e5e9a', 'b488bc'),
    'cream': ramp('7a6a62', 'c8b48e', 'efe3c4', 'f8f0da', 'ffffff'),
    'olive': ramp('22280e', '3e4a1e', '6e7c3d', '8e9c52', 'b4c070'),
    'wood': ramp('2c0e10', '56221c', '7e3a26', 'a65a34', 'c8804a'),
    # face features
    'eyew': ramp('7e86a8', 'c9cce0', 'f4f4ff', 'ffffff', 'ffffff'),
    'irisT': ramp('06303a', '0c596a', '17a79b', '3ee0a3', 'b8fff0'),     # captain teal
    'irisR': ramp('2a0c0c', '5a2418', '8a4a24', 'c07a3a', 'f0b060'),     # brakka amber
    'irisB': ramp('0a1a4a', '1e3a8a', '3f70c0', '7ab4f0', 'd0ecff'),     # tide sea blue
    'irisP': ramp('1e0a36', '3e1e6a', '7d4fb0', 'b08ae0', 'ecd8ff'),     # wren purple
    'mouth': ramp('2a0a14', '5a1424', '8e2a36', 'c04a50', 'e87a7a'),
    'tongue': ramp('6a1c2c', 'a83a4a', 'e2707a', 'f8a0a0', 'ffd0d0'),
    'teeth': ramp('7e86a8', 'c9cce0', 'f8f8ff', 'ffffff', 'ffffff'),
    'tear': ramp('1e5aa8', '4aa0ff', '8ad4ff', 'd8f4ff', 'ffffff'),
    'sweat': ramp('2a6aa8', '6ab4e8', 'b8e4ff', 'eaf8ff', 'ffffff'),
    'blush': ramp('a83a4a', 'e2707a', 'f49a9a', 'ffc0c0', 'ffe0e0'),
    'star': ramp('a86a10', 'ffd23c', 'fff2b0', 'ffffff', 'ffffff'),
    'white': ramp('c0c8dc', 'e8eef8', 'ffffff', 'ffffff', 'ffffff'),
    'ink': ramp('0a1226', '0a1226', '0a1226', '0a1226', '0a1226'),
    'gill': ramp('2a3a6a', '4a6a9a', '6a8ab8', '8aa8d0', 'aac8e8'),
}
SKINS = ('skin2', 'skin3', 'skin4', 'fishpale')

# ------------------------------------------------------------------ the canvas: every pixel is (material, tone, part)
class Img:
    def __init__(s, w=W, h=H):
        s.w, s.h = w, h; s.px = {}; s.z = {}; s.nz = 0; s.lines = set(); s.noline = set(); s.fx = {}

    def part(s, name, line=True):
        s.nz += 1; s.z[name] = s.nz
        if not line: s.noline.add(name)
        return name

    def put(s, x, y, mat, tone=0, part=None, fx=False):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h:
            if fx: s.fx[(x, y)] = (mat, tone, part)
            else: s.px[(x, y)] = (mat, tone, part)

    def get(s, x, y): return s.px.get((x, y))

    def fill(s, test, mat, tone=0, part=None, box=None, only=None, fx=False):
        x0, y0, x1, y1 = box or (0, 0, s.w - 1, s.h - 1)
        for y in range(max(0, y0), min(s.h - 1, y1) + 1):
            for x in range(max(0, x0), min(s.w - 1, x1) + 1):
                if test(x + .5, y + .5):
                    if only is not None:
                        q = s.px.get((x, y))
                        if not q or q[2] not in only: continue
                    s.put(x, y, mat, tone, part, fx)

    def poly(s, pts, mat, tone=0, part=None, only=None, fx=False):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        s.fill(lambda x, y: inpoly(pts, x, y), mat, tone, part, (int(min(xs)) - 1, int(min(ys)) - 1, int(max(xs)) + 1, int(max(ys)) + 1), only, fx)

    def ell(s, cx, cy, rx, ry, mat, tone=0, part=None, only=None, fx=False):
        s.fill(lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, mat, tone, part, (int(cx - rx) - 1, int(cy - ry) - 1, int(cx + rx) + 1, int(cy + ry) + 1), only, fx)

    def tone(s, test, t, parts, box=None):
        """re-tone pixels of the given parts inside a shape (cel shading by hand)"""
        for (x, y), q in list(s.px.items()):
            if q[2] in parts and test(x + .5, y + .5): s.px[(x, y)] = (q[0], t, q[2])

    def tpoly(s, pts, t, parts): s.tone(lambda x, y: inpoly(pts, x, y), t, parts)

    def tell(s, cx, cy, rx, ry, t, parts): s.tone(lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, t, parts)

    def line(s, pts, mat, tone=0, part=None, fx=False, w=1):
        for (a, b) in zip(pts, pts[1:]):
            for (x, y) in bres(a, b):
                for dx in range(w):
                    for dy in range(w): s.put(x + dx, y + dy, mat, tone, part, fx)

    def grid(s, x0, y0, rows, key, part=None, flip=False, fx=False):
        """stamp a character grid; key maps a char to (mat, tone) or None"""
        for j, r in enumerate(rows):
            if flip: r = r[::-1]
            for i, ch in enumerate(r):
                if ch in key and key[ch] is not None:
                    m, t = key[ch]; s.put(x0 + i, y0 + j, m, t, part, fx)

    def autoshade(s, part, d=(2, 2), t=-1, base=0, hl=None, hlt=1):
        """cel shade a part: pixels whose neighbour at +d is outside the part go to tone t; with hl, pixels whose neighbour at -hl is outside go to hlt"""
        own = {p for p, q in s.px.items() if q[2] == part}
        for (x, y) in own:
            m, tt, _ = s.px[(x, y)]
            if tt != base: continue
            if (x + d[0], y + d[1]) not in own: s.px[(x, y)] = (m, t, part)
            elif hl and (x - hl[0], y - hl[1]) not in own: s.px[(x, y)] = (m, hlt, part)


def inpoly(pts, x, y):
    c = False; n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c


def bres(a, b):
    x0, y0 = int(round(a[0])), int(round(a[1])); x1, y1 = int(round(b[0])), int(round(b[1]))
    dx, dy = abs(x1 - x0), -abs(y1 - y0); sx = 1 if x0 < x1 else -1; sy = 1 if y0 < y1 else -1; err = dx + dy; out = []
    while True:
        out.append((x0, y0))
        if x0 == x1 and y0 == y1: return out
        e2 = 2 * err
        if e2 >= dy: err += dy; x0 += sx
        if e2 <= dx: err += dx; y0 += sy


# ------------------------------------------------------------------ rendering + light
def render(img, light=None):
    """-> PIL RGBA. Outline: 1 px OL around the silhouette; interior lines where a higher part meets a lower part (both line-enabled).
    light: None | 'gold' (gold from below, the LEGENDARY tell) | 'red' (red from above, MYTHICAL)"""
    px = dict(img.px)
    own = {}
    for p, q in px.items(): own[p] = q[2]
    out = {}
    # interior lines
    for (x, y), q in px.items():
        a = q[2]
        if a in img.noline or a is None: continue
        za = img.z.get(a, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            b = own.get((x + dx, y + dy))
            if b is None or b == a or b in img.noline: continue
            if img.z.get(b, 0) < za: out[(x, y)] = 'L'; break
    allp = dict(px); allp.update(img.fx)
    ring = set()
    for (x, y) in allp:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in allp: ring.add((x + dx, y + dy))
    im = Image.new('RGBA', (img.w, img.h), (0, 0, 0, 0))
    P = im.load()
    face_parts = {'eye', 'mouth', 'brow', 'tear', 'fxface'}

    # each part's vertical span per column: the light falls on its lower (gold) or upper (red) side, with a hard terminator
    span = {}
    for (x, y), q in px.items():
        k = (q[2], x); lo, hi = span.get(k, (y, y)); span[k] = (min(lo, y), max(hi, y))
    BIGP = {'head', 'hair', 'hairback', 'shirt', 'scarf', 'beard', 'coat', 'robe', 'crest', 'neck', 'strap', 'arm', 'collar', 'tail', 'goggles', 'ear'}

    def lightcol(x, y, m, t, part):
        c = PAL[m][max(-2, min(2, t))]
        if not light: return c
        lo, hi = span[(part, x)]; n = hi - lo + 1; fr = (y - lo) / max(1, n - 1)
        def dist(dy):
            for k_ in range(1, 4):
                qq = allp.get((x, y + dy * k_))
                if qq is None or qq[2] != part: return k_
            return 9
        R_ = PAL[m]; up1 = R_[max(-2, min(2, t + 1))]; up2 = R_[max(-2, min(2, t + 2))]
        skinlike = part in ('head', 'neck', 'ear')
        if light == 'gold':   # GOLD FROM BELOW: a bright warm rim on every lower edge (chin, nose, cheeks, brows), the crown in cool shadow; hues kept
            glow = hx('ffd23c'); hot = hx('fff2b0'); cool = hx('3a3c78')
            if part in face_parts:
                if m in ('eyew', 'teeth', 'white', 'star'): return mix(c, hx('fff6d8'), .2)
                if m == 'ink': return c
                if part == 'brow': return mix(c, glow, .25)
                return mix(c, glow, .1)
            dd = dist(1)
            if dd == 1 and fr > .15: return mix(up2, hot, .45)
            if dd == 2 and fr > .25: return mix(up1, glow, .35)
            lo, mid = (.5, .3) if skinlike else (.72, .58)
            if fr >= lo: return mix(up1, glow, .28)
            if fr >= mid: return mix(up1 if skinlike else c, glow, .2)
            return mix(c, cool, .3)
        if light == 'goldB':   # VARIATION B: night-dark face, only a hard gold rim on every down-facing edge, gold in the eyes
            glow = hx('ffd23c'); hot = hx('fff2b0'); amb = hx('1c0e2e')
            if part in face_parts:
                if m in ('eyew', 'teeth', 'white'): return mix(c, hx('ffe8a0'), .4)
                if m.startswith('iris'): return mix(c, glow, .55 if t >= 0 else .25)
                return mix(c, glow, .1)
            d = 9
            for k_ in range(1, 4):
                qq = allp.get((x, y + k_))
                if qq is None or qq[2] != part: d = k_; break
            if d == 1: return mix(c, hot, .7)
            if d == 2: return mix(mix(c, glow, .55), amb, .1)
            if d == 3 and fr > .5: return mix(mix(c, glow, .3), amb, .3)
            return mix(c, amb, .66)
        if light == 'goldC':   # VARIATION C: a warm flood, the whole face glows, only the crown stays in shadow
            glow = hx('ffd23c'); hot = hx('fff6c8'); amb = hx('3a1c3a')
            if part in face_parts:
                if m in ('eyew', 'teeth', 'white', 'star'): return mix(c, hot, .3)
                return mix(c, glow, .2)
            edge = (x, y + 1) not in allp or allp[(x, y + 1)][2] != part
            if edge and fr > .2: return mix(c, hot, .65)
            if part in ('head', 'neck', 'ear') or fr >= .4: return mix(c, glow, .38)
            if fr >= .28: return mix(mix(c, glow, .2), amb, .2)
            return mix(c, amb, .4)
        if light == 'red':   # RED FROM ABOVE: the crown, hair, brow ridge, nose bridge and cheekbones lit hot red-pink; the lower face in red-violet shadow, still readable
            red = hx('ff2e63'); hot = hx('ffb0c8'); vio = hx('4a1450')
            if part in face_parts:
                if m in ('eyew', 'teeth', 'white'): return mix(c, hx('ffd6e2'), .2)
                if m == 'ink': return c
                if part == 'brow': return mix(c, red, .3)
                return mix(c, red, .18)
            du = dist(-1)
            if du == 1 and fr < .8: return mix(up2, hot, .5)
            if du == 2 and fr < .7: return mix(up1, red, .4)
            if skinlike:
                cy_ = getattr(img, 'cheek', None)
                if cy_ and cy_ <= y <= cy_ + 1: return mix(up1, red, .38)          # the cheekbones catch the light
                if fr <= .42: return mix(up1, red, .42)
                if fr <= .55: return mix(mix(c, vio, .2), red, .26)
                return mix(mix(c, vio, .48), red, .1)
            if fr <= .34: return mix(up1, red, .44)
            if fr <= .48: return mix(mix(c, vio, .22), red, .26)
            return mix(mix(c, vio, .52), red, .08)
        return c

    for (x, y), (m, t, part) in px.items():
        if out.get((x, y)) == 'L':
            c = OL if not light else (mix(OL, hx('5a3a10'), .25) if light == 'gold' and allp.get((x, y + 1), (0, 0, None))[2] != part else OL)
        else:
            c = lightcol(x, y, m, t, part)
        P[x, y] = c + (255,)
    for (x, y), (m, t, part) in img.fx.items():
        c = PAL[m][max(-2, min(2, t))]
        if light == 'gold' and m not in ('tear', 'star', 'white', 'sweat'): c = mix(c, hx('ffd23c'), .3)
        if light == 'red' and m not in ('white',): c = mix(c, hx('ff2e63'), .25)
        P[x, y] = c + (255,)
    for (x, y) in ring:
        if 0 <= x < img.w and 0 <= y < img.h:
            P[x, y] = OL + (255,)
    return im


# ------------------------------------------------------------------ face features (character grids). '.'=skip
# eye (left on screen; mirrored for the right eye). K lash/line, W white, w white in lid shadow, I iris, i iris dark, L iris light, P pupil
EYES = {
    'open': [
        "KK.KKKKKKK...",
        ".KKKKKKKKKKK.",
        "..KwiiiiiiwK.",
        "..WiiPPPPiiW.",
        "..WiPPPPPPiW.",
        "..WiPPPPPPiW.",
        "..WIiPPPPiIW.",
        "..WIIiiiiIIW.",
        "..WIIIIIIIIW.",
        "..WILLLLLLIW.",
        "..WWILLLLIWW.",
        "...kWIIIIWk..",
        "....kkkkkk...",
    ],
    'wow': [
        "....KKKKK....",
        ".KKKKKKKKKKK.",
        "KKKiiiiiiiKKK",
        ".WiiiiiiiiiW.",
        ".WiIIIIIIIiW.",
        "WWiIIIIIIIiWW",
        "WiIIIIIIIIIiW",
        "WIIIIIIIIIIIW",
        "WILLLLLLLLLIW",
        "WILLLLLLLLLIW",
        ".WILLLLLLLIW.",
        ".WWIIIIIIIWW.",
        "..kWWWWWWWk..",
        "...kkkkkkk...",
    ],
    'terror': [
        "...KKKKKKK...",
        ".KKwwwwwwwKK.",
        "kWWWWWWWWWWWk",
        "kWWWWWWWWWWWk",
        "WWWWWWWWWWWWW",
        "WWWWWWiWWWWWW",
        "WWWWWiPiWWWWW",
        "WWWWWWiWWWWWW",
        "kWWWWWWWWWWWk",
        "kWWWWWWWWWWWk",
        ".kWWWWWWWWWk.",
        "..KKWWWWWKK..",
        "....KKKKK....",
    ],
    'squeeze': [
        "KK...........",
        ".KKKK........",
        "...KKKKK.....",
        "......KKKKKK.",
        "...KKKKK.....",
        ".KKKK........",
        "KK...........",
    ],
    'grin': [
        "KK.KKKKKKK...",
        ".KKKKKKKKKKK.",
        "..KwiiiiiiwK.",
        "..WiiPPPPiiW.",
        "..WiPPPPPPiW.",
        "..WIiPPPPiIW.",
        "..WILLLLLLIW.",
        "..kkWLLLLWkk.",
        "....kkkkkk...",
    ],
    'det': [
        "KKK..........",
        ".KKKKKK......",
        "..KKKKKKKKKK.",
        "..KwiiiiKKKKK",
        "..WiiPPPPiKK.",
        "..WiPPPPPPiW.",
        "..WIiPPPPiIW.",
        "..WILLLLLLIW.",
        "...kWIIIIWk..",
        "....kkkkkk...",
    ],
}
EYEKEY = lambda iris, skin='skin2': {'k': (skin, -2), 'K': ('ink', 0), 'W': ('eyew', 0), 'w': ('eyew', -1), 'I': (iris, 0), 'i': (iris, -1), 'L': (iris, 1), 'P': (iris, -2)}

MOUTHS = {
    'grin': [
        "K.............KK",
        "KKKKKKKKKKKKKKK.",
        ".KTTTTTTTTTTTK..",
        ".KTTTTTTTTTTTK..",
        "..KTTTTTTTTTK...",
        "...KKKKKKKKK....",
    ],
    'wow': [
        "..KKKKK..",
        ".KMMMMMK.",
        "KMMMMMMMK",
        "KMMMMMMMK",
        "KMMMMMMMK",
        "KMMtttMMK",
        ".KtttttK.",
        "..KKKKK..",
    ],
    'laugh': [
        "KKKKKKKKKKKKKKK",
        "KTTTTTTTTTTTTTK",
        "KMMMMMMMMMMMMMK",
        ".KMMMMMMMMMMMK.",
        ".KMMMMMMMMMMMK.",
        "..KMMMtttMMMK..",
        "...KMtttttMK...",
        "....KKKKKKK....",
    ],
    'terror': [
        "..KKKKKKKKKKK..",
        ".KTTKTTKTTKTTK.",
        "KTTTKTTKTTKTTTK",
        "KTTTKTTKTTKTTTK",
        ".KKKKKKKKKKKKK.",
    ],
    'det': [
        "...........KK",
        "..........K..",
        ".KKKKKKKKK...",
        "KK...........",
    ],
}
MOUTHKEY = {'K': ('ink', 0), 'T': ('teeth', 0), 't': ('tongue', 0), 'M': ('mouth', -1)}


def eye(img, x, y, kind, iris, flip=False, skin='skin2'):
    rows = EYES[kind]
    img.grid(x, y, rows, EYEKEY(iris, skin), 'eye', flip)


def mouth(img, cx, y, kind, flip=False):
    rows = MOUTHS[kind]; w = len(rows[0])
    img.grid(cx - w // 2, y, rows, MOUTHKEY, 'mouth', flip)


def star(img, cx, cy, mat='white', big=True, fx=True):
    pts = [(0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)]
    if big: pts += [(-2, 0), (2, 0), (0, -2), (0, 2)]
    for (dx, dy) in pts: img.put(cx + dx, cy + dy, mat, 0 if (dx, dy) != (0, 0) else 1, 'eye', fx)


def sparkle(img, cx, cy, n=3, mat='star'):
    for k in range(1, n + 1):
        t = 1 if k < n else 0
        for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)): img.put(cx + dx, cy + dy, mat, t, 'fxface', True)
    img.put(cx, cy, 'white', 0, 'fxface', True)


def drop(img, x, y, mat='sweat', size=2, fx=True):
    """a teardrop pointing up (sweat flying)"""
    rows = {1: ["K", "S", "s"], 2: [".K.", ".S.", "SSs", "Sss", ".s."], 3: ["..K..", "..S..", ".SSs.", "SHSss", "SSsss", ".sss.", "..s.."]}[size]
    img.grid(x, y, rows, {'K': (mat, 1), 'S': (mat, 0), 's': (mat, -1), 'H': ('white', 0)}, 'tear', fx=fx)


def blush(img, x, y, n=3):
    """a soft pink patch with two hatch strokes (anime blush)"""
    for i in range(6): img.put(x + i, y, 'blush', 0, 'fxface')
    for i in range(5): img.put(x + i, y + 1, 'blush', -1, 'fxface')
    img.put(x + 1, y, 'blush', 1, 'fxface'); img.put(x + 4, y, 'blush', 1, 'fxface')


# ------------------------------------------------------------------ shared body bits
def face_base(img, skin, cx=48, cy=50, rx=24, chin=84, jaw=1.0, ears=True, earmat=None, earw=3):
    """head: cranium ellipse + a tapering anime jaw"""
    if ears:
        e = img.part('ear')
        for sx in (-1, 1):
            img.ell(cx + sx * (rx + 1), cy + 9, earw, 5, earmat or skin, 0, e)
            img.ell(cx + sx * (rx + 1), cy + 10, earw * .45, 2.6, earmat or skin, -1, e)
    hd = img.part('head')
    img.ell(cx, cy, rx, rx + 1, skin, 0, hd)
    j = rx * jaw
    img.poly([(cx - rx, cy), (cx - j + 1, cy + 12), (cx - j * .66, chin - 9), (cx - j * .3, chin - 2), (cx - 3, chin), (cx + 3, chin), (cx + j * .3, chin - 2), (cx + j * .66, chin - 9), (cx + j - 1, cy + 12), (cx + rx, cy)], skin, 0, hd)
    return hd


def neck(img, skin, cx=48, y0=74, y1=96, w=5):
    n = img.part('neck')
    img.poly([(cx - w, y0), (cx + w, y0), (cx + w + 1, y1), (cx - w - 1, y1)], skin, -1, n)
    img.poly([(cx - w, y0), (cx + w, y0), (cx + w, y0 + 11), (cx - w, y0 + 13)], skin, -2, n)
    img.poly([(cx - w - 1, y0 + 15), (cx + w + 1, y0 + 15), (cx + w + 1, y1), (cx - w - 1, y1)], skin, 0, n)
    return n


def hair_shadow(img, hd, hair_parts, skin, depth=2):
    """the hair casts its shape onto the skin just below it"""
    for (x, y), q in list(img.px.items()):
        if q[2] != hd or q[1] < -1: continue
        for k in range(1, depth + 1):
            a = img.px.get((x, y - k)); b2 = img.px.get((x - 1, y - k))
            if (a and a[2] in hair_parts) or (b2 and b2[2] in hair_parts and k == 1):
                img.px[(x, y)] = (q[0], -1, hd); break


# ------------------------------------------------------------------ THE CAPTAIN: copper spiky hair (gale), teal eyes, teal scarf, cream shirt, brown strap
def hair_captain(img, wind=0, part=None, back=False):
    hp = part
    w = [0, 4, 8, 6][wind]    # wind pushes the spikes to the right (frames 1-3)
    v = w // 2
    if back:
        img.poly([(26, 44), (20, 70), (30, 64), (30, 76), (38, 62), (58, 62), (66, 76 - v), (68 + v, 64), (76 + w, 70 - v), (70, 44)], 'copper', -1, hp)
        return
    img.ell(48, 34, 27, 15, 'copper', 0, hp)
    spikes = [  # (base, tip, base): big locks swept to the right (gale), uneven on purpose
        ((22, 44), (7 + w, 30 + v), (28, 28)),
        ((25, 30), (19 + w, 8 + v), (40, 21)),
        ((37, 22), (45 + w, 1 + v), (52, 20)),
        ((48, 20), (67 + w, 4 + v), (62, 24)),
        ((58, 22), (85 + w, 15 + v), (70, 32)),
        ((66, 30), (91 + w, 37 + v), (74, 44)),
    ]
    for a, t, b in spikes: img.poly([a, t, b], 'copper', 0, hp)
    # small notches that break the crown's outline
    for a, t, b in (((30, 22), (27 + w, 13 + v), (34, 21)), ((60, 22), (70 + w, 15 + v), (64, 25))):
        img.poly([a, t, b], 'copper', 0, hp)
    # side locks over the temples
    img.poly([(22, 38), (31, 40), (31, 58), (26, 68), (23, 56)], 'copper', 0, hp)
    img.poly([(74, 38), (65, 40), (65, 58), (70 + v, 68), (73, 56)], 'copper', 0, hp)
    # bangs: big pointed locks with skin showing between them
    locks = [((26, 36), (30, 58), (38, 40)), ((32, 36), (39, 53), (46, 38)), ((42, 37), (46 + v, 48), (53, 37)),
             ((50, 36), (58, 53), (62, 38)), ((58, 36), (67, 57), (71, 40))]
    for a, t, b in locks: img.poly([a, t, b], 'copper', 0, hp)
    img.poly([(25, 28), (71, 28), (72, 38), (24, 38)], 'copper', 0, hp)


def shade_hair_captain(img, hp, wind=0):
    img.autoshade(hp, d=(1, 2), t=-1, hl=(1, 2), hlt=1)
    # the light band across the crown (the sprite's lighter top), and its hot spot
    img.tpoly([(26, 26), (42, 15), (60, 16), (66, 22), (58, 24), (44, 21), (30, 30)], 1, {hp})
    img.tpoly([(40, 17), (48, 13), (55, 16), (47, 18)], 2, {hp})
    # strand lines in the bangs
    for x0, x1 in ((35, 37), (44, 45), (53, 56), (61, 64)):
        img.line([(x0, 40), (x1, 47)], 'copper', -1, hp)


def body_captain(img, wind=0):
    w = [0, 2, 5, 3][wind]
    sh = img.part('shirt')
    img.poly([(2, 112), (6, 104), (18, 98), (34, 94), (42, 92), (54, 92), (62, 94), (78, 98), (90, 104), (94, 112)], 'shirt', 0, sh)
    img.autoshade(sh, d=(-2, 0), t=-1)
    img.tpoly([(2, 108), (94, 108), (94, 112), (2, 112)], -1, {sh})
    img.line([(20, 100), (16, 112)], 'shirt', -1, sh); img.line([(76, 100), (80, 112)], 'shirt', -1, sh)
    img.line([(30, 104), (34, 112)], 'shirt', -1, sh); img.line([(66, 104), (62, 112)], 'shirt', -1, sh)
    st = img.part('strap')
    img.poly([(18, 99), (25, 97), (62, 112), (52, 112)], 'strap', 0, st)
    img.autoshade(st, d=(0, 1), t=-1)
    sc = img.part('scarf')
    img.poly([(34, 86), (62, 86), (67, 93), (62, 102), (34, 102), (29, 93)], 'scarf', 0, sc)
    img.ell(63, 100, 5, 4, 'scarf', 0, sc)
    tail = [(60, 101), (67, 101), (72 + w * 2, 108 - w * 2), (76 + w * 3, 112 - w * 3), (68 + w * 2, 112), (62, 107)]
    img.poly(tail, 'scarf', 0, sc)
    if wind:
        # the scarf's second tail whips out to the right as a waving ribbon (3 phases)
        ph = [0, 0, 3, -3][wind]
        pts_top = [(62, 88), (70, 84 + ph), (78, 82 - ph), (86, 80 + ph), (96, 76 - ph)]
        pts_bot = [(96, 86 - ph), (86, 90 + ph), (78, 92 - ph), (70, 95 + ph), (64, 100)]
        img.poly(pts_top + pts_bot, 'scarf', 0, sc)
    img.autoshade(sc, d=(0, 2), t=-1, hl=(0, 2), hlt=1)
    img.tpoly([(30, 97), (66, 97), (62, 102), (34, 102)], -1, {sc})
    img.tpoly([(33, 87), (62, 87), (63, 89), (32, 89)], 1, {sc})
    for x in (36, 44, 52): img.line([(x, 90), (x + 4, 100)], 'scarf', -2, sc)
    return sh


def arm_fist(img, skin, cx, cy, sleeve='shirt', part_name='arm', fist_mat=None, bare=True, big=False):
    """a raised fist (cheering): (cx, cy) = the top of the fist; the forearm slants down out of frame, the rolled sleeve at the bottom"""
    a = img.part(part_name)
    fa = skin if bare else sleeve
    g = 2 if big else 0
    img.poly([(cx - 5 - g, cy + 9), (cx + 6 + g, cy + 9), (cx + 12 + g, 104), (cx - 2 - g, 104)], fa, 0, a)
    img.autoshade(a, d=(-2, 0), t=-1)
    sl = img.part(part_name + 's')
    img.poly([(cx - 4, 100), (cx + 13, 98), (cx + 16, 112), (cx - 4, 112)], sleeve, 0, sl)
    img.tpoly([(cx - 4, 100), (cx + 13, 98), (cx + 13, 101), (cx - 4, 103)], 1, {sl})
    img.autoshade(sl, d=(-2, 0), t=-1)
    f = img.part(part_name + 'f')
    fm = fist_mat or skin
    img.ell(cx, cy + 5, 7 + g, 7 + g // 2, fm, 0, f)
    for i in range(3): img.line([(cx - 4 + i * 3, cy), (cx - 4 + i * 3, cy + 3)], fm, -1, f)
    img.line([(cx - 6, cy + 4), (cx + 6, cy + 4)], fm, -1, f)
    img.line([(cx - 5, cy + 7), (cx - 1, cy + 9)], fm, -1, f)
    img.put(cx - 3, cy - 1, fm, 1, f); img.put(cx - 2, cy - 1, fm, 1, f)
    return a


def rail(img, hands, skin, y=101):
    """the ship's rail across the bottom, gripped hard (TERROR)"""
    r = img.part('rail')
    img.poly([(0, y), (96, y), (96, y + 9), (0, y + 9)], 'wood', 0, r)
    img.tpoly([(0, y), (96, y), (96, y + 1), (0, y + 1)], 1, {r})
    img.tpoly([(0, y + 6), (96, y + 6), (96, y + 9), (0, y + 9)], -1, {r})
    for x in range(4, 96, 22): img.line([(x, y + 3), (x + 6, y + 3)], 'wood', -1, r)
    for hx_ in hands:
        h = img.part('hand%d' % hx_)
        img.poly([(hx_ - 8, y - 5), (hx_ + 8, y - 5), (hx_ + 9, y + 5), (hx_ - 9, y + 5)], skin, 0, h)
        for i in range(4): img.line([(hx_ - 6 + i * 4, y - 2), (hx_ - 6 + i * 4, y + 4)], skin, -1, h)
        img.line([(hx_ - 7, y - 5), (hx_ + 7, y - 5)], skin, 1, h)
        img.tpoly([(hx_ - 9, y + 3), (hx_ + 9, y + 3), (hx_ + 9, y + 5), (hx_ - 9, y + 5)], -1, {h})


# ------------------------------------------------------------------ expressions: brows, eyes, mouth, extras
def brows(img, kind, cx, y, mat, thick=2, spread=10, length=9):
    b = 'brow'
    L = cx - spread; R = cx + spread
    if kind == 'grin':    # relaxed arcs, one cocked up
        L_pts = [(L - length, y + 1), (L - 4, y - 1), (L, y)]; R_pts = [(R, y - 1), (R + 4, y - 3), (R + length, y - 1)]
    elif kind == 'wow':   # raised high arcs
        L_pts = [(L - length, y - 1), (L - 5, y - 4), (L, y - 3)]; R_pts = [(R, y - 3), (R + 5, y - 4), (R + length, y - 1)]
    elif kind == 'tears':  # raised in the middle (overwhelmed)
        L_pts = [(L - length, y + 1), (L - 4, y - 1), (L, y - 3)]; R_pts = [(R, y - 3), (R + 4, y - 1), (R + length, y + 1)]
    elif kind == 'terror':  # steep worry: inner ends way up
        L_pts = [(L - length, y + 2), (L - 3, y - 1), (L + 1, y - 5)]; R_pts = [(R - 1, y - 5), (R + 3, y - 1), (R + length, y + 2)]
    else:  # determined: inner ends down hard
        L_pts = [(L - length, y - 3), (L - 4, y - 1), (L + 1, y + 2)]; R_pts = [(R - 1, y + 2), (R + 4, y - 1), (R + length, y - 3)]
    # a dark core line on top, the hair's deepest tone under it: readable even over the hair
    for pts in (L_pts, R_pts):
        if thick > 1: img.line([(x, y + 1) for x, y in pts], mat, -2, b, True, 1)
        if thick > 2: img.line([(x, y + 2) for x, y in pts], mat, -2, b, True, 1)
        img.line(pts, 'ink', 0, b, True, 1)


def expression(img, ch, ex, wind=0):
    """draw the face features for one expression. ch = the character's face spec"""
    cx, ey, iris, skin = ch['cx'], ch['eye_y'], ch['iris'], ch['skin']
    EW = 13
    lx, rx = cx - ch['eye_dx'] - EW, cx + ch['eye_dx']
    my = ch['mouth_y']; by = ey - 3
    bm = ch['brow']; bt = ch.get('bt', 2); bl = ch.get('bl', 10); bd = ch['eye_dx'] + 1
    if ex == 'grin':
        brows(img, 'grin', cx, by, bm, bt, bd, bl)
        eye(img, lx, ey + 1, 'grin', iris, False, skin); eye(img, rx, ey + 1, 'grin', iris, True, skin)
        hl(img, lx, rx, ey + 1, ch)
        mouth(img, cx + 1, my, 'grin')
        blush(img, lx + 2, ey + 11); blush(img, rx + 4, ey + 11)
    elif ex == 'wow':
        brows(img, 'wow', cx, by - 2, bm, bt, bd, bl)
        eye(img, lx, ey - 2, 'wow', iris, False, skin); eye(img, rx, ey - 2, 'wow', iris, True, skin)
        for x in (lx, rx):
            star(img, x + 6, ey + 5, 'star', True, False)
            img.put(x + 3, ey + 1, 'white', 0, 'eye'); img.put(x + 4, ey + 1, 'white', 0, 'eye'); img.put(x + 3, ey + 2, 'white', 0, 'eye')
            img.put(x + 9, ey + 9, 'white', 0, 'eye')
        mouth(img, cx, my - 1, 'wow')
        blush(img, lx + 1, ey + 13); blush(img, rx + 5, ey + 13)
        # shock sparkles around the head
        for (x, y, n) in ch.get('spark', ((10, 30, 3), (86, 24, 3), (14, 60, 2), (84, 62, 2))): sparkle(img, x, y, n)
    elif ex == 'tears':
        brows(img, 'tears', cx, by, bm, bt, bd, bl)
        eye(img, lx, ey + 3, 'squeeze', iris, False, skin); eye(img, rx, ey + 3, 'squeeze', iris, True, skin)
        mouth(img, cx, my - 2, 'laugh')
        # two waterfalls of tears, streaming out and down the cheeks
        for x, s in ((lx + 3, -1), (rx + 8, 1)):
            for k in range(0, 18):
                xx = x + s * (k // 4); yy = ey + 9 + k
                img.put(xx, yy, 'tear', 0, 'tear', True); img.put(xx + 1, yy, 'tear', 1 if k % 5 == 0 else -1, 'tear', True)
            for k, (dx, dy) in enumerate(((s * 9, 2), (s * 13, 8), (s * 12, 16))):
                drop(img, x + dx, ey + dy, 'tear', 2 if k < 2 else 1)
        blush(img, lx + 4, ey + 12); blush(img, rx + 2, ey + 12)
    elif ex == 'terror':
        brows(img, 'terror', cx, by - 2, bm, bt, bd, bl)
        eye(img, lx, ey - 1, 'terror', iris, False, skin); eye(img, rx, ey - 1, 'terror', iris, True, skin)
        mouth(img, cx, my + 1, 'terror')
        # the face drains pale (one tone up), and blue gloom lines hang down from the hair
        for (x, y), q in list(img.px.items()):
            if q[0] == skin and q[2] in ('head', 'ear', 'neck'): img.px[(x, y)] = (q[0], min(2, q[1] + 1), q[2])
        for x in range(cx - 18, cx + 19, 2):
            for y in range(ey - 9, ey - 1):
                q = img.px.get((x, y))
                if q and q[0] == skin and q[2] == 'head' and (y - (ey - 9)) < 2 + (x * 5 % 7) // 2 and (x // 2) % 2 == 0: img.put(x, y, 'gill', 0, 'fxface')
        for (x, y, sz) in ch.get('sweat', ((12, 34, 3), (80, 28, 3), (6, 56, 3), (86, 50, 2), (72, 12, 2), (20, 16, 2))):
            drop(img, x, y, 'sweat', sz)
    elif ex == 'det':
        brows(img, 'det', cx, by + 1, bm, bt, bd, bl)
        eye(img, lx, ey + 1, 'det', iris, False, skin); eye(img, rx, ey + 1, 'det', iris, True, skin)
        for x in (lx, rx): img.put(x + 4, ey + 6, 'white', 0, 'eye'); img.put(x + 4, ey + 7, 'white', 0, 'eye')
        mouth(img, cx + 1, my + 1, 'det')


def hl(img, lx, rx, y, ch, small=False):
    """eye highlights: upper left of the iris on both eyes (one light)"""
    for x in (lx, rx):
        if small: img.put(x + 3, y + 1, 'white', 0, 'eye'); continue
        for (dx, dy) in ((4, 3), (5, 3), (4, 4), (5, 4)): img.put(x + dx, y + dy, 'white', 0, 'eye')
        img.put(x + 8, y + 6, 'white', 0, 'eye')


def shade_face(img, hd, skin, hair_parts, cx=48, cy=50, nose=69, jaw=81):
    img.autoshade(hd, d=(-2, 0), t=-1)
    hair_shadow(img, hd, hair_parts, skin, 2)
    for (x, y) in ((cx - 1, nose), (cx, nose + 1), (cx + 1, nose + 1)): img.put(x, y, skin, -1, hd)      # the nose
    img.put(cx - 1, nose - 1, skin, 1, hd)
    if jaw: img.tpoly([(cx - 12, jaw), (cx + 12, jaw), (cx + 4, jaw + 4), (cx - 4, jaw + 4)], -1, {hd})     # under the jaw


# ------------------------------------------------------------------ build one bust
CHARS = {}


def captain(ex, wind=0):
    img = Img(); img.lightline = 70; img.cheek = 67
    ch = dict(cx=48, eye_y=55, eye_dx=4, mouth_y=74, iris='irisT', skin='skin2', brow='copper')
    hb = img.part('hairback'); hair_captain(img, wind, hb, back=True)
    body_captain(img, wind)
    neck(img, 'skin2')
    hd = face_base(img, 'skin2')
    h = img.part('hair'); hair_captain(img, wind, h); shade_hair_captain(img, h, wind)
    shade_face(img, hd, 'skin2', {h})
    if ex == 'tears': arm_fist(img, 'skin2', 82, 58, 'shirt')
    if ex == 'terror': rail(img, (24, 72), 'skin2')
    expression(img, ch, ex, wind)
    return img


CHARS['captain'] = captain

# ------------------------------------------------------------------ BRAKKA: the boilerwright. Big, bald, goggles on the brow, a full red beard, leather straps, a wrench
def wrench(img, x, y, ang=-60, L=44, part='wrench'):
    """a big iron wrench: (x, y) = the grip, pointing at ang degrees (0 = right, -90 = up)"""
    p = img.part(part)
    a = math.radians(ang); dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
    hx0, hy0 = x - dx * 6, y - dy * 6; hx1, hy1 = x + dx * L, y + dy * L
    w = 4
    img.poly([(hx0 + nx * w, hy0 + ny * w), (hx1 + nx * w, hy1 + ny * w), (hx1 - nx * w, hy1 - ny * w), (hx0 - nx * w, hy0 - ny * w)], 'iron', 0, p)
    # the open jaw head
    cx, cy = x + dx * (L + 5), y + dy * (L + 5)
    img.ell(cx, cy, 11, 10, 'iron', 0, p)
    jx, jy = cx + dx * 8, cy + dy * 8
    img.ell(jx, jy, 5.5, 5.5, 'iron', 0, None)
    for (xx, yy) in list(img.px):
        if (xx + .5 - jx) ** 2 + (yy + .5 - jy) ** 2 <= 5.5 ** 2 + 2 and img.px[(xx, yy)][2] in (p, None): del img.px[(xx, yy)]
    img.autoshade(p, d=(1, 1), t=-1, hl=(1, 1), hlt=1)
    # a brass band on the handle
    for k in (14, 15, 16):
        bx, by = x + dx * k, y + dy * k
        for j in range(-w, w + 1): img.put(bx + nx * j, by + ny * j, 'brass', 0, p)


def brakka(ex, wind=0):
    img = Img(); img.lightline = 72; img.cheek = 67
    w = [0, 3, 6, 4][wind]
    ch = dict(cx=48, eye_y=55, eye_dx=5, mouth_y=76, iris='irisR', skin='skin3', brow='beard', bt=3, bl=11,
              sweat=((8, 30, 3), (84, 26, 3), (4, 52, 3), (90, 48, 2), (74, 10, 2), (18, 12, 2)))
    # body: huge shoulders in an olive work shirt, leather braces with brass buckles
    bd = img.part('body')
    img.poly([(-2, 112), (0, 98), (10, 90), (28, 86), (40, 84), (56, 84), (68, 86), (86, 90), (96, 98), (98, 112)], 'olive', 0, bd)
    img.autoshade(bd, d=(-2, 0), t=-1, hl=(0, 2), hlt=1)
    img.line([(14, 96), (10, 112)], 'olive', -1, bd); img.line([(82, 96), (86, 112)], 'olive', -1, bd)
    img.line([(4, 100), (18, 94)], 'olive', -1, bd); img.line([(92, 100), (78, 94)], 'olive', -1, bd)
    st = img.part('strap')
    img.poly([(22, 88), (30, 87), (36, 112), (26, 112)], 'leather', 0, st)
    img.poly([(74, 88), (66, 87), (60, 112), (70, 112)], 'leather', 0, st)
    img.autoshade(st, d=(-1, 0), t=-1, hl=(1, 0), hlt=1)
    rg = img.part('ring')
    for bx in (30, 66):
        img.poly([(bx - 4, 100), (bx + 4, 100), (bx + 4, 107), (bx - 4, 107)], 'brass', 0, rg)
        img.poly([(bx - 2, 102), (bx + 2, 102), (bx + 2, 105), (bx - 2, 105)], 'leather', -2, rg)
    img.autoshade(rg, d=(1, 1), t=-1, hl=(1, 1), hlt=1)
    hd = face_base(img, 'skin3', cx=48, cy=48, rx=27, chin=88, jaw=1.12, earw=4)
    img.ell(48, 40, 28, 18, 'skin3', 0, hd)   # a broad, flat-topped dome
    img.autoshade(hd, d=(-2, 0), t=-1)
    # the bald dome: a big highlight
    img.tell(56, 30, 11, 7, 1, {hd}); img.tell(58, 28, 5, 3, 2, {hd})
    for (x, y) in ((47, 70), (48, 71), (49, 71), (50, 71)): img.put(x, y, 'skin3', -1, hd)
    img.put(47, 69, 'skin3', 1, hd)
    # goggles pushed up on the forehead: a strap round the head, two brass rims, teal lenses
    gs = img.part('gstrap')
    img.poly([(20, 38), (76, 38), (76, 43), (20, 43)], 'leather', 0, gs, only={hd})
    img.tpoly([(20, 42), (76, 42), (76, 43), (20, 43)], -1, {gs})
    for gx in (37, 59):
        g = img.part('goggle%d' % gx)
        img.ell(gx, 39, 9, 8, 'brass', 0, g)
        img.autoshade(g, d=(1, 1), t=-1, hl=(1, 1), hlt=1)
        l = img.part('lens%d' % gx)
        img.ell(gx, 39, 6, 5, 'lens', 0, l)
        img.tpoly([(gx - 6, 36), (gx + 6, 36), (gx + 6, 38), (gx - 6, 38)], 1, {l})
        img.put(gx - 3, 36, 'white', 0, l); img.put(gx - 2, 36, 'white', 0, l); img.put(gx - 3, 37, 'white', 0, l)
        img.tpoly([(gx - 6, 41), (gx + 6, 41), (gx + 6, 45), (gx - 6, 45)], -1, {l})
    bp = img.part('bridge'); img.poly([(45, 37), (51, 37), (51, 41), (45, 41)], 'brass', -1, bp)
    # the beard: a big red mass from the cheeks down over the jaw and neck, swept by the wind
    bb = img.part('beard')
    img.poly([(21, 58), (27, 60), (33, 72), (42, 76), (54, 76), (63, 72), (69, 60), (75, 58), (76, 72), (70 + w, 88), (62 + w, 98), (54 + w * 2, 104), (48 + w * 2, 110), (42 + w, 104), (32 + w, 96), (24, 86), (20, 72)], 'beard', 0, bb)
    for (a, t, b) in (((32, 96), (28 + w, 104), (38, 100)), ((60, 98), (66 + w * 2, 106), (56, 102)), ((44, 104), (48 + w * 2, 112), (52, 106))):
        img.poly([a, t, b], 'beard', 0, bb)
    img.autoshade(bb, d=(-1, 2), t=-1, hl=(0, 1), hlt=1)
    for x0 in (30, 38, 46, 54, 62):
        img.line([(x0, 82), (x0 + 1 + w // 2, 92)], 'beard', -1, bb)
    # the moustache: two heavy swoops over the mouth
    ms = img.part('moustache')
    img.poly([(48, 70), (36, 72), (31, 78), (36, 76), (44, 76), (48, 74)], 'beard', 0, ms)
    img.poly([(48, 70), (60, 72), (65 + w // 2, 78), (60, 76), (52, 76), (48, 74)], 'beard', 0, ms)
    img.autoshade(ms, d=(0, 1), t=-1, hl=(0, 1), hlt=1)
    # the mouth sits in the beard, under the moustache
    if ex == 'tears':
        wrench(img, 80, 58, -75, 34); arm_fist(img, 'skin3', 80, 54, 'olive', bare=True, big=True)
    if ex == 'terror': rail(img, (20, 76), 'skin3', 102)
    expression(img, ch, ex, wind)
    return img


CHARS['brakka'] = brakka


# ------------------------------------------------------------------ TIDE: the reef singer. Pale sea-born, a coral fin crest, fin ears, ivory robe with coral trim
def tide(ex, wind=0):
    img = Img(); img.lightline = 70; img.cheek = 67
    w = [0, 3, 6, 4][wind]
    ch = dict(cx=48, eye_y=55, eye_dx=4, mouth_y=75, iris='irisB', skin='fishpale', brow='coral', bt=2, bl=9)
    # the crest: a fan of coral fin rays rising from the brow, spines poking past a scalloped membrane
    cr = img.part('crest')
    root = (48, 46); R = 48; rays = [-158, -138, -118, -99, -81, -62, -42, -22]
    tips = []
    for k, ang in enumerate(rays):
        a_ = math.radians(ang + (w * 2 if k > 0 else w))
        r_ = R - abs(ang + 90) * .12
        tips.append((root[0] + math.cos(a_) * r_, root[1] + math.sin(a_) * r_))
    mem = [root]
    for k in range(len(tips)):
        mem.append(tips[k])
        if k + 1 < len(tips):
            mx, my = (tips[k][0] + tips[k + 1][0]) / 2, (tips[k][1] + tips[k + 1][1]) / 2
            mem.append((root[0] + (mx - root[0]) * .8, root[1] + (my - root[1]) * .8))
    img.poly(mem, 'coral', 0, cr)
    img.autoshade(cr, d=(1, 2), t=-1, hl=(0, 2), hlt=1)
    img.tell(48, 12, 16, 9, 1, {cr})
    for t_ in tips: img.line([root, t_], 'coral', -2, cr)
    # the robe: a high wrapped collar, coral trim
    rb = img.part('robe')
    img.poly([(2, 112), (6, 102), (18, 96), (34, 92), (62, 92), (78, 96), (90, 102), (94, 112)], 'ivory', 0, rb)
    img.autoshade(rb, d=(-2, 0), t=-1)
    img.line([(22, 100), (18, 112)], 'ivory', -1, rb); img.line([(74, 100), (78, 112)], 'ivory', -1, rb)
    neck(img, 'fishpale')
    cl = img.part('collar')
    img.poly([(34, 86), (48, 104), (40, 112), (28, 112), (26, 96)], 'ivory', 0, cl)
    img.poly([(62, 86), (48, 104), (56, 112), (68, 112), (70, 96)], 'ivory', 0, cl)
    img.autoshade(cl, d=(-1, 1), t=-1, hl=(1, 0), hlt=1)
    tr = img.part('trim')
    img.line([(34, 86), (47, 103)], 'coral', 0, tr, w=2); img.line([(62, 86), (49, 103)], 'coral', 0, tr, w=2)
    # fin ears: spiny fans pointing out and back
    fe = img.part('finear')
    for sx in (-1, 1):
        bx = 48 + sx * 23
        img.poly([(bx, 52), (bx + sx * (12 + w // 2), 42 - w // 2), (bx + sx * 10, 52), (bx + sx * (13 + w // 2), 58), (bx, 64)], 'coral', 0, fe)
    img.autoshade(fe, d=(0, 1), t=-1, hl=(0, 1), hlt=1)
    for sx in (-1, 1):
        bx = 48 + sx * 23
        img.line([(bx, 56), (bx + sx * 10, 45)], 'coral', -2, fe); img.line([(bx, 59), (bx + sx * 11, 57)], 'coral', -2, fe)
    hd = face_base(img, 'fishpale', ears=False)
    # a short coral fringe swept to one side, and the crest's root
    hp = img.part('hair')
    img.ell(48, 36, 24, 11, 'coral', 0, hp)
    for (a_, t_, b_) in (((24, 34), (25, 54), (34, 40)), ((32, 34), (38, 50), (44, 38)), ((42, 35), (47, 47), (52, 35)),
                          ((50, 36), (57, 50), (62, 36)), ((60, 34), (70, 54), (72, 36))):
        img.poly([a_, t_, b_], 'coral', 0, hp)
    img.autoshade(hp, d=(1, 2), t=-1, hl=(1, 2), hlt=1)
    img.tpoly([(30, 31), (46, 27), (62, 29), (50, 33)], 2, {hp})
    shade_face(img, hd, 'fishpale', {hp})
    # pale blue scale marks on the temples, gill lines on the neck
    for (x, y) in ((27, 60), (29, 62), (27, 64), (69, 60), (67, 62), (69, 64)): img.put(x, y, 'gill', 0, 'fxface')
    if ex == 'tears': arm_fist(img, 'fishpale', 82, 58, 'ivory', bare=False)
    if ex == 'terror':
        # Tide hides behind the mast, peeking, gripping it
        m = img.part('mast')
        img.poly([(0, 0), (16, 0), (16, 112), (0, 112)], 'wood', 0, m)
        img.tpoly([(12, 0), (16, 0), (16, 112), (12, 112)], -1, {m}); img.tpoly([(1, 0), (3, 0), (3, 112), (1, 112)], 1, {m})
        for y in range(8, 112, 26): img.line([(2, y), (10, y + 2)], 'wood', -1, m)
        for hy in (60, 94):
            h = img.part('hand%d' % hy)
            img.poly([(10, hy - 7), (24, hy - 6), (25, hy + 5), (10, hy + 6)], 'fishpale', 0, h)
            for i in range(3): img.line([(14 + i * 4, hy - 4), (14 + i * 4, hy + 4)], 'fishpale', -1, h)
            img.line([(10, hy - 7), (22, hy - 6)], 'fishpale', 1, h)
    expression(img, ch, ex, wind)
    return img


CHARS['tide'] = tide


# ------------------------------------------------------------------ WREN: the chartkeeper. Dark skin, white hair tied in a tail, purple eyes, plum coat with a cream collar
def wren(ex, wind=0):
    img = Img(); img.lightline = 70; img.cheek = 68
    w = [0, 4, 8, 6][wind]; v = w // 2
    ch = dict(cx=48, eye_y=56, eye_dx=4, mouth_y=75, iris='irisP', skin='skin4', brow='whitehair', bt=2, bl=9,
              sweat=((10, 34, 3), (82, 28, 3), (6, 58, 2), (88, 54, 2), (76, 14, 2)))
    # the tail: tied high at the back, swinging out to the left (streaming in the wind)
    tl = img.part('tail')
    img.poly([(30, 26), (18 - w, 22 + v), (6 - w * 2, 30 + v), (0 - w, 46 + v), (6 - w, 62), (10 - v, 76), (16, 60), (20, 44), (30, 34)], 'whitehair', 0, tl)
    img.autoshade(tl, d=(1, 2), t=-1, hl=(1, 1), hlt=1)
    for (a, b) in (((22, 30), (8 - w, 44 + v)), ((26, 34), (12 - v, 60))): img.line([a, b], 'whitehair', -1, tl)
    tb = img.part('tie'); img.ell(30, 28, 4, 5, 'plum', 0, tb); img.autoshade(tb, d=(1, 1), t=-1)
    # the coat: plum, a tall cream collar folded open
    ct = img.part('coat')
    img.poly([(2, 112), (6, 102), (18, 96), (34, 92), (62, 92), (78, 96), (90, 102), (94, 112)], 'plum', 0, ct)
    img.autoshade(ct, d=(-2, 0), t=-1, hl=(0, 2), hlt=1)
    img.line([(22, 100), (18, 112)], 'plum', -1, ct); img.line([(74, 100), (78, 112)], 'plum', -1, ct)
    for y in (104, 110): img.ell(54, y, 1.5, 1.5, 'brass', 1, ct)
    neck(img, 'skin4')
    sh = img.part('shirtw'); img.poly([(40, 90), (56, 90), (48, 106)], 'cream', 0, sh)
    cl = img.part('collar')
    img.poly([(30, 82), (40, 88), (48, 108), (38, 112), (26, 100), (24, 88)], 'cream', 0, cl)
    img.poly([(66, 82), (56, 88), (48, 108), (58, 112), (70, 100), (72, 88)], 'cream', 0, cl)
    img.autoshade(cl, d=(-1, 1), t=-1, hl=(1, 0), hlt=1)
    hd = face_base(img, 'skin4', rx=23, chin=83)
    hp = img.part('hair')
    img.ell(48, 35, 26, 14, 'whitehair', 0, hp)
    # bangs: a long swept fringe, parted on the right, one lock falling between the eyes
    img.poly([(22, 36), (24, 60), (29, 52), (31, 62), (36, 46), (42, 54), (46, 40), (51, 48), (56, 40), (62, 54), (64, 42), (70, 58), (74, 38), (66, 24), (34, 24)], 'whitehair', 0, hp)
    # side locks framing the face down to the jaw
    img.poly([(22, 40), (29, 44), (29, 70), (25, 78), (22, 64)], 'whitehair', 0, hp)
    img.poly([(74, 40), (67, 44), (67, 70), (71 + v // 2, 78), (74, 64)], 'whitehair', 0, hp)
    img.autoshade(hp, d=(1, 2), t=-1, hl=(1, 2), hlt=1)
    img.tpoly([(28, 30), (44, 22), (62, 24), (66, 30), (50, 28), (34, 34)], 2, {hp})
    for (a, b) in (((38, 32), (36, 44)), ((50, 32), (50, 44)), ((60, 32), (62, 44))): img.line([a, b], 'whitehair', -1, hp)
    shade_face(img, hd, 'skin4', {hp}, jaw=80)
    if ex == 'tears': arm_fist(img, 'skin4', 82, 58, 'plum', bare=False)
    if ex == 'terror': rail(img, (24, 72), 'skin4')
    expression(img, ch, ex, wind)
    return img


CHARS['wren'] = wren

EXPRS = ['grin', 'wow', 'tears', 'terror', 'det']
NICE = {'grin': 'GRIN', 'wow': 'WOW', 'tears': 'TEARS OF JOY', 'terror': 'TERROR', 'det': 'DETERMINED'}
WHO = ['captain', 'brakka', 'tide', 'wren']
# the sheet layout: (row, [(name suffix, expression, light, wind)])
LAYOUT = [
    (0, [('grin', 'grin', None, 0), ('wow', 'wow', None, 0), ('tears', 'tears', None, 0), ('terror', 'terror', None, 0), ('det', 'det', None, 0)]),
    (1, [('wow_goldlow', 'wow', 'gold', 0), ('tears_goldlow', 'tears', 'gold', 0), ('grin_goldlow', 'grin', 'gold', 0)]),
    (2, [('terror_redhigh', 'terror', 'red', 0), ('det_redhigh', 'det', 'red', 0)]),
    (3, [('wind_redhigh_%d' % k, 'terror', 'red', k + 1) for k in range(3)]),
    (4, [('wind_%d' % k, 'terror', None, k + 1) for k in range(3)]),
]
USE = {
    'grin': 'RARE: the small happy beat (a quick cut-in after a RARE climb)',
    'wow': 'EPIC / LEGENDARY: eyes wide with star highlights',
    'tears': 'LEGENDARY: tears of joy, cheering (Brakka throws up his wrench)',
    'terror': 'MYTHICAL: pupils tiny, sweat flying, gripping the rail (Tide hides behind the mast)',
    'det': 'the temper / the last seal: set brows, a smirk',
    'wow_goldlow': 'LEGENDARY reaction-first tell: the face lit GOLD FROM BELOW before we see the chest go gold',
    'tears_goldlow': 'LEGENDARY comic page, gold light from the chest below',
    'grin_goldlow': 'LEGENDARY / the open: a gold-lit grin',
    'terror_redhigh': 'MYTHICAL: lit RED FROM ABOVE (the red moon, the kraken eye)',
    'det_redhigh': 'MYTHICAL -> CALAMITY: the captain sets his jaw under the red sky',
}


def sheet(who):
    f = CHARS[who]
    im = Image.new('RGBA', (W * 5, H * len(LAYOUT)), (0, 0, 0, 0))
    entries = []
    for row, cells in LAYOUT:
        for c, (suffix, ex, light, wind) in enumerate(cells):
            fr = render(f(ex, wind), light)
            im.paste(fr, (c * W, row * H))
            entries.append((suffix, row, c, fr))
    return im, entries


def big(im, k=3, bg=(24, 26, 40)):
    b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im)
    return b.resize((im.width * k, im.height * k), Image.NEAREST)


# ------------------------------------------------------------------ the comic PANELS: diagonal-edged black borders, speed lines behind
PANELS = {   # name: (frame w, h, quad corners for 'calm' and 'tilt'). Tight on purpose: the face FILLS the panel (a close-up cut-in)
    1: (164, 124, [(20, 3), (161, 3), (144, 121), (3, 121)], [(24, 9), (162, 2), (140, 121), (2, 115)]),
    2: (134, 118, [(16, 3), (131, 3), (118, 115), (3, 115)], [(19, 9), (132, 2), (115, 116), (2, 110)]),
    3: (116, 112, [(12, 3), (113, 3), (104, 109), (3, 109)], [(16, 8), (114, 2), (100, 110), (2, 104)]),
}


def panel_frames(n, shape):
    fw, fh, calm, tilt = PANELS[n]
    q = calm if shape == 'calm' else tilt
    bord = Image.new('RGBA', (fw, fh), (0, 0, 0, 0)); spd = Image.new('RGBA', (fw, fh), (0, 0, 0, 0)); msk = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
    B, S, M = bord.load(), spd.load(), msk.load()
    inner = shrink(q, 4)
    cx = sum(p[0] for p in q) / 4; cy = sum(p[1] for p in q) / 4 + 6
    import random
    rnd = random.Random(n * 7 + (shape == 'tilt'))
    nl = 64; bins = []
    for i in range(nl):
        bins.append((rnd.uniform(.25, .7), rnd.choice((1, 1, 2, 3))))   # (start radius share, width class)
    R = max(fw, fh) * .7
    for y in range(fh):
        for x in range(fw):
            pin = inpoly(q, x + .5, y + .5); iin = inpoly(inner, x + .5, y + .5)
            if pin and not iin:
                B[x, y] = (8, 10, 20, 255)
            if iin:
                M[x, y] = (255, 255, 255, 255)
                # the white inner keyline, 1 px inside the black
                if not all(inpoly(inner, x + .5 + dx, y + .5 + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    B[x, y] = (255, 255, 255, 255)
                    continue
                a = math.atan2(y + .5 - cy, (x + .5 - cx) * .8); r = math.hypot((x + .5 - cx) * .8, y + .5 - cy) / R
                k = int((a + math.pi) / (2 * math.pi) * nl) % nl
                st, wc = bins[k]
                frac = ((a + math.pi) / (2 * math.pi) * nl) % 1
                if r > st and frac < [0, .18, .32, .5][wc] * min(1, (r - st) * 4):
                    S[x, y] = (255, 255, 255, 255)
    return bord, spd, msk


def shrink(q, d):
    cx = sum(p[0] for p in q) / 4; cy = sum(p[1] for p in q) / 4
    out = []
    for (x, y) in q:
        vx, vy = cx - x, cy - y; L = math.hypot(vx, vy)
        out.append((x + vx / L * d * 1.3, y + vy / L * d * 1.3))
    return out


def main():
    os.makedirs(SCR, exist_ok=True)
    manifest = []
    sheets = {}
    for who in WHO:
        im, entries = sheet(who)
        fn = 'busts_%s.png' % who
        im.save(os.path.join(HERE, fn)); sheets[who] = entries
        for (suffix, row, col, fr) in entries:
            base = suffix.split('_')[0] if not suffix.startswith('wind') else 'wind'
            note = USE.get(suffix) or ('MYTHICAL wind cycle frame %s (hair, scarf/beard/tail/crest blown; loop 0-1-2 at 8 fps)' % suffix[-1])
            manifest.append({'name': '%s_%s' % (who, suffix), 'file': fn, 'frameW': W, 'frameH': H, 'frames': 1, 'row': row, 'col': col,
                             'anchor': [48, 112], 'fps': 0, 'note': note})
        manifest.append({'name': '%s_wind_redhigh' % who, 'file': fn, 'frameW': W, 'frameH': H, 'frames': 3, 'row': 3, 'col': 0, 'anchor': [48, 112], 'fps': 8,
                         'note': 'the MYTHICAL wind cycle as one 3-frame strip (red from above)'})
        manifest.append({'name': '%s_wind' % who, 'file': fn, 'frameW': W, 'frameH': H, 'frames': 3, 'row': 4, 'col': 0, 'anchor': [48, 112], 'fps': 8,
                         'note': 'the wind cycle unlit (tint it yourself)'})
    # panels
    for n in (1, 2, 3):
        fw, fh = PANELS[n][0], PANELS[n][1]
        im = Image.new('RGBA', (fw * 6, fh), (0, 0, 0, 0))
        for i, shape in enumerate(('calm', 'tilt')):
            for j, fr in enumerate(panel_frames(n, shape)): im.paste(fr, ((i * 3 + j) * fw, 0))
        fn = 'panel%d.png' % n; im.save(os.path.join(HERE, fn))
        for i, shape in enumerate(('calm', 'tilt')):
            for j, kind in enumerate(('border', 'speed', 'mask')):
                manifest.append({'name': 'panel%d_%s_%s' % (n, shape, kind), 'file': fn, 'frameW': fw, 'frameH': fh, 'frames': 1, 'row': 0, 'col': i * 3 + j,
                                 'anchor': [fw // 2, fh // 2], 'fps': 0,
                                 'note': {'border': 'the black diagonal border with a white keyline; draw it LAST, over the bust',
                                          'speed': 'white speed lines (tint to the tier colour) over a fill; draw it first, clipped by the mask',
                                          'mask': 'the interior: clip the fill, speed lines and bust to this'}[kind]
                                 + ('; calm shape (LEGENDARY)' if shape == 'calm' else '; tilted, torn shape (MYTHICAL: shake it 1-2 px)')
                                 + {1: '; 1-panel layout: one big panel', 2: '; 2-panel layout', 3: '; 3-panel layout (the comic page)'}[n]})
    # VARIATIONS of the hardest piece: the captain's LEGENDARY reaction-first tell (wow, gold from below)
    var = Image.new('RGBA', (W * 3, H), (0, 0, 0, 0))
    for i, lt in enumerate(('gold', 'goldB', 'goldC')):
        var.paste(render(captain('wow'), lt), (i * W, 0))
        manifest.append({'name': 'captain_wow_goldlow' + ['_A', '_B', '_C'][i], 'file': 'busts_captain_var.png', 'frameW': W, 'frameH': H, 'frames': 1, 'row': 0, 'col': i,
                         'anchor': [48, 112], 'fps': 0, 'note': ['VARIATION A = the same as captain_wow_goldlow: banded, lower half lit, hard terminator',
                                                                 'VARIATION B: night-dark face, a hard gold rim on every lower edge, gold in the eyes (the most dramatic; best on black)',
                                                                 'VARIATION C: a warm gold flood, only the crown in shadow (the happiest; best on the gold sunburst)'][i]})
    var.save(os.path.join(HERE, 'busts_captain_var.png'))
    json.dump(manifest, open(os.path.join(HERE, 'manifest.json'), 'w'), indent=1)
    preview(sheets)
    preview_scene(sheets)
    print('wrote', len(manifest), 'manifest entries')


def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def preview(sheets):
    k = 3; pad = 14; lab = 18
    cols = 5; cw = W * k + pad
    rows_total = sum(len(LAYOUT) for _ in WHO)
    hh = 60 + len(WHO) * (len(LAYOUT) * (H * k + lab + pad) + 40) + 520
    im = Image.new('RGBA', (cols * cw + pad, hh), (20, 22, 34, 255)); d = ImageDraw.Draw(im)
    d.text((pad, 14), 'REVEAL KIT ART A: CREW BUSTS at 3x (1 art px = 3x3).  Frame 96x112, anchor bottom-centre.', fill=(255, 210, 60), font=font(22))
    y = 60
    for who in WHO:
        d.text((pad, y), who.upper(), fill=(255, 255, 255), font=font(26)); y += 36
        ent = sheets[who]
        for row, cells in LAYOUT:
            for (suffix, r, c, fr) in [e for e in ent if e[1] == row]:
                x = pad + c * cw
                bg = {0: (34, 38, 56), 1: (40, 30, 30), 2: (26, 14, 24), 3: (26, 14, 24), 4: (34, 38, 56)}[row]
                im.alpha_composite(big(fr, k, bg), (x, y + lab))
                d.text((x, y), '%s_%s' % (who, suffix), fill=(200, 210, 230), font=font(14))
            y += H * k + lab + pad
        y += 4
    # panels
    d.text((pad, y), 'PANELS (border + speed lines + mask), calm and tilted, at 2x', fill=(255, 255, 255), font=font(24)); y += 34
    x = pad
    for n in (1, 2, 3):
        pn = Image.open(os.path.join(HERE, 'panel%d.png' % n)); fw, fh = PANELS[n][0], PANELS[n][1]
        for i in range(2):
            b, sp, m = [pn.crop(((i * 3 + j) * fw, 0, (i * 3 + j + 1) * fw, fh)) for j in range(3)]
            comp = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            fill = Image.new('RGBA', (fw, fh), (200, 140, 20, 255) if i == 0 else (120, 10, 40, 255))
            comp.paste(fill, (0, 0), m); comp.alpha_composite(sp); comp.alpha_composite(b)
            im.alpha_composite(comp.resize((fw * 2, fh * 2), Image.NEAREST), (x, y))
            x += fw * 2 + 10
            if x > im.width - 300: x = pad; y += fh * 2 + 10
    im = im.crop((0, 0, im.width, min(im.height, y + 340)))
    im.save(os.path.join(HERE, 'preview.png'))


def preview_scene(sheets):
    """the key pieces placed on the deck at 2x: a LEGENDARY comic page and a MYTHICAL beat"""
    base = os.path.join(HERE, '..', '..', 'chest')
    def deck():
        sc = Image.new('RGBA', (640, 360), (0, 0, 0, 255))
        for l in ('deck-sky.png', 'deck-ship.png', 'deck-deck.png', 'deck-us.png'):
            p = os.path.join(base, l)
            if os.path.exists(p): sc.alpha_composite(Image.open(p).convert('RGBA'))
        return sc
    get = lambda who, suf: [e[3] for e in sheets[who] if e[0] == suf][0]
    def put_panel(sc, n, shape, pos, bust, fillc, offs=(0, 0)):
        pn = Image.open(os.path.join(HERE, 'panel%d.png' % n)); fw, fh = PANELS[n][0], PANELS[n][1]; i = 0 if shape == 'calm' else 1
        b, sp, m = [pn.crop(((i * 3 + j) * fw, 0, (i * 3 + j + 1) * fw, fh)) for j in range(3)]
        inside = Image.new('RGBA', (fw, fh), fillc + (255,))
        tint = Image.new('RGBA', (fw, fh), tuple(min(255, c + 90) for c in fillc) + (255,)); inside.paste(tint, (0, 0), sp)
        bl = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        bl.alpha_composite(bust, (fw // 2 - W // 2 + offs[0], fh - H + 8 + offs[1]))
        inside.alpha_composite(bl)
        cl = Image.new('RGBA', (fw, fh), (0, 0, 0, 0)); cl.paste(inside, (0, 0), m)
        cl.alpha_composite(b)
        sc.alpha_composite(cl, pos)
    # LEGENDARY: the gold-flooded deck and the 3-panel comic page
    a = deck()
    gold = Image.new('RGBA', (640, 360), (255, 200, 40, 90)); a.alpha_composite(gold)
    put_panel(a, 2, 'calm', (36, 24), get('captain', 'wow_goldlow'), (150, 96, 10))
    put_panel(a, 3, 'calm', (186, 70), get('brakka', 'tears_goldlow'), (170, 110, 16), (0, 2))
    put_panel(a, 3, 'calm', (330, 20), get('wren', 'tears_goldlow'), (150, 96, 10), (0, 2))
    put_panel(a, 3, 'calm', (468, 64), get('tide', 'grin_goldlow'), (170, 110, 16), (0, 4))
    # MYTHICAL: dark red, tilted panels, terror
    b = deck()
    red = Image.new('RGBA', (640, 360), (60, 0, 20, 150)); b.alpha_composite(red)
    put_panel(b, 1, 'tilt', (40, 40), get('captain', 'wind_redhigh_1'), (60, 6, 22), (0, 0))
    put_panel(b, 3, 'tilt', (250, 150), get('brakka', 'terror_redhigh'), (80, 8, 28))
    put_panel(b, 3, 'tilt', (420, 50), get('tide', 'terror_redhigh'), (80, 8, 28), (10, 0))
    out = Image.new('RGBA', (1280, 1440 + 40), (10, 10, 16, 255))
    out.alpha_composite(a.resize((1280, 720), Image.NEAREST), (0, 0))
    out.alpha_composite(b.resize((1280, 720), Image.NEAREST), (0, 760))
    d = ImageDraw.Draw(out); d.text((10, 728), 'above: LEGENDARY comic page (gold from below). below: MYTHICAL (red from above, tilted panels, wind). 2x, on the deck layers.', fill=(255, 220, 120), font=font(18))
    out.save(os.path.join(HERE, 'preview-scene.png'))


if __name__ == '__main__':
    if len(sys.argv) > 1:
        who = sys.argv[1]
        im, ent = sheet(who)
        big(im, 3).save(os.path.join(SCR, 'try_%s.png' % who)); print('ok')
    else:
        main()

"""a12 THE OMENS: own art (every pixel by code). Run: python3 art.py  (from this folder)
Writes: flyfish.png (gold flying fish, 3 frames 26x14), gull.png (4 frames 11x8), armtip.png (5 frames 10x14),
shadow_big.png (the kraken's shadow at TWICE the geometry of revealkit-art's kraken_shadow, 4 frames 720x192).
Copied from revealkit-art/creatures (artist B, unchanged): shoal_fish.png, shoal_sparkle.png, shoal_whale.png."""
import math, os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))


def hx(s, a=255):
    s = s.lstrip('#'); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)


def outline(a, col):
    """1 px outline (4-neighbour) around every opaque pixel of RGBA array a"""
    m = a[:, :, 3] > 0
    g = np.zeros_like(m)
    g[1:, :] |= m[:-1, :]; g[:-1, :] |= m[1:, :]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
    a[g & ~m] = hx(col)
    return a


def grid(rows, pal):
    h, w = len(rows), max(len(r) for r in rows)
    a = np.zeros((h, w, 4), np.uint8)
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in pal: a[y, x] = hx(pal[ch])
    return a


def sheet(frames):
    h = max(f.shape[0] for f in frames); w = sum(f.shape[1] for f in frames)
    S = np.zeros((h, w, 4), np.uint8); x = 0
    for f in frames:
        S[:f.shape[0], x:x + f.shape[1]] = f; x += f.shape[1]
    return S


def save(a, n):
    Image.fromarray(a, 'RGBA').save(os.path.join(HERE, n))


# ------------------------------------------------ GOLD FLYING FISH (the shoal that FLIES at LEGENDARY)
# gold ramp from revealkit FISH_PAL['gold'] so it sits with the shared shoal
G = dict(o='#3E1A02', d='#A0560C', m='#E09A1C', l='#FFD23C', b='#FFF4B0', e='#3E1A02', w1='#FFE98A', w2='#FFD23C', wr='#C87814')


def flyfish(pose):
    W, H = 26, 14
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im)
    oy = 7
    # wing first (the far wing shows as a darker sliver behind the body)
    if pose == 0:   # wings swept UP and back
        far = [(14, oy - 1), (11, oy - 5), (9, oy - 5), (11, oy - 1)]
        near = [(16, oy - 1), (13, oy - 6), (10, oy - 7), (7, oy - 6), (11, oy - 1)]
    elif pose == 1:  # wings spread flat (the glide)
        far = [(15, oy - 1), (9, oy - 3), (7, oy - 3), (11, oy)]
        near = [(16, oy + 1), (11, oy + 3), (6, oy + 4), (4, oy + 3), (11, oy)]
    else:           # wings beating DOWN
        far = [(14, oy), (12, oy - 3), (10, oy - 3), (11, oy)]
        near = [(16, oy + 1), (12, oy + 5), (9, oy + 6), (7, oy + 5), (11, oy + 1)]
    d.polygon(far, fill=hx(G['wr']))
    # body: a torpedo facing RIGHT
    body = [(24, oy), (22, oy - 2), (18, oy - 3), (11, oy - 2), (6, oy - 1), (4, oy), (6, oy + 1), (11, oy + 2), (18, oy + 2), (22, oy + 1)]
    d.polygon(body, fill=hx(G['m']))
    # forked tail
    d.polygon([(5, oy), (1, oy - 4), (2, oy), (1, oy + 3)], fill=hx(G['d']))
    a = np.array(im)
    # shade the body by row: back dark, lateral line light, belly pale
    for y in range(H):
        for x in range(4, W):
            if tuple(a[y, x]) == hx(G['m']):
                if y <= oy - 2: a[y, x] = hx(G['d'])
                elif y == oy: a[y, x] = hx(G['l'])
                elif y >= oy + 1: a[y, x] = hx(G['b'])
    im = Image.fromarray(a); d = ImageDraw.Draw(im)
    d.polygon(near, fill=hx(G['w1']))
    # wing ribs
    a = np.array(im)
    rib = {0: [(12, oy - 3), (11, oy - 5)], 1: [(10, oy + 2), (8, oy + 3)], 2: [(12, oy + 3), (10, oy + 4)]}[pose]
    for (x, y) in rib: a[y, x] = hx(G['w2'])
    a[oy - 1, 21] = hx(G['e']); a[oy - 2, 21] = hx('#FFFFFF', 255) if False else hx(G['b'])
    return outline(a, G['o'])


save(sheet([flyfish(0), flyfish(1), flyfish(2)]), 'flyfish.png')

# ------------------------------------------------ GULLS (perched on the yards; they FLEE in the look-ahead)
GP = {'o': '#1A1420', 'w': '#D8D4CC', 's': '#A8A6B0', 'g': '#6E7284', 'k': '#E8A040', 'e': '#1A1420'}
GULL = [
    [  # 0 perched, facing left
        "...........",
        "...........",
        "..oo.......",
        ".owwo......",
        "kowewoo....",
        ".owwwsgoo..",
        "..owwsggoo.",
        "...ooooo...",
    ],
    [  # 1 startled: head up, wings lifting
        "......o....",
        ".....ogo...",
        "..oo.ogo...",
        ".owwoogo...",
        "kowewsgo...",
        ".owwwsoo...",
        "..owwwoo...",
        "...ooo.....",
    ],
    [  # 2 flap up
        "go.......og",
        "ggo.....ogg",
        ".gso...osg.",
        "..sooooos..",
        "..kowewo...",
        "...owwwo...",
        "....ooo....",
        "...........",
    ],
    [  # 3 flap down
        "...........",
        "....ooo....",
        "..kowewo...",
        "..sowwwos..",
        ".gso...osg.",
        "ggo.....ogg",
        "go.......og",
        "...........",
    ],
]
save(sheet([grid(g, GP) for g in GULL]), 'gull.png')

# ------------------------------------------------ THE ARM TIP far out at sea (the "fin" of the look-ahead)
AP = {'o': '#0C0208', 'd': '#2A0A1C', 'm': '#4E1430', 'r': '#A8385A', 's': '#C86A80', 'f': '#C8B8D0'}
ARM = [
    [  # 0 a nub breaks the surface
        "..........",
        "..........", "..........", "..........", "..........", "..........", "..........", "..........", "..........",
        "..........",
        "...oo.....",
        "..ormo....",
        ".ffffff...",
        "..........",
    ],
    [  # 1 rising
        "..........", "..........", "..........", "..........", "..........",
        "...oo.....",
        "..ormo....",
        "..odmo....",
        "..odso....",
        "..odmo....",
        "..odso....",
        "..odmmo...",
        "ffffffff..",
        "..........",
    ],
    [  # 2 the curl
        "..........",
        ".ooo......",
        "ormmo.....",
        "oo.omo....",
        "....odo...",
        "....odso..",
        "....odmo..",
        "....odso..",
        "....odmo..",
        "....odso..",
        "....odmo..",
        "....odmmo.",
        "..fffffff.",
        "..........",
    ],
    [  # 3 curl tightens, leaning back (moving)
        "..........", "..........",
        "..ooo.....",
        ".ormmo....",
        ".oo.omo...",
        "....oodo..",
        ".....odso.",
        ".....odmo.",
        ".....odso.",
        ".....odmo.",
        ".....odso.",
        "....odmmo.",
        "..fffffff.",
        "..........",
    ],
    [  # 4 sinking
        "..........", "..........", "..........", "..........", "..........", "..........", "..........",
        "....ooo...",
        "...ormmo..",
        "...oo.omo.",
        ".......oo.",
        "..........",
        ".fffffff..",
        "..........",
    ],
]
save(sheet([grid(g, AP) for g in ARM]), 'armtip.png')

# ------------------------------------------------ THE KRAKEN'S SHADOW, twice the size (revealkit's geometry x2)
K = 2
SW, SH = 420 * K, 96 * K


def shrink(m, n):
    for _ in range(n):
        s = m.copy()
        s[1:, :] &= m[:-1, :]; s[:-1, :] &= m[1:, :]; s[:, 1:] &= m[:, :-1]; s[:, :-1] &= m[:, 1:]
        m = s
    return m


def shadow(t):
    m = np.zeros((SH, SW), bool)
    yy, xx = np.mgrid[0:SH, 0:SW].astype(np.float32)
    cxm, cym = 100 * K, 46 * K
    X = (xx - cxm) / (78.0 * K)
    hh = 22 * K * np.sqrt(np.clip(1 - X * X, 0, 1)) * (0.35 + 0.65 * np.clip((X + 1) / 1.6, 0, 1))
    m |= (np.abs(X) < 1) & (np.abs(yy - cym) < hh)
    m |= (np.abs(yy - cym) < (26 * K - np.abs(xx - 44 * K) * 0.9)) & (xx > 26 * K) & (xx < 74 * K)
    m |= ((xx - 176 * K) / (18.0 * K)) ** 2 + ((yy - 46 * K) / (17.0 * K)) ** 2 < 1
    for a in range(8):
        y0 = (36 + a * 2.6) * K
        amp = (4 + a * 0.8) * K
        ph = t * 1.6 + a * 0.7
        L = int((150 + (a * 37 % 5) * 12) * K)
        for s in range(0, L, 1):
            x = 186 * K + s
            y = y0 + (a - 3.5) * s * 0.045 + amp * math.sin(s / (22.0 * K) - ph) * (s / L)
            r = (7.5 * (1 - s / L) + 0.8) * K * 0.9
            ix0, ix1 = int(x - r), int(x + r + 1)
            iy0, iy1 = int(y - r), int(y + r + 1)
            sub = (slice(max(0, iy0), min(SH, iy1)), slice(max(0, ix0), min(SW, ix1)))
            m[sub] |= (xx[sub] + 0.5 - x) ** 2 + (yy[sub] + 0.5 - y) ** 2 < r * r
    core = shrink(m, 5)
    deep = shrink(m, 14)
    img = np.zeros((SH, SW, 4), np.uint8)
    img[m] = hx('#160410', 150)
    img[core] = hx('#0E020A', 215)
    img[deep] = hx('#0A0107', 238)
    rim = m & ~shrink(m, 1)
    img[rim & (((xx + yy).astype(int) + t) % 2 == 0)] = 0
    # the eye: a dark socket with a faint red slit; the PIECE draws the flare on top when it looks up
    ex, ey = 170 * K, 40 * K
    img[ey - 2:ey + 4, ex - 3:ex + 5] = hx('#050003', 230)
    img[ey - 1:ey + 3, ex:ex + 2] = hx('#FF2E63', 200)
    img[ey:ey + 2, ex - 1] = hx('#7A0E2A', 180); img[ey:ey + 2, ex + 2] = hx('#7A0E2A', 180)
    return img


save(sheet([shadow(t) for t in range(4)]), 'shadow_big.png')
print('ok')


# ------------------------------------------------ v2: a BIGGER arm tip (22x30), procedural curl (the v1 grid tip read as a worm)
def armtip2(h, curl, lean=0.0):
    W2, H2 = 22, 30
    a = np.zeros((H2, W2, 4), np.uint8)
    base_y = H2 - 4
    pts = []
    n = 40
    for i in range(n + 1):
        s = i / n
        if s < 0.7 or curl <= 0:
            y = base_y - h * min(1, s / 0.7 if curl > 0 else s)
            x = 11 + lean * (base_y - y) * 0.25
        else:
            ang = (s - 0.7) / 0.3 * curl * math.pi
            r = 4.0
            cx0, cy0 = 11 + lean * h * 0.25 - r, base_y - h
            x = cx0 + r * math.cos(ang); y = cy0 - r * math.sin(ang)
        pts.append((x, y, 3.2 * (1 - s) + 0.9))
    m = np.zeros((H2, W2), bool)
    yy, xx = np.mgrid[0:H2, 0:W2]
    for (x, y, r) in pts:
        m |= (xx + .5 - x) ** 2 + (yy + .5 - y) ** 2 < r * r
    m[base_y + 1:, :] = False
    a[m] = hx(AP['m'])
    left = m & ~np.roll(m, 1, axis=1)
    right = m & ~np.roll(m, -1, axis=1)
    a[left] = hx(AP['d'])
    a[right & (yy < base_y - 2)] = hx(AP['r'])
    for (x, y, r) in pts[4:26:4]:
        xi, yi = int(x + r - 1), int(y)
        if 0 <= yi < H2 and 0 <= xi < W2 and m[yi, xi]: a[yi, xi] = hx(AP['s'])
    a = outline(a, AP['o'])
    a[base_y + 1, 3:19] = hx(AP['f'])
    a[base_y + 1, 1:3] = hx(AP['f'], 140); a[base_y + 1, 19:21] = hx(AP['f'], 140)
    a[base_y + 2, 6:16:2] = hx(AP['f'], 160)
    return a


save(sheet([armtip2(3, 0), armtip2(10, 0.3), armtip2(17, 1.0), armtip2(18, 1.3, -0.6), armtip2(18, 1.15, -1.0), armtip2(9, 1.2, -0.8), armtip2(3, 0.6)]), 'armtip2.png')

# ------------------------------------------------ v2: gulls 15x11 (v1 at 11x8 vanished on the far yards)
GP2 = {'o': '#1A1420', 'w': '#D8D4CC', 's': '#A8A6B0', 'g': '#6E7284', 'k': '#E8A040', 'e': '#1A1420', 'd': '#3a3a48'}
GULL2 = [
    ["...............", "...............", "...ooo.........", "..owwwo........", ".kowewwo.......", "kkowwwwwooo....", "..owwwwssggoo..", "...owwwssgggdo.", "....owwwwooooo.", ".....ooooo.....", "......o..o....."],
    ["....ooo........", "...owwwo.......", "..kowewo.......", ".kkowwwo..o....", "...owwwoogo....", "...owwwsggo....", "...owwwssgo....", "....owwwsgo....", ".....owwwoo....", "......ooo......", "......o..o....."],
    ["do...........od", "ggo.........ogg", ".ggo.......ogg.", "..sgo.....ogs..", "...soooooooso..", "..kkowewwwo....", "....owwwwwo....", ".....ooooo.....", "...............", "...............", "..............."],
    ["...............", "...............", "...............", "....ooooooo....", "..kkowewwwwo...", "...osowwwwoso..", "..ogso...osgo..", ".ogo.......ogo.", "ogo.........ogo", "do...........od", "..............."],
]
save(sheet([grid(g, GP2) for g in GULL2]), 'gull2.png')
print('v2 ok')

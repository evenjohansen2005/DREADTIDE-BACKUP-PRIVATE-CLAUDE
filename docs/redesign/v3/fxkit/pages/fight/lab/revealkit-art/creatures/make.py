"""CREATURES for the chest reveal (artist B, 2026-12-16): shoal fish, whales,
the kraken's red eye in the water wall, its framing arms, its shadow.
Run: python3 make.py   (writes the sheets, manifest.json, preview.png, preview-scene.png)
Every pixel is placed by code: hand grids for small sprites, a mini sculpt + stepped ramps for giants.
"""
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from pxkit import *

OUT = HERE
MAN = []


def man(name, file, fw, fh, frames, row, anchor, fps, note, col=0):
    MAN.append(dict(name=name, file=file, frameW=fw, frameH=fh, frames=frames, row=row, col=col, anchor=anchor, fps=fps, note=note))


# ---------------------------------------------------------------- palettes
FISH_PAL = {
    'normal': dict(o='#0C1626', d='#28466A', m='#46789C', l='#8CC4D8', b='#D4ECF0', e='#0C1626', h='#FFFFFF', f='#36608A'),
    'gold':   dict(o='#3E1A02', d='#A0560C', m='#E09A1C', l='#FFD23C', b='#FFF4B0', e='#3E1A02', h='#FFFFFF', f='#C87814'),
    'red':    dict(o='#0C0106', d='#3A0716', m='#6C0E26', l='#A8163A', b='#D8385A', e='#FF2E63', h='#FFD0D8', f='#520A1E'),
}

# a sardine 12x7 facing RIGHT. o outline, d back, m flank, l lateral line, b belly, e eye, h glint, f fin
FISH_A = [  # tail spread
    "....ooooo...",
    "oo.oddddmoo.",
    "ofoddmmmmlho",
    "offlllllllbo",
    "ofobbbbbbboo",
    "oo.oobbboo..",
    "............",
]
FISH_B = [  # tail swept, body flexed 1 px
    "............",
    "....ooooo...",
    "..ooddddmoo.",
    "offddmmmmlho",
    "oofllllllbbo",
    "...obbbbboo.",
    "....ooooo...",
]
# small fry 8x5 (the far layer of the shoal)
FRY_A = [
    "..oooo..",
    "oodmmlho",
    "ofllllbo",
    "oo.obbo.",
    "........",
]
FRY_B = [
    "........",
    "..oooo..",
    "ofdmmlho",
    "oollllbo",
    "...obbo.",
]
# a leaping fish, 3 angles (rising, apex, diving) 12x9
LEAP_UP = [
    "........ooo.",
    ".......olho.",
    "......omllo.",
    ".....odmlbo.",
    "....oddmbo..",
    "...oddmbbo..",
    "oo.oddbbo...",
    "ofoffbbo....",
    "oooooo......",
]
LEAP_DOWN = None  # built in leap_img (rotated 90 deg clockwise from the rising pose)


def leap_img(P, down=False):
    """the sardine rotated 40 deg nose-up (rising) or nose-down (diving), RotSprite, 12x12."""
    im = new(16, 16); grid(im, 2, 5, FISH_A, P)
    r = rotsprite(im, 40 if down else -40)
    bb = np.argwhere(r[:, :, 3] > 0)
    y0, x0 = bb.min(0); y1, x1 = bb.max(0)
    c = r[y0:y1 + 1, x0:x1 + 1]
    out = new(12, 12)
    oy, ox = (12 - c.shape[0]) // 2, (12 - c.shape[1]) // 2
    out[max(oy, 0):max(oy, 0) + min(12, c.shape[0]), max(ox, 0):max(ox, 0) + min(12, c.shape[1])] = c[:12, :12]
    return out


def fish_sheet():
    C = 12  # every cell 12x12, the fish centred on row 5
    rows = []
    for pal in ('normal', 'gold', 'red'):
        P = FISH_PAL[pal]
        fr = []
        for g in (FISH_A, FISH_B):
            im = new(C, C); grid(im, 0, 3, g, P); fr.append(im)
        for g in (FRY_A, FRY_B):
            im = new(C, C); grid(im, 2, 4, g, P); fr.append(im)
        fr.append(leap_img(P))
        im = new(C, C); grid(im, 0, 3, FISH_A, P); fr.append(im)
        fr.append(leap_img(P, True))
        rows.append(fr)
    S = new(C * 7, C * 3)
    for r, fr in enumerate(rows):
        for i, f in enumerate(fr):
            S[r * C:(r + 1) * C, i * C:(i + 1) * C] = f
    save(S, os.path.join(OUT, 'shoal_fish.png'))
    for r, pal in enumerate(('normal', 'gold', 'red')):
        man(f'fish_{pal}_swim', 'shoal_fish.png', C, C, 2, r, [6, 6], 8, f'{pal} sardine, faces RIGHT (flip for left); cells 0-1 of row {r}')
        man(f'fry_{pal}_swim', 'shoal_fish.png', C, C, 2, r, [6, 6], 10, f'{pal} small fry for the far layer; cells 2-3 of row {r}', col=2)
        man(f'fish_{pal}_leap', 'shoal_fish.png', C, C, 3, r, [6, 6], 0, f'{pal} leap poses rising / level / diving; cells 4-6 of row {r} (startFrame 4), pick by the arc slope', col=4)
    return S


def sparkle_sheet():
    """gold glints that ride the gold shoal; red embers for the red shoal. 4 frames 7x7."""
    G = ['#FFFFFF', '#FFD23C', '#E09A1C']
    R = ['#FFD0D8', '#FF2E63', '#A8163A']
    shapes = [
        ["...", ".a.", "..."],
        [".b.", "bab", ".b."],
        ["..c..", "..b..", "cbabc", "..b..", "..c.."],
        ["...c...", "...b...", "...b...", "cbbabbc", "...b...", "...b...", "...c..."],
    ]
    S = new(7 * 4, 7 * 2)
    for r, P in enumerate((G, R)):
        for i, s in enumerate(shapes):
            o = (7 - len(s)) // 2
            grid(S, i * 7 + o, r * 7 + o, s, dict(a=P[0], b=P[1], c=P[2]))
    save(S, os.path.join(OUT, 'shoal_sparkle.png'))
    man('sparkle_gold', 'shoal_sparkle.png', 7, 7, 4, 0, [3, 3], 12, 'glint that pops on gold fish: play 0-1-2-3-2-1-0')
    man('sparkle_red', 'shoal_sparkle.png', 7, 7, 4, 1, [3, 3], 12, 'ember glint for the red shoal')


# ---------------------------------------------------------------- whale (premium shoal)
WHALE_PAL = {
    'normal': dict(ink='#060C18', body=['#14223A', '#223A58', '#34587A'], belly=['#7E9CB0', '#B8D0DA'], rim='#A8D8E8', pleat='#4E6E86', eye='#E8FFF9', knob='#4E7496', fin=['#8CA8B8', '#D8E8EC', '#FFFFFF']),
    'gold':   dict(ink='#2A1002', body=['#6A3406', '#A8640E', '#E0A020'], belly=['#FFE07A', '#FFF6C8'], rim='#FFFFFF', pleat='#C88418', eye='#FFFFFF', knob='#FFD23C', fin=['#E0A020', '#FFE07A', '#FFFFFF']),
    'red':    dict(ink='#060008', body=['#18030E', '#300818', '#4E0C22'], belly=['#8A1634', '#C02A4C'], rim='#FF2E63', pleat='#5E0E28', eye='#FF2E63', knob='#6A1430', fin=['#5E0E28', '#A01E3E', '#FF2E63']),
}
WW, WH = 88, 44


def whale(pal, phase):
    """humpback ~80 px long facing RIGHT. phase 0 fluke up, 1 fluke down, 2 blow."""
    P = WHALE_PAL[pal]
    S = Sculpt(WW, WH)
    oy = 24 + [0, 1, 0][phase]
    fl = [-6, 5, -4][phase]
    # body: tail stock -> back -> long flat head; the lower jaw is a second tube under the head
    S.tube([(12, oy + fl * 0.45), (24, oy - 1), (44, oy - 3), (62, oy - 2), (76, oy), (83, oy + 2)],
           [2.0, 4.5, 8.0, 7.5, 5.0, 2.5], 0)
    S.tube([(56, oy + 5), (70, oy + 5), (82, oy + 3)], [5.5, 4.0, 2.2], 0, z0=-1)
    # dorsal hump (small, set back)
    S.ellipsoid(30, oy - 7, 3.5, 2.5, 2, 0)
    # long pectoral fin, swept back (the humpback signature), raised or lowered with the stroke
    fy = [0, 3, 1][phase]
    S.tube([(56, oy + 6), (48, oy + 11 + fy), (38, oy + 14 + fy), (31, oy + 15 + fy)], [3.0, 2.6, 2.0, 1.0], 1, z0=6)
    # fluke: two lobes
    ty = oy + fl
    S.tube([(13, ty), (7, ty - 4), (2, ty - 5)], [2.4, 1.8, 0.9], 0, z0=1)
    S.tube([(13, ty), (7, ty + 4), (2, ty + 5)], [2.4, 1.8, 0.9], 0, z0=1)
    lit = S.light([0.25, -0.85, 0.45], amb=0.05, wrap=0.35)
    img = new(WW, WH)
    body = S.mat == 0
    fin = S.mat == 1
    paint_ramp(img, body, quant(lit, 3), P['body'])
    # pale underside: below the tube axis, on the front two thirds
    bel = body & (S.v > 0.25) & (S.xx > 22)
    put(img, bel, P['belly'][0])
    put(img, bel & (S.v > 0.55), P['belly'][1])
    # throat pleats: long horizontal lines on the jaw tube
    pl = bel & (S.xx > 50) & ((S.yy.astype(int) + 0) % 2 == 0) & (S.v > 0.35)
    put(img, pl, P['pleat'])
    # the mouth line: from the snout tip back and down, a dark 1 px seam
    for x in range(58, 84):
        y = int(round(oy + 2 + (x - 58) * 0.04 - (0 if x < 74 else (x - 74) * 0.25)))
        if img[y, x, 3]:
            img[y, x] = hx(P['ink'])
    # knobs (tubercles) on the head top
    for x in range(64, 82, 3):
        col = body[:, x]
        ys = np.where(col)[0]
        if len(ys):
            img[ys[0] + 1, x] = hx(P['knob'])
    # fin: pale with a lit leading edge
    paint_ramp(img, fin, quant(lit, 3), P['fin'])
    # rim light along the back
    put(img, edge_in(body, 't') & (S.xx > 14), P['rim'])
    # eye, just above the mouth corner
    img[oy + 1, 60] = hx(P['ink']); img[oy, 60] = hx(P['eye'])
    outline(img, P['ink'])
    if phase == 2:
        F = P['belly'][1]
        spout = [
            ".a......a.",
            "aba....aba",
            ".ab.a..ba.",
            "..ab.aab..",
            "...abba...",
            "...abba...",
            "....aa....",
            "....bb....",
        ]
        grid(img, 61, oy - 19, spout, dict(a=P['rim'], b=F))
    return img


def whale_sheet():
    S = new(WW * 3, WH * 3)
    for r, pal in enumerate(('normal', 'gold', 'red')):
        for i in range(3):
            S[r * WH:(r + 1) * WH, i * WW:(i + 1) * WW] = whale(pal, i)
    save(S, os.path.join(OUT, 'shoal_whale.png'))
    for r, pal in enumerate(('normal', 'gold', 'red')):
        man(f'whale_{pal}_swim', 'shoal_whale.png', WW, WH, 2, r, [44, 26], 3, f'{pal} humpback, faces RIGHT; frames 0-1 = fluke up/down')
        man(f'whale_{pal}_blow', 'shoal_whale.png', WW, WH, 1, r, [44, 26], 0, f'{pal} humpback blowing a spout', col=2)


# ---------------------------------------------------------------- THE KRAKEN'S RED EYE (MYTHICAL)
# skin: plum-black shadows (cool) -> wine -> moon-lit rose (warm); the iris is the one focal glow.
SKIN = ['#07020A', '#140512', '#220818', '#360C22', '#4E122C', '#6E1A36', '#962646']
SKIN_RIM = '#F04A70'          # the red moon's rim light on top edges
LID_GLOW = ['#9A1A36', '#E02450', '#FF6A80', '#FFB4B4']   # the iris lighting its own lid margins
IRIS = ['#3A0614', '#640C22', '#98142E', '#CC1C3E', '#FF2E63', '#FF6A7E', '#FFB4A4', '#FFF0E0']
# the blood-night sea wall (shared with world/make.py, keep in sync): dark bottom -> moon-lit top
WALL = ['#0E0208', '#1A040E', '#2A0716', '#3E0C20', '#58122A', '#7A1C36']
FOAM = ['#B8344E', '#FF8A9A', '#FFE4E4']
INK = '#040006'
EW, EH = 224, 144


def rng(seed):
    return np.random.RandomState(seed)


def snoise(w, h, seed, scale=18.0, octaves=3):
    """smooth value-ish noise from a few random sine waves (deterministic)."""
    r = rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    v = np.zeros((h, w), np.float32)
    amp = 1.0
    for o in range(octaves):
        for _ in range(4):
            a = r.uniform(0, math.pi)
            f = (1.0 / scale) * (2 ** o) * r.uniform(0.7, 1.3)
            v += amp * np.sin((xx * math.cos(a) + yy * math.sin(a)) * f * 2 * math.pi + r.uniform(0, 6.28))
        amp *= 0.5
    v -= v.min(); v /= v.max()
    return v


def wall_bg(w, h, seed=5, t=0, dashes=True):
    """the water wall: stepped horizontal swell bands, darker toward the bottom, foam streak dashes."""
    img = new(w, h)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    n = snoise(w, h, seed, 40, 2)
    v = 1 - yy / h * 0.9 + (n - 0.5) * 0.25 + 0.06 * np.sin(xx / 13.0 + yy / 5.0 + t * 0.8)
    band = quant(np.clip(v * 0.85, 0, 1), len(WALL))
    paint_ramp(img, np.ones((h, w), bool), band, WALL)
    r = rng(seed + 1)
    for _ in range(int(w * h / 260) if dashes else 0):
        x, y = r.randint(0, w), r.randint(0, h)
        L = r.randint(3, 10)
        x = (x + t * 2) % w
        c = WALL[min(len(WALL) - 1, band[y, min(x, w - 1)] + 2)]
        img[y, x:min(w, x + L)] = hx(c)
    return img


def eye_frame(k, mode='open', variant='A', t=0):
    """k = lid opening 0..1; mode: 'open', 'glint', 'closing'; t = water animation step."""
    S = Sculpt(EW, EH)
    cx, cy = EW // 2 + 2, EH // 2 + 6
    R = rng(7)
    # the head mass under the eye: overlapping domes, asymmetric, nothing a clean oval
    for (ox, oy, rx, ry, rz) in ((0, 4, 92, 54, 30), (-46, -6, 52, 40, 26), (40, -10, 58, 40, 24), (8, 30, 70, 26, 14)):
        S.ellipsoid(cx + ox, cy + oy, rx, ry, rz, 0, z0=-34)
    # the brow: a lumpy ridge of knobs (scutes), heavier toward the outer corner
    for i in range(9):
        f = i / 8
        bx = cx - 66 + f * 128
        by = cy - 36 - 10 * math.sin(f * math.pi) + f * 4
        S.ellipsoid(bx, by, 16 - 4 * abs(f - 0.6), 10 + 3 * math.sin(f * math.pi), 12, 0, z0=-14)
    # lower-lid bags: two creases under the eye
    for i, off in enumerate((26, 34)):
        pts = [(cx + x, cy + off + 0.0016 * x * x * (-1) + 2 + x * 0.1) for x in range(-56 + i * 8, 57 - i * 8, 14)]
        S.tube(pts, [2.0] + [3.5 - i] * (len(pts) - 2) + [2.0], 0, z0=-6 - i * 3)
    # the almond opening
    A, Hh = 64, 36
    tilt = 0.10
    xs = np.arange(-A, A + 1)
    shape = np.clip(1 - (xs / A) ** 2, 0, 1) ** 0.7
    seam = cy + 3 + xs * tilt - 3 * shape
    kk = k
    up = seam - Hh * kk * shape * 1.0
    lo = seam + Hh * kk * shape * 0.78
    if mode == 'closing':
        up = seam - Hh * kk * shape * 1.15 + 3 * kk
        lo = seam + Hh * kk * shape * 0.55
    # upper-lid crease above the lid (follows the lid, so it rides up as the eye opens)
    if kk > 0.3:
        cr = [(cx + x, up[i] - 13 - 3 * shape[i]) for i, x in enumerate(xs)][4::12]
        S.tube(cr, [2.5] + [4.0] * (len(cr) - 2) + [2.5], 0, z0=-2)
    if kk < 0.3:
        # the eyeball bulging under the shut lid: one smooth dome, the seam drawn later
        S.ellipsoid(cx + 2, cy + 1, A + 2, Hh * 0.95, 22, 2, z0=-4)
    # lids: tubes along the curves; the upper lid heavy
    nU = [(cx + x, up[i] - 4) for i, x in enumerate(xs)][::8] + [(cx + A + 3, seam[-1])]
    nL = [(cx + x, lo[i] + 3) for i, x in enumerate(xs)][::8] + [(cx + A + 3, seam[-1])]
    ru = [3.5 + 6.5 * (1 - abs(p[0] - cx) / (A + 3)) ** 0.6 for p in nU]
    rl = [3.0 + 4.0 * (1 - abs(p[0] - cx) / (A + 3)) ** 0.6 for p in nL]
    S.tube(nL, rl, 3, z0=6)
    S.tube(nU, ru, 2, z0=10)
    lit = S.light([-0.3, -0.92, 0.3], amb=0.04, wrap=0.3)
    # skin mottling: low-frequency blotches darken one band (clusters, not noise)
    mot = snoise(EW, EH, 21, 9, 2)
    img = wall_bg(EW, EH, t=t)
    skin = S.mat >= 0
    band = quant(lit, len(SKIN))
    band = np.where((mot > 0.62) & (band > 1), band - 1, band)
    band = np.where((mot < 0.2) & (band < len(SKIN) - 2) & (band > 2), band + 1, band)
    lids = (S.mat == 2) | (S.mat == 3)
    band = np.where(lids, np.clip(band + 1, 0, len(SKIN) - 1), band)
    paint_ramp(img, skin, band, SKIN)
    Y, X = S.yy, S.xx
    # the socket
    open_m = np.zeros((EH, EW), bool)
    for i, x in enumerate(xs):
        xx_ = cx + x
        if 0 <= xx_ < EW and lo[i] - up[i] >= 1:
            open_m[int(math.ceil(up[i])):int(math.floor(lo[i])) + 1, xx_] = True
    open_m &= ~lids
    # --- the iris: a flat glowing disc in stepped bands
    ir = 36
    icx, icy = cx + 3, cy + 2
    dx, dy = X + 0.5 - icx, Y + 0.5 - icy
    d = np.sqrt(dx * dx + dy * dy) / ir
    ang = np.arctan2(dy, dx)
    eyei = np.zeros((EH, EW, 4), np.uint8)
    sclera = open_m & (d > 1.0)
    put(eyei, sclera, '#1E0412')
    put(eyei, sclera & (d < 1.10), '#36081A')
    if variant == 'A':      # radial fibres, a hot corona around the slit
        fib = 0.5 + 0.5 * np.sin(ang * 22 + 2.5 * np.sin(ang * 5))
        v = (1 - d) * 0.78 + fib * 0.2 + 0.08
    elif variant == 'B':    # concentric rings: a target that pulls you in
        v = 0.2 + 0.62 * (1 - d) + 0.16 * (np.sin(d * 21) > 0.25)
    else:                   # C: ember cracks: dark iris, glowing veins converging on the slit
        fib = np.abs(np.sin(ang * 9 + 5 * d + 0.8 * np.sin(ang * 23)))
        v = 0.18 + 0.4 * (1 - d) + 0.5 * (fib < 0.22)
    irm = open_m & (d <= 1.0)
    paint_ramp(eyei, irm, quant(np.clip(v, 0, 1), len(IRIS)), IRIS)
    put(eyei, irm & (d > 0.92), IRIS[0])
    pw = 2.0 if mode == 'glint' else 5.5
    taper = np.sqrt(np.clip(1 - (dy / (ir * 0.98)) ** 2, 0, 1)) ** 1.3
    pup = irm & (np.abs(dx) < pw * taper + 0.3)
    put(eyei, irm & grow(pup, 1) & ~pup, IRIS[1])
    put(eyei, pup, INK)
    # the upper lid's shadow across the top of the eye
    sh = np.zeros_like(open_m)
    for i, x in enumerate(xs):
        xx_ = cx + x
        if 0 <= xx_ < EW and lo[i] - up[i] >= 1:
            y0 = int(math.ceil(up[i]))
            sh[y0:y0 + max(1, int(5 * kk)), xx_] = True
    sh &= open_m & ~pup
    eyei[sh, :3] = (eyei[sh, :3] * 0.5).astype(np.uint8)
    if kk > 0.35:
        gx, gy = int(icx - ir * 0.45), int(icy - ir * 0.36)
        glint = [".hh.", "hhhh", "hhhh", ".hh."] if kk > 0.7 else ["hh", "hh"]
        grid(eyei, gx, gy, glint, dict(h='#FFFFFF'))
        grid(eyei, int(icx + ir * 0.4), int(icy + ir * 0.34), ["hh", "h."], dict(h='#FFE0E4'))
    keep = open_m & (eyei[:, :, 3] > 0)
    img[keep] = eyei[keep]
    # the focal glow lights the lids and the skin near the socket, in solid stepped rings
    if kk > 0:
        g = 0 if kk < 0.3 else 1
        r1 = grow(open_m, 1) & ~open_m
        r2 = grow(open_m, 3) & ~grow(open_m, 1) & skin
        r3 = grow(open_m, 6) & ~grow(open_m, 3) & skin & (band >= 2)
        put(img, r3, LID_GLOW[0])
        put(img, r2, LID_GLOW[1 + g])
        put(img, r1, LID_GLOW[2 + g])
    # moon rim on the top edges of every lit form
    rim = skin & ~open_m & (S.ny < -0.7) & (lit > 0.72)
    put(img, rim, SKIN_RIM)
    # the dark seam where forms overlap (crevices): pixel whose upper neighbour is much higher
    zz = S.z
    crev = skin & np.pad((zz[:-1, :] - zz[1:, :]) > 5, ((1, 0), (0, 0))) & ~open_m
    put(img, crev, SKIN[0])
    # the closed seam (and the burning crack)
    if kk < 0.3:
        for i, x in enumerate(xs):
            xx_ = cx + x
            ys = int(round(seam[i] + 0.5))
            if 0 <= xx_ < EW and abs(x) < A - 2:
                if kk > 0.02:
                    img[ys, xx_] = hx(LID_GLOW[3])
                    img[ys - 1, xx_] = hx(LID_GLOW[2]); img[ys + 1, xx_] = hx(LID_GLOW[1])
                    if abs(x) < A * 0.7:
                        img[ys - 2, xx_] = hx(LID_GLOW[1]); img[ys + 2, xx_] = hx(LID_GLOW[0])
                    if abs(x) < A * 0.4:
                        img[ys - 3, xx_] = hx(LID_GLOW[0])
                else:
                    img[ys, xx_] = hx(INK)
                    if (x % 9) in (0, 1) and abs(x) < A - 8:
                        img[ys + 1, xx_] = hx(INK)   # lash-like folds
    # --- the water: everything is the wall except a torn opening the eye looks through
    nz1 = snoise(EW, EH, 41, 14, 2)
    ex_, ey_ = (X + 0.5 - cx) / 100.0, (Y + 0.5 - (cy + 1)) / 54.0
    rr = np.sqrt(ex_ * ex_ + ey_ * ey_)
    aa = np.arctan2(ey_, ex_)
    tear = rr < 0.88 + (nz1 - 0.5) * 0.12 + 0.05 * np.sin(aa * 5 + 1) + 0.04 * np.sin(aa * 11 + t * 0.5)
    tear &= skin
    # the wall with water streaming DOWN and parting around the opening (cylinder flow)
    rr2 = np.maximum(rr, 0.75) ** 2
    psi = ex_ * (1 - 0.8 / rr2)          # stream function
    phi = ey_ * (1 + 0.8 / rr2)          # potential (distance along the flow)
    wall = wall_bg(EW, EH, t=t, dashes=False)
    stream = (np.abs(((psi * 5) % 1.0) - 0.5) < 0.06) & (rr < 1.7)
    dash = (((phi * 1.6 - t * 0.1) % 1.0) < 0.7)
    wl = stream & dash & ~tear
    lighter = np.clip(quant(1 - Y / EH * 0.9, len(WALL)) + 1, 0, len(WALL) - 1)
    for i, c in enumerate(WALL):
        m = wl & (lighter == i)
        wall[m] = hx(c)
    img = np.where(tear[..., None], img, wall)
    # foam rim on the tear: clumps pouring over the top lip, a thin wet line below
    top = Y < (cy - 6 + 10 * np.abs(ex_))
    rim1 = grow(tear, 1) & ~tear
    rim2 = grow(tear, 2) & ~grow(tear, 1)
    clump = snoise(EW, EH, 51 + t, 4, 1) > 0.45
    put(img, rim1 & ~top, FOAM[0])
    put(img, rim1 & top, FOAM[1])
    put(img, (rim1 | rim2) & top & clump, FOAM[2])
    put(img, rim2 & top & ~clump, FOAM[0])
    inner = tear & ~shrink(tear, 1)
    put(img, inner & ~open_m, INK)
    # sheets pouring over the brow: vertical streams from the top rim down the skin
    W = rng(11)
    for s in range(26):
        x = W.randint(cx - 92, cx + 92)
        col = np.where(tear[:, x])[0] if 0 <= x < EW else []
        if len(col) == 0:
            continue
        y0 = col[0]
        L = W.randint(4, 16) if abs(x - cx) > 30 else W.randint(3, 9)
        off = (t * 3 + s * 5) % 8
        for y in range(y0, y0 + L + off):
            if 0 <= y < EH and tear[y, x] and not open_m[y, x]:
                if y >= y0 + off or y < y0 + 2:
                    img[y, x] = hx(FOAM[0] if (y - y0) % 4 else FOAM[1])
    # alpha: the rectangle melts into the world's sea wall at its border (stepped, no soft alpha)
    bx = np.minimum(np.minimum(X, EW - 1 - X), np.minimum(Y, EH - 1 - Y))
    nz = snoise(EW, EH, 33, 10, 1) * 8
    img[(bx + nz < 9) & ~tear] = 0
    img[(bx + nz >= 9) & (bx + nz < 12) & ~tear & (((X + Y).astype(int)) % 2 == 0)] = 0
    return img


def eye_sheet(variant='A', fname='kraken_eye.png'):
    spec = ((0.0, 'open', 0), (0.1, 'open', 1), (0.5, 'open', 2), (1.0, 'open', 3), (1.0, 'glint', 4), (0.55, 'closing', 5))
    frames = [eye_frame(k, m, variant, t) for (k, m, t) in spec]
    # the crack frame: a burning line through the seam
    f1 = frames[1]
    # the glint star flare (frame 4): a 4-point star across the wet highlight
    f4 = frames[4]
    ir = 36
    gx, gy = EW // 2 + 2 + 3 - int(ir * 0.45) + 1, EH // 2 + 6 + 2 - int(ir * 0.36) + 1
    for L, c, th in ((40, '#FF6A80', 1), (24, '#FFF0E0', 0)):
        for i in range(-L, L + 1):
            for (x, y, lim) in ((gx + i, gy, L), (gx, gy + i, L * 0.45)):
                if abs(i) <= lim and 0 <= x < EW and 0 <= y < EH:
                    f4[y, x] = hx(c)
    grid(f4, gx - 2, gy - 2, ["h...h", ".h.h.", "..h..", ".h.h.", "h...h"], dict(h='#FFFFFF'))
    S = sheet(frames)
    save(S, os.path.join(OUT, fname))
    return frames


# ---------------------------------------------------------------- THE KRAKEN'S ARMS (MYTHICAL framing)
SUCK = ['#4A0E26', '#C86A80', '#F4B8C0', '#FF2E63']   # sucker: socket, rim, lit rim, inner glow
AW, AH = 136, 320
ARM_POSES = {
    # control points base -> tip (LEFT arm; the curl turns toward screen centre = right)
    'rise':  [(58, 330), (56, 290), (50, 250), (52, 214), (64, 190), (78, 186), (84, 196)],
    'tall':  [(58, 330), (48, 270), (40, 200), (42, 132), (56, 78), (80, 48), (104, 46), (112, 62), (102, 74)],
    'coil':  [(58, 330), (46, 262), (38, 190), (42, 120), (60, 66), (88, 44), (114, 54), (118, 82), (100, 96), (88, 84), (94, 72)],
}


def arm(pose, t=0):
    pts = ARM_POSES[pose]
    n = len(pts)
    radii = [26 - 24 * (i / (n - 1)) ** 0.85 for i in range(n)]
    S = Sculpt(AW, AH)
    samples = S.tube(pts, radii, 0, steps=600)
    lit = S.light([-0.55, -0.8, 0.35], amb=0.05, wrap=0.3)
    img = new(AW, AH)
    m = S.mat == 0
    mot = snoise(AW, AH, 61, 11, 1)
    band = quant(lit, len(SKIN))
    band = np.where((mot > 0.64) & (band > 1), band - 1, band)
    paint_ramp(img, m, band, SKIN)
    # the underside (inner side of the curl): a paler two-tone belly stripe
    UND = ['#4A1028', '#7A2240', '#AA3C58', '#D86A7E']
    under = m & (S.v > 0.3)
    ub = quant(lit, len(UND))
    paint_ramp(img, under, ub, UND)
    put(img, m & (S.v > 0.22) & (S.v <= 0.3), SKIN[1])        # the seam between back and belly
    # thin moon rim on the outer (left/top facing) edge
    edge = m & ~shrink(m, 1)
    put(img, edge & (S.nx < -0.45) & (S.v < 0), SKIN_RIM)
    put(img, edge & (S.ny < -0.75) & (S.v < 0.3), SKIN_RIM)
    zz = S.z
    crev = m & (np.pad((zz[:-1, :] - zz[1:, :]) > 4, ((1, 0), (0, 0))) | np.pad((zz[:, :-1] - zz[:, 1:]) > 4, ((0, 0), (1, 0))))
    put(img, crev, SKIN[0])
    outline(img, INK)
    # suckers: cups seen in profile, bulging out of the inner edge, big/small alternating
    acc = 0.0
    prev = samples[0][0]
    idx = 0
    cups = []
    for k, (pt, r, u) in enumerate(samples):
        acc += float(np.linalg.norm(pt - prev)); prev = pt
        sp = max(3.5, r * 0.72)
        if acc < sp or r < 2.0:
            continue
        acc = 0.0; idx += 1
        a2 = samples[max(k - 1, 0)][0]; b2 = samples[min(k + 1, len(samples) - 1)][0]
        tg = (b2 - a2); tg = tg / (np.linalg.norm(tg) + 1e-6)
        perp = np.array([-tg[1], tg[0]])
        big = idx % 2 == 0
        c = pt + perp * r * (1.0 if big else 0.86)
        sr = max(1.2, r * (0.34 if big else 0.24))
        cups.append((c, sr, perp))
    for (c, sr, perp) in cups:
        cxs, cys = c
        for yy in range(int(cys - sr - 2), int(cys + sr + 3)):
            for xx in range(int(cxs - sr - 2), int(cxs + sr + 3)):
                if not (0 <= xx < AW and 0 <= yy < AH):
                    continue
                dx_, dy_ = xx + 0.5 - cxs, yy + 0.5 - cys
                dd = math.hypot(dx_, dy_) / sr
                if dd <= 1.0:
                    face = dx_ * perp[0] + dy_ * perp[1]      # >0 = the cup's open mouth side
                    col = UND[3] if dy_ < 0 else UND[2]
                    if dd < 0.55 and face > -sr * 0.2:
                        col = SUCK[0]
                        if dd < 0.3 and sr >= 2.5:
                            col = SUCK[3]
                    elif dd > 0.7 and dy_ < -sr * 0.2:
                        col = SUCK[2]
                    img[yy, xx] = hx(col)
                elif dd <= 1.0 + 1.0 / sr and img[yy, xx, 3] == 0:
                    img[yy, xx] = hx(INK)
    # water: drips falling from the underside, foam sliding down the arm
    W = rng(71 + t)
    ys, xs_ = np.where(m)
    for _ in range(18):
        i = W.randint(len(ys))
        y, x = ys[i], xs_[i]
        if S.v[y, x] < 0.5 or y > AH - 50:
            continue
        L = W.randint(2, 6)
        gap = W.randint(2, 10) + t * 3
        for yy in range(y + gap, min(AH, y + gap + L)):
            if not m[yy, x]:
                img[yy, x] = hx(FOAM[1] if yy == y + gap else FOAM[0])
    return img


def arm_sheet():
    frames = [arm(p) for p in ('rise', 'tall', 'coil')]
    # the RIGHT arm is rendered natively from mirrored curves so the moon still lights it from the upper-left
    saved = dict(ARM_POSES)
    for k, v in saved.items():
        ARM_POSES[k] = [(AW - 1 - x, y) for (x, y) in v]
    right = [arm(p) for p in ('rise', 'tall', 'coil')]
    ARM_POSES.update(saved)
    S = new(AW * 3, AH * 2)
    for i, f in enumerate(frames):
        S[0:AH, i * AW:(i + 1) * AW] = f
    for i, f in enumerate(right):
        S[AH:, i * AW:(i + 1) * AW] = f
    save(S, os.path.join(OUT, 'kraken_arm.png'))
    man('kraken_arm_left', 'kraken_arm.png', AW, AH, 3, 0, [58, 320], 0,
        'LEFT framing arm, poses rise / tall / coil (swap under a shake, or play 0-1-2 at 6 fps as it rises). Anchor = the root, place it at about (28, 380) so the rail and screen edge hide the root.')
    man('kraken_arm_right', 'kraken_arm.png', AW, AH, 3, 1, [AW - 59, 320], 0,
        'RIGHT framing arm (natively lit, NOT a flip: the moon rim stays on the upper-left). Place the anchor at about (612, 380).')
    return frames


# ---------------------------------------------------------------- THE SHADOW UNDER THE SHOAL
SW, SH = 360, 96


def shadow(t):
    """the kraken's body seen from the side, deep under the surface, swimming LEFT (mantle first).
    Two alpha steps only (core / edge) so it stays a hard-pixel shape; colour = deep wine."""
    m = np.zeros((SH, SW), bool)
    core = np.zeros((SH, SW), bool)
    yy, xx = np.mgrid[0:SH, 0:SW].astype(np.float32)
    # mantle: a long teardrop, pointed at the front (left), fins near the tip
    cxm, cym = 100, 46
    X = (xx - cxm) / 78.0
    hh = 22 * np.sqrt(np.clip(1 - X * X, 0, 1)) * (0.35 + 0.65 * np.clip((X + 1) / 1.6, 0, 1))
    m |= (np.abs(X) < 1) & (np.abs(yy - cym) < hh)
    # squid fins: a diamond at the pointed (front) end
    m |= (np.abs(yy - cym) < (26 - np.abs(xx - 44) * 0.9)) & (xx > 26) & (xx < 74)
    # head + eye bulge at the back of the mantle
    m |= ((xx - 176) / 18.0) ** 2 + ((yy - 46) / 17.0) ** 2 < 1
    # eight arms trailing right, a travelling wave along each
    for a in range(8):
        y0 = 36 + a * 2.6
        amp = 4 + a * 0.8
        ph = t * 1.6 + a * 0.7
        L = 150 + (a * 37 % 5) * 12
        for s in range(0, L, 1):
            x = 186 + s
            y = y0 + (a - 3.5) * s * 0.045 + amp * math.sin(s / 22.0 - ph) * (s / L)
            r = 7.5 * (1 - s / L) + 0.8
            ix0, ix1 = int(x - r), int(x + r + 1)
            iy0, iy1 = int(y - r), int(y + r + 1)
            for iy in range(max(0, iy0), min(SH, iy1)):
                for ix in range(max(0, ix0), min(SW, ix1)):
                    if (ix + 0.5 - x) ** 2 + (iy + 0.5 - y) ** 2 < r * r:
                        m[iy, ix] = True
    core = shrink(m, 3)
    img = new(SW, SH)
    img[m] = hx('#12030C', 140)
    img[core] = hx('#0A0108', 205)
    # the edge dissolves in a checker so it reads as deep water, not a cut-out
    rim = m & ~shrink(m, 1)
    img[rim & (((xx + yy).astype(int) + t) % 2 == 0)] = 0
    # two faint glints: the eye catching light, far below
    grid(img, 170, 40, ["ab", "bb"], dict(a=hx('#FF2E63', 200), b=hx('#7A0E2A', 170)))
    return img


def shadow_sheet():
    S = sheet([shadow(t) for t in range(4)])
    save(S, os.path.join(OUT, 'kraken_shadow.png'))
    man('kraken_shadow', 'kraken_shadow.png', SW, SH, 4, 0, [180, 48], 6,
        'the body passing UNDER the red shoal, swimming LEFT (mantle first). Semi-transparent in 2 hard alpha steps: draw it UNDER the fish and over the sea; slide it right-to-left ~40 px/s. Faint red eye glint at the head.')


# ---------------------------------------------------------------- previews
CHEST = os.path.join(HERE, '..', '..', 'chest')
WORLD = os.path.join(HERE, '..', 'world')


def cell(path, fw, fh, i, row=0):
    a = load(os.path.join(OUT, path) if not os.path.isabs(path) else path)
    return a[row * fh:(row + 1) * fh, i * fw:(i + 1) * fw].copy()


def preview():
    items = []
    fish = load(os.path.join(OUT, 'shoal_fish.png'))
    for r, pal in enumerate(('normal', 'gold', 'red')):
        items.append((f'fish_{pal}: swim x2 | fry x2 | leap x3', fish[r * 12:(r + 1) * 12]))
    items.append(('sparkle_gold / sparkle_red (4 frames)', load(os.path.join(OUT, 'shoal_sparkle.png'))))
    wh = load(os.path.join(OUT, 'shoal_whale.png'))
    for r, pal in enumerate(('normal', 'gold', 'red')):
        items.append((f'whale_{pal}: swim x2 | blow', wh[r * WH:(r + 1) * WH]))
    eye = load(os.path.join(OUT, 'kraken_eye.png'))
    items.append(('kraken_eye (THE PICK, var A): closed | crack | opening', eye[:, :EW * 3]))
    items.append(('kraken_eye: OPEN | GLINT | closing', eye[:, EW * 3:]))
    for v in ('B', 'C'):
        e = load(os.path.join(OUT, f'kraken_eye_var{v}.png'))
        items.append((f'kraken_eye_var{v} (open frame)', e[:, EW * 3:EW * 4]))
    arm_ = load(os.path.join(OUT, 'kraken_arm.png'))
    items.append(('kraken_arm_left: rise | tall | coil', arm_[:AH]))
    items.append(('kraken_arm_right (natively lit)', arm_[AH:]))
    sh = load(os.path.join(OUT, 'kraken_shadow.png'))
    items.append(('kraken_shadow (frames 0-1 of 4, shown on the blood sea)', np.concatenate([on_bg(sh[:, :SW], '#4A0C22'), on_bg(sh[:, SW:SW * 2], '#4A0C22')], 1)))
    label_sheet(items, 3).save(os.path.join(OUT, 'preview.png'))


def on_bg(a, col):
    b = new(a.shape[1], a.shape[0], col)
    blit(b, a, 0, 0)
    return b


def shoal(scene, pal, n, x0, x1, y0, y1, seed, fry=True, t=0):
    """a streaming school: a sinuous band, big fish in front, fry behind."""
    r = np.random.RandomState(seed)
    row = {'normal': 0, 'gold': 1, 'red': 2}[pal]
    for k in range(n):
        f = r.rand()
        x = int(x0 + f * (x1 - x0))
        yc = (y0 + y1) / 2 + (y1 - y0) * 0.35 * math.sin(f * 6.0 + seed)
        y = int(yc + r.normal(0, (y1 - y0) * 0.18))
        small = fry and r.rand() < 0.4
        c = cell('shoal_fish.png', 12, 12, (2 if small else 0) + (k + t) % 2, row)
        blit(scene, c, x - 6, y - 6)
    if pal == 'gold':
        for k in range(10):
            c = cell('shoal_sparkle.png', 7, 7, r.randint(0, 4), 0)
            blit(scene, c, int(x0 + r.rand() * (x1 - x0)), int(y0 + r.rand() * (y1 - y0)) - 4)


def deck(scene, names=('ship', 'deck', 'us'), folder=None):
    for n in names:
        blit(scene, load(os.path.join(folder or CHEST, f'deck-{n}.png')), 0, 0)


def sea_clip(scene, layer, y_hz=156):
    """draw a creature layer only below the horizon (the sea band)."""
    l = layer.copy()
    l[:y_hz] = 0
    blit(scene, l, 0, 0)


def preview_scene():
    from PIL import Image as I
    # 1: LEGENDARY omen on the plain dusk deck: a gold shoal streams behind the ship, gold whales surfacing
    a = load(os.path.join(CHEST, 'deck-sky.png'))
    lay = new(640, 360)
    for i, (x, y) in enumerate(((70, 190), (200, 196), (300, 186))):
        blit(lay, cell('shoal_whale.png', WW, WH, (i % 2) if i != 1 else 2, 1), x - 44, y - 26)
    shoal(lay, 'gold', 38, 0, 330, 172, 194, 4)
    sea_clip(a, lay)
    deck(a)
    # 2: MYTHICAL omen: the sky already bleeding, the RED shoal racing, the giant shadow beneath it
    b = load(os.path.join(WORLD, 'blood_sky.png'))
    m = load(os.path.join(WORLD, 'blood_moon_72.png'))
    blit(b, m, 236 - m.shape[1] // 2, 58 - m.shape[0] // 2)
    lay = new(640, 360)
    blit(lay, cell('kraken_shadow.png', SW, SH, 1), 0, 150)
    shoal(lay, 'red', 38, 20, 340, 168, 190, 9)
    sea_clip(b, lay)
    blit(b, load(os.path.join(WORLD, 'blood_deck.png')), 0, 0)
    # 3: MYTHICAL hit: storm, the risen wall, the eye open, the arms framing
    c = load(os.path.join(WORLD, 'blood_sky.png'))
    m = load(os.path.join(WORLD, 'blood_moon_104.png'))
    blit(c, m, 236 - m.shape[1] // 2, 58 - m.shape[0] // 2)
    for s in ('left', 'right'):
        blit(c, load(os.path.join(WORLD, f'blood_clouds_{s}.png')), 0, 0)
    blit(c, cell(os.path.join(WORLD, 'blood_wall.png'), 640, 360, 2), 0, 0)
    blit(c, cell('kraken_eye.png', EW, EH, 3), 440 - EW // 2, 118 - EH // 2 - 6)
    blit(c, cell(os.path.join(WORLD, 'blood_lightning.png'), 96, 230, 1), 520, -40)
    blit(c, load(os.path.join(WORLD, 'blood_deck.png')), 0, 0)
    blit(c, cell('kraken_arm.png', AW, AH, 1, 0), 28 - 58, 380 - 320)
    blit(c, cell('kraken_arm.png', AW, AH, 1, 1), 612 - (AW - 59), 380 - 320)
    out = I.new('RGBA', (1280, 2160))
    for i, s in enumerate((a, b, c)):
        out.paste(I.fromarray(s).resize((1280, 720), I.NEAREST), (0, 720 * i))
    out.save(os.path.join(OUT, 'preview-scene.png'))


if __name__ == '__main__':
    fish_sheet(); sparkle_sheet(); whale_sheet()
    eye_sheet('A')
    eye_sheet('B', 'kraken_eye_varB.png')
    eye_sheet('C', 'kraken_eye_varC.png')
    for v, f in (('A', 'kraken_eye.png'), ('B', 'kraken_eye_varB.png'), ('C', 'kraken_eye_varC.png')):
        man('kraken_eye' + ('' if v == 'A' else '_var' + v), f, EW, EH, 6, 0, [EW // 2, EH // 2 + 6], 0,
            ('THE PICK. ' if v == 'A' else 'variation ' + v + ' (alternative iris). ') + 'The MYTHICAL guest: the kraken\'s RED eye opening inside the sea wall. Frames: 0 closed, 1 the crack (a burning seam), 2 opening, 3 OPEN (hold), 4 GLINT (pupil slams thin + star flare), 5 closing (heavy lid). Suggested: 0(300) 1(250) 2(120) 3(hold) 4(2 frames) 3 ... 5(150) 1(100) 0. Anchor = the iris centre; place at about (440,118) inside blood_wall frame 2. Water flows around it (animated per frame); the border melts into the wall palette.')
    arm_sheet()
    shadow_sheet()
    json.dump(MAN, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
    if os.path.exists(os.path.join(WORLD, 'blood_sky.png')):
        preview(); preview_scene()
    print('ok')

"""sheet.py: model-sheet board for a deck boss (Opus 5.5, 2026-12-16).
board(name, boss RGBA art-res image, feet (fx, fy) inside it, story light (lx, ly, col) inside it, out path, texts)
 1) HERO: the boss alone at 3 screen px per art px on dark;
 2) DECK: the real fight page's sky / enemy ship / mast / deck layers + captain, WREN, SORREL (captured read-only from
    slice2 by deck-capture.js) at the game's 2 screen px per art px, the Harbour Warden at his live 2.6x, the new boss at 2x;
 3) SILHOUETTE: filled black (#000) on white;
 4) PHONE: a 9:16 crop (270 x 480 art px, sky above, deck in the middle) shown at 360 x 640.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(HERE, 'assets')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def font(sz):
    try:
        return ImageFont.truetype(FONT, sz)
    except Exception:
        return ImageFont.load_default()


def layers():
    sky = Image.open(os.path.join(A, 'sky.png')).convert('RGBA')
    out = sky.copy()
    for n in ('ship', 'mast', 'deck'):
        out.alpha_composite(Image.open(os.path.join(A, n + '.png')).convert('RGBA'))
    return out


def crew(frame=0):
    c = json.load(open(os.path.join(A, 'crew.json')))
    res = []
    for k, v in c.items():
        s = Image.open(os.path.join(A, k + '.png')).convert('RGBA')
        res.append((s.crop((frame * v['w'], 0, frame * v['w'] + v['w'], v['h'])), v['x'], v['y']))
    return res


FEET_Y = 253   # the crew's feet on the live deck (art px)


def add_pool(base, cx, cy, col, rs, alphas, squash=0.42):
    """flat-ring light pool (additive) on the deck / air, at art res."""
    b = np.array(base).astype(float)
    H, W = b.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    c = np.array([int(col[i:i + 2], 16) for i in (1, 3, 5)], float)
    for r, a in zip(rs, alphas):
        m = ((xx - cx) / r) ** 2 + ((yy - cy) / (r * squash)) ** 2 < 1
        b[m, :3] = np.clip(b[m, :3] + c * a, 0, 255)
    return Image.fromarray(b.astype(np.uint8), 'RGBA')


def deck_scene(boss, feet, bx, light=None, vertical=False, warden=True):
    """art-res scene (640x360, or 270x480 vertical) with the boss's feet at (bx, FEET_Y). Returns (art image, warden spec)."""
    bg = layers()
    if vertical:
        V = Image.new('RGBA', (270, 480), (42, 30, 68, 255))
        VX, VY = 96, 103
        V.alpha_composite(bg.crop((VX, 0, VX + 270, 360)), (0, VY))
        # deck continues below
        V.alpha_composite(bg.crop((VX, 240, VX + 270, 360)), (0, VY + 360))
        scene, ox, oy = V, -VX, VY
    else:
        scene, ox, oy = bg, 0, 0
    if light:   # the story light falls on the deck around the boss
        lx, ly, col, R = light
        scene = add_pool(scene, bx + ox + (lx - feet[0]), FEET_Y + oy + 2, col, [R, R * 0.7, R * 0.42], [0.10, 0.10, 0.12])
    for im, x, y in crew():
        scene.alpha_composite(im, (x + ox, y + oy))
    scene.alpha_composite(boss, (int(bx + ox - feet[0]), int(FEET_Y + oy - feet[1])))
    scene = scene.crop((0, 0, scene.width, scene.height))
    return scene, (ox, oy)


def screen(scene, s=2):
    return scene.resize((scene.width * s, scene.height * s), Image.NEAREST)


def with_warden(scr, x_art, s=2, oy=0):
    w = Image.open(os.path.join(A, 'warden.png')).convert('RGBA')
    W = w.resize((round(w.width * 2.6 * s / 2), round(w.height * 2.6 * s / 2)), Image.NEAREST)
    scr.alpha_composite(W, (int(x_art * s - W.width / 2), int((FEET_Y + oy) * s - W.height + 4 * s / 2)))
    return scr


def silhouette(boss):
    a = np.array(boss)[..., 3] > 0
    out = np.full(a.shape + (4,), 255, np.uint8)
    out[a, :3] = 0
    return Image.fromarray(out, 'RGBA')


def hero(boss, s=3, pad=24, bg=(11, 13, 22, 255)):
    W, H = boss.width * s + pad * 2, boss.height * s + pad * 2
    im = Image.new('RGBA', (W, H), bg)
    im.alpha_composite(boss.resize((boss.width * s, boss.height * s), Image.NEAREST), (pad, pad))
    return im


def label(im, txt, x, y, sz=22, col=(240, 232, 214)):
    d = ImageDraw.Draw(im)
    f = font(sz)
    for dx, dy in ((-2, 0), (2, 0), (0, -2), (0, 2), (2, 2)):
        d.text((x + dx, y + dy), txt, font=f, fill=(10, 18, 38))
    d.text((x, y), txt, font=f, fill=col)


def extents(boss, feet):
    a = np.array(boss)[..., 3] > 0
    xs = np.where(a.any(0))[0]
    return xs[0] - feet[0], xs[-1] - feet[0]      # left / right extent relative to the feet


def board(name, boss, feet, light, out, title, lines, wx=282):
    """light = (lx, ly, col, poolR) in boss-image coords; title/lines = text."""
    L, R = extents(boss, feet)
    bx = int(min(634 - R, max(338 - L, 470)))          # right edge inside the frame, left edge clear of the Warden
    bb = boss.getbbox()
    H1 = hero(boss.crop((max(0, bb[0] - 6), max(0, bb[1] - 6), min(boss.width, bb[2] + 6), min(boss.height, bb[3] + 2))), 3)
    sc, _ = deck_scene(boss, feet, bx, light)
    D = screen(sc, 2)
    with_warden(D, wx)
    D.alpha_composite(boss.resize((boss.width * 2, boss.height * 2), Image.NEAREST), (int((bx - feet[0]) * 2), int((FEET_Y - feet[1]) * 2)))
    S = silhouette(boss).resize((boss.width * 2, boss.height * 2), Image.NEAREST)
    vx = int(150 - 0.55 * L)                            # phone: crew at the left edge, the boss's face in frame (its back may be cut)
    vs, (ox, oy) = deck_scene(boss, feet, vx + 96, light, vertical=True)
    P = vs.resize((360, 640), Image.LANCZOS)
    PAD = 30
    top = 130
    Wb = PAD * 3 + H1.width + 1280
    y3 = top + 30 + 720 + PAD
    ytext = max(top + 30 + H1.height, top + 30 + 720 + PAD + 30 + 640) + PAD
    Hb = ytext + 34 * len(lines) + PAD
    B = Image.new('RGBA', (Wb, Hb), (20, 22, 34, 255))
    label(B, title, PAD, 22, 44, (255, 214, 120))
    label(B, lines[0], PAD, 80, 24)
    label(B, '1 HERO (3x, alone)', PAD, top, 22)
    B.alpha_composite(H1, (PAD, top + 30))
    x2 = PAD * 2 + H1.width
    label(B, '2 ON THE REAL DECK (desk 1280x720, game scale 2 px/art px): SORREL, WREN, CAPTAIN, HARBOUR WARDEN, ' + name, x2, top, 20)
    B.alpha_composite(D, (x2, top + 30))
    label(B, '3 SILHOUETTE (filled black)', x2, y3, 22)
    B.alpha_composite(S, (x2, y3 + 30))
    x4 = x2 + S.width + PAD * 2
    label(B, '4 PHONE (9:16 crop at 360x640)', x4, y3, 22)
    B.alpha_composite(P, (x4, y3 + 30))
    for i, ln in enumerate(lines[1:]):
        label(B, ln, PAD, ytext + i * 34, 22, (230, 222, 206) if not ln.startswith('WEAK') else (255, 150, 140))
    B.convert('RGB').save(out)
    D.convert('RGB').save(out.replace('.png', '-deck.png'))
    P.convert('RGB').save(out.replace('.png', '-phone.png'))
    return B, D

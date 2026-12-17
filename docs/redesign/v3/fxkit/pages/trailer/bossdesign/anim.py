"""anim.py: BISHOP UNDERTOW animated on the real deck (Opus 5.5, 2026-12-16, after owner entry 239).
Clips: idle, attack (the censer swing), gimmick (the tide rises one plank per swing; the third floods the deck),
stage2 (a beard tentacle grabs the nearest crew mate: the captain), defeat.
Pipeline: (1) BAKE: the boss is re-sculpted from a pose at 15 fps (bishop2.build(pose)), cached as PNG + JSON;
(2) COMPOSITE at 30 fps: the fight page's own sky / enemy ship / mast / deck layers + SORREL, WREN, the captain (12-frame idle
captured from slice2) + the Harbour Warden (desk only) + the boss + effects, on the game's 2-px grid (desk 1280x720) and a
vertical 1080x1920 cut (216x384 art px at 5 px per art px, the boss closer to the crew).
Usage: python3 anim.py bake [clips] | comp [clips] | all.  Output: films/<clip>-16x9.mp4, films/strip-<clip>.png, films/tiktok-9x16.mp4."""
import os, sys, json, math
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
A = os.path.join(HERE, 'assets')
CACHE = os.environ.get('BAKE', '/tmp/claude-0/s/856526756403/scratchpad/bd/anim')
FILMS = os.path.join(HERE, 'films')
K = 0.86
FY = 253                      # the crew's feet on the deck (art px)
BX = 478                      # the boss's feet, desk
WX = 282                      # the Harbour Warden, desk
VX0, VTOP, VBX = 120, 64, 176  # vertical: world x of the window's left edge, sky rows added on top, boss feet x in the window
CLIPS = {'idle': 4000, 'attack': 3200, 'gimmick': 8000, 'stage2': 5200, 'defeat': 4800}
CREW = json.load(open(os.path.join(A, 'crew.json')))
CAP_C = (CREW['captain']['x'] + 24, CREW['captain']['y'] + 34)          # the captain's chest (world)


def ease(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def ein(x):
    x = min(1.0, max(0.0, x)); return x * x


def lerp(a, b, k): return a + (b - a) * k


# ------------------------------------------------------------------ poses
def idle(t):
    return dict(t=t, breath=math.sin(2 * math.pi * t / 2400), sway=10 * math.sin(2 * math.pi * t / 1900), raise_=0.1 + 0.1 * math.sin(t / 900))


def slam(tr):
    """the gimmick swing: the crozier comes DOWN and the censer, on its lashing chain, strikes the deck in front of him.
    impact at tr = 650. returns staff, sway, lean, raise, chain."""
    if tr < 0 or tr > 1900:
        return 0, 0, 0, 0, 0
    if tr < 450:
        e = ease(tr / 450); return 14 * e, 30 * e, 6 * e, 0.9 * e, 0
    if tr < 650:
        e = ein((tr - 450) / 200); return 14 - 52 * e, 30 - 55 * e, 6 - 16 * e, 0.9, 92 * e
    if tr < 750:
        return -38, -25, -10, 0.9, 92
    k = (tr - 750) / 1150
    return -38 * (1 - ease(k)), -25 * math.exp(-2.5 * k) * math.cos(2 * math.pi * 1.4 * k), -10 * (1 - ease(k)), 0.9 * (1 - ease(k)), 92 * (1 - ease(k * 1.8))


def swing(tr, deep=1.0):
    """one censer swing; impact at tr = 650. returns staff, sway, lean, raise, chain deltas (the chain lashes out like a whip)."""
    if tr < 0 or tr > 1900:
        return 0, 0, 0, 0, 0
    if tr < 450:
        e = ease(tr / 450); return 12 * e, 38 * e, 5 * e, 0.6 * e, 0
    if tr < 650:
        e = ein((tr - 450) / 200); return 12 - 34 * e * deep, 38 - (38 + 100 * deep) * e, 5 - 15 * e, 0.6, 46 * e * deep
    if tr < 750:
        return 12 - 34 * deep, -100 * deep, -10, 0.6, 46 * deep
    k = (tr - 750) / 1150
    return ((12 - 34 * deep) * (1 - ease(k)), -100 * deep * math.exp(-3.2 * k) * math.cos(2 * math.pi * 1.6 * k), -10 * (1 - ease(k)),
            0.6 * (1 - ease(k)), 46 * deep * (1 - ease(k * 2.2)))


GIM_SW = [400, 2700, 5000]
LEVELS = [326, 298, 242]


def target(layout):
    """the grab target (the captain's chest) in boss space, pre-scale units."""
    bx = BX if layout == 'desk' else VX0 + VBX
    return ((CAP_C[0] - bx) / K, (CAP_C[1] - FY) / K)


def pose_at(clip, t, layout='desk'):
    p = idle(t)
    if clip in ('attack', 'gimmick'):
        p['extra'] = 90          # canvas room for the censer on its lashing chain
    if clip == 'attack':
        st, sw, ln, ra, ch = swing(t - 200)
        p.update(staff=st, sway=sw + p['sway'] * 0.3, lean=ln, raise_=p['raise_'] + ra, chain=ch)
        if 850 <= t < 950:   # hit-stop: the pose freezes
            return pose_at(clip, 849.9, layout)
    elif clip == 'gimmick':
        for t0 in GIM_SW:
            if t0 <= t < t0 + 1900:
                st, sw, ln, ra, ch = slam(t - t0)
                p.update(staff=st, sway=sw + p['sway'] * 0.3, lean=ln, raise_=p['raise_'] + ra, chain=ch)
                if t0 + 650 <= t < t0 + 740:
                    return pose_at(clip, t0 + 649.9, layout)
    elif clip == 'stage2':
        gx, gy = target(layout)
        rear = ease((t - 450) / 450) * (1 - ease((t - 1100) / 500))
        p.update(lean=8 * rear, raise_=p['raise_'] + 0.9 * rear, breath=p['breath'] + 0.8 * rear)
        g = ease((t - 900) / 350)
        lift = ease((t - 1450) / 900) * 44
        sway = math.sin(t / 380) * 4 * ease((t - 2300) / 400)
        p.update(grab=g, gx=gx + sway, gy=gy - lift, extra=170 if layout == 'desk' else 0)
        if 1250 <= t < 1330:
            return pose_at(clip, 1249.9, layout)
    elif clip == 'defeat':
        fl = 1.0
        if t > 300:
            k = (t - 300) / 1200
            fl = max(0.0, (1 - k)) * (0.25 + 0.75 * (0.5 + 0.5 * math.sin(t * 0.09) * math.sin(t * 0.031)))
        sink = ein((t - 1600) / 2200) * 210
        eyes = 1 - ease((t - 3000) / 600)
        p.update(light=fl, sink=sink, eyes=eyes, lean=-6 * ease((t - 200) / 800), staff=-6 * ease((t - 300) / 900),
                 sway=p['sway'] * (1 - ease(t / 1500)), breath=-1 * ease(t / 1000))
    return p


# ------------------------------------------------------------------ bake
def bake_key(clip, layout, i):
    lk = layout if clip == 'stage2' else 'any'
    return f'{clip}_{lk}_{i:04d}'


def bake_one(job):
    clip, layout, i = job
    key = bake_key(clip, layout, i)
    fn = os.path.join(CACHE, key + '.png')
    if os.path.exists(fn) and os.path.exists(fn.replace('.png', '.json')):
        return key
    import bishop2
    img, feet, L = bishop2.build(pose_at(clip, i * 1000 / 15, layout))
    img.save(fn)
    json.dump(dict(feet=feet, L=L), open(fn.replace('.png', '.json'), 'w'))
    return key


def bake(clips, workers=2):
    os.makedirs(CACHE, exist_ok=True)
    jobs = []
    for c in clips:
        n = int(CLIPS[c] * 15 / 1000) + 1
        for lay in (('desk', 'vert') if c == 'stage2' else ('desk',)):
            jobs += [(c, lay, i) for i in range(n)]
    from multiprocessing import Pool
    with Pool(workers) as pool:
        for k, _ in enumerate(pool.imap_unordered(bake_one, jobs)):
            if k % 40 == 0:
                print('baked', k, '/', len(jobs), flush=True)


def load(clip, layout, i):
    key = bake_key(clip, layout, i)
    fn = os.path.join(CACHE, key + '.png')
    return Image.open(fn).convert('RGBA'), json.load(open(fn.replace('.png', '.json')))


# ------------------------------------------------------------------ composite helpers
def hexc(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


_BG = None
_CREW = {}


def background():
    global _BG
    if _BG is None:
        im = Image.open(os.path.join(A, 'sky.png')).convert('RGBA')
        for n in ('ship', 'mast', 'deck'):
            im.alpha_composite(Image.open(os.path.join(A, n + '.png')).convert('RGBA'))
        _BG = im
    return _BG.copy()


def crew_frame(name, f):
    key = (name, f)
    if key not in _CREW:
        v = CREW[name]
        s = Image.open(os.path.join(A, name + '.png')).convert('RGBA')
        _CREW[key] = s.crop((f * v['w'], 0, f * v['w'] + v['w'], v['h']))
    return _CREW[key]


def whiten(im, col=(255, 255, 255)):
    a = np.array(im); m = a[..., 3] > 0
    a[m, :3] = col
    return Image.fromarray(a)


def outline(im, col=(255, 255, 255), th=2):
    a = np.array(im)[..., 3] > 0
    from scipy import ndimage
    d = ndimage.binary_dilation(a, iterations=th) & ~a
    out = np.zeros(a.shape + (4,), np.uint8); out[d] = col + (255,)
    return Image.fromarray(out)


def add_pool(img, cx, cy, col, R, k, squash=0.42):
    if k <= 0.01:
        return img
    b = np.array(img).astype(float)
    Hh, Ww = b.shape[:2]
    yy, xx = np.mgrid[0:Hh, 0:Ww]
    c = np.array(hexc(col), float)
    for r, a in zip((R, R * 0.7, R * 0.42), (0.08, 0.08, 0.10)):
        m = ((xx - cx) / r) ** 2 + ((yy - cy) / (r * squash)) ** 2 < 1
        b[m, :3] = np.clip(b[m, :3] + c * a * k, 0, 255)
    return Image.fromarray(b.astype(np.uint8))


def water_layer(Ww, Hh, level, t, yoff=0, surge=0.0):
    """the tide: flat bands of sea over the deck, a foam line with a pixel ripple (art res)."""
    im = Image.new('RGBA', (Ww, Hh), (0, 0, 0, 0))
    if level is None:
        return im
    a = np.zeros((Hh, Ww, 4), np.uint8)
    for x in range(Ww):
        y0 = int(round(level + yoff - surge + math.sin(x / 9.0 + t / 240.0) * 1.2 + math.sin(x / 23.0 - t / 410.0) * 1.0))
        y0 = max(0, min(Hh, y0))
        for y in range(y0, Hh):
            dpt = y - y0
            if dpt < 2:
                c = (206, 240, 232, 225)
            elif dpt < 5:
                c = (80, 160, 166, 150)
            elif dpt < 22:
                c = (40, 104, 118, 138)
            else:
                c = (24, 66, 84, 150)
            a[y, x] = c
    # foam specks
    rng = np.random.default_rng(int(t / 100))
    for _ in range(int(Ww / 6)):
        x = rng.integers(0, Ww); y = int(level + yoff + rng.integers(4, 60))
        if 0 <= y < Hh:
            a[y, x] = (170, 220, 214, 200)
    return Image.fromarray(a)


def ring(draw, cx, cy, r, col, th=3, squash=1.0):
    for k in range(th):
        rr = r - k
        if rr > 0:
            draw.ellipse([cx - rr, cy - rr * squash, cx + rr, cy + rr * squash], outline=col)


# ------------------------------------------------------------------ the frame
def frame(clip, f, layout, hist):
    t = f * 1000 / 30
    bi = min(f // 2, int(CLIPS[clip] * 15 / 1000))
    boss, meta = load(clip, layout, bi)
    feet = meta['feet']; L = meta['L']
    p = pose_at(clip, t, layout)
    desk = layout == 'desk'
    # layout transform: world (art px) -> canvas (art px)
    if desk:
        Ww, Hh, ox, oy, bxw, S = 640, 360, 0, 0, BX, 2
    else:
        Ww, Hh, ox, oy, bxw, S = 216, 384, -VX0, VTOP, VX0 + VBX, 5
    cv = Image.new('RGBA', (Ww, Hh), (42, 30, 68, 255))
    if not desk:   # the sky continues above the captured layers: same flat band, a few stars
        dd = ImageDraw.Draw(cv); rs = np.random.default_rng(5)
        for _ in range(14):
            x, y = int(rs.integers(0, Ww)), int(rs.integers(2, VTOP))
            dd.point((x, y), fill=(255, 255, 255, 255))
    bg = background()
    cv.alpha_composite(bg, (ox, oy))
    light = p.get('light', 1.0)
    cxw, cyw = bxw + L[0], FY + L[1]                           # censer, world
    # --- effect state
    shake = (0, 0); flash = 0; water = None; surge = 0; rings = []; trail = []; crewfx = {n: [0, 0, False] for n in CREW}
    pool = 0; bossflash = False
    if clip == 'attack':
        hit = 850
        if hit <= t < hit + 300:
            a = 3 * (1 - (t - hit) / 300); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
        if hit <= t < hit + 70:
            flash = 0.14
        if hit <= t < hit + 500:
            hx_, hy_ = hist.get(('impact', clip), (cxw, cyw))
            k = (t - hit) / 500
            rings.append((hx_, hy_, 6 + 60 * ease(k), (200, 255, 150, int(255 * (1 - k))), 1.0))
            rings.append((hx_, FY + 2, 10 + 140 * ease(k), (160, 240, 140, int(200 * (1 - k))), 0.3))
        if 650 <= t < 1000:
            trail = hist.get(('trail', clip), [])
        for n in CREW:
            cx = CREW[n]['x'] + CREW[n]['w'] / 2
            th_ = hit + 60 + (BX - cx) * 1.1
            if th_ <= t < th_ + 80:
                crewfx[n][2] = True
            if th_ <= t < th_ + 400:
                crewfx[n][0] = -round(5 * (1 - ease((t - th_) / 400)))
    elif clip == 'gimmick':
        lev = None
        for i, t0 in enumerate(GIM_SW):
            hit = t0 + 650
            if t >= hit:
                k = ease((t - hit) / 600)
                prev = LEVELS[i - 1] if i else 362
                lev = lerp(prev, LEVELS[i], k)
                if t < hit + 400:
                    a = (2 + 2 * (i == 2)) * (1 - (t - hit) / 400); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
                if t < hit + 70:
                    flash = 0.12 + 0.06 * (i == 2)
                if t < hit + 600:
                    hx_, hy_ = hist.get(('impact', clip, i), (cxw, cyw))
                    kk = (t - hit) / 600
                    rings.append((hx_, hy_, 6 + 60 * ease(kk), (200, 255, 150, int(255 * (1 - kk))), 1.0))
                    rings.append((hx_, FY + 2, 10 + 160 * ease(kk), (190, 240, 230, int(220 * (1 - kk))), 0.3))
                    surge = 6 * (1 - kk)
        water = lev
        if lev is not None and lev < 260:
            for j, n in enumerate(CREW):
                crewfx[n][1] = round(math.sin(t / 260 + j * 1.3))
    elif clip == 'stage2':
        hit = 1250
        if hit <= t < hit + 250:
            a = 3 * (1 - (t - hit) / 250); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
        if hit <= t < hit + 80:
            crewfx['captain'][2] = True
        if t >= hit:
            lift = ease((t - 1450) / 900) * 44 * K
            sw = math.sin(t / 380) * 4 * ease((t - 2300) / 400) * K
            crewfx['captain'][0] = round(sw); crewfx['captain'][1] = -round(lift) + (round(math.sin(t * 0.07)) if t > 1500 else 0)
            if int(t / 600) % 2 == 0 and t > 1800 and (t % 600) < 70:
                crewfx['captain'][2] = True
        for n, t0 in (('wren', 2500), ('sorrel', 2900), ('wren', 3700), ('sorrel', 4100)):
            if t0 <= t < t0 + 300:
                crewfx[n][1] = -round(6 * math.sin(math.pi * (t - t0) / 300))
    elif clip == 'defeat':
        if t < 120 or 200 <= t < 260:
            bossflash = True
        if t < 400:
            a = 4 * (1 - t / 400); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
        pool = ease((t - 1400) / 700) * (1 - ease((t - 3900) / 800))
        if t >= 4200:
            pass
    # --- deck light pool from the censer, the defeat pool
    cv = add_pool(cv, cxw + ox, FY + oy + 2, '#B8FF7A', 44, light)
    d = ImageDraw.Draw(cv)
    if pool * 70 > 5:
        rx = 70 * pool
        d.ellipse([bxw + ox - rx, FY + oy - rx * 0.16, bxw + ox + rx, FY + oy + rx * 0.16 + 2], fill=(150, 210, 204, 255))
        d.ellipse([bxw + ox - rx + 3, FY + oy - rx * 0.16 + 1, bxw + ox + rx - 3, FY + oy + rx * 0.16 + 1], fill=(8, 22, 30, 255))
        if t > 3000:
            rng = np.random.default_rng(int(t / 120))
            for _ in range(4):
                x = bxw + ox + rng.integers(-int(rx * 0.7) - 1, int(rx * 0.7) + 2); y = FY + oy - rng.integers(0, 6)
                d.rectangle([x, y, x + 1, y + 1], fill=(170, 220, 214, 255))
    # --- crew
    for i_, n in enumerate(CREW):
        v = CREW[n]
        fr = crew_frame(n, int(t / 100 + i_ * 3) % 12)
        dx, dy, fl = crewfx[n]
        if fl:
            fr = whiten(fr)
        cv.alpha_composite(fr, (v['x'] + ox + dx, v['y'] + oy + dy))
    big = cv.resize((Ww * S, Hh * S), Image.NEAREST)
    if desk:   # the Harbour Warden at his live 2.6 screen px per art px
        w = Image.open(os.path.join(A, 'warden.png')).convert('RGBA')
        W2 = w.resize((round(w.width * 2.6), round(w.height * 2.6)), Image.NEAREST)
        big.alpha_composite(W2, (int(WX * 2 - W2.width / 2), int(FY * 2 - W2.height + 4)))
    # --- boss
    bpos = ((bxw + ox - feet[0]) * S, (FY + oy - feet[1]) * S)
    bb = boss.resize((boss.width * S, boss.height * S), Image.NEAREST)
    if bossflash:
        ol = outline(boss, th=1).resize((boss.width * S, boss.height * S), Image.NEAREST)
        big.alpha_composite(ol, (int(bpos[0]), int(bpos[1])))
    big.alpha_composite(bb, (int(bpos[0]), int(bpos[1])))
    # --- effects at art res, then up
    fx = Image.new('RGBA', (Ww, Hh), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fx)
    for k_, (x, y) in enumerate(trail):
        a = int(90 + 165 * (k_ + 1) / max(1, len(trail)))
        fd.rectangle([x + ox - 2, y + oy - 2, x + ox + 1, y + oy + 1], fill=(184, 255, 122, a))
    for (x, y, r, col, sq) in rings:
        ring(fd, x + ox, y + oy, r, col, th=3 if sq == 1 else 2, squash=sq)
    if water is not None:
        fx.alpha_composite(water_layer(Ww, Hh, water, t, yoff=oy, surge=surge))
    big.alpha_composite(fx.resize((Ww * S, Hh * S), Image.NEAREST))
    if flash > 0:
        g = Image.new('RGBA', big.size, (184, 255, 122, int(255 * flash)))
        big.alpha_composite(g)
    if shake != (0, 0):
        sh = Image.new('RGBA', big.size, (10, 18, 38, 255))
        sh.alpha_composite(big, (shake[0] * S, shake[1] * S))
        big = sh
    return big.convert('RGB')


def history(clip, layout):
    """censer positions from the baked frames: the swing trail and the impact points (world coords)."""
    hist = {}
    bxw = BX if layout == 'desk' else VX0 + VBX
    n = int(CLIPS[clip] * 15 / 1000) + 1
    pos = []
    for i in range(n):
        _, m = load(clip, layout, i)
        pos.append((bxw + m['L'][0], FY + m['L'][1]))
    if clip == 'attack':
        hist[('impact', clip)] = pos[round(850 * 15 / 1000)]
        hist[('trail', clip)] = pos[int(650 * 15 / 1000):int(850 * 15 / 1000) + 1]
    if clip == 'gimmick':
        for i, t0 in enumerate(GIM_SW):
            hist[('impact', clip, i)] = pos[round((t0 + 650) * 15 / 1000)]
    return hist


def comp(clip, layout='desk', out=None, every=2):
    os.makedirs(FILMS, exist_ok=True)
    d = os.path.join(CACHE, f'f-{clip}-{layout}')
    os.makedirs(d, exist_ok=True)
    hist = history(clip, layout)
    n = int(CLIPS[clip] * 30 / 1000)
    for f in range(n):
        frame(clip, f, layout, hist).save(os.path.join(d, f'f{f:04d}.png'))
    return d, n


def strip(clip, d, n, out, every=2, tw=320):
    files = [os.path.join(d, f'f{f:04d}.png') for f in range(0, n, every)]
    ims = [Image.open(x) for x in files]
    th = int(ims[0].height * tw / ims[0].width)
    cols = 8 if ims[0].width > ims[0].height else 12
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * (tw + 4) + 4, rows * (th + 22) + 4), (16, 18, 28))
    dr = ImageDraw.Draw(sheet)
    for k, im in enumerate(ims):
        x = 4 + (k % cols) * (tw + 4); y = 4 + (k // cols) * (th + 22)
        sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
        dr.text((x + 2, y + th + 4), f'{int(k * every * 1000 / 30)} ms', fill=(230, 222, 206))
    sheet.save(out)


def mp4(d, out, pattern='f%04d.png', start=0, count=None):
    import subprocess
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-start_number', str(start), '-i', os.path.join(d, pattern)]
    if count:
        cmd += ['-frames:v', str(count)]
    cmd += ['-vf', 'format=yuv420p', '-c:v', 'libx264', '-crf', '18', out]
    subprocess.run(cmd, check=True)


def tiktok(out):
    """one vertical 1080x1920 cut: idle (1.2 s) -> the swing -> the tide x3 + flood -> the grab -> defeat."""
    import shutil
    seq = [('idle', 0, 36), ('attack', 0, None), ('gimmick', 0, None), ('stage2', 0, None), ('defeat', 0, None)]
    d = os.path.join(CACHE, 'tiktok'); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    k = 0
    for c, a0, n in seq:
        hist = history(c, 'vert')
        n = n or int(CLIPS[c] * 30 / 1000)
        for f in range(a0, a0 + n):
            frame(c, f, 'vert', hist).save(os.path.join(d, f'f{k:04d}.png')); k += 1
    mp4(d, out)
    return d, k


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    clips = sys.argv[2].split(',') if len(sys.argv) > 2 else list(CLIPS)
    if what in ('bake', 'all'):
        bake(clips, workers=int(os.environ.get('W', '2')))
    if what in ('comp', 'all'):
        for c in clips:
            d, n = comp(c, 'desk')
            mp4(d, os.path.join(FILMS, f'{c}-16x9.mp4'))
            strip(c, d, n, os.path.join(FILMS, f'strip-{c}.png'))
            print('done', c, n, 'frames', flush=True)
    if what in ('tiktok', 'all'):
        d, k = tiktok(os.path.join(FILMS, 'tiktok-9x16.mp4'))
        strip('tiktok', d, k, os.path.join(FILMS, 'strip-tiktok-9x16.png'), every=8, tw=180)
        print('tiktok', k, 'frames')

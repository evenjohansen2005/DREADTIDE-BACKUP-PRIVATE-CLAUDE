"""anim_moray.py: GRANDMOTHER MORAY animated on the real deck (Opus 5.5, 2026-12-17, round 266). Same pipeline as anim.py (the Bishop):
the boss re-sculpted from her pose at 15 fps (moray2.build), composited at 30 fps on the fight page's own layers + the crew (+ the Warden, desk).
Clips: idle, attack (THE DART: she shoots across the deck and bites), gimmick (THE SECOND JAW: it drags the captain toward her; a card hits
her glowing throat and she lets go, the lantern dims one step), defeat (she collapses, coughs up the lantern and slithers back into the sea:
the lantern stays on our deck, still lit). Usage: python3 anim_moray.py bake|comp|tiktok|all [clips]."""
import os, sys, json, math
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import anim as AB
from anim import ease, ein, lerp, background, crew_frame, whiten, outline, add_pool, ring, mp4, strip, CREW, FY, WX, A
CACHE = os.environ.get('BAKE', '/tmp/claude-0/s/856526756403/scratchpad/bd/animm')
FILMS = os.path.join(HERE, 'films')
K = 1.05
BX = 478
VX0, VTOP, VBX = 120, 64, 196
CLIPS = {'idle': 3600, 'attack': 3000, 'gimmick': 5600, 'defeat': 5200, 'burn': 4600}
BURN = dict(flare=600, fire0=650, fire1=1650, card=2700)
CAP_C = (CREW['captain']['x'] + 24, CREW['captain']['y'] + 34)
CHEST = {n: (CREW[n]['x'] + CREW[n]['w'] / 2, CREW[n]['y'] + 34) for n in CREW}
REST = (-58, -140)


def bxw(layout): return BX if layout == 'desk' else VX0 + VBX


def idle(t):
    return dict(t=t, hx=REST[0] + 2 * math.sin(t / 900), hy=REST[1] + 3 * math.sin(t / 700), ang=2 * math.sin(t / 1100),
                jaw=0.7 + 0.25 * math.sin(t / 520), glow=1.0 + 0.12 * math.sin(t / 300), coil=math.sin(2 * math.pi * t / 2600))


def dart(t, layout):
    """THE DART: returns (pose overrides, body dx in art px). Bite at 700 ms."""
    desk = layout == 'desk'
    lh = (-110, -96, 22) if desk else (-84, -104, 18)
    ddx = -112 if desk else 0
    if t < 500:
        e = ease(t / 500); return dict(hx=lerp(REST[0], -36, e), hy=lerp(REST[1], -156, e), ang=-10 * e, jaw=lerp(0.7, 1.15, e)), 0
    if t < 700:
        e = ein((t - 500) / 200); return dict(hx=lerp(-36, lh[0], e), hy=lerp(-156, lh[1], e), ang=lerp(-10, lh[2], e), jaw=1.15), ddx * e
    if t < 800:
        return dict(hx=lh[0], hy=lh[1], ang=lh[2], jaw=0.02), ddx                       # the bite + hit-stop
    k = (t - 800) / 900
    e = ease(k)
    return dict(hx=lerp(lh[0], REST[0], e), hy=lerp(lh[1], REST[1], e), ang=lerp(lh[2], 0, e), jaw=lerp(0.02, 0.7, ease((t - 1000) / 600))), ddx * (1 - e)


def target(layout, pull=0.0):
    """the captain's chest in boss space (pre-scale), pulled toward her by `pull` (0..1 of the way to her mouth)."""
    bx = bxw(layout)
    gx, gy = (CAP_C[0] - bx) / K, (CAP_C[1] - FY) / K
    mouth = (-90, -128)
    return gx + (mouth[0] - gx) * pull * 0.55, gy + (mouth[1] - gy) * pull * 0.25


def pose_at(clip, t, layout='desk'):
    p = idle(t); dx = 0
    if clip == 'attack':
        o, dx = dart(t - 0, layout); p.update(o); p['extra'] = 40
    elif clip == 'gimmick':
        rear = ease(t / 600)
        p.update(hy=p['hy'] - 10 * rear, hx=p['hx'] + 6 * rear, ang=-8 * rear, jaw=lerp(p['jaw'], 1.2, rear), glow=lerp(p['glow'], 1.45, rear))
        e = ease((t - 600) / 350) * (1 - ease((t - 2450) / 300))
        pull = ease((t - 1000) / 1400) * (1 - ease((t - 2450) / 300))
        gx, gy = target(layout, pull)
        p.update(second=e, gx=gx, gy=gy, extra=180 if layout == 'desk' else 0)
        if t >= 2400:   # the card hits her throat: she flinches, the lantern dims one step
            fl = ease((t - 2400) / 120) * (1 - ease((t - 2600) / 500))
            p.update(ang=p['ang'] - 16 * fl, hy=p['hy'] - 6 * fl, glow=lerp(1.45, 0.72, ease((t - 2400) / 300)) + 0.05 * math.sin(t / 300), jaw=p['jaw'] + 0.2 * fl)
        if 950 <= t < 1030:
            return pose_at(clip, 949.9, layout)
        if 2400 <= t < 2500:
            return pose_at(clip, 2399.9, layout)
    elif clip == 'burn':   # LANTERN BURN: the lantern flares ghost-green and she breathes green ghost-fire across the deck
        rear = ease(t / BURN['flare']); out_ = ease((t - BURN['card']) / 250)
        sweep = ease((t - BURN['fire0']) / (BURN['fire1'] - BURN['fire0']))
        p.update(ghost=rear * (1 - out_), glow=lerp(p['glow'], 1.7, rear) * (1 - 0.55 * out_), jaw=lerp(p['jaw'], 1.3, rear) * (1 - 0.4 * ease((t - BURN['fire1']) / 400)) + 0.3 * out_,
                 hy=p['hy'] + 14 * rear - 14 * ease((t - BURN['fire1']) / 600), ang=p['ang'] + (6 + 14 * sweep) * rear * (1 - ease((t - BURN['fire1']) / 600)))
        if BURN['card'] <= t < BURN['card'] + 500:   # the card hits the lantern: she flinches
            fl = math.sin(math.pi * (t - BURN['card']) / 500); p.update(ang=p['ang'] - 14 * fl, hy=p['hy'] - 6 * fl)
        if BURN['card'] <= t < BURN['card'] + 90:
            return pose_at(clip, BURN['card'] - 0.1, layout)
    elif clip == 'defeat':
        fall = ein((t - 300) / 1100)
        fx_ = -80 if layout == 'desk' else -30
        p.update(hx=lerp(p['hx'], fx_, fall), hy=lerp(p['hy'], -34, fall), ang=lerp(p['ang'], 34, fall) + (math.sin(t / 60) * 6 * (1 - fall) if t > 300 else 0),
                 jaw=0.4 + 0.8 * ease((t - 2000) / 250) * (1 - ease((t - 2600) / 400)), eyes=1 - ease((t - 1500) / 900),
                 glow=1.0 * (1 - ease((t - 2150) / 250)) + (0.6 * math.sin(t / 40) * (1 - ease((t - 300) / 1000)) if t > 300 else 0))
        dx = 420 * ein((t - 2900) / 1700)
    return p, dx


# ------------------------------------------------------------------ bake
def bake_key(clip, layout, i):
    lk = layout if clip in ('attack', 'gimmick', 'defeat') else 'any'
    return f'{clip}_{lk}_{i:04d}'


def bake_one(job):
    clip, layout, i = job
    fn = os.path.join(CACHE, bake_key(clip, layout, i) + '.png')
    if os.path.exists(fn) and os.path.exists(fn.replace('.png', '.json')):
        return
    import moray2
    p, dx = pose_at(clip, i * 1000 / 15, layout)
    img, feet, L, tip = moray2.build(p)
    img.save(fn)
    json.dump(dict(feet=feet, L=L, tip=tip, dx=dx), open(fn.replace('.png', '.json'), 'w'))


def bake(clips, workers=2):
    os.makedirs(CACHE, exist_ok=True)
    jobs = []
    for c in clips:
        n = int(CLIPS[c] * 15 / 1000) + 1
        for lay in (('desk', 'vert') if c in ('attack', 'gimmick', 'defeat') else ('desk',)):
            jobs += [(c, lay, i) for i in range(n)]
    from multiprocessing import Pool
    with Pool(workers) as pool:
        for k, _ in enumerate(pool.imap_unordered(bake_one, jobs)):
            if k % 40 == 0:
                print('baked', k, '/', len(jobs), flush=True)


def load(clip, layout, i):
    fn = os.path.join(CACHE, bake_key(clip, layout, i) + '.png')
    return Image.open(fn).convert('RGBA'), json.load(open(fn.replace('.png', '.json')))


_LANT = None


def lantern():
    """the lantern prop she coughs up (code-drawn with px3d, amber, art res)."""
    global _LANT
    if _LANT is None:
        from px3d import Sculpt, Mat
        s = Sculpt(24, 30, 12, 28); s.floor = 0
        def ge(c):
            r = np.hypot(c['U'], c['V'] * 0.8)
            return np.where(r < 0.35, 3, np.where(r < 0.62, 2, np.where(r < 0.85, 1, 0)))
        brass = Mat(['#1A1208', '#33240E', '#584018', '#806024', '#AC8A3A', '#D8B866'], spec=0.6)
        glass = Mat(['#000000'], emis=ge, emisRamp=['#7A3412', '#D2701C', '#FFC45A', '#FFF4D0'], lit=0, rim=False)
        s.ell(0, -20, 6, 3, z=6, dz=3, m=0, p=2.2, clip=lambda lx, ly: ly > 0.2)
        s.ell(0, -23, 2.2, 2.2, z=8, dz=2, m=0)
        s.ell(0, -11, 6, 8.5, z=6, dz=5, m=1, p=2.6, uv=lambda lx, ly: (lx, ly))
        for b in (-3.8, 0, 3.8):
            s.tube([(b, -19, 12, 0.8), (b, -3, 12, 0.8)], m=0)
        s.ell(0, -2, 6.5, 2.4, z=8, dz=2, m=0, p=2.4)
        _LANT = s.bake([brass, glass], key=(-0.5, -0.75, 0.45), amb=0.25, ks=0.6, rim=None)
    return _LANT


def history(clip, layout):
    n = int(CLIPS[clip] * 15 / 1000) + 1
    out = []
    for i in range(n):
        _, m = load(clip, layout, i); out.append(m)
    return out


def frame(clip, f, layout, hist):
    t = f * 1000 / 30
    bi = min(f // 2, len(hist) - 1)
    boss, meta = load(clip, layout, bi)
    feet, L, tip, dx = meta['feet'], meta['L'], meta['tip'], meta['dx']
    p, _ = pose_at(clip, t, layout)
    desk = layout == 'desk'
    if desk:
        Ww, Hh, ox, oy, S = 640, 360, 0, 0, 2
    else:
        Ww, Hh, ox, oy, S = 216, 384, -VX0, VTOP, 5
    bxw_ = bxw(layout) + dx
    cv = Image.new('RGBA', (Ww, Hh), (42, 30, 68, 255))
    if not desk:
        dd = ImageDraw.Draw(cv); rs = np.random.default_rng(5)
        for _ in range(14):
            dd.point((int(rs.integers(0, Ww)), int(rs.integers(2, VTOP))), fill=(255, 255, 255, 255))
    cv.alpha_composite(background(), (ox, oy))
    gl = p.get('glow', 1.0)
    fire = []; burning = []; marks = []; steam = []
    shake = (0, 0); flash = 0; rings = []; crewfx = {n: [0, 0, False] for n in CREW}; bossflash = False; slash = None; prop = None; dust = []
    if clip == 'attack':
        hit = 700
        if hit <= t < hit + 320:
            a = 4 * (1 - (t - hit) / 320); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
        if hit <= t < hit + 70:
            flash = 0.12
        snout = (bxw(layout) + (dx if True else 0) - 150 * K, FY - 100 * K)
        if hit <= t < hit + 450:
            k = (t - hit) / 450
            rings.append((CAP_C[0] + 6, CAP_C[1], 6 + 40 * ease(k), (255, 240, 200, int(255 * (1 - k))), 1.0))
            rings.append((CAP_C[0] + 6, FY + 2, 10 + 90 * ease(k), (230, 220, 200, int(200 * (1 - k))), 0.3))
        for n in CREW:
            cx = CREW[n]['x'] + CREW[n]['w'] / 2
            th_ = hit + 20 + (CAP_C[0] - cx) * 1.4
            if th_ <= t < th_ + 80:
                crewfx[n][2] = True
            if th_ <= t < th_ + 400:
                crewfx[n][0] = -round((7 if n == 'captain' else 4) * (1 - ease((t - th_) / 400)))
        if 520 <= t < 760:
            dust.append((bxw_ + 20, FY, 4))
    elif clip == 'gimmick':
        if 950 <= t < 1200:
            a = 3 * (1 - (t - 950) / 250); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
        if 950 <= t < 1030:
            crewfx['captain'][2] = True
        def capoff(m):
            return (bxw(layout) + m['tip'][0] - CAP_C[0], min(0, FY + m['tip'][1] - CAP_C[1]))
        if 950 <= t < 2450:   # the captain is dragged with the jaw's tip
            ox_, oy_ = capoff(meta)
            crewfx['captain'][0] = round(ox_); crewfx['captain'][1] = round(oy_)
            if t > 1100 and int(t / 90) % 2 == 0:
                dust.append((CREW['captain']['x'] + 30 + crewfx['captain'][0], FY, 3))
        if t >= 2450:          # let go: he falls and tumbles home
            ox_, oy_ = capoff(hist[min(len(hist) - 1, int(2440 * 15 / 1000))])
            k = ease((t - 2450) / 500)
            crewfx['captain'][0] = round(ox_ * (1 - k)); crewfx['captain'][1] = round(oy_ * (1 - ein(min(1, (t - 2450) / 300))) - 6 * math.sin(math.pi * k))
        if 2400 <= t < 2700:   # THE CARD hits her throat
            slash = ((t - 2400) / 300, (bxw(layout) + L[0], FY + L[1]))
        if 2400 <= t < 2470:
            flash = 0.16
        if 2400 <= t < 2750:
            a = 4 * (1 - (t - 2400) / 350); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
            k = (t - 2400) / 350
            rings.append((bxw(layout) + L[0], FY + L[1], 6 + 40 * ease(k), (255, 200, 120, int(255 * (1 - k))), 1.0))
        for n_, t0 in (('wren', 1300), ('sorrel', 1700), ('wren', 2000)):
            if t0 <= t < t0 + 300:
                crewfx[n_][1] = -round(6 * math.sin(math.pi * (t - t0) / 300))
    elif clip == 'burn':
        mouth = (bxw(layout) + tip[0], FY + tip[1])
        names = sorted(CREW, key=lambda n: -CREW[n]['x'])                 # captain first, then WREN, then SORREL
        tgx = lambda k: CHEST['captain'][0] + (CHEST['sorrel'][0] - CHEST['captain'][0]) * k
        if BURN['fire0'] <= t < BURN['fire1'] + 200:   # the stream of ghost-fire from her mouth to a point sweeping down the line
            k = ease((t - BURN['fire0']) / (BURN['fire1'] - BURN['fire0']))
            ex, ey = tgx(k), FY - 18
            rng = np.random.default_rng(int(t / 33))
            alive = 1.0 if t < BURN['fire1'] else 1 - (t - BURN['fire1']) / 200
            for j in range(int(80 * alive)):
                u = ((t / 260.0) + j / 80.0) % 1.0
                x = mouth[0] + (ex - mouth[0]) * u + rng.uniform(-4, 4) * u * 3
                y = mouth[1] + (ey - mouth[1]) * u - 26 * math.sin(math.pi * u) * 0.4 + rng.uniform(-4, 4) * u * 3
                fire.append((x, y, 3 + 9 * u, u))
        for n in CREW:   # each catches fire as the stream passes; the burn ticks; a card puts it out
            kpass = (CHEST['captain'][0] - CHEST[n][0]) / max(1, (CHEST['captain'][0] - CHEST['sorrel'][0]))
            caught = BURN['fire0'] + kpass * (BURN['fire1'] - BURN['fire0'])
            if t >= caught:
                marks.append((CHEST[n][0], FY + 1))
                if t < BURN['card']:
                    burning.append((n, t - caught))
                    if int((t - caught) / 500) != int((t - caught - 33) / 500) or (t - caught) < 70:
                        crewfx[n][2] = 'green'
                elif t < BURN['card'] + 700:
                    steam.append((CHEST[n][0], CHEST[n][1] - 10, (t - BURN['card']) / 700))
        if BURN['card'] <= t < BURN['card'] + 320:
            slash = ((t - BURN['card']) / 320, (bxw(layout) + L[0], FY + L[1]))
        if BURN['card'] <= t < BURN['card'] + 70:
            flash = 0.16
        if BURN['card'] <= t < BURN['card'] + 400:
            a = 4 * (1 - (t - BURN['card']) / 400); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
    elif clip == 'defeat':
        if t < 120 or 200 <= t < 260:
            bossflash = True
        if t < 400:
            a = 4 * (1 - t / 400); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
        if 1400 <= t < 1700:
            a = 5 * (1 - (t - 1400) / 300); shake = (round(math.sin(t * 0.9) * a), round(math.cos(t * 1.3) * a))
            dust.append((bxw(layout) - 80 * K, FY, 8))
        if t >= 2150:          # she coughs the lantern up: it rolls out of her mouth across the deck and stops, still lit
            k = min(1.0, (t - 2150) / 900)
            mx = bxw(layout) - (120 if desk else 70) * K
            x = mx - (70 if desk else 24) * ease(k)
            y = FY - 26 * math.sin(math.pi * min(1, k * 1.6)) * (1 - k) - 0
            prop = (x, min(FY, y))
    # deck light: from the throat (or from the lantern on the deck)
    if prop is not None:
        cv = add_pool(cv, prop[0] + ox, FY + oy + 2, '#FFB040', 34, 1.0)
    else:
        cv = add_pool(cv, bxw_ + L[0] + ox, FY + oy + 2, '#B8FF7A' if p.get('ghost', 0) > 0.5 else '#FFB040', 40, min(1, gl))
    d = ImageDraw.Draw(cv)
    for (x, y, r) in dust:
        for k in range(r):
            d.rectangle([x + ox - 6 + (k * 5) % 13, y + oy - 2 - (k % 3) * 2, x + ox - 5 + (k * 5) % 13, y + oy - 1 - (k % 3) * 2], fill=(214, 180, 140, 255))
    for (mx, my) in marks:   # the green burn mark on the planks under each of them
        d.ellipse([mx - 14 + ox, my - 3 + oy, mx + 14 + ox, my + 3 + oy], fill=(18, 34, 20, 255))
        d.ellipse([mx - 9 + ox, my - 2 + oy, mx + 9 + ox, my + 2 + oy], fill=(40, 90, 40, 255))
    for i_, n in enumerate(CREW):
        v = CREW[n]
        fr = crew_frame(n, int(t / 100 + i_ * 3) % 12)
        dx_, dy_, fl = crewfx[n]
        if fl == 'green':
            fr = whiten(fr, col=(150, 255, 120))
        elif fl:
            fr = whiten(fr)
        cv.alpha_composite(fr, (v['x'] + ox + dx_, v['y'] + oy + dy_))
    big = cv.resize((Ww * S, Hh * S), Image.NEAREST)
    if desk:
        w = Image.open(os.path.join(A, 'warden.png')).convert('RGBA')
        W2 = w.resize((round(w.width * 2.6), round(w.height * 2.6)), Image.NEAREST)
        big.alpha_composite(W2, (int(WX * 2 - W2.width / 2), int(FY * 2 - W2.height + 4)))
    bpos = (int((bxw_ + ox - feet[0]) * S), int((FY + oy - feet[1]) * S))
    bb = boss.resize((boss.width * S, boss.height * S), Image.NEAREST)
    if bossflash:
        big.alpha_composite(outline(boss, th=1).resize((boss.width * S, boss.height * S), Image.NEAREST), bpos)
    big.alpha_composite(bb, bpos)
    fx = Image.new('RGBA', (Ww, Hh), (0, 0, 0, 0)); fd = ImageDraw.Draw(fx)
    if prop is not None:
        lp = lantern(); fx.alpha_composite(lp, (int(prop[0] + ox - 12), int(prop[1] + oy - 28)))
    for (x, y, r, col, sq) in rings:
        ring(fd, x + ox, y + oy, r, col, th=3 if sq == 1 else 2, squash=sq)
    GF = [(244, 255, 224), (200, 255, 138), (122, 204, 74), (46, 106, 44)]
    for (x, y, r, u) in fire:   # ghost-fire blobs: hot white-green at the mouth, dark green at the end
        col = GF[min(3, int(u * 4))]
        fd.ellipse([x + ox - r, y + oy - r, x + ox + r, y + oy + r], fill=col + (255,))
    for (n, age) in burning:   # green flames licking up each burning crew mate, and green smoke
        cx_, cy_ = CHEST[n][0] + crewfx[n][0], CHEST[n][1] + crewfx[n][1]
        rng = np.random.default_rng(int(t / 66) + len(n))
        for j in range(5):
            fx0 = cx_ + rng.uniform(-12, 12); fh = rng.uniform(10, 22); fw = rng.uniform(3, 6)
            base = cy_ + 22 - rng.uniform(0, 30)
            fd.polygon([(fx0 + ox - fw, base + oy), (fx0 + ox + fw, base + oy), (fx0 + ox + rng.uniform(-3, 3), base - fh + oy)], fill=GF[1 + j % 2] + (255,))
            fd.polygon([(fx0 + ox - fw * 0.4, base + oy), (fx0 + ox + fw * 0.4, base + oy), (fx0 + ox, base - fh * 0.5 + oy)], fill=GF[0] + (255,))
        for j in range(3):
            sa = ((t / 900.0) + j / 3.0) % 1.0
            sx_, sy_ = cx_ + math.sin(sa * 6 + j) * 6, cy_ - 30 - sa * 40
            rr = 3 + 5 * sa
            fd.ellipse([sx_ + ox - rr, sy_ + oy - rr, sx_ + ox + rr, sy_ + oy + rr], fill=(70, 96, 72, int(200 * (1 - sa))))
    for (sx_, sy_, k) in steam:   # the fire goes out in a puff of steam
        rr = 6 + 18 * k
        fd.ellipse([sx_ + ox - rr, sy_ + oy - rr - 20 * k, sx_ + ox + rr, sy_ + oy + rr - 20 * k], fill=(220, 232, 226, int(200 * (1 - k))))
    if slash is not None:   # a card's cut across her glowing throat: three thick bars, white then gold
        k, (sx, sy) = slash
        L2 = 38 * ease(min(1, k * 3))
        col = (255, 255, 255, 255) if k < 0.3 else (255, 214, 120, int(255 * (1 - k)))
        for o_ in (-7, 0, 7):
            fd.polygon([(sx - L2 + o_, sy - L2 * 0.6 - 2), (sx + L2 + o_, sy + L2 * 0.6 - 2), (sx + L2 + o_, sy + L2 * 0.6 + 1), (sx - L2 + o_, sy - L2 * 0.6 + 1)], fill=col)
    big.alpha_composite(fx.resize((Ww * S, Hh * S), Image.NEAREST))
    if flash > 0:
        big.alpha_composite(Image.new('RGBA', big.size, (255, 230, 190, int(255 * flash))))
    if shake != (0, 0):
        sh = Image.new('RGBA', big.size, (10, 18, 38, 255)); sh.alpha_composite(big, (shake[0] * S, shake[1] * S)); big = sh
    return big.convert('RGB')


def comp(clip, layout='desk'):
    d = os.path.join(CACHE, f'f-{clip}-{layout}'); os.makedirs(d, exist_ok=True)
    hist = history(clip, layout); n = int(CLIPS[clip] * 30 / 1000)
    for f in range(n):
        frame(clip, f, layout, hist).save(os.path.join(d, f'f{f:04d}.png'))
    return d, n


def tiktok(out):
    import shutil
    seq = [('idle', 0, 30), ('attack', 0, None), ('gimmick', 0, None), ('defeat', 0, None)]
    d = os.path.join(CACHE, 'tiktok'); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    k = 0
    for c, a0, n in seq:
        lay = 'vert'
        hist = history(c, lay if c in ('attack', 'gimmick', 'defeat') else 'desk')
        n = n or int(CLIPS[c] * 30 / 1000)
        for f in range(a0, a0 + n):
            frame(c, f, lay, hist).save(os.path.join(d, f'f{k:04d}.png')); k += 1
    mp4(d, out)
    return d, k


def load_any(clip, layout, i):
    return load(clip, layout, i)


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    clips = sys.argv[2].split(',') if len(sys.argv) > 2 else list(CLIPS)
    os.makedirs(FILMS, exist_ok=True)
    if what in ('bake', 'all'):
        bake(clips, workers=int(os.environ.get('W', '2')))
    if what in ('comp', 'all'):
        for c in clips:
            d, n = comp(c, 'desk')
            mp4(d, os.path.join(FILMS, f'moray-{c}-16x9.mp4'))
            strip(c, d, n, os.path.join(FILMS, f'strip-moray-{c}.png'))
            print('done', c, n, flush=True)
    if what in ('tiktok', 'all'):
        d, k = tiktok(os.path.join(FILMS, 'moray-tiktok-9x16.mp4'))
        strip('tiktok', d, k, os.path.join(FILMS, 'strip-moray-tiktok-9x16.png'), every=8, tw=180)
        print('tiktok', k)

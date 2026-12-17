"""anim_lance.py: OLD LANCE animated on the real deck (Opus 5.5, 2026-12-17; owner entries 268, 270: desk 16:9 only, no TikTok cut).
The same pipeline as anim_moray.py: the narwhal sculpted from his pose at 15 fps (narwhal2.build), composited at 30 fps on the fight page's
own layers + the crew's idle (no Warden: the charge and the beam run through the line). Desk 1280x720 = 640x360 art px at 2.
Clips: idle; thrust (THE HORN THRUST: the tusk stabs the captain); charge (THE LANCE: a 3-turn glow tell on the spiral, then he rams the line);
beam (THE HORN BEAM: the spiral fills with ice light root to tip, he aims, a beam fires down the deck through the line, frost stays on the planks);
beambreak (a card hits the tusk mid-charge: the light sputters out and he is OPEN); defeat (he collapses, the tusk snaps off and stays in our deck).
Usage: python3 anim_lance.py bake|comp|all [clips]"""
import os, sys, json, math
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from anim import ease, ein, lerp, background, crew_frame, whiten, outline, ring, mp4, strip, CREW, FY
CACHE = os.environ.get('BAKE', '/tmp/claude-0/s/856526756403/scratchpad/bd/animl')
FILMS = os.path.join(HERE, 'films')
K = 1.05
BX = 430
CLIPS = {'idle': 3600, 'thrust': 2400, 'charge': 6000, 'beam': 6200, 'beambreak': 5200, 'defeat': 6000, 'shrapnel': 2800}
REST = (-46, -126)
CHEST = {n: (CREW[n]['x'] + CREW[n]['w'] / 2, CREW[n]['y'] + 34) for n in CREW}
STEPS = [300, 1300, 2300]          # the charge tell: the spiral lights a third each "turn"


def idle(t):
    return dict(t=t, hx=REST[0] + 1.5 * math.sin(t / 900), hy=REST[1] + 2.5 * math.sin(t / 700), ang=1.5 * math.sin(t / 1100),
                breath=math.sin(2 * math.pi * t / 2600), glow=0.5 + 0.08 * math.sin(t / 400), fill=1.0)


def to(p, q, k):
    return {key: lerp(p[key], q[key], k) if key in q else p[key] for key in p}


def pose_at(clip, t):
    p = idle(t); dx = 0.0
    if clip == 'thrust':
        back = dict(hx=-30, hy=-146, ang=10, body=6, glow=0.8)
        hit = dict(hx=-41, hy=-84, ang=-24, body=-10, glow=1.0)
        p['body'] = 0
        if t < 500:
            p = to(p, back, ease(t / 500))
        elif t < 650:
            p = to(to(p, back, 1), hit, ein((t - 500) / 150)); dx = -31 * ein((t - 500) / 150)
        elif t < 800:
            p = to(p, hit, 1); dx = -31
        else:
            k = ease((t - 800) / 900); p = to(to(p, hit, 1), p, k); p['body'] = -10 * (1 - k); dx = -31 * (1 - k)
    elif clip == 'charge':
        p['body'] = 0
        lvl = sum(ease((t - s) / 200) for s in STEPS) / 3.0
        spent = ease((t - 3400) / 300)
        p.update(fill=lvl * (1 - spent), glow=0.4 + 1.1 * lvl * (1 - spent * 0.7))
        for s in STEPS:   # a stamp of the flipper on each step of the tell
            if s - 150 <= t < s + 250:
                k = math.sin(math.pi * (t - s + 150) / 400); p['flip'] = k; p['body'] = 3 * k
        back = dict(hx=-30, hy=-150, ang=8, body=8); ram = dict(hx=-52, hy=-104, ang=-8, body=-8)
        if 2600 <= t < 3000:
            p = to(p, back, ease((t - 2600) / 400)); dx = 10 * ease((t - 2600) / 400)
        elif 3000 <= t < 3600:
            p = to(to(p, back, 1), ram, ease((t - 3000) / 120)); dx = lerp(10, -300, ein(min(1, (t - 3000) / 350)))
        elif t >= 3600:
            k = ease((t - 3800) / 1600); p = to(to(p, ram, 1), p, k); dx = -300 * (1 - k)
    elif clip == 'beam':
        p['body'] = 0
        fill = ease(t / 1800) * (1 - ease((t - 3000) / 400))
        glow = lerp(0.5, 1.8, ease(t / 1800)) * (1 - 0.8 * ease((t - 3000) / 500))
        aim = dict(hx=-50, hy=-108, ang=-24, body=-4)
        k = ease((t - 1500) / 600) * (1 - ease((t - 3300) / 1200))
        p = to(p, aim, k); p.update(fill=fill, glow=glow)
        if 2200 <= t < 2350:   # the recoil of the shot
            p['body'] = p['body'] + 4 * math.sin(math.pi * (t - 2200) / 150); p['hx'] += 3 * math.sin(math.pi * (t - 2200) / 150)
    elif clip == 'beambreak':
        p['body'] = 0
        hit = 1100
        fill = ease(t / 1800) * (1 if t < hit else max(0, 1 - (t - hit) / 500) * (0.5 + 0.5 * math.sin(t * 0.25)))
        glow = lerp(0.5, 1.8, ease(t / 1800)) if t < hit else max(0.1, 1.3 * (1 - (t - hit) / 500)) * (0.5 + 0.5 * abs(math.sin(t * 0.21)))
        aim = dict(hx=-50, hy=-108, ang=-24, body=-4)
        stag = dict(hx=-36, hy=-138, ang=14, body=8)
        if t < hit:
            p = to(p, aim, ease((t - 600) / 600))
        else:
            k1 = ease((t - hit) / 180); k2 = ease((t - 3600) / 1200)
            p = to(to(to(p, aim, 1), stag, k1), p, k2)
        p.update(fill=fill, glow=glow)
    elif clip == 'shrapnel':   # SHIPWRECK SHRAPNEL: he tosses his head and the three ships' planks fly off his tusk at the crew
        p['body'] = 0
        dip = dict(hx=-50, hy=-112, ang=-18, body=-4); toss = dict(hx=-40, hy=-148, ang=22, body=6)
        if t < 500:
            p = to(p, dip, ease(t / 500))
        elif t < 700:
            p = to(to(p, dip, 1), toss, ein((t - 500) / 200))
        else:
            k = ease((t - 1000) / 1000); p = to(to(p, toss, 1), p, k)
        p['planks'] = t < 700
    elif clip == 'defeat':
        p['body'] = 0
        fall = dict(hx=-62, hy=-46, ang=-30, body=-16)
        k = ein((t - 300) / 900)
        p = to(p, fall, k)
        p.update(eyes=1 - ease((t - 1600) / 800), glow=0.5 * (1 - ease((t - 1300) / 400)), tusk=t < 1250)
        dx = 430 * ein((t - 2800) / 1800)
    return p, dx


def bake_one(job):
    clip, i = job
    fn = os.path.join(CACHE, f'{clip}_{i:04d}.png')
    if os.path.exists(fn) and os.path.exists(fn.replace('.png', '.json')):
        return
    import narwhal2
    p, dx = pose_at(clip, i * 1000 / 15)
    img, feet, tip, L, root = narwhal2.build(p)
    img.save(fn)
    json.dump(dict(feet=feet, tip=tip, L=L, root=root, dx=dx), open(fn.replace('.png', '.json'), 'w'))


def bake(clips, workers=3):
    os.makedirs(CACHE, exist_ok=True)
    jobs = [(c, i) for c in clips for i in range(int(CLIPS[c] * 15 / 1000) + 1)]
    from multiprocessing import Pool
    with Pool(workers) as pool:
        for k, _ in enumerate(pool.imap_unordered(bake_one, jobs)):
            if k % 40 == 0:
                print('baked', k, '/', len(jobs), flush=True)


def load(clip, i):
    fn = os.path.join(CACHE, f'{clip}_{i:04d}.png')
    return Image.open(fn).convert('RGBA'), json.load(open(fn.replace('.png', '.json')))


_PROP = None


def tusk_prop():
    """the snapped tusk, stuck in our deck (code-drawn, the same sculpt)."""
    global _PROP
    if _PROP is None:
        import narwhal2
        img, feet, tip, L, root = narwhal2.build(dict(only='tusk', ang=-38, glow=0.35))
        _PROP = (img, feet, tip, root)
    return _PROP


def shake_of(t, t0, a, ms):
    if t0 <= t < t0 + ms:
        s = a * (1 - (t - t0) / ms); return (round(math.sin(t * 0.9) * s), round(math.cos(t * 1.3) * s))
    return None


def frost_layer(draw, x0, x1, t, born, fade=1.0):
    """frost on the planks: white-blue pixel clusters along the deck under the beam, growing from right to left."""
    rng = np.random.default_rng(7)
    for k in range(70):
        x = int(rng.integers(int(x0), int(x1))); y = FY + int(rng.integers(-1, 9))
        if x > x1 - (x1 - x0) * min(1, (t - born) / 300.0):
            w = int(rng.integers(2, 7)); h = int(rng.integers(1, 3))
            a = int(230 * fade)
            draw.rectangle([x, y, x + w, y + h], fill=(200, 236, 255, a) if k % 3 else (240, 252, 255, a))


def frame(clip, f, hist):
    t = f * 1000 / 30
    bi = min(f // 2, len(hist) - 1)
    boss, meta = load(clip, bi)
    feet, tip, L, root, dx = meta['feet'], meta['tip'], meta['L'], meta['root'], meta['dx']
    p, _ = pose_at(clip, t)
    Ww, Hh, S = 640, 360, 2
    bx = BX + dx
    cv = background().copy()
    planks_fly = []; sparks = []
    shake = None; flash = None; rings = []; crewfx = {n: [0, 0, False] for n in CREW}; beam = None; frost = None; slash = None; motes = []; prop = None; openrim = False; dust = []
    g = p.get('glow', 0.5)
    tipw = (bx + tip[0], FY + tip[1]); rootw = (bx + root[0], FY + root[1])
    if clip == 'thrust':
        shake = shake_of(t, 650, 4, 320)
        if 650 <= t < 720:
            flash = (200, 235, 255, 0.12)
        if 650 <= t < 1100:
            k = (t - 650) / 450; rings.append((CHEST['captain'][0], CHEST['captain'][1], 6 + 40 * ease(k), (220, 245, 255, int(255 * (1 - k))), 1.0))
        for n in CREW:
            th = 650 + (CHEST['captain'][0] - CHEST[n][0]) * 1.6
            if th <= t < th + 80:
                crewfx[n][2] = True
            if th <= t < th + 420:
                crewfx[n][0] = -round((10 if n == 'captain' else 4) * (1 - ease((t - th) / 420)))
        if 500 <= t < 660:
            dust.append((bx - 40, 4))
    elif clip == 'charge':
        for s in STEPS:   # each step of the tell: a ring of ice light along the tusk + the stamp's dust
            if s <= t < s + 450:
                k = (t - s) / 450; mx = (tipw[0] + rootw[0]) / 2; my = (tipw[1] + rootw[1]) / 2
                rings.append((mx, my, 8 + 50 * ease(k), (168, 224, 255, int(255 * (1 - k))), 1.0))
                shake = shake_of(t, s, 2, 200) or shake
            if s <= t < s + 200:
                dust.append((bx - 58 * K, 5))
        if 3000 <= t < 3400:
            dust.append((bx + 60, 8))
            for n in CREW:   # he rams through: each one is thrown as the tusk passes
                th = 3000 + 350 * max(0.0, min(1.0, (BX + 10 - (CHEST[n][0] + 200)) / 340.0))
                pass
        for n in CREW:
            hitx = CHEST[n][0]
            # the time his tusk tip passes this crew mate
            th = None
            for ff in range(len(hist)):
                if hist[ff]['dx'] + BX + hist[ff]['tip'][0] <= hitx and ff * 66.67 >= 3000:
                    th = ff * 66.67; break
            if th is not None and th <= t < th + 600:
                k = (t - th) / 600
                crewfx[n][0] = -round(22 * ease(min(1, k * 2)) * (1 - ease((t - th - 300) / 300)))
                crewfx[n][1] = -round(18 * math.sin(math.pi * min(1, k * 1.6)))
                if t < th + 90:
                    crewfx[n][2] = True
                if t < th + 60:
                    flash = (220, 240, 255, 0.10)
                shake = shake_of(t, th, 4, 300) or shake
        if 3350 <= t < 3700:
            shake = shake_of(t, 3350, 5, 350) or shake
    elif clip in ('beam', 'beambreak'):
        # motes of ice light converging on the tusk while it charges
        cend = 1800 if clip == 'beam' else 1100
        if t < cend:
            rng = np.random.default_rng(int(t / 66))
            for k in range(14):
                a = rng.uniform(0, 2 * math.pi); r = rng.uniform(20, 70) * (1 - ((t / 66) % 1) * 0.3)
                u = rng.uniform(0, 1)
                cx = rootw[0] + (tipw[0] - rootw[0]) * u; cy = rootw[1] + (tipw[1] - rootw[1]) * u
                motes.append((cx + math.cos(a) * r, cy + math.sin(a) * r * 0.6))
        if clip == 'beam':
            if 2200 <= t < 3200:
                w = 1.0 if t < 3000 else 1 - (t - 3000) / 200
                beam = (tipw, rootw, w, t)
                frost = 2200
            if t >= 2200:
                frost = 2200
            if 2200 <= t < 2290:
                flash = (200, 235, 255, 0.18)
            shake = shake_of(t, 2200, 5, 500)
            for n in CREW:
                th = 2230 + (tipw[0] - CHEST[n][0]) * 0.4
                if th <= t < th + 100:
                    crewfx[n][2] = True
                if th <= t < th + 500:
                    crewfx[n][0] = -round(8 * (1 - ease((t - th) / 500)))
        else:
            hit = 1100
            if hit <= t < hit + 320:
                u = 0.45; slash = ((t - hit) / 320, (rootw[0] + (tipw[0] - rootw[0]) * u, rootw[1] + (tipw[1] - rootw[1]) * u))
            if hit <= t < hit + 70:
                flash = (255, 230, 190, 0.16)
            shake = shake_of(t, hit, 4, 360)
            if hit <= t < hit + 700:   # the sputter: a few weak sparks falling from the tip
                rng = np.random.default_rng(int(t / 66))
                for k in range(6):
                    motes.append((tipw[0] + rng.uniform(-10, 10), tipw[1] + (t - hit) * 0.04 + rng.uniform(0, 16)))
            openrim = 1500 <= t < 3500
    elif clip == 'shrapnel':
        if 700 <= t:
            rel = [(0.3, 'sorrel', 1050), (0.48, 'wren', 1150), (0.66, 'captain', 1250)]
            h7 = hist[min(len(hist) - 1, round(700 * 15 / 1000))]
            r0 = (bx + h7['root'][0], FY + h7['root'][1]); r1 = (bx + h7['tip'][0], FY + h7['tip'][1])
            for k_, (u, who, tl) in enumerate(rel):
                sx, sy = r0[0] + (r1[0] - r0[0]) * u, r0[1] + (r1[1] - r0[1]) * u
                ex, ey = CHEST[who]
                if t < tl:
                    a = (t - 700) / (tl - 700)
                    x = lerp(sx, ex, a); y = lerp(sy, ey, a) - 60 * math.sin(math.pi * a)
                    planks_fly.append((x, y, (t - 700) * 0.02 + k_))
                elif t < tl + 500:
                    kk = (t - tl) / 500
                    if t < tl + 90:
                        crewfx[who][2] = True
                    crewfx[who][0] = -round(6 * (1 - ease(kk)))
                    rng = np.random.default_rng(k_ * 7 + int(t / 66))
                    for j in range(8):
                        sparks.append((ex + rng.uniform(-14, 14) * kk * 2, ey + rng.uniform(-10, 14) * kk * 2 + 20 * kk * kk))
                    shake = shake_of(t, tl, 3, 220) or shake
    elif clip == 'defeat':
        if t < 120 or 200 <= t < 260:
            openrim = 'white'
        shake = shake_of(t, 0, 4, 400) or shake_of(t, 1200, 6, 400)
        if 1200 <= t < 1500:
            dust.append((bx - 150, 8))
        if t >= 1250:   # the tusk snapped off on the deck: it stays stuck in our planks
            prop = (BX - 150, FY + 4)
    # ---- the tusk's light on the deck (flat rings), stronger in the beam
    d = ImageDraw.Draw(cv)
    lx_ = tipw[0] * 0.5 + rootw[0] * 0.5
    if (clip != 'defeat' or t < 1250) and g > 0.1:
        cv = add_pool_cold(cv, lx_, FY + 2, 40 + 50 * min(1.8, g), min(1.6, g))
    elif prop is not None:
        cv = add_pool_cold(cv, prop[0], FY + 2, 30, 0.5)
    d = ImageDraw.Draw(cv)
    if frost is not None:
        fade = 1.0 if clip != 'beam' else (1.0 - 0.35 * ease((t - 4000) / 2000))
        frost_layer(d, 20, tipw[0] - 10, t, frost, fade)
    for (x, r) in dust:
        for k in range(r):
            d.rectangle([x - 8 + (k * 5) % 17, FY - 2 - (k % 3) * 2, x - 7 + (k * 5) % 17, FY - 1 - (k % 3) * 2], fill=(214, 180, 140, 255))
    for i_, n in enumerate(CREW):
        v = CREW[n]; fr = crew_frame(n, int(t / 100 + i_ * 3) % 12)
        dx_, dy_, fl = crewfx[n]
        if fl:
            fr = whiten(fr)
        cv.alpha_composite(fr, (v['x'] + dx_, v['y'] + dy_))
    bpos = (int(bx - feet[0]), int(FY - feet[1]))
    if openrim:
        col = (255, 255, 255) if openrim == 'white' else (255, 210, 60)
        cv.alpha_composite(outline(boss, col=col, th=1), bpos)
    cv.alpha_composite(boss, bpos)
    if prop is not None:
        pim, pfeet, ptip, proot = tusk_prop()
        cv.alpha_composite(pim, (int(prop[0] - pfeet[0] - ptip[0]), int(prop[1] - pfeet[1] - ptip[1])))
    fx = Image.new('RGBA', (Ww, Hh), (0, 0, 0, 0)); fd = ImageDraw.Draw(fx)
    for (x, y) in motes:
        fd.rectangle([x - 1, y - 1, x, y], fill=(200, 240, 255, 255))
    for (x, y, a) in planks_fly:   # a spinning plank: a dark-outlined board with a nail hole
        ca, sa = math.cos(a), math.sin(a)
        pts = [(x + dx_ * ca - dy_ * sa, y + dx_ * sa + dy_ * ca) for dx_, dy_ in ((-4, -10), (4, -10), (4, 10), (-4, 10))]
        fd.polygon(pts, fill=(80, 52, 28, 255), outline=(10, 18, 38, 255))
        fd.line([pts[0], pts[3]], fill=(120, 84, 46, 255))
    for (x, y) in sparks:
        fd.rectangle([x - 1, y - 1, x, y], fill=(150, 104, 60, 255))
    for (x, y, r, col, sq) in rings:
        ring(fd, x, y, r, col, th=3, squash=sq)
    if beam is not None:
        (tx, ty), (rx_, ry_), w, tt = beam
        dvx, dvy = tx - rx_, ty - ry_; L_ = math.hypot(dvx, dvy); ux, uy = dvx / L_, dvy / L_
        ex, ey = tx + ux * 700, ty + uy * 700
        wob = 1 + (int(tt / 33) % 2)
        for wid, col in ((18 * w + wob, (90, 170, 230, 150)), (11 * w + wob, (168, 224, 255, 230)), (5 * w, (244, 252, 255, 255))):
            if wid < 1:
                continue
            nx_, ny_ = -uy * wid / 2, ux * wid / 2
            fd.polygon([(tx + nx_, ty + ny_), (ex + nx_, ey + ny_), (ex - nx_, ey - ny_), (tx - nx_, ty - ny_)], fill=col)
        fd.ellipse([tx - 10 * w, ty - 10 * w, tx + 10 * w, ty + 10 * w], fill=(244, 252, 255, 255))   # the muzzle bloom at the tip
    if slash is not None:
        k, (sx, sy) = slash
        L2 = 30 * ease(min(1, k * 3)); col = (255, 255, 255, 255) if k < 0.3 else (255, 214, 120, int(255 * (1 - k)))
        for o_ in (-6, 0, 6):
            fd.polygon([(sx - L2 * 0.5 + o_, sy - L2 - 1), (sx + L2 * 0.5 + o_, sy + L2 - 1), (sx + L2 * 0.5 + o_ + 3, sy + L2 + 1), (sx - L2 * 0.5 + o_ + 3, sy - L2 + 1)], fill=col)
    cv.alpha_composite(fx)
    big = cv.resize((Ww * S, Hh * S), Image.NEAREST)
    if flash:
        big.alpha_composite(Image.new('RGBA', big.size, flash[:3] + (int(255 * flash[3]),)))
    if shake and shake != (0, 0):
        sh = Image.new('RGBA', big.size, (10, 18, 38, 255)); sh.alpha_composite(big, (shake[0] * S, shake[1] * S)); big = sh
    return big.convert('RGB')


def add_pool_cold(img, cx, cy, R, k):
    b = np.array(img).astype(float); Hh, Ww = b.shape[:2]
    yy, xx = np.mgrid[0:Hh, 0:Ww]; c = np.array((168, 224, 255), float)
    for r, a in zip((R, R * 0.66, R * 0.36), (0.07, 0.08, 0.10)):
        m = ((xx - cx) / r) ** 2 + ((yy - cy) / (r * 0.3)) ** 2 < 1
        b[m, :3] = np.clip(b[m, :3] + c * a * k, 0, 255)
    return Image.fromarray(b.astype(np.uint8))


def comp(clip):
    d = os.path.join(CACHE, f'f-{clip}'); os.makedirs(d, exist_ok=True)
    n15 = int(CLIPS[clip] * 15 / 1000) + 1
    hist = [load(clip, i)[1] for i in range(n15)]
    n = int(CLIPS[clip] * 30 / 1000)
    for f in range(n):
        frame(clip, f, hist).save(os.path.join(d, f'f{f:04d}.png'))
    return d, n


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    clips = sys.argv[2].split(',') if len(sys.argv) > 2 else list(CLIPS)
    os.makedirs(FILMS, exist_ok=True)
    if what in ('bake', 'all'):
        bake(clips, workers=int(os.environ.get('W', '3')))
    if what in ('comp', 'all'):
        for c in clips:
            d, n = comp(c)
            mp4(d, os.path.join(FILMS, f'lance-{c}-16x9.mp4'))
            strip(c, d, n, os.path.join(FILMS, f'strip-lance-{c}.png'))
            print('done', c, n, flush=True)

"""bake_atlas.py: WIRING step 2. Bakes a sea boss into pose atlases + a manifest that spriteboss.js plays (Opus 5.5, 2026-12-17).
Usage: python3 bake_atlas.py bishop [move,move]    (needs only this folder; writes spriteboss/atlas/bishop/)
Frames are the boss's own sculpt (bishop2.build) at 15 fps, stored at ART resolution, trimmed to their box, packed in a grid per move,
and drawn by spriteboss.js at the fight's 2 screen px per art px (imageSmoothing off), so they sit on the game's grid.
Moves follow the WARDEN contract (WIRING.md 2): enter, idle, wait, swing (THE LASH), throw (THE TIDE SLAM), reach (THE GRAB, baked
for three targets: wren, sorrel, captain), slam (HIGH MASS), hurt, kneel, stage, death, death2. Each move: dur, loop / hold, contact ms."""
import os, sys, json, math
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import anim as AB
from anim import ease, ein, lerp

FPS = 15
FMS = 1000.0 / FPS
K = 0.86
# The live slice's geometry at boss time (screen px on the 1280x720 canvas, measured from the live page): the boss's feet at x 930,
# feet y 500; the captain's chest at x 395, WREN 295, SORREL 210, chest y 432. At 2 px per art px, relative to the boss's feet:
TARGETS = {'wren': (-317, -34), 'sorrel': (-360, -34), 'captain': (-267, -34)}


def tgt(name):
    x, y = TARGETS[name]; return x / K, y / K       # pre-scale boss space for bishop2


# ---------------------------------------------------------------- the moves (pose curves; anim.py's for idle / swing / slam / defeat)
def idle(t): return AB.idle(t)


def mv_enter(t):   # he rises out of a pool in our deck; lands (contact) at 700
    p = idle(t + 600); k = ease(t / 700)
    p.update(sink=210 * (1 - k), light=ease((t - 500) / 300), eyes=ease((t - 300) / 400), raise_=p['raise_'] + 0.8 * (1 - ease((t - 700) / 500)))
    return p


def mv_swing(t):   # THE LASH (anim.py attack curve, impact at 650)
    p = idle(t); st, sw, ln, ra, ch = AB.swing(t)
    p.update(staff=st, sway=sw + p['sway'] * 0.3, lean=ln, raise_=p['raise_'] + ra, chain=ch, extra=90)
    return p


def mv_throw(t):   # THE TIDE SLAM (anim.py gimmick curve, impact at 650)
    p = idle(t); st, sw, ln, ra, ch = AB.slam(t)
    p.update(staff=st, sway=sw + p['sway'] * 0.3, lean=ln, raise_=p['raise_'] + ra, chain=ch, extra=90)
    return p


def mv_reach(who):   # THE GRAB: rear 0-450, shoot 450-800 (contact 1: the mate), lift 800-1500, slam him down on the captain 1500-1700 (contact 2), let go
    def f(t):
        p = idle(t)
        gx, gy = tgt(who); cx, cy = tgt('captain')
        rear = ease(t / 450) * (1 - ease((t - 1700) / 500))
        g = ease((t - 450) / 350) * (1 - ease((t - 1850) / 350))
        lift = ease((t - 800) / 600) * 44 * (1 - ein((t - 1500) / 200))
        down = ein((t - 1500) / 200)
        X = lerp(gx, cx + 14, down); Y = lerp(gy - lift, cy + 6, down)
        p.update(lean=8 * rear, raise_=p['raise_'] + 0.9 * rear, breath=p['breath'] + 0.8 * rear, grab=g, gx=X, gy=Y, extra=250)
        return p
    return f


def mv_slam(t):    # HIGH MASS: arms up, the censer whirled overhead, then the crozier crashes down (contact 1140)
    p = idle(t)
    up = ease(t / 900); tr = math.sin(t * 0.08) * 2 * (1 if 900 <= t < 1100 else 0)
    if t < 1100:
        p.update(raise_=0.2 + 1.0 * up, staff=24 * up + tr, sway=70 * up + tr * 3, lean=8 * up, breath=1.2 * up, light=1 + 0.4 * up, chain=10 * up)
    elif t < 1250:
        e = ein((t - 1100) / 40) if t < 1140 else 1
        p.update(raise_=1.2, staff=lerp(24, -40, e), sway=lerp(70, -30, e), lean=lerp(8, -12, e), chain=lerp(10, 92, e), light=1.4, breath=1.2)
    else:
        k = (t - 1250) / 950; e = ease(k)
        p.update(raise_=1.2 * (1 - e), staff=-40 * (1 - e), sway=-30 * math.exp(-2.5 * k) * math.cos(2 * math.pi * 1.4 * k), lean=-12 * (1 - e), chain=92 * (1 - ease(k * 1.8)), light=1.4 - 0.4 * e, breath=1.2 * (1 - e))
    p['extra'] = 90
    return p


def mv_hurt(t):
    p = idle(t); k = ease(t / 60) * (1 - ease((t - 60) / 240)); p.update(lean=4 * k, sway=p['sway'] + 14 * k, breath=p['breath'] - 0.6 * k); return p


def mv_kneel(t):
    p = idle(0); k = ease(t / 300); p.update(sink=24 * k, lean=-8 * k, light=1 - 0.5 * k, staff=-6 * k, breath=-1 * k); return p


def mv_stage(t):   # the roar; the tear at 333
    p = idle(t); k = ease(t / 333) * (1 - ease((t - 600) / 400))
    p.update(raise_=0.2 + 1.0 * k, breath=p['breath'] + 1.4 * k, lean=8 * k, sway=p['sway'] + 40 * k * math.sin(t / 80), light=1 + 0.4 * k)
    return p


def mv_death(t): return AB.pose_at('defeat', t)


MOVES = {   # name: (pose fn, dur ms, loop, hold, contacts)
    'enter': (mv_enter, 1200, False, False, [700]),
    'idle': (idle, 2400, True, False, []),
    'swing': (mv_swing, 1900, False, False, [650]),
    'throw': (mv_throw, 1900, False, False, [650]),
    'reach@wren': (mv_reach('wren'), 2300, False, False, [800, 1700]),
    'reach@sorrel': (mv_reach('sorrel'), 2300, False, False, [800, 1700]),
    'reach@captain': (mv_reach('captain'), 2300, False, False, [800, 1700]),
    'slam': (mv_slam, 2200, False, False, [1140]),
    'hurt': (mv_hurt, 300, False, False, []),
    'kneel': (mv_kneel, 300, False, True, []),
    'stage': (mv_stage, 1000, False, False, []),
    'death': (mv_death, 4800, False, True, []),
}
ALIAS = {'wait': 'idle', 'death2': 'death'}


def head_of(p):
    return ((-10 + p.get('lean', 0)) * K, (-126 - 1.6 * p.get('breath', 0) + p.get('sink', 0)) * K)


def bake_frame(job):
    name, i = job
    import bishop2
    fn, dur, loop, hold, ct = MOVES[name]
    t = min(dur, i * FMS)
    p = fn(t)
    img, feet, L = bishop2.build(p)
    bb = img.getbbox() or (0, 0, 1, 1)
    im = img.crop(bb)
    tip = None
    if p.get('grab', 0) > 0.02:
        tip = (round(p['gx'] * K, 1), round(p['gy'] * K, 1))
    return name, i, im, dict(ax=feet[0] - bb[0], ay=feet[1] - bb[1], censer=[round(L[0], 1), round(L[1], 1)], tip=tip,
                             head=[round(v, 1) for v in head_of(p)], light=round(float(p.get('light', 1.0)), 3))


def main(boss='bishop', only=None, workers=3):
    out = os.path.join(HERE, 'spriteboss', 'atlas', boss); os.makedirs(out, exist_ok=True)
    names = [m for m in MOVES if not only or m in only]
    jobs = [(m, i) for m in names for i in range(int(math.ceil(MOVES[m][1] / FMS)) + (0 if MOVES[m][2] else 1))]
    from multiprocessing import Pool
    res = {}
    with Pool(workers) as pool:
        for k, (name, i, im, meta) in enumerate(pool.imap_unordered(bake_frame, jobs)):
            res.setdefault(name, {})[i] = (im, meta)
            if k % 40 == 0:
                print('baked', k, '/', len(jobs), flush=True)
    mpath = os.path.join(out, 'manifest.json')
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    man.update(dict(boss=boss, name='BISHOP UNDERTOW', fps=FPS, frameMs=FMS, pxPerArt=2, alias=ALIAS,
                    note='frames at ART resolution; draw at pxPerArt screen px per art px with imageSmoothingEnabled = false; '
                         'ax, ay = the feet inside the frame; censer / tip / head = art px relative to the feet',
                    targets={k: list(v) for k, v in TARGETS.items()}))
    man.setdefault('moves', {})
    for name in names:
        fr = res[name]; n = len(fr)
        cw = max(fr[i][0].width for i in fr) + 4; ch = max(fr[i][0].height for i in fr) + 4   # 2 px of air around each frame (the rim copy must not bleed)
        cols = max(1, min(n, 2048 // cw)); rows = int(math.ceil(n / cols))
        sheet = Image.new('RGBA', (cols * cw, rows * ch), (0, 0, 0, 0))
        frames = []
        for i in range(n):
            im, meta = fr[i]; x, y = (i % cols) * cw + 2, (i // cols) * ch + 2
            sheet.paste(im, (x, y))
            frames.append(dict(x=x, y=y, w=im.width, h=im.height, **meta))
        fname = '%s-%s.png' % (boss, name.replace('@', '-'))
        sheet.save(os.path.join(out, fname), optimize=True)
        fn, dur, loop, hold, ct = MOVES[name]
        man['moves'][name] = dict(sheet=fname, dur=dur, loop=loop, hold=hold, contacts=ct, frames=frames,
                                  contactFrames=[int(round(c / FMS)) for c in ct])
        print(name, n, 'frames', sheet.size, flush=True)
    json.dump(man, open(mpath, 'w'), indent=1)


def repack(boss='bishop'):
    """re-pack existing sheets with 2 px of air around each frame (no re-bake)."""
    out = os.path.join(HERE, 'spriteboss', 'atlas', boss); man = json.load(open(os.path.join(out, 'manifest.json')))
    for name, mv in man['moves'].items():
        sh = Image.open(os.path.join(out, mv['sheet'])).convert('RGBA'); fr = mv['frames']
        ims = [sh.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])) for f in fr]
        cw = max(i.width for i in ims) + 4; ch = max(i.height for i in ims) + 4
        cols = max(1, min(len(ims), 2048 // cw)); rows = int(math.ceil(len(ims) / cols))
        new = Image.new('RGBA', (cols * cw, rows * ch), (0, 0, 0, 0))
        for i, (im, f) in enumerate(zip(ims, fr)):
            x, y = (i % cols) * cw + 2, (i // cols) * ch + 2; new.paste(im, (x, y)); f['x'], f['y'] = x, y
        new.save(os.path.join(out, mv['sheet']), optimize=True)
    json.dump(man, open(os.path.join(out, 'manifest.json'), 'w'), indent=1)


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'repack':
        repack(sys.argv[2] if len(sys.argv) > 2 else 'bishop'); sys.exit(0)
    boss = sys.argv[1] if len(sys.argv) > 1 else 'bishop'
    only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    main(boss, only, int(os.environ.get('W', '3')))

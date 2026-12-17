#!/usr/bin/env python3
"""Brief 064 MEASURE: read raw/<l>.json (from measure.js), compute the numbers, build the picture grids.
usage: python3 analyse.py <framesDir>   (writes ../numbers.json and ../<l>-first5.png, <l>-minute.png, <l>-phone.png)"""
import json, os, sys
from collections import Counter
from PIL import Image, ImageDraw, ImageFont, ImageStat, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
RAW = os.path.join(OUT, 'raw')
try:
    FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception:
    FONT = ImageFont.load_default()

def label(im, text):
    d = ImageDraw.Draw(im)
    w = int(d.textlength(text, font=FONT)) + 12; W, H = im.size
    d.rectangle([W - w, H - 26, W, H], fill=(0, 0, 0))
    d.text((W - w + 6, H - 24), text, fill=(255, 230, 80), font=FONT)
    return im

def small(f, w=160, h=90):
    return Image.open(f).convert('L').resize((w, h))

def visible_time(shots):
    """first shot that is not near-uniform and differs from the previous shot (fight moving)."""
    prev = None; first_drawn = None
    for s in shots:
        try: im = small(s['f'])
        except Exception: continue
        st = ImageStat.Stat(im).stddev[0]
        if st > 6 and first_drawn is None: first_drawn = s['t']
        if prev is not None and st > 6 and prev_st > 6:
            diff = ImageStat.Stat(ImageChops.difference(im, prev)).mean[0]
            if diff > 0.6:
                return first_drawn, prev_t, s['t']  # moving between prev_t and s.t
        prev = im; prev_t = s['t']; prev_st = st
    return first_drawn, None, None

def grid(items, cols, rows, w, h, path):
    G = Image.new('RGB', (cols * w, rows * h), (20, 20, 20))
    for k, (f, txt) in enumerate(items):
        if f is None or not os.path.exists(f):
            tile = Image.new('RGB', (w, h), (40, 0, 0)); label(tile, txt)
        else:
            tile = label(Image.open(f).convert('RGB').resize((w, h)), txt)
        G.paste(tile, ((k % cols) * w, (k // cols) * h))
    G.save(path)

def metrics(r):
    tf = r['cfg']['tf']; log = r['log']
    t0 = log[0]['t'] if r['cfg'].get('rel') and log else 0.0
    ev = [(round(e.get(tf, e['t']) - t0, 3), e['e'], e.get('v')) for e in log]
    ev = [x for x in ev if x[0] <= 100.0001]
    def first(name):
        for t, e, v in ev:
            if e == name: return t
        return None
    def gap(name):
        ts = [0.0] + [t for t, e, v in ev if e == name] + [100.0]
        best = 0; at = None
        for a, b in zip(ts, ts[1:]):
            if b - a > best: best, at = b - a, a
        return round(best, 2), at
    kills = [t for t, e, v in ev if e == 'kill']
    bins = [sum(1 for t in kills if 10 * i <= t < 10 * (i + 1) or (i == 9 and t == 100)) for i in range(10)]
    spec = Counter(str(v) for t, e, v in ev if e == 'special')
    cards = Counter(str(v) for t, e, v in ev if e == 'card')
    hp = r['hp']; mx = hp.get('maxKnown') or hp.get('maxSeen')
    low = round(100 * hp['min'] / mx, 1) if hp.get('min') is not None and mx else None
    return {
        'first_kill': first('kill'), 'first_card': first('card'), 'boss_in_events': [t for t, e, v in ev if e == 'boss_in'][:4],
        'boss_arrive': next((t for t, e, v in ev if e == 'boss_in' and (not isinstance(v, (int, float)) or v == 0)), None),
        'boss_dead': first('boss_dead'),
        'reward': next((t for t, e, v in ev if e == 'reward' and first('boss_dead') is not None and t >= first('boss_dead')), None),
        'reward_v': next((v for t, e, v in ev if e == 'reward' and first('boss_dead') is not None and t >= first('boss_dead')), None),
        'boss_deaths': sum(1 for t, e, v in ev if e == 'boss_dead'),
        'kills': len(kills), 'kills_per10': round(len(kills) / 10, 1), 'kill_bins': bins,
        'gap_kill': gap('kill'), 'gap_card': gap('card'), 'cards': sum(cards.values()), 'cards_by': dict(cards),
        'hurts': sum(1 for t, e, v in ev if e == 'hurt'), 'low_hp_pct': low, 'hp_max_used': mx, 'hp_max_known': hp.get('maxKnown') is not None,
        'specials': dict(spec), 'specials_n': sum(spec.values()), 'other_events': dict(Counter(e for t, e, v in ev if e not in ('kill', 'hit', 'card', 'wave', 'boss_in', 'boss_dead', 'reward', 'hurt', 'special'))),
        'log_t0_offset': t0, 'end_clock': r.get('autoEndClock'), 'auto_wall_s': r.get('autoWallS'), 'boss_seen_state': r.get('bossSeenAt'),
    }

def main(frames):
    allm = {}
    for l in 'abcdefghijkl':
        p = os.path.join(RAW, l + '.json')
        if not os.path.exists(p): continue
        r = json.load(open(p))
        m = metrics(r)
        drawn, mv0, mv1 = visible_time(r['startShots'])
        m['first_drawn_ms'] = round(drawn) if drawn else None
        m['moving_ms'] = round(mv1) if mv1 else None; m['moving_after_ms'] = round(mv0) if mv0 else None
        m['ready_ms'] = [r.get('readyMsRun1'), r.get('readyMsRun2')]
        man = r['manual']; taps = man['taps']
        dead = [t for t in taps if t['effect'] in ('DEAD', 'NOTHING')]
        streak = {}
        for t in taps:
            if t['effect'] == 'DEAD': streak.setdefault(t['card'], []).append(t['at'])
        def longest(ts):
            best = 0; st = ts[0]; pv = ts[0]
            for x in ts[1:]:
                if x - pv > 1.6: st = x
                pv = x; best = max(best, pv - st)
            return round(best + 1.0, 1)
        m['manual'] = {'taps': len(taps), 'dead': dead, 'dead_n': len(dead), 'dead_rets': sorted(set(str(t.get('ret')) for t in dead)),
                       'dead_ctx': dict(Counter(('boss' if t.get('boss') else 'fight') for t in dead)),
                       'longest_refused_s': max([longest(v) for v in streak.values()] or [0]),
                       'fired': sum(1 for t in taps if t['effect'] == 'fired'),
                       'queued': sum(1 for t in taps if t['effect'] == 'queued'),
                       'slow': [t for t in taps if t.get('latencyS') and t['latencyS'] > 1.0],
                       'auto_after': man['autoStateAfter'], 'card_events': man['cardEvents']}
        m['errors'] = r['errors']
        allm[l] = m
        # pictures
        shots = r['startShots']; base = mv1 if mv1 else (drawn or 0)
        items = []
        for k in range(12):
            want = base + k * 5000 / 11
            s = min(shots, key=lambda s: abs(s['t'] - want))
            items.append((s['f'], f"{l.upper()} +{(s['t'] - base) / 1000:.2f}s (nav {s['t'] / 1000:.2f}s)"))
        grid(items, 4, 3, 640, 360, os.path.join(OUT, f'{l}-first5.png'))
        mp = r['pics']['minute']
        def it(key, name):
            x = mp.get(key)
            return (x['f'], f"{l.upper()} {name} t={x['at']:.1f}s") if x else (None, f"{l.upper()} {name}: NOT REACHED")
        grid([it('8', '~8s'), it('15', '~15s'), it('25', '~25s'), it('bossIn', 'boss arrival'), it('bossLow', 'boss low (last frame before dead)'), it('reward', 'reward')], 3, 2, 640, 360, os.path.join(OUT, f'{l}-minute.png'))
        ph = r['pics']['phone']
        label(Image.open(ph['f']).convert('RGB'), f"{l.upper()} 844x390 t={ph['at']:.1f}s" if ph['at'] is not None else f"{l.upper()} 844x390").save(os.path.join(OUT, f'{l}-phone.png'))
    json.dump(allm, open(os.path.join(OUT, 'raw', 'numbers.json'), 'w'), indent=1)
    for l, m in allm.items():
        print(l, {k: m[k] for k in ('first_drawn_ms', 'moving_ms', 'first_kill', 'first_card', 'boss_dead', 'reward', 'kills_per10', 'gap_kill', 'gap_card', 'hurts', 'low_hp_pct', 'specials_n')}, 'dead', len(m['manual']['dead']), '/', m['manual']['taps'], 'err', len(m['errors']))

main(sys.argv[1] if len(sys.argv) > 1 else '')

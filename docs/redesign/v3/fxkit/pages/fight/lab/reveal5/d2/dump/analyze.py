#!/usr/bin/env python3
"""D2 checks on 30 fps films made by dump/film.js. Usage: python3 dump/analyze.py <film_root> [paths...]
Per path: motionlint (stills, cuts) with each cut classified as PLANNED (within 120 ms of an impact / zoom / mode / transition / medium / open beat) or UNPLANNED;
the FLASH GUARD (big brightness flips: |mean luminance step| >= 40/255, max per 1,000 ms); the BLACK (longest run of frames whose brightest pixel <= 10);
word HOLDS (each rarity word's real time on screen); SALIENCE at every tier hit (+150 ms): the chest's share and whether the hottest spot is on the chest."""
import sys, os, json, glob, re, subprocess
ROOT = '/home/user/Ny mappe'
root = sys.argv[1]; paths = sys.argv[2:] or ['1', '2', '3', '4', '5', '6', '7']
PLAN_K = {'tint', 'imp', 'mode', 'trans', 'medium', 'open', 'temper', 'end', 'mael', 'flashskip', 'hitstop'}
for p in paths:
    d = os.path.join(root, 'p' + p)
    if not os.path.isdir(d): print('path', p, 'missing'); continue
    lum = {int(k): v for k, v in json.load(open(d + '/lum.json')).items()}; boxes = {int(k): v for k, v in json.load(open(d + '/boxes.json')).items()}; sh = json.load(open(d + '/sheet.json'))
    beats = sh['beats']; T = sorted(lum)
    planned = [b[0] for b in beats if b[2] in PLAN_K or (b[2] == 'cam' and b[3] == 'zoom') or (b[2] == 'zone' and b[3] in ('tilt', 'set'))] + [b[0] + b[1] for b in beats if b[2] in ('imp', 'trans', 'medium', 'flashskip', 'tint')] + [b[0] + b[1] * k / 3 for b in beats if (b[2] == 'zone' and b[3] == 'set') or b[2] == 'tint' for k in (1, 2, 3)] + [b[0] + b[1] for b in beats if b[2] == 'fx' and b[3] == 'sunburst'] + [b[0] for b in beats if b[2] == 'fx' and b[3] == 'sunburst'] + [b[0] + 300 for b in beats if b[2] == 'medium']
    ml = subprocess.run(['python3', ROOT + '/tools/motionlint.py', d], capture_output=True, text=True).stdout.strip().splitlines()
    head = ml[0] if ml else ''
    cuts = []; stills = []
    for line in ml[1:]:
        m = re.search(r'CUT at (\d+) ms', line)
        if m: t = int(m.group(1)); ok = any(abs(t - q) <= 120 for q in planned) or any(b[0] - 60 <= t <= b[0] + b[1] + 60 for b in beats if b[2] == 'mael' and b[3] == 'wipe'); cuts.append((t, ok))
        m2 = re.search(r'STILL (\d+)-(\d+)', line)
        if m2: stills.append((int(m2.group(1)), int(m2.group(2))))
    unpl = [c[0] for c in cuts if not c[1]]
    # flash guard
    flips = [T[i] for i in range(1, len(T)) if abs(lum[T[i]][0] - lum[T[i - 1]][0]) >= 40]
    mx = max([sum(1 for f in flips if t <= f < t + 1000) for t in flips] or [0])
    # black
    best = cur = 0; start = None; bstart = None
    for t in T:
        if lum[t][1] <= 10: cur += 1; start = t if cur == 1 else start
        else: cur = 0
        if cur > best: best = cur; bstart = start
    # holds
    st = [b for b in beats if b[2] == 'word' and b[3] in ('stamp', 'out')] + [b for b in beats if b[2] == 'calword']
    st.sort(key=lambda b: b[0]); holds = []
    for i, b in enumerate(st):
        if b[3] == 'out': continue
        nxt = next((q[0] for q in st[i + 1:] if q[0] > b[0]), None)
        end = min(x for x in [nxt, b[0] + b[1] if b[2] == 'calword' else None, sh['end']] if x is not None)
        holds.append((['UNC', 'RARE', 'EPIC', 'LEG', 'MYTH', 'CAL'][(b[5] if b[5] is not None else 6) - 1] if b[2] != 'calword' else 'CAL', end - b[0]))
    # salience at each tier hit
    sal = []
    for b in beats:
        if b[2] != 'dress': continue
        t = min(T, key=lambda x: abs(x - (b[0] + 350))); box = boxes.get(t)
        f = os.path.join(d, 'f%06d-%dms.png' % (t, t))
        if not box: sal.append((b[5], t, 'no box')); continue
        x0, y0, x1, y1 = [int(max(0, v)) for v in (box['x'], box['y'], box['x'] + box['w'], box['y'] + box['h'])]; x1 = min(1280, x1); y1 = min(720, y1)
        out = subprocess.run(['python3', ROOT + '/tools/salience.py', f, '--regions', 'chest:%d,%d,%d,%d' % (x0, y0, x1, y1)], capture_output=True, text=True).stdout
        m = re.search(r'chest (\d+)% \(area (\d+)%, density x([\d.]+)\)', out); hs = re.findall(r'\((\d+),(\d+)\)', out.split('hotspots')[-1])
        top = hs[0] if hs else None; on = top and x0 - 40 <= int(top[0]) <= x1 + 40 and y0 - 40 <= int(top[1]) <= y1 + 40
        sal.append((b[5], t, '%s%% of salience in %s%% of the frame (x%s), hottest spot %s' % (m.group(1), m.group(2), m.group(3), 'ON the chest' if on else 'OFF the chest ' + str(top)) if m else out[:80]))
    print('=== PATH', p, '| end screen at', sh['end'], 'ms | sheet check', sh['check']['ok'])
    print('  motion:', head.split(': ', 1)[-1])
    print('  stills:', stills if stills else 'none >= 400 ms')
    print('  cuts:', len(cuts), 'planned', len(cuts) - len(unpl), 'UNPLANNED at', unpl)
    print('  flash guard: %d big flips, max %d in any 1,000 ms (%s)' % (len(flips), mx, 'PASS' if mx <= 3 else 'FAIL'), flips[:30])
    print('  black: longest near-black run %d frames = %d ms starting %s' % (best, best * 33, bstart))
    print('  word holds (ms):', holds)
    for s in sal: print('  salience tier %s @%s: %s' % s)

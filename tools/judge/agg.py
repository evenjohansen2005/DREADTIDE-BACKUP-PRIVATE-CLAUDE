#!/usr/bin/env python3
"""agg.py (Opus 5.5, 2026-12-16): aggregate a video panel. Usage: python3 tools/judge/agg.py <packdir>  (reads J-*.txt and KEY.txt)
Prints per video: mean SCORE, mean HOOK, % watched to END, median swipe second, % REWATCH, % FOLLOW, BEST votes, and writes <packdir>/RESULT.md."""
import sys, glob, re, os, statistics as st
d = sys.argv[1]; key = {}
for l in open(os.path.join(d, 'KEY.txt')):
    if l.strip(): k, v = l.split(None, 1); key[k] = v.strip()
R = {k: {'s': [], 'h': [], 'sw': [], 'rw': 0, 'fo': 0, 'n': 0, 'best': 0, 'fix': 0, 'c': []} for k in key}
nj = 0
for f in sorted(glob.glob(os.path.join(d, 'J-*.txt'))):
    nj += 1
    for l in open(f):
        p = [x.strip() for x in l.split('|')]
        if p[0] == 'BEST' and len(p) > 1 and p[1] in R: R[p[1]]['best'] += 1; continue
        if p[0] == 'FIX' and len(p) > 1 and p[1] in R: R[p[1]]['fix'] += 1; continue
        if p[0] in R and len(p) >= 7:
            r = R[p[0]]
            try:
                r['s'].append(float(p[3])); r['h'].append(float(p[2])); r['n'] += 1
                r['sw'].append(99.0 if p[1].upper().startswith('END') else float(re.findall(r'[\d.]+', p[1])[0]))
                r['rw'] += p[4].upper().startswith('Y'); r['fo'] += p[5].upper().startswith('Y'); r['c'].append(p[6])
            except Exception: pass
rows = []
for k, r in R.items():
    if not r['n']: continue
    end = sum(1 for x in r['sw'] if x == 99.0) / r['n']
    med = st.median(r['sw']); rows.append((st.mean(r['s']), k, st.mean(r['h']), end, med, r['rw'] / r['n'], r['fo'] / r['n'], r['best'], r['fix'], r['n'], r['c']))
rows.sort(reverse=True)
out = [f'# Panel result: {d} ({nj} judge files)\n', '| rank | ID | video | score | hook | to END | median swipe | rewatch | follow | BEST votes | FIX votes |', '|---|---|---|---|---|---|---|---|---|---|---|']
for i, (s, k, h, end, med, rw, fo, b, fx, n, c) in enumerate(rows, 1):
    out.append(f"| {i} | {k} | {os.path.basename(key[k])} | {s:.2f} | {h:.2f} | {end:.0%} | {'END' if med == 99 else f'{med:.1f}s'} | {rw:.0%} | {fo:.0%} | {b} | {fx} |")
out.append('\n## Comments they would type\n')
for s, k, *_rest, c in rows: out.append(f"- {k} ({os.path.basename(key[k])}): " + ' / '.join(x for x in c if x and x != '-')[:600])
open(os.path.join(d, 'RESULT.md'), 'w').write('\n'.join(out) + '\n'); print('\n'.join(out[:3 + len(rows)]))

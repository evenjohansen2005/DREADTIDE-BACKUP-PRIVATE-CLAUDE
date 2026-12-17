#!/usr/bin/env python3
"""agg2.py (Opus 5.5, 2026-12-16 ~22:55 UTC): aggregate VIDEO-JUDGE-v2 panels across packs.
Usage: python3 tools/judge/agg2.py <dir-with-pack-folders> [out.md]
Reads <dir>/<pack>/KEY.txt and J-k*.txt (kid lines: ID | SWIPE | HOOK1 | HOOK3 | SCORE | REWATCH | FOLLOW | PLAY | BEST | WORST | COMMENT).
Per video: n, score, hook1, hook3, %END, median swipe, % gone before 1 s / 3 s, rewatch, follow, play, TOP/FIX votes, and the score
relative to the pack's ANCHOR (the same video placed in every pack; its file name contains 02-the-sea-gave-me) so packs compare.
Also lists the adult reports (J-s*, J-o*, J-f*) per pack. Writes a markdown table."""
import sys, os, glob, re, statistics as st
d = sys.argv[1]; outp = sys.argv[2] if len(sys.argv) > 2 else os.path.join(d, 'RESULT-v2.md')
rows = []; adults = []; anchor = {}
def num(x):
    m = re.findall(r'-?\d+(?:\.\d+)?', x or ''); return float(m[0]) if m else None
for pack in sorted(p for p in os.listdir(d) if os.path.isdir(os.path.join(d, p))):
    P = os.path.join(d, pack); key = {}
    if not os.path.exists(os.path.join(P, 'KEY.txt')): continue
    for l in open(os.path.join(P, 'KEY.txt')):
        if l.strip(): k, v = l.split(None, 1); key[k] = v.strip()
    R = {k: {'s': [], 'h1': [], 'h3': [], 'sw': [], 'rw': 0, 'fo': 0, 'pl': 0, 'n': 0, 'top': 0, 'fix': 0, 'c': [], 'best': [], 'worst': []} for k in key}
    for f in glob.glob(os.path.join(P, 'J-*.txt')):
        who = os.path.basename(f)[2:-4]
        if not who.startswith('k'): adults.append((pack, who, f)); continue
        for l in open(f, errors='ignore'):
            p = [x.strip() for x in l.split('|')]
            if not p or not p[0]: continue
            if p[0].upper() == 'TOP' and len(p) > 1 and p[1] in R: R[p[1]]['top'] += 1; continue
            if p[0].upper() == 'FIX' and len(p) > 1 and p[1] in R: R[p[1]]['fix'] += 1; continue
            if p[0] in R and len(p) >= 8:
                r = R[p[0]]
                sw = 99.0 if p[1].upper().startswith('END') else num(p[1])
                sc, h1, h3 = num(p[4]), num(p[2]), num(p[3])
                if sc is None or sw is None: continue
                r['n'] += 1; r['s'].append(sc); r['sw'].append(sw)
                if h1 is not None: r['h1'].append(h1)
                if h3 is not None: r['h3'].append(h3)
                r['rw'] += p[5].upper().startswith('Y'); r['fo'] += p[6].upper().startswith('Y'); r['pl'] += p[7].upper().startswith('Y')
                if len(p) > 8: r['best'].append(p[8])
                if len(p) > 9: r['worst'].append(p[9])
                if len(p) > 10 and p[10] not in ('-', ''): r['c'].append(p[10])
    for k, r in R.items():
        if not r['n']: continue
        n = r['n']; m = st.mean(r['s'])
        row = dict(pack=pack, id=k, file=os.path.basename(key[k]), n=n, score=m, h1=st.mean(r['h1']) if r['h1'] else 0,
                   h3=st.mean(r['h3']) if r['h3'] else 0, end=sum(1 for x in r['sw'] if x == 99.0) / n, med=st.median(r['sw']),
                   lt1=sum(1 for x in r['sw'] if x < 1.0) / n, lt3=sum(1 for x in r['sw'] if x < 3.0) / n,
                   rw=r['rw'] / n, fo=r['fo'] / n, pl=r['pl'] / n, top=r['top'], fix=r['fix'], c=r['c'], best=r['best'], worst=r['worst'])
        rows.append(row)
        if '02-the-sea-gave-me' in key[k]: anchor[pack] = m
for r in rows: r['vs'] = r['score'] - anchor.get(r['pack'], r['score'])
rows.sort(key=lambda r: (r['vs'], r['end'], r['fo']), reverse=True)
L = [f'# Video panel v2: {d}', '', 'vs ANCHOR = score minus the anchor video\'s score in the same pack (the anchor, "the sea gave me", is in every pack).', '',
     '| rank | pack | ID | video | n | score | vs anchor | hook 1s | hook 3s | to END | median swipe | gone <1s | gone <3s | rewatch | follow | want to play | TOP | FIX |',
     '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
for i, r in enumerate(rows, 1):
    L.append(f"| {i} | {r['pack']} | {r['id']} | {r['file']} | {r['n']} | {r['score']:.2f} | {r['vs']:+.2f} | {r['h1']:.1f} | {r['h3']:.1f} | {r['end']:.0%} | "
             f"{'END' if r['med'] == 99 else f'{r[chr(109)+chr(101)+chr(100)]:.1f}s'} | {r['lt1']:.0%} | {r['lt3']:.0%} | {r['rw']:.0%} | {r['fo']:.0%} | {r['pl']:.0%} | {r['top']} | {r['fix']} |")
L += ['', '## What they said (best / worst moments, comments), per video', '']
for r in rows:
    L.append(f"### {r['id']} {r['file']}")
    L.append('- BEST: ' + ' / '.join(r['best'][:8])); L.append('- WORST: ' + ' / '.join(r['worst'][:8])); L.append('- COMMENTS: ' + ' / '.join(r['c'][:8])); L.append('')
L += ['## Adult reports (read them in full)', ''] + [f'- pack {p} {w}: {f}' for p, w, f in sorted(adults)]
open(outp, 'w').write('\n'.join(L) + '\n'); print('\n'.join(L[:8 + len(rows)]))

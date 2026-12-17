#!/usr/bin/env python3
"""BEAT-SHEET CHECK (Opus 5.5, 2026-12-16, mission 167; written after brief 111 shipped two arithmetic errors of mine).
Checks a reveal's beat list against REVEAL-BIBLE v2 (section 2) BEFORE a brief is sent, and a helper's measured hold table AFTER.

Usage:  python3 tools/beatcheck.py <beats.json> [--tier common|rare|top|first] [--young 1.5]
Input: either {"beats": [...]} (the reveal3-holds-*.json format) or a plain list. Each beat:
  {"name": str, "start": ms, "end": ms, "mustRead": bool, "kind": "landing"|"epic"|"final"|"felt" (optional)}
Rules checked (perception floors, adult lab values; --young multiplies the floors):
  1. two must-read beats start either within 100 ms of each other (merged into one beat) or >= 500 ms apart (attentional blink);
  2. every must-read beat is held: landing >= 500 ms, kind "epic" >= 700 ms, kind "final" >= 1500 ms (>= 800 ms for --tier common);
  3. total length vs the ladder: common <= 2000, rare 3000-5000, top 6000-10000, first <= 12000 ms (to the end of the last must-read beat's start + its minimum hold).
Prints every violation; exit code 1 if any."""
import sys, json

LADDER = {'common': (0, 2000), 'rare': (3000, 5000), 'top': (6000, 10000), 'first': (0, 12000)}


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); sys.exit(2)
    d = json.load(open(a[0]))
    beats = d['beats'] if isinstance(d, dict) else d
    tier = None; young = 1.0
    if '--tier' in a: tier = a[a.index('--tier') + 1]
    if '--young' in a: young = float(a[a.index('--young') + 1])
    bad = []
    must = sorted([b for b in beats if b.get('mustRead')], key=lambda b: b['start'])
    for p, q in zip(must, must[1:]):
        gap = q['start'] - p['start']
        if 100 * young < gap < 500 * young:
            bad.append(f"GAP {gap} ms between must-read '{p['name']}' and '{q['name']}' (merge within {100*young:.0f} ms or space >= {500*young:.0f} ms)")
    for b in must:
        hold = b['end'] - b['start']
        final_need = 800 if tier == 'common' else 1500   # REVEAL-BIBLE v2 section 2: a common's result needs ~0.8 s; bigger results >= 1.5 s
        need = {'final': final_need, 'epic': 700}.get(b.get('kind'), 500) * young
        if hold < need:
            bad.append(f"HOLD '{b['name']}' {hold} ms < {need:.0f} ms ({b.get('kind', 'landing')})")
    if tier and must:
        last = must[-1]
        total = last['start'] + {'final': (800 if tier == 'common' else 1500)}.get(last.get('kind'), 500) * young
        lo, hi = LADDER[tier]
        if not (lo * young <= total <= hi * young):
            bad.append(f"LENGTH {total:.0f} ms outside the '{tier}' ladder {lo*young:.0f}-{hi*young:.0f} ms")
    print(f"{a[0]}: {len(beats)} beats, {len(must)} must-read; {'OK' if not bad else str(len(bad)) + ' problem(s)'}")
    for x in bad:
        print('  -', x)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()

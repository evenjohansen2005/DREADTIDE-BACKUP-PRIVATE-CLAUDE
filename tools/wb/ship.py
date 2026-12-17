#!/usr/bin/env python3
"""ship.py: prepare one publish of the FIGHT WORKBENCH in one command (Opus 5.5, 2026-12-15, entry 140's upgrade loop).
Steps it runs, in order (each prints one line; it stops at the first failure):
  1. crawl3.js on the SOURCE (8765) for every page given, copying what each page loads into the build folder (<scratchpad>/wb)
  2. guard-laneJ.py (puts the published v2 defeat files back; lane J's are never shipped)
  3. diff the build against tools/wb/live-manifest.json (what is LIVE now), dropping test reports (snd/run-sound.json, lagtest-*, *.txt)
  4. gpucost.js on the BUILD copy (8767) for the first page
  5. prints the exact files list for publish_files and writes it to <scratchpad>/ship-files.json
After a successful publish_files call, run:  python3 tools/wb/ship.py record <new_version>   (updates the manifest from ship-files.json)
Usage:  python3 tools/wb/ship.py prepare [page ...]     (default page: fxkit/pages/fight/lab/slice2/index.html)
Servers: 8765 = docs/redesign/v3, 8767 = <scratch>/wb (start them if down; <scratch> = python3 tools/root.py)."""
import sys, os, json, hashlib, subprocess
# PORTABLE (brief 314-T): ROOT and the scratch folder S from tools/root.py ($DREADTIDE_ROOT / $DREADTIDE_SCRATCH, else the repo root and <tmp>/dreadtide).
# It was '/home/user/Ny mappe' and an old session's scratchpad. 8767 must serve S/wb (python3 tools/root.py prints S).
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from root import ROOT, SCRATCH as S
WB = os.path.join(S, 'wb'); MAN = os.path.join(ROOT, 'tools/wb/live-manifest.json'); OUT = os.path.join(S, 'ship-files.json')
SKIP = ('snd/run-sound.json', '/lagtest-', '.txt', 'wb-slice2.png')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def run(cmd, label):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=300)
    tail = (r.stdout.strip().splitlines() or [''])[-1]
    print(('ok   ' if r.returncode == 0 else 'FAIL ') + label + ': ' + tail[:160])
    if r.returncode != 0: print(r.stdout[-600:], r.stderr[-600:]); sys.exit(1)
    return r.stdout

def prepare(pages):
    for pg in pages:
        out = run(['node', 'tools/wb/crawl3.js', 'http://127.0.0.1:8765/', WB, pg], 'crawl ' + pg)
        if 'errs [] 0' not in out and 'errs []' not in out: print('FAIL crawl reported errors'); sys.exit(1)
    run(['python3', 'tools/wb/guard-laneJ.py', S], 'lane J guard')
    man = json.load(open(MAN)); live = man['files']; files = []
    for r, _, fs in os.walk(WB):
        for f in fs:
            p = os.path.join(r, f); rel = os.path.relpath(p, WB)
            if any(s in rel for s in SKIP): continue
            if live.get(rel) != sha(p): files.append({'as': rel, 'path': p})
    for e in files: print('     will ship ' + e['as'] + (' (NEW)' if e['as'] not in live else ''))
    if not files: print('ok   nothing differs from live'); return
    run(['node', 'tools/wb/gpucost.js', 'http://127.0.0.1:8767/' + pages[0], '30'], 'gpu cost (build copy)')
    json.dump({'base_version': man['version'], 'files': files}, open(OUT, 'w'), indent=0)
    print('READY base_version=' + man['version'] + ' files=' + str(len(files)) + ' -> ' + OUT)

def record(version):
    man = json.load(open(MAN)); shp = json.load(open(OUT))
    for e in shp['files']: man['files'][e['as']] = sha(e['path'])
    man['version'] = version; json.dump(man, open(MAN, 'w'), indent=0); print('manifest updated to ' + version + ' (' + str(len(shp['files'])) + ' files)')

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] not in ('prepare', 'record'): print(__doc__); sys.exit(2)
    if a[0] == 'prepare': prepare(a[1:] or ['fxkit/pages/fight/lab/slice2/index.html'])
    else: record(a[1])

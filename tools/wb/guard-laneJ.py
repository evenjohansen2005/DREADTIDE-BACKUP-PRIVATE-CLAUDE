# Lane J guard (Opus 5.5, 2026-12-15): run AFTER crawl3.js and BEFORE publishing the fight workbench.
# slice2/defeat.js + defeat.css in the SOURCE are lane J's unreviewed version (md5 ad549231 / 5151fd3c); the owner has not seen them.
# This puts the PUBLISHED v2 copies (scratchpad/keep: fd076f98 / 51cb94c1) back into the build folder and drops lane J's files
# (defeat.js, defeat.css, dj-*.png) from wb-new.json, so a publish cannot ship them. Usage: python3 guard-laneJ.py <S>  (S = scratchpad dir)
import sys, json, shutil, hashlib, os
S = sys.argv[1]; WB = os.path.join(S, 'wb'); KEEP = os.path.join(S, 'keep')
if not all(os.path.isfile(os.path.join(KEEP, f)) for f in ('defeat.js', 'defeat.css')): KEEP = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'keep-defeat-v2')  # PORTABLE (brief 314-T): a fresh scratch has no keep/: use the copy in the repo
D = os.path.join(WB, 'fxkit/pages/fight/lab/slice2')
md5 = lambda p: hashlib.md5(open(p, 'rb').read()).hexdigest()[:8]
for f in ('defeat.js', 'defeat.css'):
    shutil.copyfile(os.path.join(KEEP, f), os.path.join(D, f))
    print('restored', f, md5(os.path.join(D, f)))
p = os.path.join(S, 'wb-new.json')
if os.path.exists(p):
    L = json.load(open(p)); keep = [e for e in L if not (e['as'].endswith('slice2/defeat.js') or e['as'].endswith('slice2/defeat.css') or os.path.basename(e['as']).startswith('dj-'))]
    json.dump(keep, open(p, 'w')); print('wb-new.json', len(L), '->', len(keep), 'entries (lane J files dropped)')
else: print('no wb-new.json')

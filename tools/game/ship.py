#!/usr/bin/env python3
"""ship.py: build the DREADTIDE game artifact (brief 288 = P4 of brief 281), modelled on tools/wb/ship.py. It publishes nothing: the planner does.
Steps of `prepare` (each prints one line; it stops at the first failure):
  1. crawl.js on the SOURCE (8765): every game page with ?game=1 at 1280x720, tapped through (see tools/game/README.md), lists every file asked for
  2. copy those files into a CLEAN build folder (<scratchpad>/game-build), keeping their path under docs/redesign/v3 (so relative links keep working)
  3. add the files the copied scripts name in quotes (.png .jpg .webp .gif .mp4 .webm .mp3 .ogg .wav .woff2 .ttf .js .json .css) if they are on disk
     and the media files beside a crawled one with the same stem (px-awake.webm beside px-anchor.webm: names a page builds at run time)
  4. lane J guard: tools/wb/guard-laneJ.py run on the build (the published v2 defeat.js/.css go in, lane J's never ship; dj-*.png dropped)
  5. the two entries: index.html (opens the FIGHT with ?game=1) and preview.html (opens the ARMORY with ?game=1)
  6. rules: no .bak, no shots/, no test reports, nothing over 32 MiB; diff against tools/game/live-manifest.json; files list in parts of at most
     256 files and 60 MiB (publish_files takes 256 files and 64 MiB a call): <scratchpad>/game-files.json is part 1, game-files-2.json ... the rest
  7. verify: serves the build on 8771, runs tools/game/robot.js on it (0 failed requests, 0 page errors), stops that server
Usage:  python3 tools/game/ship.py prepare [--no-crawl] [--no-verify]     (--no-crawl reuses <scratchpad>/game-crawl.json)
        python3 tools/game/ship.py verify                                  (step 7 only, on the build as it is)
        python3 tools/game/ship.py record <version> [slug]                 (after the LAST part was published: <version> = that call's version)
Publishing (the planner): new artifact = publish_files(files=game-files.json, title "DREADTIDE"); then each further part with slug + base_version.
Later publishes: game-files.json holds only what differs from live; game-ship.json lists the parts, base_version and the paths to remove.
Servers: 8765 = docs/redesign/v3 (must be running; this never starts or stops it), 8771 = the build (started and stopped here)."""
import sys, os, re, json, time, shutil, hashlib, subprocess, urllib.request
# PORTABLE PATHS (2026-12-17, new orchestrator, learning loop step 5): the project moved from '/home/user/Ny mappe' (one container) to a git repo whose
# root can sit anywhere, and every session has its own scratchpad. ROOT = the repo root found from this file (tools/game/ship.py), or $DREADTIDE_ROOT;
# S = $DREADTIDE_SCRATCH, else the old session scratchpad if it still exists, else <tmp>/dreadtide-ship. Nothing else in this file changed.
ROOT = os.environ.get('DREADTIDE_ROOT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); SRC = os.path.join(ROOT, 'docs/redesign/v3')
S = os.environ.get('DREADTIDE_SCRATCH') or ('/tmp/claude-0/s/856526756403/scratchpad' if os.path.isdir('/tmp/claude-0/s/856526756403/scratchpad') else os.path.join(os.environ.get('TMPDIR', '/tmp'), 'dreadtide-ship'))
os.makedirs(S, exist_ok=True)
BUILD = os.path.join(S, 'game-build'); CRAWL = os.path.join(S, 'game-crawl.json'); OUT = os.path.join(S, 'game-files.json'); SHIP = os.path.join(S, 'game-ship.json')
ROBOT_OUT = os.path.join(S, 'game-robot.json'); MAN = os.path.join(ROOT, 'tools/game/live-manifest.json'); GUARD = os.path.join(ROOT, 'tools/wb/guard-laneJ.py')
SRC_URL = 'http://127.0.0.1:8765/'; BUILD_PORT = 8771
ENTRY_FIGHT = 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1'; ENTRY_PREVIEW = 'fxkit/pages/armory/index.html?game=1'
SLICE2 = 'fxkit/pages/fight/lab/slice2/'
MEDIA = ('.png', '.jpg', '.jpeg', '.webp', '.gif', '.mp4', '.webm', '.mp3', '.ogg', '.wav', '.m4a', '.woff2')
MAX_FILE = 32 * 1024 * 1024; PART_FILES = 256; PART_BYTES = 60 * 1024 * 1024
NAMED = re.compile(r"""['"`(]([^'"`()\s<>{}+]{1,220}?\.(?:png|jpe?g|webp|gif|mp4|webm|mp3|ogg|wav|m4a|woff2?|ttf|otf|js|json|css))(?:[?#][^'"`)\s]*)?['"`)]""", re.I)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
md5 = lambda p: hashlib.md5(open(p, 'rb').read()).hexdigest()[:8]

def why_not(rel, size=None):
    """None = may ship; else the rule that keeps it out (brief 288 rule 4)."""
    b = os.path.basename(rel)
    if '.bak' in b: return 'backup'
    if rel.startswith('shots/') or '/shots/' in rel: return 'shots folder'
    if rel.endswith('snd/run-sound.json') or '/lagtest-' in rel or b.startswith('lagtest-'): return 'test report'
    if re.search(r'(^|[-_.])(check|robot|report|results?|audit)[-_.\w]*\.json$', b, re.I) or re.match(r'p\d-robot', b): return 'test report'
    if b.endswith(('.txt', '.md', '.py', '.log')): return 'notes/tool'
    if rel.startswith(SLICE2) and b.startswith('dj-'): return 'lane J'
    if size is not None and size > MAX_FILE: return 'over 32 MiB'
    return None

def step(ok, label, tail=''):
    print(('ok   ' if ok else 'FAIL ') + label + (': ' + tail if tail else ''))
    if not ok: sys.exit(1)

def crawl():
    try: urllib.request.urlopen(SRC_URL + 'fxkit/pages/shared/shell.js', timeout=5).read(1)
    except Exception as e: step(False, 'source server on 8765', str(e))
    r = subprocess.run(['node', 'tools/game/crawl.js', SRC_URL, CRAWL], cwd=ROOT, capture_output=True, text=True, timeout=1500)
    print(r.stdout.rstrip()); step(r.returncode == 0 and os.path.exists(CRAWL), 'crawl', (r.stderr or '').strip()[-300:])

def copy_in(rel, why, added):
    src = os.path.join(SRC, rel); dst = os.path.join(BUILD, rel)
    if os.path.exists(dst) or not os.path.isfile(src): return False
    if why_not(rel, os.path.getsize(src)): return False
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst); added.append((rel, why)); return True

def named_in(rel, page_dirs):
    """names in quotes in a copied text file, resolved against its own folder and the folders of the pages that loaded it"""
    p = os.path.join(BUILD, rel)
    try: txt = open(p, encoding='utf-8', errors='replace').read()
    except Exception: return set()
    out = set(); bases = {os.path.dirname(rel)} | page_dirs
    for m in NAMED.finditer(txt):
        n = m.group(1)
        if re.match(r'^(https?:|data:|blob:|//)', n) or n.startswith('/'): continue
        for b in bases:
            r = os.path.normpath(os.path.join(b, n)).replace(os.sep, '/')
            if not r.startswith('..') and os.path.isfile(os.path.join(SRC, r)): out.add(r)
    return out

ENTRY = """<!DOCTYPE html><html><head><meta charset="utf-8"><title>DREADTIDE</title><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{{margin:0;height:100%;background:#05070F;overflow:hidden}}a{{position:absolute;left:0;right:0;top:46%;text-align:center;color:#FFD24A;font:700 28px/1.3 system-ui,sans-serif}}</style>
<script>location.replace({js});</script></head>
<body><a href="{href}">DREADTIDE: OPEN THE GAME</a></body></html>
"""

def guard():
    """tools/wb/guard-laneJ.py reads <S>/wb and <S>/keep; give it a folder where wb is this build, so it runs exactly as tools/wb/ship.py runs it"""
    if not os.path.exists(GUARD): print('ok   lane J guard: no guard file, nothing to do'); return
    g = os.path.join(S, 'game-guard'); os.makedirs(g, exist_ok=True)
    keep = os.path.join(S, 'keep')
    if not all(os.path.isfile(os.path.join(keep, f)) for f in ('defeat.js', 'defeat.css')): keep = os.path.join(ROOT, 'tools/wb/keep-defeat-v2')
    for name, tgt in (('wb', BUILD), ('keep', keep)):
        l = os.path.join(g, name)
        if os.path.islink(l) or os.path.exists(l): os.unlink(l)
        os.symlink(tgt, l)
    stale = os.path.join(g, 'wb-new.json')
    if os.path.exists(stale): os.unlink(stale)
    r = subprocess.run(['python3', GUARD, g], cwd=ROOT, capture_output=True, text=True, timeout=60)
    d = os.path.join(BUILD, SLICE2); gone = []
    for f in (os.listdir(d) if os.path.isdir(d) else []):
        if f.startswith('dj-'): os.unlink(os.path.join(d, f)); gone.append(f)
    sums = [md5(os.path.join(d, f)) if os.path.isfile(os.path.join(d, f)) else 'none' for f in ('defeat.js', 'defeat.css')]
    step(r.returncode == 0 and sums == ['fd076f98', '51cb94c1'], 'lane J guard', 'defeat.js ' + sums[0] + ', defeat.css ' + sums[1] + ' (the published v2)' + (', dropped ' + ','.join(gone) if gone else '') + ((' ' + r.stderr.strip()[-200:]) if r.returncode else ''))

def walk():
    out = []
    for r, _, fs in os.walk(BUILD):
        for f in fs: p = os.path.join(r, f); out.append(os.path.relpath(p, BUILD).replace(os.sep, '/'))
    return sorted(out)

def prepare(args):
    if '--no-crawl' not in args: crawl()
    C = json.load(open(CRAWL)); pages = C['pages']
    src_err = {n: [e for e in i['errors'] if not e.startswith('external')] for n, i in pages.items()}
    ext = sorted({e.split()[1].split('/')[2] for i in pages.values() for e in i['errors'] if e.startswith('external')})
    for n, e in src_err.items():
        if e: print('warn source page ' + n + ': ' + str(len(e)) + ' errors, first: ' + e[0][:150])
    if ext: print('warn files from outside the server (an artifact cannot fetch them): ' + ', '.join(ext))
    if os.path.isdir(BUILD): shutil.rmtree(BUILD)
    os.makedirs(BUILD)
    loaded_by = {}; missing = []; added = []
    for n, i in pages.items():
        pdir = os.path.dirname(i['url'].split('?')[0])
        for f in i['files']: loaded_by.setdefault(f, set()).add(pdir)
    kept_out = {}
    for f in sorted(loaded_by):
        src = os.path.join(SRC, f)
        if not os.path.isfile(src): missing.append(f); continue
        w = why_not(f, os.path.getsize(src))
        if w: kept_out[f] = w; continue
        copy_in(f, 'crawl', added)
    step(True, 'copied what the crawl saw', str(len(added)) + ' files' + (', not on disk: ' + ', '.join(missing) if missing else '') + (', kept out: ' + ', '.join(k + ' (' + v + ')' for k, v in kept_out.items()) if kept_out else ''))
    guard()   # before the source scan, so the names in the v2 defeat.js are the ones read
    n0 = len(added)
    for _ in range(4):
        before = len(added)
        for rel in walk():
            if not rel.endswith(('.js', '.css', '.html')): continue
            for r in named_in(rel, loaded_by.get(rel, set())): copy_in(r, 'named in ' + rel, added)
        if len(added) == before: break
    # siblings: a page that builds a name at run time ('films/px-' + id + '.webm') asks only for what the crawl tapped. A picture, film or sound the crawl
    # saw pulls in the files beside it with the same stem before its first - or _ and the same type (px-awake.webm beside px-anchor.webm).
    for f in sorted(loaded_by):
        b = os.path.basename(f); m = re.match(r'^([A-Za-z0-9]+[-_])', b); ext = os.path.splitext(b)[1].lower()
        if not m or ext not in MEDIA or not os.path.isfile(os.path.join(SRC, f)): continue
        d = os.path.dirname(f)
        for s in sorted(os.listdir(os.path.join(SRC, d))):
            if s.startswith(m.group(1)) and os.path.splitext(s)[1].lower() == ext: copy_in(d + '/' + s, 'beside ' + f, added)
    extra = added[n0:]
    step(True, 'files named in the source', str(len(extra)) + ' added' + ((': ' + ', '.join(r for r, _ in extra[:12]) + (' ...' if len(extra) > 12 else '')) if extra else ''))
    json.dump([{'file': r, 'why': w} for r, w in extra], open(os.path.join(S, 'game-named.json'), 'w'), indent=0)
    for name, tgt in (('index.html', ENTRY_FIGHT), ('preview.html', ENTRY_PREVIEW)):
        open(os.path.join(BUILD, name), 'w').write(ENTRY.format(js=json.dumps(tgt), href=tgt.replace('&', '&amp;')))
    step(True, 'entries', 'index.html -> ' + ENTRY_FIGHT + ' ; preview.html -> ' + ENTRY_PREVIEW)
    files = walk(); bad = [(f, why_not(f, os.path.getsize(os.path.join(BUILD, f)))) for f in files]; bad = [b for b in bad if b[1]]
    total = sum(os.path.getsize(os.path.join(BUILD, f)) for f in files)
    step(not bad, 'rules (no .bak, shots/, test reports, lane J, >32 MiB)', 'broken by ' + str(bad[:5]) if bad else str(len(files)) + ' files, ' + '%.1f MiB' % (total / 1048576))
    man = json.load(open(MAN)) if os.path.exists(MAN) else {'slug': None, 'version': None, 'files': {}}
    live = man['files']; ship = [f for f in files if live.get(f) != sha(os.path.join(BUILD, f))]; remove = sorted(set(live) - set(files))
    ship.sort(key=lambda f: (f not in ('index.html', 'preview.html'), f))
    parts, cur, cb = [], [], 0
    for f in ship:
        sz = os.path.getsize(os.path.join(BUILD, f))
        if cur and (len(cur) >= PART_FILES or cb + sz > PART_BYTES): parts.append(cur); cur, cb = [], 0
        cur.append(f); cb += sz
    if cur: parts.append(cur)
    for old in os.listdir(S):
        if re.match(r'game-files(-\d+)?\.json$', old): os.unlink(os.path.join(S, old))
    names = []
    for k, part in enumerate(parts or [[]]):
        p = OUT if k == 0 else os.path.join(S, 'game-files-%d.json' % (k + 1)); names.append(p)
        json.dump([{'as': f, 'path': os.path.join(BUILD, f)} for f in part], open(p, 'w'), indent=0)
    json.dump({'slug': man.get('slug'), 'base_version': man.get('version'), 'parts': names, 'remove': remove, 'files': len(files), 'bytes': total,
               'ship_files': len(ship), 'ship_bytes': sum(os.path.getsize(os.path.join(BUILD, f)) for f in ship)}, open(SHIP, 'w'), indent=1)
    step(True, 'diff against live (' + (man.get('version') or 'nothing published yet') + ')', str(len(ship)) + ' files to ship in ' + str(len(parts)) + ' part(s), ' + str(len(remove)) + ' to remove -> ' + ', '.join(names))
    if '--no-verify' not in args: verify()
    print('READY ' + str(len(files)) + ' files, %.1f MiB; parts: ' % (total / 1048576) + ' '.join(names))

def verify():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(BUILD_PORT), '--bind', '127.0.0.1'], cwd=BUILD, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try: urllib.request.urlopen('http://127.0.0.1:%d/index.html' % BUILD_PORT, timeout=2).read(1); break
            except Exception: time.sleep(0.2)
        r = subprocess.run(['node', 'tools/game/robot.js', 'http://127.0.0.1:%d/' % BUILD_PORT, ROBOT_OUT], cwd=ROOT, capture_output=True, text=True, timeout=1500)
        print(r.stdout.rstrip())
        step(r.returncode == 0, 'robot on the build (port %d, server pid %d)' % (BUILD_PORT, srv.pid), (r.stderr or '').strip()[-300:])
    finally:
        srv.terminate()
        try: srv.wait(10)
        except Exception: srv.kill()

def record(version, slug=None):
    man = json.load(open(MAN)) if os.path.exists(MAN) else {'slug': None, 'version': None, 'files': {}}
    shp = json.load(open(SHIP)); n = 0
    man['note'] = 'sha256 per served path of the LIVE DREADTIDE game artifact; tools/game/ship.py diffs the build against this; update with ship.py record after every publish'
    for p in shp['parts']:
        for e in json.load(open(p)): man['files'][e['as']] = sha(e['path']); n += 1
    for r in shp.get('remove', []): man['files'].pop(r, None)
    man['version'] = version
    if slug: man['slug'] = slug
    json.dump(man, open(MAN, 'w'), indent=0); print('manifest updated to ' + version + ' (' + str(n) + ' files from ' + str(len(shp['parts'])) + ' part(s))')

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] not in ('prepare', 'record', 'verify'): print(__doc__); sys.exit(2)
    if a[0] == 'prepare': prepare(a[1:])
    elif a[0] == 'verify': verify()
    elif len(a) < 2: print(__doc__); sys.exit(2)
    else: record(a[1], a[2] if len(a) > 2 else None)

"""Block rejected ideas before a brief, brainstorm or page goes out (his 272).
   python3 tools/briefs/banned.py <file> [...]   -> exit 1 and the lines if a banned idea appears without a 'rejected' marker on that line.
   python3 tools/briefs/banned.py --mark <file>... -> prepend a REJECTED banner to files that propose one (old research)."""
import json, re, sys, os
here = os.path.dirname(os.path.abspath(__file__)); cfg = json.load(open(os.path.join(here, 'banned.json')))
ok = re.compile(cfg['ok'], re.I)
MARK = False
def scan(path):
    hits = []
    try: txt = open(path, encoding='utf-8', errors='replace').read()
    except Exception: return hits
    if txt.startswith('> REJECTED IDEAS IN THIS FILE') and not MARK: return hits   # old file, already flagged as dead ideas
    lines = txt.split('\n')
    for i, ln in enumerate(lines, 1):
        for b in cfg['banned']:
            if re.search(b['re'], ln, re.I) and not ok.search(ln): hits.append((i, b, ln.strip()[:160]))
    return hits
args = sys.argv[1:]; mark = False
if args and args[0] == '--mark': mark = True; args = args[1:]
MARK = mark
bad = 0
for f in [a for a in args if not a.endswith('OWNER-LOG.md')]:   # the log keeps his words verbatim
    h = scan(f)
    if not h: continue
    bad += 1
    if mark:
        names = sorted({b['name'] for _, b, _ in h}); txt = open(f, encoding='utf-8', errors='replace').read()
        if txt.startswith('> REJECTED IDEAS IN THIS FILE'): continue
        banner = '> REJECTED IDEAS IN THIS FILE (marked 2026-12-17, his 272): ' + '; '.join(f'{b["name"]} (his {b["entry"]}: "{b["his"]}")' for b in cfg['banned'] if b['name'] in names) + ' Every mention below is a DEAD idea. Never use it.\n\n'
        open(f, 'w', encoding='utf-8').write(banner + txt); print('marked', f, len(h))
    else:
        for i, b, ln in h: print(f'{f}:{i}: BANNED [{b["name"]}] {ln}')
if not mark and bad: print(f'{bad} file(s) name a rejected idea without saying it is rejected'); sys.exit(1)

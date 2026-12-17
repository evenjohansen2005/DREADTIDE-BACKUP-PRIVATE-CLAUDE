# Coverage of the game knowledge base: which script has been read and written up, and where.
# usage (from the repo root or this folder):
#   python docs/game/cover.py init            build coverage.tsv from src/ (now) and the first commit a089921 (ORIG: rows for files that changed since)
#   python docs/game/cover.py mark <key-substring> <md file> [note]    mark every row whose key contains the substring as done
#   python docs/game/cover.py status          what is left, biggest first
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); TSV = os.path.join(HERE, 'coverage.tsv'); BASE = 'a089921'
def git(*a): return subprocess.run(['git', '-C', ROOT] + list(a), capture_output=True, text=True, encoding='utf-8', errors='replace').stdout
def load(): return [l.rstrip('\n').split('\t') for l in open(TSV, encoding='utf-8') if l.strip() and not l.startswith('#')]
def save(rows):
    with open(TSV, 'w', encoding='utf-8', newline='\n') as f:
        f.write('# key\tlines\tstatus\twritten up in\tnote\n')
        for r in rows: f.write('\t'.join(r) + '\n')
cmd = sys.argv[1] if len(sys.argv) > 1 else 'status'
if cmd == 'init':
    rows = []
    for d, _, fs in os.walk(os.path.join(ROOT, 'src')):
        for fn in fs:
            if fn.endswith(('.lua', '.luau')):
                p = os.path.join(d, fn); rel = os.path.relpath(p, ROOT).replace(os.sep, '/')
                rows.append(['NOW:' + rel, str(sum(1 for _ in open(p, encoding='utf-8', errors='replace'))), 'todo', '', ''])
    changed = set(l.split('\t')[-1] for l in git('diff', '--name-status', BASE, 'HEAD', '--', 'src').splitlines() if l)
    for rel in git('ls-tree', '-r', '--name-only', BASE, '--', 'src').splitlines():
        if rel in changed or not os.path.exists(os.path.join(ROOT, rel)):
            n = git('show', BASE + ':' + rel).count('\n'); rows.append(['ORIG:' + rel, str(n), 'todo', '', 'differs from now' if os.path.exists(os.path.join(ROOT, rel)) else 'removed since'])
    rows.sort(key=lambda r: (r[0].split(':')[0], -int(r[1]))); save(rows); print('rows', len(rows))
elif cmd == 'mark':
    rows = load(); hit = 0
    for r in rows:
        if sys.argv[2] in r[0]: r[2] = 'done'; r[3] = sys.argv[3]; r[4] = (sys.argv[4] if len(sys.argv) > 4 else r[4]); hit += 1
    save(rows); print('marked', hit)
else:
    rows = load(); todo = [r for r in rows if r[2] != 'done']
    print('done %d of %d files, %d of %d lines' % (len(rows) - len(todo), len(rows), sum(int(r[1]) for r in rows if r[2] == 'done'), sum(int(r[1]) for r in rows)))
    for r in sorted(todo, key=lambda r: -int(r[1]))[:int(sys.argv[2]) if len(sys.argv) > 2 else 200]: print(r[1].rjust(5), r[0], r[4])

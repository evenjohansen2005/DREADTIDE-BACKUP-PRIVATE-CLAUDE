# Prints what a UI script says and does without its layout: functions, section comments, every text shown to the player, every action it fires, every state field it reads.
# usage: python docs/game/digest.py <NOW|ORIG> <path under repo> [from] [to]
import re, subprocess, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
which, path = sys.argv[1], sys.argv[2]; a = int(sys.argv[3]) if len(sys.argv) > 3 else 1; b = int(sys.argv[4]) if len(sys.argv) > 4 else 10 ** 9
src = open(os.path.join(ROOT, path), encoding='utf-8', errors='replace').read() if which == 'NOW' else subprocess.run(['git', '-C', ROOT, 'show', 'a089921:' + path], capture_output=True, text=True, encoding='utf-8', errors='replace').stdout
BS = chr(92)
STR = re.compile('"((?:[^"' + BS + BS + ']|' + BS + BS + '.)*)"')
skipstr = re.compile(r'^(rbxassetid://\d+|[A-Z][A-Za-z]+(Frame|Label|Button|Layout|Stroke|Corner|Padding|Gradient|Box|Constraint|Scale)|Frame|TextLabel|TextButton|ImageLabel|ImageButton|ScrollingFrame|UI[A-Z]\w+|[A-Za-z_]\w{0,24}|#?[0-9A-Fa-f]{6}|%[\w\.]+)$')
seen = set(); out = []
for i, line in enumerate(src.split('\n'), 1):
    if i < a or i > b: continue
    s = line.strip()
    if not s: continue
    m = re.match(r'^(local\s+)?function\s+([\w\.:]+)\s*\(([^)]*)\)', s) or re.match(r'^([\w\.]+)\s*=\s*function\s*\(([^)]*)\)', s)
    if m: out.append('%d FUNC %s' % (i, s[:110])); continue
    if s.startswith('--'):
        t = s.lstrip('-').strip(' =─═-')
        if len(t.split()) >= 4 and not set(t) <= set('─═-= '): out.append('%d   -- %s' % (i, t[:170]))
        continue
    bits = []
    if 'FireAction' in s or 'FireServer' in s or 'InvokeServer' in s: bits.append('ACTION ' + s[:170])
    for st in STR.findall(s):
        if len(st) < 3 or skipstr.match(st) or st in seen: continue
        if not re.search(r'[A-Za-z]{3}', st): continue
        seen.add(st); bits.append('"' + st[:160] + '"')
    if bits: out.append('%d   %s' % (i, ' | '.join(bits)))
print('\n'.join(out)); print('# %d lines of %d' % (len(out), src.count(chr(10))))

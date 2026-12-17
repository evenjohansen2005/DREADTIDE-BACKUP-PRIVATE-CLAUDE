import re,sys,unicodedata
import os  # PORTABLE (2026-12-17): the repo's docs/ found from this file (tools/quotes/check.py), or $DREADTIDE_ROOT/docs; it used to be '/home/user/Ny mappe/docs/'
root=os.path.join(os.environ.get('DREADTIDE_ROOT') or os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'docs')+os.sep
log=open(root+'OWNER-LOG.md',encoding='utf-8').read()
def norm(t):
    t=unicodedata.normalize('NFKC',t)
    t=t.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"')
    t=re.sub(r'\s+',' ',t).lower()
    return t
L=norm(log)
files=sys.argv[1:]
bad=0;tot=0
for f in files:
    s=open(root+f,encoding='utf-8').read()
    # quoted text followed (within 12 chars) by an entry number in parentheses
    # accepted forms: "..." (139)  /  "..." (entry 139)  /  "..." (entries 139, 140)  /  "..." (OWNER-LOG 139)  [2026-12-15 18:05: the TEMPLATE's own
    # "(entry n)" form was being skipped, so a brief with 3 quotes reported "checked 0"]
    for m in re.finditer(r'"([^"\n]{8,400})"[^"\n]{0,14}\((?:entry |entries |owner-log |OWNER-LOG |log )?(\d{1,3})[,):; ]',s):
        q=m.group(1)
        parts=[p.strip(' .,;:') for p in re.split(r'\.\.\.|…',q) if len(p.strip(' .,;:'))>=6]
        tot+=1
        miss=[p for p in parts if norm(p) not in L]
        if miss:
            bad+=1
            print(f'{f}: ({m.group(2)}) MISSING: {miss[0][:110]!r}')
print(f'checked {tot} quotes, {bad} not found verbatim')
if tot==0: print('WARNING: 0 quotes recognised. Quotes need an entry number right after them: "..." (139) or "..." (entry 139).')
sys.exit(1 if bad else 0)

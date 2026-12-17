import re,sys,unicodedata,glob,os
def norm(t):
    t=unicodedata.normalize('NFKC',t).replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"')
    return re.sub(r'\s+',' ',t).lower()
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from root import ROOT,SCRATCH  # PORTABLE (brief 314-T): was '/home/user/Ny mappe/docs' and an old session scratchpad
_D=os.path.join(ROOT,'docs')
srcs=[os.path.join(_D,'OWNER-LOG.md'),os.path.join(_D,'blender/01-owner-words.md'),os.path.join(_D,'redesign/v3/NOTES.md')]
srcs+=[os.path.join(SCRATCH,'his-words-clean.txt')]  # the transcript dump, if a session put one there
srcs+=glob.glob('/home/user/claude-memory/**/*.md',recursive=True)
corpus={p:norm(open(p,encoding='utf-8',errors='ignore').read()) for p in srcs if os.path.exists(p)}
f,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
lines=open(f,encoding='utf-8').read().splitlines()[a-1:b]
txt='\n'.join(lines)
for m in re.finditer(r'"([^"\n]{10,300})"',txt):
    q=m.group(1)
    parts=[p.strip(' .,;:') for p in re.split(r'\.\.\.|…',q) if len(p.strip(' .,;:'))>=8]
    where=set()
    ok=True
    for p in parts:
        hit=[os.path.basename(k) for k,v in corpus.items() if norm(p) in v]
        if not hit: ok=False
        where.update(hit)
    print(('OK   ' if ok else 'MISS ')+q[:90]+('  <- '+','.join(sorted(where))[:60] if where else ''))

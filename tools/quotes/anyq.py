import re,sys,unicodedata,glob,os
def norm(t):
    t=unicodedata.normalize('NFKC',t).replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"')
    return re.sub(r'\s+',' ',t).lower()
srcs=['/home/user/Ny mappe/docs/OWNER-LOG.md','/home/user/Ny mappe/docs/blender/01-owner-words.md','/home/user/Ny mappe/docs/redesign/v3/NOTES.md']
srcs+=["/tmp/claude-0/s/856526756403/scratchpad/his-words-clean.txt"]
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

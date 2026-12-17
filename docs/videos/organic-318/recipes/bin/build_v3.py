import subprocess, json, os, sys
W='/tmp/claude-0/s/221222728680/scratchpad/318v'; D=W+'/c2tmp/chest2-frames-kraken-calamity'; O=W+'/v3'
# (name, start, n, k, cx, cy, step, extra)
S=[('s00-after',1452,30,3,770,400,1,[]),
   ('s01-before',4,36,3,850,400,1,[]),
   ('s02-falls',76,30,2,820,360,1,[]),
   ('s03-arrive',196,30,2,780,360,2,[]),
   ('s04-luck',318,30,2,640,360,2.5,[]),
   ('s05-common',408,16,2,640,360,1,[]),
   ('s06-uncommon',438,22,2,640,360,1,[]),
   ('s07-rare',478,22,2,640,360,1,[]),
   ('s08-epic',518,22,2,640,360,1,[]),
   ('s09-legendary',566,22,2,640,360,1,[]),
   ('s10-mythical',604,28,2,640,360,1,[]),
   ('s11-omen',648,20,2,640,360,2,[]),
   ('s12-black',712,14,2,640,360,1,[]),
   ('s13-break',728,22,2,640,360,1,[]),
   ('s14-calamity',852,84,2,640,360,1,['--shake','1.6,0.5,6']),
   ('s15-faces',940,22,2,640,360,1,[]),
   ('s16-wave',1016,26,2,640,360,1,[]),
   ('s17-grade-s',1150,30,2,640,360,1,[]),
   ('s18-card',1238,36,2,640,360,1,[]),
   ('s19-after',1440,42,3,770,400,1,[])]
only=sys.argv[1:] 
for n,a,c,k,cx,cy,st,ex in S:
    if only and n not in only: continue
    subprocess.run(['python3',W+'/bin/comp.py',f'{O}/{n}.mp4',D,str(a),str(c),'--k',str(k),'--cx',str(cx),'--cy',str(cy),'--step',str(st)]+ex,check=True)
json.dump([[n,c] for n,a,c,k,cx,cy,st,ex in S],open(O+'/shots.json','w'))

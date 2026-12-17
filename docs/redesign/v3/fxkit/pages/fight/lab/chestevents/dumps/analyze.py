import json, sys, glob, os, re, subprocess
import numpy as np
from PIL import Image
RUN=sys.argv[1]; T='/home/user/Ny mappe/tools'
meta=json.load(open(f'{RUN}/meta.json'))
out={}
for ev,info in meta['ev'].items():
  for size in ['game','reveal']:
    d=f'{RUN}/dump-{ev}-{size}'; b=info[size]['box']
    m=24 if size=='game' else 48  # 2m = the aura zone, 24 art px
    x0,y0,x1,y1=max(0,b['x']-2*m),max(0,b['y']-2*m),min(1280,b['x']+b['w']+2*m),min(720,b['y']+b['h']+2*m)
    ml=subprocess.run(['python3',f'{T}/motionlint.py',d,'--focal',f'{x0},{y0},{x1},{y1}','--to',str(info['ms'])],capture_output=True,text=True).stdout.strip()
    # flips: frame mean luma jumps > 20/255; max count in any rolling 1 s
    fs=sorted(glob.glob(d+'/*.png')); L=[]; ts=[]
    for f in fs:
      a=np.asarray(Image.open(f).convert('L').resize((320,180)),dtype=np.float32); L.append(a.mean()); ts.append(int(re.search(r'-(\d+)ms',f).group(1)))
    jumps=[ts[i] for i in range(1,len(L)) if abs(L[i]-L[i-1])>20]
    big=max([abs(L[i]-L[i-1]) for i in range(1,len(L))])
    roll=max([sum(1 for j in jumps if t<=j<t+1000) for t in ts] or [0])
    # salience at the (last) impact frame + 1 frame
    h=info['hits'][-1]; fi=min(range(len(ts)),key=lambda i:abs(ts[i]-(h+33)))
    mm=m//2; rx0,ry0,rx1,ry1=max(0,b['x']-mm),max(0,b['y']-mm),min(1280,b['x']+b['w']+mm),min(720,b['y']+b['h']+mm)
    sal=subprocess.run(['python3',f'{T}/salience.py',fs[fi],'--regions',f'chest:{rx0},{ry0},{rx1},{ry1}'],capture_output=True,text=True).stdout
    dm=re.search(r'chest (\d+)% \(area (\d+)%, density x([\d.]+)\)',sal)
    gr='2' if size=='game' else '4'; pg=[]
    for ff in (fs[fi], fs[-1]):
      o=subprocess.run(['python3',f'{T}/pixelgrid.py',ff,str(x0),str(y0),str(x1),str(y1),gr],capture_output=True,text=True).stdout
      mm2=re.search(r'(\d+(?:\.\d+)?)%',o); pg.append(mm2.group(1)+'%' if mm2 else o.strip()[:80])
    pg=['grid '+'/'.join(pg)]
    out[f'{ev}/{size}']=dict(motion=ml.splitlines()[0] if ml else '', stills=[l for l in ml.splitlines()[1:]], flipsMax1s=roll, maxJump=float(round(big,1)), sal=dm.groups() if dm else sal[:200], grid=pg[0] if pg else '', share=float(info[size]["share"]))
    print(ev,size,'|',out[f'{ev}/{size}']['motion'].split('|',1)[-1],'| flips/s',roll,'maxjump',round(big,1),'| sal',out[f'{ev}/{size}']['sal'],'|',pg[0] if pg else '')
    for s in out[f'{ev}/{size}']['stills']: print('   ',s)
pl={}
for f in sorted(glob.glob(f'{RUN}/auraart-*-0.png')):
  o=subprocess.run(['python3',f'{T}/pixlint.py',f,'--grid','1','--json'],capture_output=True,text=True).stdout
  try: pl[os.path.basename(f)]=json.loads(o)
  except Exception: pl[os.path.basename(f)]=o[:300]
out['_pixlint']=pl
json.dump(out,open(f'{RUN}/analysis.json','w'),indent=1)

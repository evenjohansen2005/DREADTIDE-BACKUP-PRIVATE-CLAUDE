# brief 121: luminance flips (frame-to-frame mean luma change >= 0.10) and the max per rolling second. python3 upgrade-flips.py dump-v<N>
import sys, glob, re, os
import numpy as np
from PIL import Image
d=sys.argv[1]
fr=sorted(glob.glob(os.path.join(d,'f*-*ms.png')),key=lambda f:int(re.search(r'-(\d+)ms',f).group(1)))
ts=[int(re.search(r'-(\d+)ms',f).group(1)) for f in fr]
L=[]
for f in fr:
    a=np.asarray(Image.open(f).convert('RGB').resize((320,180),Image.NEAREST),dtype=np.float32)/255
    L.append((0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]).mean())
fl=[ts[i] for i in range(1,len(L)) if abs(L[i]-L[i-1])>=0.10]
big=max(abs(L[i]-L[i-1]) for i in range(1,len(L)))
mx=max([sum(1 for x in fl if t<=x<t+1000) for t in ts] or [0])
# local (chest box) flips: large luminance flips of >25% of the frame area
print(os.path.basename(d), 'flips>=0.10:', len(fl), fl, 'max per rolling s:', mx, 'largest frame-to-frame mean luma change: %.3f' % big)

import sys,glob,os
from PIL import Image,ImageDraw
d,out,start,every=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]) if len(sys.argv)>4 else 250
fs=sorted(glob.glob(d+'/f*.png')); step=1000/30
pick=[]; t=0
while True:
  i=int(round(t/step))
  if i>=len(fs): break
  pick.append((i,t)); t+=every
W,H=320,180; cols=6; rows=(len(pick)+cols-1)//cols
S=Image.new('RGB',(cols*W,rows*(H+18)),(20,20,20)); D=ImageDraw.Draw(S)
for k,(i,t) in enumerate(pick):
  im=Image.open(fs[i]).convert('RGB').resize((W,H),Image.BILINEAR); x=(k%cols)*W; y=(k//cols)*(H+18)
  S.paste(im,(x,y)); D.text((x+4,y+H+3),'%.2fs (clip %.0f ms)'%(t/1000,start+t),fill=(255,255,0))
S.save(out); print(out,len(pick))

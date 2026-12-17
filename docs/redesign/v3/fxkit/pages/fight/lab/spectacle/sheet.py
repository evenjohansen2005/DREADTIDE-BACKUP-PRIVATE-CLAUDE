import sys,glob
from PIL import Image
pre,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]); cw=int(sys.argv[4]) if len(sys.argv)>4 else 640
fs=sorted(glob.glob(pre+'_*.png')); ch=cw*9//16; rows=(len(fs)+cols-1)//cols
W=Image.new('RGB',(cols*cw,rows*ch),(5,3,10))
for i,f in enumerate(fs): W.paste(Image.open(f).resize((cw,ch),Image.NEAREST),((i%cols)*cw,(i//cols)*ch))
W.save(out); print(len(fs))

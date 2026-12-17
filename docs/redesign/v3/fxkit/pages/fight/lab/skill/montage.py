import sys
from PIL import Image
out=sys.argv[1]; cols=int(sys.argv[2]); scale=float(sys.argv[3]); files=sys.argv[4:]
ims=[Image.open(f).convert('RGB') for f in files]
w,h=ims[0].size; w2,h2=int(w*scale),int(h*scale); rows=(len(ims)+cols-1)//cols
m=Image.new('RGB',(cols*w2+(cols+1)*6,rows*h2+(rows+1)*6),(13,10,20))
for i,im in enumerate(ims):
    m.paste(im.resize((w2,h2),Image.NEAREST if scale>=1 else Image.LANCZOS),(6+(i%cols)*(w2+6),6+(i//cols)*(h2+6)))
m.save(out)

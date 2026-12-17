import sys,os
from PIL import Image, ImageDraw, ImageFont
d,a,b,step,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
cols=int(sys.argv[6]) if len(sys.argv)>6 else 5
w=int(sys.argv[7]) if len(sys.argv)>7 else 384
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
fr=list(range(a,b+1,step)); h=None; ims=[]
for i in fr:
    p=os.path.join(d,'f%05d.png'%i)
    if not os.path.exists(p): continue
    im=Image.open(p).convert('RGB'); h=int(im.height*w/im.width); ims.append((i,im.resize((w,h))))
rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(cols*w,rows*h))
D=ImageDraw.Draw(S)
for k,(i,im) in enumerate(ims):
    x,y=(k%cols)*w,(k//cols)*h; S.paste(im,(x,y)); D.text((x+4,y+4),str(i),fill=(255,255,0),font=F,stroke_width=2,stroke_fill=(0,0,0))
S.save(out)

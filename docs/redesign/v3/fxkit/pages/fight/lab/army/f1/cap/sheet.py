# composite contact sheet of captured frames: python3 sheet.py a b step out
import sys
from PIL import Image
R=sys.argv[5] if len(sys.argv)>5 else 'raw'
a,b,st,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
ids=list(range(a,b,st));tw,th=320,180;cols=6
o=Image.new('RGB',(tw*cols,(th+12)*((len(ids)+cols-1)//cols)),(20,10,30))
from PIL import ImageDraw;g=ImageDraw.Draw(o)
for i,n in enumerate(ids):
  w=Image.open(R+'/w-%04d.png'%n).convert('RGBA');h=Image.open(R+'/h-%04d.png'%n).convert('RGBA');w.alpha_composite(h)
  x,y=(i%cols)*tw,(i//cols)*(th+12);o.paste(w.convert('RGB').resize((tw,th)),(x,y+12));g.text((x+2,y),str(n),fill=(255,220,120))
o.save(out)

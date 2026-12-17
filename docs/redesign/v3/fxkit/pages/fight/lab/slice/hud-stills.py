# HUD card pictures (round 2): a 70 x 36 window tight on the action of each skill's still, shown 2x (nearest) = 140 x 72.
# Source: lab/swarmbest/stills.png (192 x 108 cells, 12 a row). Windows avoid the damage numbers and lane labels.
# Run: cd docs/redesign/v3/fxkit/pages && python3 fight/lab/slice/hud-stills.py [contact-sheet.png]
from PIL import Image
import sys
im=Image.open('lab/swarmbest/stills.png').convert('RGB')
ITEMS={'keel':(1,60,50),'smoke':(7,55,52),'moon':(2,62,40),'sky':(8,50,44),'wire':(24,68,56),'snuff':(0,100,54),'beacon':(22,70,48),'forge':(21,74,58),'wolves':(46,80,34),'whale':(47,92,54)}
out=[]
for k,(i,ox,oy) in ITEMS.items():
    x,y=(i%12)*192,(i//12)*108
    c=im.crop((x+ox,y+oy,x+ox+70,y+oy+36)).resize((140,72),Image.NEAREST); c.save('fight/lab/slice/hud-card-%s.png'%k); out.append(c)
if len(sys.argv)>1:
    sh=Image.new('RGB',(5*288,2*152),(5,7,15))
    for n,c in enumerate(out): sh.paste(c.resize((280,144),Image.NEAREST),((n%5)*288,(n//5)*152))
    sh.save(sys.argv[1])

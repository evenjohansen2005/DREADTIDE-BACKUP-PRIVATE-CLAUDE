import json,sys
from PIL import Image, ImageDraw
d=sys.argv[1]; key=sys.argv[2]; out=sys.argv[3]
j=json.load(open(f'{d}/f_{key}.json'))
W,H=640,360; im=Image.new('RGB',(W*4,H*4))
for i,(f,ms) in enumerate(j['files']):
    fr=Image.open(f).convert('RGB').resize((W,H),Image.NEAREST); im.paste(fr,((i%4)*W,(i//4)*H))
im.save(out)

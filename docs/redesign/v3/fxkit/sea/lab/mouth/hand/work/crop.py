import sys
from PIL import Image
im=Image.open(sys.argv[1]);k=float(sys.argv[3]);box=[int(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else None
if box: im=im.crop(box)
im=im.resize((int(im.width*k),int(im.height*k)),Image.NEAREST);im.save(sys.argv[2])

import sys, os
from PIL import Image
out, S, fl = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f) for f in fl]; w, h = ims[0].size
sh = Image.new('RGB', (len(ims) * (w * S + 4), h * S), (40, 40, 40))
for i, im in enumerate(ims): sh.paste(im.resize((w * S, h * S), Image.NEAREST), (i * (w * S + 4), 0))
sh.save(out); [os.remove(f) for f in fl]

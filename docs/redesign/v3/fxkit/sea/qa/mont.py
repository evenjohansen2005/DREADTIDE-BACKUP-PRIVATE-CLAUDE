# python3 mont.py out.png cols scale a.png b.png ...   (a contact sheet, to look at many pictures at once)
import sys
from PIL import Image
out, cols, sc = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); fs = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in fs]; w, h = int(ims[0].width * sc), int(ims[0].height * sc)
rows = (len(ims) + cols - 1) // cols; m = Image.new('RGB', (cols * w, rows * h))
for i, im in enumerate(ims): m.paste(im.resize((w, h), Image.LANCZOS), ((i % cols) * w, (i // cols) * h))
m.save(out)

import json, sys
from PIL import Image, ImageDraw
marks = json.load(open(sys.argv[1])); out = sys.argv[2]; V = sys.argv[3] == '1'
ims = [Image.open(f).convert('RGB') for f, _ in marks]
w, h = ims[0].size; S = 1 if V else 1
tw = w * (1 if V else 1); th = h
cols = 10 if V else 5; rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (cols * (tw + 4), rows * (th + 14)), (40, 40, 40)); d = ImageDraw.Draw(sh)
for i, (im, (f, ms)) in enumerate(zip(ims, marks)):
    x = (i % cols) * (tw + 4); y = (i // cols) * (th + 14)
    sh.paste(im, (x, y + 12)); d.text((x + 2, y + 1), '%.2fs' % (ms / 1000), fill=(255, 255, 0))
sh.save(out)

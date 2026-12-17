import json, sys
from PIL import Image, ImageDraw
marks = json.load(open(sys.argv[1])); out = sys.argv[2]; S = int(sys.argv[3])
ims = [Image.open(f).convert('RGB') for f, _ in marks]
w, h = ims[0].size
tw = 180 if w * S <= 1080 else 180; th = round(h * tw / w)
cols = 10 if len(ims) > 20 else min(6, len(ims)); rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (cols * (tw + 4), rows * (th + 18)), (40, 40, 40)); d = ImageDraw.Draw(sh)
for i, (im, (f, ms)) in enumerate(zip(ims, marks)):
    x = (i % cols) * (tw + 4); y = (i // cols) * (th + 18)
    sh.paste(im.resize((tw, th), Image.NEAREST), (x, y + 16)); d.text((x + 2, y + 2), '%.2fs' % (ms / 1000), fill=(255, 255, 0))
sh.save(out)

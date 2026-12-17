# tournament/sheet.py: put renders on one picture over a background colour. python3 sheet.py out.png cols bg file...
import sys
from PIL import Image
out, cols, bg = sys.argv[1], int(sys.argv[2]), sys.argv[3]; files = sys.argv[4:]
ims = [Image.open(f).convert('RGBA') for f in files]; w = max(i.width for i in ims); h = max(i.height for i in ims); rows = (len(ims) + cols - 1) // cols
bgc = tuple(int(bg[i:i + 2], 16) for i in (0, 2, 4)); S = Image.new('RGB', (cols * w, rows * h), bgc)
for i, im in enumerate(ims): S.paste(im, ((i % cols) * w + (w - im.width) // 2, (i // cols) * h + (h - im.height) // 2), im)
S.save(out)

# lays out the raw frames from strip.js into strips/ (nearest-neighbour only)
import sys, os
from PIL import Image, ImageDraw
raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
def L(n): return Image.open(os.path.join(raw, n + '.png')).convert('RGB')
def sheet(names, cols, cw, ch, labels, fname):
    rows = (len(names) + cols - 1) // cols; im = Image.new('RGB', (cols * cw, rows * (ch + 18)), (5, 7, 15)); d = ImageDraw.Draw(im)
    for i, n in enumerate(names):
        x, y = (i % cols) * cw, (i // cols) * (ch + 18); im.paste(L(n).resize((cw, ch), Image.NEAREST), (x, y + 18)); d.text((x + 6, y + 3), labels[i], fill=(255, 210, 60))
    im.save(os.path.join(out, fname)); print('wrote', fname, im.size)
sheet(['zoom%d' % i for i in range(8)], 4, 800, 450, ['pull-back %d/8' % (i + 1) for i in range(8)], 'zoom.png')
for k in range(3): L('m%d' % (k + 1)).save(os.path.join(out, 'm%d.png' % (k + 1))); print('wrote m%d.png' % (k + 1))
sheet(['ph0', 'ph1', 'ph2', 'ph3'], 2, 844, 390, ['844x390 deck fight', '844x390 pull-back', '844x390 angler at full rise', '844x390 turtle telegraph'], 'phone.png')
bl = ['rise', 'telegraph', 'attack lands', 'hit (big)', 'death: last hit', 'death: sinking']
sheet(['beat%d_%d' % (k, j) for k in range(3) for j in range(6)], 6, 533, 300, [['serpent', 'angler', 'turtle'][k] + ': ' + bl[j] for k in range(3) for j in range(6)], 'beats.png')

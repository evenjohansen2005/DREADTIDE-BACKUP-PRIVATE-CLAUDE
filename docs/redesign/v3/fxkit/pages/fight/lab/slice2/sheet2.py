# Brief 067: contact sheets for run2.js. Usage: python3 sheet2.py OUT.png SKIP_MS|gaps FRAME.png ...
# Strips: 12 or 16 fight-band frames (1280x424 each, 1:1, cropped to x 100..1180), two rows of 6, labelled with game ms from the move's start.
# Gaps: the three presets stacked, full band width, 1:1.
import sys
from PIL import Image, ImageDraw
out, mode, files = sys.argv[1], sys.argv[2], sys.argv[3:]
ims = [Image.open(f).convert('RGB') for f in files]
if mode == 'gaps':
    w, h = ims[0].size; S = Image.new('RGB', (w, h * len(ims)), '#05070F'); d = ImageDraw.Draw(S)
    for i, im in enumerate(ims):
        S.paste(im, (0, i * h)); d.rectangle([0, i * h, 60, i * h + 16], fill='#05070F'); d.text((4, i * h + 3), ['NEAR', 'MID', 'FAR'][i], fill='#FFFFFF')
else:
    skip, step = (int(v) for v in (mode.split(':') + ['50'])[:2]); x0, x1 = 100, 1180; w, h = x1 - x0, ims[0].size[1]; cols = 8 if len(ims) > 12 else 6; rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (cols * w + (cols - 1) * 4, rows * h + (rows - 1) * 4), '#FFFFFF'); d = ImageDraw.Draw(S)
    for i, im in enumerate(ims):
        X, Y = (i % cols) * (w + 4), (i // cols) * (h + 4); S.paste(im.crop((x0, 0, x1, h)), (X, Y))
        d.rectangle([X, Y, X + 70, Y + 16], fill='#05070F'); d.text((X + 4, Y + 3), '+%d ms' % (skip + i * step), fill='#FFFFFF')
S.save(out); print(out, S.size)

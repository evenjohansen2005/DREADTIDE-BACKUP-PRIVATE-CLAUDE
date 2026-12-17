# FIGHT half: contact sheets from shots-1280/. Usage: python3 strips.py
from PIL import Image, ImageDraw
import os, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots-1280')
def sheet(names, cols, out, w=640):
    ims = [Image.open(os.path.join(D, n + '.png')).convert('RGB') for n in names if os.path.exists(os.path.join(D, n + '.png'))]
    if not ims: return
    h = round(w * ims[0].height / ims[0].width); rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (cols * w, rows * h), '#05070F'); d = ImageDraw.Draw(S)
    for i, im in enumerate(ims):
        S.paste(im.resize((w, h), Image.NEAREST), ((i % cols) * w, (i // cols) * h)); d.text(((i % cols) * w + 6, (i // cols) * h + 4), names[i], fill='#FFFFFF')
    S.save(os.path.join(os.path.dirname(D), out)); print(out, S.size)
sheet(['f%02d' % i for i in range(12)], 4, 'r3-first5.png')
sheet(['b1-stage1', 'b2-change', 'b3-skill', 'b4-slam', 'b5-crewdown', 'b6-death1', 'b7-death2', 'b8-death3'], 4, 'r3-boss.png')
sheet(['b0-enter', 'b9-reward'], 2, 'r3-boss-extra.png')
sheet(['size1', 'size2', 'size3'], 3, 'r3-sizes.png', 853)
sheet(['w-finish', 'w-clip', 'w-elite', 'r-roll', 'm-card0', 'm-card1', 'm-card2', 'm-card3', 'd-drip', 'x-secondwind', 'x-pushed'], 4, 'r3-states.png')

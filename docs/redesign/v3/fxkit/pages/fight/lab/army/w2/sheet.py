# sheet.py: w2's readability sheet. All weapons at POSE SIZE (6 screen px per art px) on the deck colour, a black-silhouette row,
# and a THE TEMPER row (each mask filled half-way: the unfilled part darkened, never tinted).
# usage: python3 sheet.py [out.png] [names...]   (names default to the seven tiers; 'alt/<name>' for alternates)
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(D, 'weapons')
K = 6
DECK = (142, 94, 56); DECK_DK = (94, 58, 34); INK = (20, 12, 28)
TIERS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity']
COL = {'common': '#C8D0DC', 'uncommon': '#5CE06A', 'rare': '#4AA0FF', 'epic': '#B060FF', 'legendary': '#FFD23C', 'mythical': '#FF2E63', 'calamity': '#19D3C5'}

def darken_unfilled(im, mask, frac):
    """the temper at fill fraction frac: pixels whose order > frac*255 are pushed 60% toward ink; nothing is tinted"""
    o = im.copy(); px = o.load(); m = mask.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            order = m[x, y][0]
            if order and order > frac * 255:
                px[x, y] = (int(r + (22 - r) * 0.6), int(g + (20 - g) * 0.6), int(b + (40 - b) * 0.6), a)
    return o

def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, 'sheet.png')
    names = sys.argv[2:] or TIERS
    ims = [Image.open(os.path.join(W, n + '.png')).convert('RGBA') for n in names]
    masks = [Image.open(os.path.join(W, n + '-fill.png')).convert('RGBA') for n in names]
    cw = max(i.width for i in ims) * K + 24; ch = max(i.height for i in ims) * K + 16
    lab = 34
    sheet = Image.new('RGB', (cw * len(ims), lab + ch * 3), DECK)
    d = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    except Exception: font = ImageFont.load_default()
    # plank lines like the deck
    for y in range(lab, lab + ch, 36): d.rectangle([0, y, sheet.width, y + 3], fill=DECK_DK)
    d.rectangle([0, lab + ch, sheet.width, lab + 2 * ch], fill=(236, 226, 206))
    d.rectangle([0, lab + 2 * ch, sheet.width, lab + 3 * ch], fill=(30, 22, 36))
    d.rectangle([0, 0, sheet.width, lab], fill=(20, 14, 24))
    for i, (n, im, mk) in enumerate(zip(names, ims, masks)):
        x0 = i * cw + (cw - im.width * K) // 2
        big = im.resize((im.width * K, im.height * K), Image.NEAREST)
        sheet.paste(big, (x0, lab + ch - big.height - 8), big)
        sil = Image.new('RGBA', big.size, (0, 0, 0, 255)); sheet.paste(sil, (x0, lab + 2 * ch - big.height - 8), big)
        half = darken_unfilled(im, mk, 0.5).resize(big.size, Image.NEAREST); sheet.paste(half, (x0, lab + 3 * ch - big.height - 8), half)
        tag = n.split('/')[-1].upper()
        d.text((i * cw + 10, 7), tag, fill=COL.get(n, '#FFFFFF'), font=font)
        # length in screen px at pose size
        bb = im.getbbox(); d.text((i * cw + cw - 70, 7), str((bb[3] - bb[1]) * K) + 'px', fill=(170, 160, 180), font=font)
    sheet.save(out); print(out, sheet.size)

if __name__ == '__main__': main()

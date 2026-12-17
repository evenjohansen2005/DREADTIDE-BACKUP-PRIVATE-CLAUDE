import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]; D = '/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/reveal5/d2/'
def grid(files, labels, cols, sc, title, out):
    w, h = int(1280 * sc), int(720 * sc); rows = (len(files) + cols - 1) // cols
    im = Image.new('RGB', (cols * w, rows * (h + 18) + 24), (12, 10, 20)); dr = ImageDraw.Draw(im); dr.text((6, 5), title, fill=(255, 220, 120))
    for i, (f, l) in enumerate(zip(files, labels)):
        x, y = (i % cols) * w, 24 + (i // cols) * (h + 18); im.paste(Image.open(f).convert('RGB').resize((w, h), Image.NEAREST if sc == 0.5 else Image.BILINEAR), (x, y + 18)); dr.text((x + 4, y + 3), l, fill=(230, 230, 230))
    im.save(out)
T = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY']
grid([d + '/ladder-%d.png' % i for i in range(7)], ['%d %s (the same KRAKEN\'S chest)' % (i, T[i]) for i in range(7)], 4, 0.5, 'D2 THE BOLD: the ladder, one frame per tier at its peak', D + 'reveal5-ladder.png')
grid([d + '/LvsM-leg.png', d + '/LvsM-myth.png'], ['LEGENDARY peak: the frame and the people (gold, light from above, joy)', 'MYTHICAL peak: nature in a woodblock print (the chest the only colour, the eye, terror)'], 2, 0.5, 'D2: LEGENDARY vs MYTHICAL (path 5)', D + 'reveal5-LvsM.png')
grid(sorted(glob.glob(d + '/gap-reg-*.png')) + sorted(glob.glob(d + '/gap-krk-*.png')), ['REGULAR: arrival end', 'REGULAR: first seal strain', 'REGULAR: the open', 'REGULAR: the end card', "KRAKEN'S: arrival end", "KRAKEN'S: first seal strain", "KRAKEN'S: the open", "KRAKEN'S: the end card"], 4, 0.5, "D2: the gap: REGULAR (path 1) vs KRAKEN'S (path 6) at matching moments", D + 'reveal5-gap.png')
bf = sorted(glob.glob(d + '/black-*.png'), key=lambda f: int(f.split('-')[-2])); grid(bf, ['%s ms' % f.split('-')[-1][:-4] for f in bf], 4, 0.4, 'D2: the SHATTER black screen, 12 frames (path 6): freeze, grey, cracks from the counter, shards fall, 1.25 s black, the teal pixel, the line, the black cracks open', D + 'reveal5-black.png')
Image.open(d + '/end.png').save(D + 'reveal5-end.png')
print('ok')

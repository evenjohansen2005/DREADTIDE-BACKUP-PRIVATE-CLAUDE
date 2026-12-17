# montage the frames of pics.js: python3 pics.py <frames dir> <out dir>
import sys, glob, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
def sheet(files, out, cols, w, h, gap=6):
    rows = (len(files) + cols - 1) // cols; im = Image.new('RGB', (cols * w + (cols - 1) * gap, rows * h + (rows - 1) * gap), (6, 4, 12))
    for i, f in enumerate(files): im.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), ((i % cols) * (w + gap), (i // cols) * (h + gap)))
    im.save(os.path.join(dst, out))
sheet(sorted(glob.glob(src + '/first5_*.png')), 'first5.png', 4, 640, 360)
sheet([src + '/size_%d.png' % i for i in range(3)], 'sizes.png', 3, 640, 360)
sheet(sorted(glob.glob(src + '/boss_*.png')), 'boss.png', 2, 640, 360)
sheet(sorted(glob.glob(src + '/phone_*.png')), 'phone.png', 2, 844, 390)

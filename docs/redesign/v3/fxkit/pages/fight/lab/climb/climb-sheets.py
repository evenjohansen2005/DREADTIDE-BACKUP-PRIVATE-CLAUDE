# brief 130: climb-ladder-v<N>.png (one frame per rung at its NAME moment, side by side) and climb-strip-v<N>.png (36 consecutive frames around the
# LEGENDARY pulse of the dream case). python3 climb-sheets.py <N> [out-suffix]   (reads dump-dream-v<N>/)
import json, glob, re, os, sys
from PIL import Image, ImageDraw, ImageFont
B = os.path.dirname(os.path.abspath(__file__)); v = sys.argv[1]; suf = sys.argv[2] if len(sys.argv) > 2 else ''
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; font, tf = ImageFont.truetype(F, 13), ImageFont.truetype(F, 17)
NAMES = {'1': 'LUCK FIRST', '2': 'STORM DURING', '3': 'TAP TO CLIMB'}
d = os.path.join(B, 'dump-dream-v' + v); fr = sorted(glob.glob(d + '/f*-*ms.png'), key=lambda f: int(re.search(r'-(\d+)ms', f).group(1))); ts = [int(re.search(r'-(\d+)ms', f).group(1)) for f in fr]
meta = json.load(open(d + '/meta.json')); bt = {b['name']: b['ms'] for b in meta['beats']}
def near(ms): return min(range(len(ts)), key=lambda i: abs(ts[i] - ms))
RUNGS = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL']
picks = [bt['COMMON (start) word'] + 500] + [bt[r + ' word'] + 500 for r in RUNGS[1:]]
w, h = 400, 225; S = Image.new('RGB', (6 * (w + 4) + 4, h + 56), (16, 14, 22)); D = ImageDraw.Draw(S)
D.text((6, 4), 'v%s %s, case dream: ONE frame per rung at its NAME moment (500 ms after the word appears). Same chest; each rung must be MORE.' % (v, NAMES[v]), fill=(240, 230, 200), font=tf)
for k, p in enumerate(picks):
    i = near(p); x = 4 + k * (w + 4); S.paste(Image.open(fr[i]).convert('RGB').resize((w, h), Image.LANCZOS), (x, 30)); D.text((x + 3, h + 34), '%s  %d ms' % (RUNGS[k], ts[i]), fill=(255, 220, 120), font=font)
S.save(os.path.join(B, 'climb-ladder-v%s%s.png' % (v, suf)))
c = bt['PULSE LEGENDARY']; i0 = near(c - 500); n, cols, sc = 36, 9, 0.2; W2, H2 = int(1280 * sc), int(720 * sc)
S = Image.new('RGB', (cols * (W2 + 3) + 3, 26 + 4 * (H2 + 15) + 3), (16, 14, 22)); D = ImageDraw.Draw(S)
D.text((6, 4), 'v%s %s, dream: 36 consecutive frames (33 ms) around the LEGENDARY pulse (%d ms; includes the 200 ms held breath and the hit-stop)' % (v, NAMES[v], c), fill=(240, 230, 200), font=tf)
for k in range(n):
    i = min(len(fr) - 1, i0 + k); x = 3 + (k % cols) * (W2 + 3); y = 26 + (k // cols) * (H2 + 15); S.paste(Image.open(fr[i]).convert('RGB').resize((W2, H2), Image.LANCZOS), (x, y)); D.text((x + 2, y + H2), '%d ms' % ts[i], fill=(255, 220, 120), font=font)
S.save(os.path.join(B, 'climb-strip-v%s%s.png' % (v, suf))); print('ok')

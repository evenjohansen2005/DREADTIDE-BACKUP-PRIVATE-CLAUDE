# makes upgrade-strip-v<N>.png (two 36-frame consecutive strips: the EPIC impact and the LEGENDARY impact) and upgrade-sheet.png
import json, glob, re, os, sys
from PIL import Image, ImageDraw, ImageFont
B = '/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/fight/lab/upgrade'
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font, tf = ImageFont.truetype(F, 12), ImageFont.truetype(F, 17)
IMP = {1: ('strike 3 + crack bursts', 'MEGA bolt'), 2: ('band SNAPS, EPIC flood', 'TWO bands snap'), 3: ('lands on 12', 'lands on 30'), 4: ('CRASH (chest hidden)', 'GIANT CRASH'), 5: ('lid CRACKS', 'KICK')}
NAMES = {1: 'THUNDERSTRUCK', 2: 'THE BANDS BURST', 3: 'THE LOCK TUMBLERS', 4: 'THE SEA GIVES', 5: 'THE CREW PRIES IT'}
def frames(v):
    d = os.path.join(B, 'dump-v%d' % v); fr = sorted(glob.glob(d + '/f*-*ms.png'), key=lambda f: int(re.search(r'-(\d+)ms', f).group(1)))
    return fr, [int(re.search(r'-(\d+)ms', f).group(1)) for f in fr], json.load(open(d + '/meta.json'))
def beat(meta, key): return [b['ms'] for b in meta['beats'] if b['name'].startswith(key)][0]
def strip(fr, ts, start, title, sc=0.2, n=36, cols=9):
    i0 = min(range(len(ts)), key=lambda i: abs(ts[i] - start)); sel = range(i0, min(len(fr), i0 + n)); w, h = int(1280 * sc), int(720 * sc); rows = (n + cols - 1) // cols
    S = Image.new('RGB', (cols * (w + 3) + 3, 26 + rows * (h + 15) + 3), (16, 14, 22)); D = ImageDraw.Draw(S); D.text((6, 4), title, fill=(240, 230, 200), font=tf)
    for k, i in enumerate(sel):
        x = 3 + (k % cols) * (w + 3); y = 26 + (k // cols) * (h + 15); S.paste(Image.open(fr[i]).convert('RGB').resize((w, h), Image.LANCZOS), (x, y)); D.text((x + 2, y + h), '%d ms' % ts[i], fill=(255, 220, 120), font=font)
    return S
sheet_rows = []
for v in range(1, 6):
    fr, ts, meta = frames(v); a, b = beat(meta, IMP[v][0]), beat(meta, IMP[v][1]); pre = 300 if v == 4 else 400
    s1 = strip(fr, ts, a - pre, 'v%d %s: UPGRADE 1 (RARE -> EPIC), 36 consecutive frames, 33 ms apart, from %d ms (impact %d ms)' % (v, NAMES[v], a - pre, a))
    s2 = strip(fr, ts, b - pre, 'v%d %s: UPGRADE 2 (EPIC -> LEGENDARY), 36 consecutive frames, 33 ms apart, from %d ms (impact %d ms)' % (v, NAMES[v], b - pre, b))
    S = Image.new('RGB', (s1.width, s1.height + s2.height + 6), (0, 0, 0)); S.paste(s1, (0, 0)); S.paste(s2, (0, s1.height + 6)); S.save(os.path.join(B, 'upgrade-strip-v%d.png' % v))
    # sheet: 6 frames per variant: start, cause building, impact 1, EPIC held, impact 2, LEGENDARY held
    picks = [200, (a - 600), a + 120, beat(meta, 'EPIC word') + 500, b + 150, beat(meta, 'LEGENDARY word') + 700]
    sheet_rows.append((v, [(min(range(len(ts)), key=lambda i: abs(ts[i] - p))) for p in picks], fr, ts))
w, h = 320, 180; S = Image.new('RGB', (6 * (w + 4) + 4, 5 * (h + 34) + 4), (16, 14, 22)); D = ImageDraw.Draw(S)
for r, (v, idx, fr, ts) in enumerate(sheet_rows):
    y = 4 + r * (h + 34); D.text((6, y), 'v%d %s' % (v, NAMES[v]), fill=(240, 230, 200), font=tf)
    for k, i in enumerate(idx):
        x = 4 + k * (w + 4); S.paste(Image.open(fr[i]).convert('RGB').resize((w, h), Image.LANCZOS), (x, y + 20)); D.text((x + 3, y + 22), '%d ms' % ts[i], fill=(255, 220, 120), font=font)
S.save(os.path.join(B, 'upgrade-sheet.png')); print('ok')

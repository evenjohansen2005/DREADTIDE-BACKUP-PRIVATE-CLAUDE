"""Frames -> contact sheets for the LEAVE LOG (brief 310-B).
Usage: python3 tools/playtest/sheets.py <runDir> <outSheetsDir> [per=12]
Reads <runDir>/run.json (frames list: t ms, kind f = every 5 s / e = event, tag, file), makes sheets of 12 frames at 640x360 (4 x 3),
each frame stamped with mm:ss and its tag; JPG quality 80. Sheet n holds the frames in time order (tick frames and event frames together)."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

run, out = sys.argv[1], sys.argv[2]
per = int(sys.argv[3]) if len(sys.argv) > 3 else 12
os.makedirs(out, exist_ok=True)
R = json.load(open(os.path.join(run, 'run.json')))
fr = sorted(R['frames'], key=lambda f: f['t'])
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception:
    font = ImageFont.load_default()
W, H, C = 640, 360, 4
rows = (per + C - 1) // C
index = []
for n in range(0, len(fr), per):
    part = fr[n:n + per]
    sheet = Image.new('RGB', (W * C, H * rows), (10, 10, 16))
    for i, f in enumerate(part):
        try:
            im = Image.open(os.path.join(run, f['file'])).convert('RGB').resize((W, H), Image.LANCZOS)
        except Exception:
            continue
        d = ImageDraw.Draw(im)
        t = f['t'] // 1000
        lab = '%02d:%02d %s %s' % (t // 60, t % 60, f.get('page', ''), '' if f['kind'] == 'f' else '* ' + (f.get('tag') or ''))
        d.rectangle([0, 0, 8 + 13 * len(lab), 30], fill=(0, 0, 0))
        d.text((6, 3), lab, fill=(255, 230, 90) if f['kind'] == 'e' else (255, 255, 255), font=font)
        sheet.paste(im, ((i % C) * W, (i // C) * H))
    name = 'sheet-%03d.jpg' % (n // per + 1)
    sheet.save(os.path.join(out, name), quality=80)
    index.append({'sheet': name, 'from_ms': part[0]['t'], 'to_ms': part[-1]['t'], 'frames': [p['file'] for p in part]})
json.dump(index, open(os.path.join(out, 'index.json'), 'w'), indent=0)
print(len(index), 'sheets from', len(fr), 'frames')

# Downloads every piece of art and sound the boards use from the owner's own public canvas into game/assets/, once.
# Writes assets/map.json: blob id -> the file's name here. usage: python fetch_art.py
import io, re, json, os, subprocess, glob
BOARDS = ['Main', 'Upgrades', 'TrainingGround', 'Rolls5', 'Jobs2', 'Fishing2', 'Crew2', 'Rebirth2', 'Daily2', 'Pass2', 'Menu2', 'Skills2', 'Gear2', 'Premium2', 'Rank2', 'Settings2']
EXT = {'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'video/webm': 'webm', 'audio/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'image/svg+xml': 'svg', 'audio/wav': 'wav'}
ids = set()
for b in BOARDS: ids |= set(re.findall(r'/_blob/([0-9a-f]{32})', io.open('../project/' + b + '.dc.html', encoding='utf-8').read()))
m = json.load(io.open('assets/map.json', encoding='utf-8')) if os.path.exists('assets/map.json') else {}
bad = []
for i in sorted(ids):
    if i in m and os.path.exists('assets/' + m[i]): continue
    r = subprocess.run(['curl', '-s', '-m', '60', '-o', 'assets/' + i + '.bin', '-w', '%{http_code} %{content_type}', 'https://bb0e76dc-bfb6-48f2-8252-dd245c7e8046.frame.claudeusercontent.com/_blob/' + i], capture_output=True, text=True).stdout.split(' ', 1)
    ct = (r[1] if len(r) > 1 else '').split(';')[0].strip()
    if r[0] != '200' or ct not in EXT: bad.append((i, r)); continue
    os.replace('assets/' + i + '.bin', 'assets/' + i + '.' + EXT[ct]); m[i] = i + '.' + EXT[ct]
io.open('assets/map.json', 'w', encoding='utf-8').write(json.dumps(m))
size = sum(os.path.getsize('assets/' + f) for f in m.values())
print(len(ids), 'ids,', len(m), 'fetched,', round(size / 1e6, 1), 'MB, failed:', bad[:5])
from collections import Counter
print(Counter(f.split('.')[-1] for f in m.values()))

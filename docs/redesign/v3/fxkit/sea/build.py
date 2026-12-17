# Puts the Fishing page (the sea) together in out/: one folder that can be opened or published. Run: python3 build.py
import os, shutil, json, glob
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.join(HERE, '..'); OUT = os.path.join(HERE, 'out'); A = os.path.join(KIT, '..', 'game', 'assets')
shutil.rmtree(OUT, ignore_errors=True)
for d in ('art', 'coin', 'sprites', 'sfx'): os.makedirs(os.path.join(OUT, d))
for f in ('index.html', 'sea.js', 'creatures.js', 'scenery.js', 'pix.js', 'weather.js', 'ui.js', 'deepsets.js', 'logpage.js') + tuple(f for f in ('bait.js', 'inventory.js', 'quests.js', 'secrets.js', 'tackle.js', 'pearlshop.js', 'rodrack.js', 'skyshop.js') if os.path.exists(os.path.join(HERE, f))): shutil.copy(os.path.join(HERE, f), OUT)
for f in ('kit.js', 'kit.css'): shutil.copy(os.path.join(KIT, f), OUT)
for f in glob.glob(os.path.join(KIT, 'sprites', '*.png')): shutil.copy(f, os.path.join(OUT, 'sprites'))
for f in glob.glob(os.path.join(KIT, 'coin', 'spin_*.png')): shutil.copy(f, os.path.join(OUT, 'coin'))
# the sky: the upper part of the pier painting (the owner likes it), from above the clouds down to the horizon
Image.open(os.path.join(A, '23bdfbbec89f4f1844cbace867c8f99c.jpg')).convert('RGB').crop((300, 68, 1600, 548)).resize((1280, 473), Image.LANCZOS).save(os.path.join(OUT, 'art', 'sky.jpg'), quality=90)
Image.open(os.path.join(KIT, '..', '..', 'art', 'r_IconDice.png')).convert('RGBA').save(os.path.join(OUT, 'art', 'dice.png'))
sfx = json.load(open(os.path.join(KIT, '..', 'rolls5', 'sfx.json')))
for k in ['ui_tap', 'coins', 'ding', 'hit', 'unlock', 'ring_lock', 'heartbeat', 'fanfare', 'glory', 'luck_on', 'reveal_low', 'reveal_rare', 'reveal_epic', 'reveal_legend', 'reveal_mythic', 'plop', 'splash', 'reel', 'cast', 'letgo', 'stash']:
    src = glob.glob(os.path.join(A, sfx[k].split('/')[-1] + '.*'))[0]; shutil.copy(src, os.path.join(OUT, 'sfx', k + '.webm'))
n = sum(len(f) for _, _, f in os.walk(OUT)); size = sum(os.path.getsize(os.path.join(r, x)) for r, _, f in os.walk(OUT) for x in f)
print('files', n, 'bytes', size)
for f in glob.glob(os.path.join(HERE, 'sfx2', '*.webm')): shutil.copy(f, os.path.join(OUT, 'sfx'))

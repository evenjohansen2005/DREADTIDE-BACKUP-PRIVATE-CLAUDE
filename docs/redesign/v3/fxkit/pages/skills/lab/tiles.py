# Tile pictures (32 x 24 art px, shown at 3x) for the skills page: one art-pixel crop of a frame of each preview film.
# Run from pages/skills: python3 lab/tiles.py   (needs films/*.mp4, ffmpeg, PIL). Fruits and crew heads come from lab/art.js instead.
import subprocess
from PIL import Image
# id: (time as a share of the film, crop x, crop y in ART px, art divisor of the 640x360 / 360x640 film)
C = {'keel': (.45, 88, 70, 2.5), 'snuff': (.45, 136, 90, 2.5), 'smoke': (.5, 112, 28, 2.5), 'forge': (.5, 140, 112, 2.5), 'moon': (.5, 190, 0, 2.5),
 'wire': (.5, 166, 60, 2.5), 'beacon': (.5, 70, 64, 2.5), 'sky': (.5, 200, 40, 2.5), 'tide': (.4, 140, 64, 2.5),
 'thrust': (.5, 110, 92, 2.5), 'grog': (.5, 36, 62, 2.5), 'chain': (.5, 200, 60, 2.5), 'slap': (.5, 122, 96, 2.5), 'haul': (.5, 100, 76, 2.5),
 'powder': (.6, 206, 80, 2.5), 'cannon': (.5, 0, 64, 2.5), 'fishing': (.5, 164, 40, 2.5), 'bell': (.6, 140, 74, 2.5), 'narwhal': (.5, 100, 82, 2.5),
 'mutiny': (.5, 140, 92, 2.5), 'ransom': (.6, 120, 40, 2.5), 'guillotine': (.4, 126, 112, 2.5), 'lightsout': (.6, 136, 80, 2.5),
 'fleet': (.02, 100, 40, 2), 'door': (.15, 188, 56, 2), 'anchor': (.02, 180, 58, 2), 'bottle': (.02, 190, 70, 2), 'mega': (.02, 190, 0, 2),
 'moonfall': (.02, 196, 24, 2), 'awake': (.02, 92, 18, 2), 'sea': (.45, 60, 60, 2), 'echoes': (.3, 14, 60, 2), 'double': (.45, 95, 150, 2)}
T = '/tmp/claude-0/s/856526756403/scratchpad/tile.png'
for k, (f, x, y, s) in C.items():
    fn = 'films/' + k + '.mp4'; d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', fn]))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(d * f), '-i', fn, '-frames:v', '1', T], check=True)
    im = Image.open(T).convert('RGB'); a = im.resize((round(im.width / s), round(im.height / s)), Image.NEAREST)
    a.crop((x, y, x + 32, y + 24)).save('pics/t-' + k + '.png')
print(len(C))
# a few read better as a piece of the older 140 x 72 pictures (pics/<id>.png, fight card pictures): (source, x, y)
from PIL import Image as _I
for k, (src, x, y) in {'fleet': ('pics/fleet.png', 40, 28), 'awake': ('pics/awake.png', 56, 18), 'anchor': ('pics/anchor.png', 86, 6), 'guillotine': ('pics/guillotine.png', 58, 38),
                       'wire': ('../fight/lab/slice2/hud-card-wire.png', 54, 22), 'chain': (None, 0, 0)}.items():
    if not src: continue
    _I.open(src).convert('RGB').crop((x, y, x + 32, y + 24)).save('pics/t-' + k + '.png')

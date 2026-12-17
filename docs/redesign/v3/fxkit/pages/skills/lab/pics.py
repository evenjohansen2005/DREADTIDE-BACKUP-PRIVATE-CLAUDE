# Makes the skills page's films (640x360 copies, nearest) and tile pictures (140x72 art-pixel crops, like the fight's hud-card-*.png)
# from the trailer films. Run from pages/skills: python3 lab/pics.py   (needs ffmpeg, PIL)
import subprocess, os, sys
from PIL import Image
T = '../trailer/'
# id: (film, art divisor, still time s, crop x, crop y, wide 1|0)
F = {
 'guillotine': ('skill-a/films/guillotine-16x9.mp4', 5, 1.6, 70, 50, 1),
 'lightsout':  ('skill-a/films/lightsout-16x9.mp4', 5, 2.4, 90, 60, 1),
 'fleet':      ('skill-b/films/ghost-fleet-16x9.mp4', 6, 0.1, 50, 10, 1),
 'door':       ('skill-b/films/seventh-door-16x9.mp4', 6, 0.1, 100, 20, 1),
 'sea':        ('skill-c/films/sea-9x16.mp4', 3, 2.2, 110, 250, 0),
 'echoes':     ('skill-c/films/echoes-9x16.mp4', 3, 1.4, 0, 260, 0),
 'double':     ('skill-c/films/double-9x16.mp4', 3, 2.0, 150, 400, 0),
 'awake':      ('skill-d/films/ghost-fleet-awakened-16x9.mp4', 6, 0.05, 150, 10, 1),
 'anchor':     ('skill-d/films/anchor-rain-16x9.mp4', 6, 0.1, 85, 35, 1),
 'moonfall':   ('skill-e/films/moonfall-16x9.mp4', 6, 0.1, 90, 10, 1),
 'bottle':     ('skill-e/films/storm-bottle-16x9.mp4', 6, 0.1, 120, 50, 1),
 'mega':       ('skill-e/films/megalodon-16x9.mp4', 6, 0.1, 100, 0, 1),
}
only = sys.argv[1:]
os.makedirs('films', exist_ok=True); os.makedirs('pics', exist_ok=True)
for k, (f, d, t, x, y, wide) in F.items():
    if only and k not in only: continue
    src = T + f
    out = 'films/' + k + '.mp4'
    if not os.path.exists(out) or 'films' in only:
        vf = 'scale=640:360:flags=neighbor' if wide else 'scale=360:640:flags=neighbor'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', vf, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-c:v', 'libvpx-vp9', '-crf', '28', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-an', out[:-4] + '.webm'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', src, '-frames:v', '1', '-vf', 'scale=iw/%d:ih/%d:flags=neighbor' % (d, d), '/tmp/claude-0/s/856526756403/scratchpad/still.png'], check=True)
    im = Image.open('/tmp/claude-0/s/856526756403/scratchpad/still.png').convert('RGB')
    im.crop((x, y, x + 140, y + 72)).save('pics/' + k + '.png')
    print(k, im.size)

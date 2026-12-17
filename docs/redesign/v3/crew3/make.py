# crew3/make.py: one figure from nothing to a finished cel. usage: python3 make.py <who> <body> [look] [yaw]
#   draws the face (face.py), builds and renders the G-buffer in Blender (chars.py), composites (comp.py), writes a preview.
import sys, os, subprocess, json
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import face, comp
FACES = {
    'swordsman': dict(eyes=dict(kind='sharp', dx=0.37, y=-0.10, rx=0.20, ry=0.105, slant=0.55, ir=0.95, iy=0.25, lid=0.055, top=1.0, bot=0.55),
                      brows=dict(tilt=0.42, th=0.105, w=0.25, gap=0.10, arch=0.0, taper=0.6), nose='line', nose_y=-0.36,
                      mouth=dict(kind='smirk', y=-0.60, w=0.20, up=0.10, x=0.04, th=0.05), extra=[('scar', (-0.62, -0.30), (-0.44, -0.52), 0.04)]),
}
def make(who, body, look='ink', yaw='-14', out=None, beauty=False):
    out = out or os.path.join(HERE, 'out'); os.makedirs(out, exist_ok=True)
    face.face(FACES[who]).save(os.path.join(out, 'face_%s.png' % who))
    r = subprocess.run(['blender', '-b', '--python', os.path.join(HERE, 'chars.py'), '--', out, who, body, yaw] + (['beauty'] if beauty or look == 'gloss' else []), capture_output=True, text=True)
    if 'META' not in r.stdout: print(r.stdout[-3000:], r.stderr[-3000:]); raise SystemExit(1)
    name = '%s_%s' % (who, body); comp.comp(out, name, 'ink' if look == 'gloss' else look)
    if look == 'gloss': Image.open(os.path.join(out, name + '_beauty.png')).resize((256, 384), Image.LANCZOS).save(os.path.join(out, name + '_gloss.png'))
    im = Image.open(os.path.join(out, name + '.png')); bg = Image.new('RGB', (im.width * 2, im.height * 2), (86, 110, 150)); big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS); bg.paste(big, (0, 0), big)
    bg.save(os.path.join(out, name + '_look.jpg'), quality=90); return name
if __name__ == '__main__':
    print(make(*sys.argv[1:]))

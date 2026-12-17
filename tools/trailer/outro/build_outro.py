#!/usr/bin/env python3
"""Builds outro-L2.mp4 / outro-L3.mp4 (video + sting) from the logo reveals. Usage: python3 build_outro.py [L2|L3 ...] [--sheet]
Beats (2.5 s, 30 fps): 0-0.6 landing (part of the reveal), 0.55 "A ROBLOX GAME", 0.75 "COMING SOON", 1.0 "DISCORD IN BIO",
then hold to 2.5 with a 3% push + the reveal's own idle motion (eye / cracks) + pulse on COMING SOON."""
import sys, os, subprocess, tempfile, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '../../..'))
LOGO = ROOT + '/docs/redesign/v3/fxkit/pages/trailer/logo'
FONT = ROOT + '/tools/trailer/jersey25.ttf'
FPS, N = 30, 75
CFG = {  # shift = pixels the whole logo frame moves up; land = (src start, src len, speed); hold src start
    'L2': dict(shift=290, land=(1.0, 0.6, 1.0), hold=1.6),
    'L3': dict(shift=280, land=(0.2, 0.9, 1.5), hold=1.1)}
LINES = [  # text, size, y_top, colour, start, glow
    ('A ROBLOX GAME', 90, 1165, '#FFFFFF', 0.55, None),
    ('COMING SOON', 110, 1285, '#FFD23C', 0.75, '#FF9A1F'),
    ('DISCORD IN BIO', 100, 1425, '#5CF2E6', 1.0, None)]

def grab(src, t0, dur, speed, d):
    for f in glob.glob(d + '/*.png'): os.remove(f)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', src, '-vf',
                    f'setpts=PTS/{speed},fps={FPS}', d + '/%03d.png'], check=True)
    return sorted(glob.glob(d + '/*.png'))

def shifted(im, shift):
    a = np.asarray(im.convert('RGB'))
    a = np.concatenate([a[shift:], a[-shift - 1:-1][::-1][:shift]], 0)  # move up, mirror-fill the bottom
    return Image.fromarray(a)

def push(im, k):
    if k <= 1.0: return im
    w, h = im.size; cx, cy = 540, 700
    bw, bh = w / k, h / k
    x0, y0 = cx - (cx) / k, cy - (cy) / k
    return im.crop((round(x0), round(y0), round(x0 + bw), round(y0 + bh))).resize((w, h), Image.BICUBIC)

def text_layer(txt, size, color, glow, k):
    f = ImageFont.truetype(FONT, size)
    d0 = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    b = d0.textbbox((0, 0), txt, font=f, stroke_width=10)
    w, h = b[2] - b[0] + 80, b[3] - b[1] + 80
    L = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(L).text((40 - b[0], 40 - b[1]), txt, font=f, fill=color, stroke_width=10, stroke_fill='#05070f')
    if glow:
        g = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(g).text((40 - b[0], 40 - b[1]), txt, font=f, fill=glow, stroke_width=14, stroke_fill=glow)
        g = g.filter(ImageFilter.GaussianBlur(14))
        a = g.split()[3].point(lambda v: int(v * k)); g.putalpha(a)
        L = Image.alpha_composite(g, L)
    return L

def render(name, sheet):
    c = CFG[name]; src = f'{LOGO}/{name}/reveal-9x16.mp4'
    tmp = tempfile.mkdtemp(dir=os.environ.get('TMPDIR', '/tmp'))
    nland = round(0.6 * FPS)
    land = grab(src, c['land'][0], c['land'][1], c['land'][2], tmp + '/a') if False else None
    os.makedirs(tmp + '/a'); os.makedirs(tmp + '/b')
    land = grab(src, c['land'][0], c['land'][1], c['land'][2], tmp + '/a')[:nland]
    hold = grab(src, c['hold'], 1.9, 1.0, tmp + '/b')
    frames = []
    for i in range(N):
        t = i / FPS
        if i < nland: fr = land[i]
        else: fr = hold[min(i - nland, len(hold) - 1)]
        im = shifted(Image.open(fr), c['shift'])
        kk = 1.0 + 0.03 * max(0.0, (t - 0.6) / 1.9) ** 0.8
        im = push(im, kk).convert('RGBA')
        for txt, size, y, col, st, glow in LINES:
            if t < st: continue
            u = (t - st) / 0.14
            sc = 1.0 + 0.35 * max(0, 1 - u) ** 2
            pulse = 0.55 + 0.45 * np.sin((t - st) * 6) if glow else 0
            L = text_layer(txt, size, col, glow, max(0.0, pulse))
            if sc > 1.001: L = L.resize((round(L.width * sc), round(L.height * sc)), Image.BICUBIC)
            if u < 1: L.putalpha(L.split()[3].point(lambda v: int(v * min(1, u * 2.5))))
            cy = y + size * 0.55
            im.alpha_composite(L, (round(540 - L.width / 2), round(cy - L.height / 2)))
        if i == 11 or i == 12:  # landing flash
            im = Image.blend(im, Image.new('RGBA', im.size, '#ffffff'), 0.18 if i == 11 else 0.08)
        frames.append(im.convert('RGB'))
    fd = tmp + '/f'; os.makedirs(fd)
    for i, f in enumerate(frames): f.save(f'{fd}/{i:03d}.png')
    out = f'{HERE}/outro-{name}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', fd + '/%03d.png', '-i', HERE + '/sting.wav',
                    '-filter_complex', '[1:a]adelay=100|100,apad=whole_dur=2.5[a]', '-map', '0:v', '-map', '[a]',
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', '-c:a', 'aac', '-b:a', '192k', '-t', '2.5', out], check=True)
    if sheet:
        idx = [0, 6, 12, 17, 23, 30, 45, 74]
        S = Image.new('RGB', (360 * 4, 640 * 2))
        for j, i in enumerate(idx): S.paste(frames[i].resize((360, 640)), ((j % 4) * 360, (j // 4) * 640))
        S.save(f'{HERE}/sheet-{name}.png')
    print('wrote', out)

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')] or ['L2', 'L3']
    for n in a: render(n, True)

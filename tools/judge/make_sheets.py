#!/usr/bin/env python3
"""make_sheets.py (Opus 5.5, 2026-12-16, the judge-panel method of his 193): anonymised 2-fps judge sheets with the time under every frame.
Usage: python3 tools/judge/make_sheets.py <outdir> <CLIPNAME>=<film.mp4> [<CLIPNAME>=<film.mp4> ...] [--fps 2] [--per 40]
Writes <outdir>/sheet-<CLIPNAME>-p<k>.png (5 columns x 8 rows = 20 s per page at 2 fps) and prints the list; give judges the list + docs/army/JUDGES-193.md's method.
"""
import sys, os, glob, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont
def main():
    a = sys.argv[1:]; fps = 2.0; per = 40
    if '--fps' in a: i = a.index('--fps'); fps = float(a[i+1]); del a[i:i+2]
    if '--per' in a: i = a.index('--per'); per = int(a[i+1]); del a[i:i+2]
    out = a[0]; os.makedirs(out, exist_ok=True)
    try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
    except Exception: F = ImageFont.load_default()
    for spec in a[1:]:
        name, film = spec.split('=', 1); tmp = os.path.join(out, '_f_' + name); shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', film, '-vf', f'fps={fps},scale=320:180', os.path.join(tmp, 'f%04d.png')], check=True)
        fs = sorted(glob.glob(tmp + '/f*.png')); cols = 5
        for pg in range(0, len(fs), per):
            chunk = fs[pg:pg+per]; rows = (len(chunk) + cols - 1) // cols; W, H, LH = 320, 180, 30
            sh = Image.new('RGB', (cols*W, rows*(H+LH)+40), (10, 10, 20)); d = ImageDraw.Draw(sh)
            d.text((8, 6), f"{name}  page {pg//per+1}  (one frame every {1/fps:.2g} s; time under each frame)", fill=(255, 220, 80), font=F)
            for i, f in enumerate(chunk):
                t = (pg + i) / fps; x = (i % cols) * W; y = 40 + (i // cols) * (H + LH)
                sh.paste(Image.open(f).convert('RGB'), (x, y)); d.text((x+6, y+H+3), f"{t:.1f} s", fill=(255, 255, 255), font=F)
            p = os.path.join(out, f"sheet-{name}-p{pg//per+1}.png"); sh.save(p); print(p)
        shutil.rmtree(tmp, ignore_errors=True)
if __name__ == '__main__': main()

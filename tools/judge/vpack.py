#!/usr/bin/env python3
"""vpack.py (Opus 5.5, 2026-12-16 ~21:50 UTC, the video loop of owner entry 208): make a JUDGE PACK for one vertical video.
Usage: python3 tools/judge/vpack.py <video.mp4> <outdir> <ID>
Writes <outdir>/<ID>-sheet.png (4 frames per second, 180x320 tiles, 8 per row, time under each; the first 2 s get 10 fps
on their own row so the HOOK is judged frame by frame) and <outdir>/<ID>-audio.txt (what is SAID, with times, from
ElevenLabs speech-to-text, plus loudness and length). Judges see only these two files (anonymous ID, no editor names).
ElevenLabs: header "xi-api-key: dummy" (the network proxy adds the real key); no key is read or written here.
"""
import sys, os, glob, json, subprocess, shutil, tempfile
from PIL import Image, ImageDraw, ImageFont
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def frames(video, fps, t0, t1, tmp, tag):
    d = os.path.join(tmp, tag); os.makedirs(d)
    subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(t1 - t0), '-i', video, '-vf', f'fps={fps},scale=180:320', os.path.join(d, 'f%04d.png')], check=True)
    fs = sorted(glob.glob(d + '/f*.png')); return [(t0 + i / fps, f) for i, f in enumerate(fs)]
def main():
    video, out, vid = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(out, exist_ok=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout)
    tmp = tempfile.mkdtemp()
    hook = frames(video, 10, 0, min(2.0, dur), tmp, 'h'); rest = frames(video, 4, min(2.0, dur), dur, tmp, 'r')
    cols, tw, th, lh = 8, 180, 320, 24; F = ImageFont.truetype(FONT, 17); FB = ImageFont.truetype(FONT, 20)
    rows_h = (len(hook) + cols - 1) // cols; rows_r = (len(rest) + cols - 1) // cols
    S = Image.new('RGB', (cols * tw, 34 + (rows_h + rows_r) * (th + lh) + 34), (12, 12, 22)); d = ImageDraw.Draw(S)
    d.text((6, 6), f'{vid}: first 2 s at 10 frames/s (one every 0.1 s: the hook)', fill=(255, 220, 80), font=FB)
    y = 34
    for n, (t, f) in enumerate(hook):
        x = (n % cols) * tw; yy = y + (n // cols) * (th + lh); S.paste(Image.open(f).convert('RGB'), (x, yy)); d.text((x + 4, yy + th + 2), f'{t:.2f}s', fill=(255, 255, 255), font=F)
    y += rows_h * (th + lh); d.text((6, y + 6), f'{vid}: the rest at 4 frames/s (total {dur:.1f} s)', fill=(255, 220, 80), font=FB); y += 34
    for n, (t, f) in enumerate(rest):
        x = (n % cols) * tw; yy = y + (n // cols) * (th + lh); S.paste(Image.open(f).convert('RGB'), (x, yy)); d.text((x + 4, yy + th + 2), f'{t:.2f}s', fill=(255, 255, 255), font=F)
    S.save(os.path.join(out, f'{vid}-sheet.png'))
    wav = os.path.join(tmp, 'a.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vn', '-ac', '1', '-b:a', '96k', wav], check=True)
    lines = []
    r = subprocess.run(['curl', '-s', '-X', 'POST', 'https://api.elevenlabs.io/v1/speech-to-text', '-H', 'xi-api-key: dummy',
                        '-F', 'model_id=scribe_v1', '-F', f'file=@{wav}', '-F', 'tag_audio_events=true'], capture_output=True, text=True)
    try:
        js = json.loads(r.stdout); words = js.get('words', []); cur = []; st = None
        for w in words:
            if w.get('type') == 'spacing': continue
            if st is None: st = w.get('start', 0)
            cur.append(w['text'])
            if w['text'].rstrip().endswith(('.', '!', '?')) or (w.get('type') == 'audio_event'):
                lines.append(f"{st:5.2f}-{w.get('end', 0):5.2f} s: {' '.join(cur)}"); cur = []; st = None
        if cur: lines.append(f"{st:5.2f} s: {' '.join(cur)}")
        if not lines: lines = ['(no speech detected)']
    except Exception as e:
        lines = [f'(speech-to-text failed: {r.stdout[:200]})']
    ld = subprocess.run(['ffmpeg', '-nostats', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    li = [l.strip() for l in ld.splitlines() if l.strip().startswith(('I:', 'Peak:'))]
    open(os.path.join(out, f'{vid}-audio.txt'), 'w').write(f'{vid}: length {dur:.1f} s; loudness {" ".join(li)}\nWHAT IS SAID (speech-to-text, times in seconds; sound effects in brackets):\n' + '\n'.join(lines) + '\n')
    shutil.rmtree(tmp); print(os.path.join(out, f'{vid}-sheet.png')); print(open(os.path.join(out, f'{vid}-audio.txt')).read())
if __name__ == '__main__': main()

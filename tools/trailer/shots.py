#!/usr/bin/env python3
"""SHOTS: the shot list of any video + the HOOK CHECK (brief 314-T, 2026-12-17; scout #2 PySceneDetect).
A hook wants the SHORTEST, strongest shot first: the first shot is flagged when it runs over --hook seconds (default 1.5).

Usage: python3 tools/trailer/shots.py <video.mp4> [--detector adaptive|content|ffmpeg] [--hook 1.5] [--frames DIR] [--json out.json]
  adaptive (default) = PySceneDetect's AdaptiveDetector (good on fast game footage; the scout's trial: 11 shots, no false cut);
  content = ContentDetector (hard cuts only); ffmpeg = no Python package needed (scene score > 0.3), a COARSE fallback: on the reel it found 6 of 11 cuts.
  --frames DIR: one frame from the middle of each shot plus DIR/sheet.png (all shots in a row, with their lengths) to LOOK at.
Prints one line per shot (start, end, length) and a last line: shots, average length, first shot, HOOK OK / HOOK SLOW.
Exit code 0 = hook ok, 1 = first shot too long, 2 = could not read the video.
Install (user space): pip install --user scenedetect opencv-python-headless   (without it, --detector ffmpeg still works)."""
import argparse, json, os, re, subprocess, sys


def probe(v):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate:format=duration', '-of', 'json', v], capture_output=True, text=True)
    j = json.loads(r.stdout or '{}'); n, d = (j.get('streams') or [{}])[0].get('r_frame_rate', '30/1').split('/')
    return float(j.get('format', {}).get('duration', 0) or 0), float(n) / float(d or 1)


def cuts_scenedetect(v, kind):
    from scenedetect import detect, AdaptiveDetector, ContentDetector
    sc = detect(v, AdaptiveDetector() if kind == 'adaptive' else ContentDetector())
    sec = lambda t: t.seconds if hasattr(type(t), 'seconds') else t.get_seconds()
    return [(sec(s), sec(e)) for s, e in sc]


def cuts_ffmpeg(v, dur):
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', v, '-vf', "select='gt(scene,0.3)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True)
    ts = [float(m) for m in re.findall(r'pts_time:([0-9.]+)', r.stderr)]
    b = [0.0] + [t for t in ts if t > 0.2] + [dur]
    return list(zip(b, b[1:]))


def main():
    ap = argparse.ArgumentParser(description='shot list + hook check'); ap.add_argument('video')
    ap.add_argument('--detector', default='adaptive', choices=['adaptive', 'content', 'ffmpeg']); ap.add_argument('--hook', type=float, default=1.5)
    ap.add_argument('--frames'); ap.add_argument('--json'); a = ap.parse_args()
    if not os.path.isfile(a.video): print('cannot read', a.video); sys.exit(2)
    dur, fps = probe(a.video); used = a.detector
    try:
        shots = cuts_ffmpeg(a.video, dur) if a.detector == 'ffmpeg' else cuts_scenedetect(a.video, a.detector)
    except ImportError:
        used = 'ffmpeg, COARSE: scenedetect not installed'; shots = cuts_ffmpeg(a.video, dur)
    if not shots: shots = [(0.0, dur)]
    for i, (s, e) in enumerate(shots, 1): print(f'shot {i:2d}  {s:7.2f} - {e:7.2f}  {e - s:5.2f} s')
    first = shots[0][1] - shots[0][0]; avg = sum(e - s for s, e in shots) / len(shots); rank = sorted((e - s for s, e in shots), reverse=True).index(first) + 1
    ok = first <= a.hook
    print(f'{os.path.basename(a.video)}: {len(shots)} shots in {dur:.1f} s ({used}), average {avg:.2f} s, first shot {first:.2f} s '
          f'(longest #{rank} of {len(shots)}) -> {"HOOK OK" if ok else "HOOK SLOW: first shot over %.1f s; open on the shortest, strongest shot" % a.hook}')
    if a.frames:
        os.makedirs(a.frames, exist_ok=True); tiles = []
        for i, (s, e) in enumerate(shots, 1):
            p = os.path.join(a.frames, f'shot{i:02d}.png'); t = (s + e) / 2
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', a.video, '-frames:v', '1', '-vf', 'scale=320:-2', p], check=False)
            if os.path.exists(p): tiles.append((p, e - s))
        try:
            from PIL import Image, ImageDraw
            ims = [Image.open(p).convert('RGB') for p, _ in tiles]; w, h = ims[0].size; cols = min(6, len(ims)); rows = (len(ims) + cols - 1) // cols
            sheet = Image.new('RGB', (cols * w, rows * (h + 22)), (16, 18, 32)); d = ImageDraw.Draw(sheet)
            for k, (im, (_, ln)) in enumerate(zip(ims, tiles)):
                x, y = (k % cols) * w, (k // cols) * (h + 22); sheet.paste(im, (x, y))
                d.text((x + 6, y + h + 4), f'#{k + 1}  {ln:.2f} s' + ('  (HOOK)' if k == 0 else ''), fill=(255, 80, 120) if (k == 0 and not ok) else (230, 240, 240))
            sheet.save(os.path.join(a.frames, 'sheet.png')); print('sheet', os.path.join(a.frames, 'sheet.png'))
        except Exception as ex: print('no sheet:', ex)
    if a.json:
        json.dump({'video': a.video, 'detector': used, 'duration': dur, 'fps': fps, 'shots': [[round(s, 3), round(e, 3)] for s, e in shots],
                   'first': round(first, 3), 'hook_limit': a.hook, 'hook_ok': ok}, open(a.json, 'w'), indent=1)
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()

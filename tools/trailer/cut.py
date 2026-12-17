#!/usr/bin/env python3
"""Cut a DREADTIDE short from a JSON shot spec (written 2026-12-16 by Opus 5.5, owner entries 195-197).

Usage:  python3 tools/trailer/cut.py spec.json out.mp4 [--sheet sheet.png] [--keep] [--preview]
  --preview (added 2026-12-16 21:4x): render ONLY the sheet frames (one every 0.25 s, ~7x faster), write no mp4;
            needs --sheet. Use it to check composition and timing; render the full mp4 only when it looks right.

Spec:
{ "size": [1080,1920], "fps": 30, "bg": "#05070f", "font": "<ttf path>",
  "shots": [ {
     "src": "film.mp4" | "dir/with/frames/*.png" | "still.png",
     "t0": 12.0, "dur": 1.5, "speed": 1.0,          # source window (mp4) ; speed>1 = faster
     "frame": {"mode":"crop","cx":640,"w":405}         # 9:16 window from a 16:9 source, scaled to fill
            | {"mode":"bands","y":700}                  # whole source scaled to the width, centred at y
            | {"mode":"zoom","box":[x,y,w,h]}           # a box scaled to fill (aspect kept, centred)
            | {"mode":"fill"},                          # source already the output size
     "texts": [ {"text":"x37,947", "y":300, "size":150, "color":"#FFD23C", "outline":"#000000",
                 "ow":8, "from":0.0, "to":null, "slam":true, "count":[1405,37947], "align":"c"} ],
     "shake": [t_start, t_len, px], "flash": [t, len, "#ffffff"], "fade_in": 0.0, "fade_out": 0.0,
     "tag": "in development", "black": false,
     "pulse": [[t, len, strength]] } ] }   # backdrop brightens on hits
bands also take "zoom": 1.3 (crop the sides so the gameplay covers more), "cx", and with bg "video": "bgsrc", "bgoffset" (frames), "tint" + "tint_a".
Renders frames in parallel (all cores; spec "procs" to override).

Pixel art is scaled with NEAREST (never smooth). Text is drawn with the game font (Jersey 25) at
integer sizes with a thick outline. Every frame is composited in Python, then encoded with
libx264 yuv420p. --sheet writes a contact sheet every 0.25 s with times, for checking by eye.
"""
import json, os, sys, glob, subprocess, shutil, math, tempfile
from PIL import Image, ImageDraw, ImageFont

def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def src_frames(shot, fps, tmp, idx):
    """Return a list of PIL images for the shot (len = round(dur*fps))."""
    n = max(1, round(shot['dur'] * fps))
    src = shot.get('src')
    if shot.get('black') or not src:
        return [None] * n
    if src.endswith('.mp4') or src.endswith('.webm') or src.endswith('.mov'):
        d = os.path.join(tmp, 's%03d' % idx); os.makedirs(d, exist_ok=True)
        sp = shot.get('speed', 1.0)
        span = shot['dur'] * sp
        vf = 'setpts=PTS/%f,fps=%d' % (sp, fps) if sp != 1.0 else 'fps=%d' % fps
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(shot.get('t0', 0)), '-t', str(span + 0.2),
                        '-i', src, '-vf', vf, '-frames:v', str(n), os.path.join(d, 'f%05d.png')], check=True)
        files = sorted(glob.glob(os.path.join(d, 'f*.png')))
    elif '*' in src:
        files = sorted(glob.glob(src))
        t0 = shot.get('t0', 0); sfps = shot.get('src_fps', fps); sp = shot.get('speed', 1.0)
        files = [files[min(len(files) - 1, int((t0 + i / fps * sp) * sfps))] for i in range(n)]
    else:
        files = [src] * n
    files = list(files[:n])
    while len(files) < n: files.append(files[-1])
    return files

_BGV = {}
def bg_frame(src, k, W, H, tmp):
    """Frame k (looping) of a backdrop video, extracted once as JPEGs (pre-extracted in main for the workers)."""
    if src not in _BGV:
        d = os.path.join(tmp, 'bg%d' % len(_BGV)); os.makedirs(d, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', 'fps=30,scale=%d:%d' % (W, H), '-q:v', '2', os.path.join(d, 'b%05d.jpg')], check=True)
        _BGV[src] = sorted(glob.glob(os.path.join(d, 'b*.jpg')))
    fs = _BGV[src]
    return Image.open(fs[k % len(fs)]).convert('RGB')

def place(img, frame, W, H, gk=0, tmp=None):
    """Return an RGB WxH canvas with the source placed by the frame mode (nearest scaling)."""
    out = Image.new('RGB', (W, H), (5, 7, 15))
    if frame.get('bg') == 'video' and frame.get('bgsrc'):
        out = bg_frame(frame['bgsrc'], gk + int(frame.get('bgoffset', 0)), W, H, tmp)
        if frame.get('tint'):  # colour the backdrop toward the moment's rarity colour
            out = Image.blend(out, Image.new('RGB', out.size, hexrgb(frame['tint'])), float(frame.get('tint_a', 0.22)))
        if frame.get('_bgmul', 1.0) != 1.0:
            from PIL import ImageEnhance
            out = ImageEnhance.Brightness(out).enhance(frame['_bgmul'])
    if img is None: return out
    m = frame.get('mode', 'crop'); sw, sh = img.size
    if m == 'fill':
        return img.resize((W, H), Image.NEAREST)
    if m == 'crop':
        if frame.get('scale'):  # integer scale: every art pixel stays the same size
            s = frame['scale']; w = W / s; h = H / s
            cx = frame.get('cx', sw / 2); cy = frame.get('cy', sh / 2)
            x0 = int(max(0, min(sw - w, cx - w / 2))); y0 = int(max(0, min(sh - h, cy - h / 2)))
            c = img.crop((x0, y0, x0 + int(w), y0 + int(h)))
            out.paste(c.resize((int(w) * s, int(h) * s), Image.NEAREST), (0, 0)); return out
        w = frame.get('w', sh * W / H); cx = frame.get('cx', sw / 2)
        x0 = int(max(0, min(sw - w, cx - w / 2)))
        box = (x0, 0, int(x0 + w), sh)
        return img.crop(box).resize((W, H), Image.NEAREST)
    if m == 'bands':
        z = float(frame.get('zoom', 1.0))
        if z > 1.0:  # keep a centred window of the source, scaled to the full width
            vw = int(round(sw / z)); cx = frame.get('cx', sw / 2)
            x0 = int(max(0, min(sw - vw, cx - vw / 2))); img = img.crop((x0, 0, x0 + vw, sh)); sw = vw
        s = W / sw; nh = int(sh * s)
        r = img.resize((W, nh), Image.NEAREST if s >= 1 and abs(s - round(s)) < 1e-6 else Image.LANCZOS)
        if frame.get('bg') == 'blur':  # the same frame, zoomed to fill, blurred and darkened behind
            from PIL import ImageFilter, ImageEnhance
            z = H / sh; bw = int(sw * z)
            b = img.resize((max(1, bw // 8), max(1, H // 8)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(3))
            b = ImageEnhance.Brightness(b.resize((bw, H), Image.BILINEAR)).enhance(0.35)
            out.paste(b, ((W - bw) // 2, 0))
        y0 = int(frame.get('y', H / 2) - nh / 2)
        if frame.get('bg') == 'video':  # a thin dark frame line so the band sits on the backdrop
            ImageDraw.Draw(out).rectangle((0, y0 - 4, W, y0 + nh + 3), fill=(5, 7, 15))
        out.paste(r, (0, y0)); return out
    if m == 'zoom':
        x, y, w, h = frame['box']
        c = img.crop((x, y, x + w, y + h))
        s = max(W / w, H / h); r = c.resize((int(w * s), int(h * s)), Image.NEAREST)
        out.paste(r, ((W - r.width) // 2, (H - r.height) // 2)); return out
    raise ValueError(m)

_fonts = {}
def font(path, size):
    k = (path, size)
    if k not in _fonts: _fonts[k] = ImageFont.truetype(path, size)
    return _fonts[k]

def draw_text(c, t, txt, fp, W, lt):
    """Draw one text item at local time lt (seconds into the shot)."""
    if lt < t.get('from', 0) or (t.get('to') is not None and lt > t['to']): return
    a = lt - t.get('from', 0)
    s = t.get('size', 120)
    if t.get('slam'):  # big-then-settle over 0.18 s
        k = max(0.0, 1 - a / 0.18); s = int(s * (1 + 0.6 * k * k))
    if t.get('count'):
        lo, hi = t['count']; dur = t.get('count_dur', 0.6)
        p = min(1.0, a / dur) if dur > 0 else 1.0
        p = 1 - (1 - p) ** 3
        v = int(round(lo + (hi - lo) * p)); txt = t.get('prefix', 'x') + format(v, ',') + t.get('suffix', '')
    d = ImageDraw.Draw(c)
    f = font(fp, s)
    ow = t.get('ow', max(3, s // 14))
    al = t.get('align', 'c'); anchor = {'c': 'mm', 'l': 'lm', 'r': 'rm'}[al]
    x = t.get('x', W // 2); y = t['y']
    d.text((x, y), txt, font=f, fill=hexrgb(t.get('color', '#ffffff')), anchor=anchor,
           stroke_width=ow, stroke_fill=hexrgb(t.get('outline', '#000000')))

_G = {}
def _init(g):
    _G.update(g)
    _BGV.update(g.get('bgv', {}))

def _render(job):
    k, i, j, path, T = job
    sh = _G['shots'][i]; W, H, fps, fp, tmp, od = _G['W'], _G['H'], _G['fps'], _G['fp'], _G['tmp'], _G['od']
    n = _G['counts'][i]; lt = j / fps
    im = Image.open(path).convert('RGB') if path else None
    if im is not None and sh.get('patches'):  # paint over source regions (e.g. stale HUD numbers), in source pixels
        pd = ImageDraw.Draw(im)
        for p in sh['patches']:
            x, y, w, h = p['box']
            pd.rectangle((x, y, x + w, y + h), fill=hexrgb(p.get('fill', '#0a0a1a')))
            for t in p.get('texts', []):
                pd.text((t['x'], t['y']), t['text'], font=font(fp, t.get('size', 24)), fill=hexrgb(t.get('color', '#5CE06A')),
                        anchor=t.get('anchor', 'mm'), stroke_width=t.get('ow', 2), stroke_fill=hexrgb(t.get('outline', '#0b2a12')))
    frame = dict(sh.get('frame', {'mode': 'crop'}))
    for pt, pl, pk in sh.get('pulse', []):  # the backdrop brightens on a hit, then settles
        if pt <= lt < pt + pl: frame['_bgmul'] = 1.0 + pk * (1 - (lt - pt) / pl)
    c = place(im, frame, W, H, k, tmp)
    if sh.get('shake'):
        t0, ln, px = sh['shake']
        if t0 <= lt < t0 + ln:
            a = 1 - (lt - t0) / ln
            dx = int(px * a * math.sin(lt * 97)); dy = int(px * a * math.cos(lt * 71))
            c = c.transform(c.size, Image.AFFINE, (1, 0, -dx, 0, 1, -dy), fillcolor=(5, 7, 15))
    if sh.get('flash'):
        ft, fl, fc = sh['flash']
        if ft <= lt < ft + fl:
            a = 1 - (lt - ft) / fl
            c = Image.blend(c, Image.new('RGB', c.size, hexrgb(fc)), 0.85 * a)
    for t in sh.get('texts', []):
        draw_text(c, t, t.get('text', ''), fp, W, lt)
    if sh.get('tag'):
        draw_text(c, {'y': H - 60, 'x': 40, 'size': 34, 'align': 'l', 'color': '#9aa4b8', 'ow': 3}, sh['tag'], fp, W, lt)
    fi = sh.get('fade_in', 0); fo = sh.get('fade_out', 0)
    g = 1.0
    if fi and lt < fi: g = lt / fi
    if fo and (n - 1 - j) / fps < fo: g = min(g, ((n - 1 - j) / fps) / fo)
    if g < 1: c = Image.blend(Image.new('RGB', c.size, (0, 0, 0)), c, max(0, g))
    c.save(os.path.join(od, 'f%05d.png' % k), compress_level=1)
    return k, T + lt

def main():
    import multiprocessing as mp
    spec = json.load(open(sys.argv[1])); out = sys.argv[2]
    sheet = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
    W, H = spec.get('size', [1080, 1920]); fps = spec.get('fps', 30)
    fp = spec.get('font') or os.path.join(os.path.dirname(__file__), 'jersey25.ttf')
    tmp = tempfile.mkdtemp(prefix='cut-', dir=spec.get('tmp'))
    od = os.path.join(tmp, 'out'); os.makedirs(od)
    shots = spec['shots']; jobs = []; counts = []; k = 0; T = 0.0
    for i, sh in enumerate(shots):
        fr = sh.get('frame', {})
        if fr.get('bg') == 'video' and fr.get('bgsrc'): bg_frame(fr['bgsrc'], 0, W, H, tmp)  # extract once, before the workers
        files = src_frames(sh, fps, tmp, i); counts.append(len(files))
        for j, f in enumerate(files):
            jobs.append((k, i, j, f, T)); k += 1
        T += len(files) / fps
    g = {'shots': shots, 'counts': counts, 'W': W, 'H': H, 'fps': fps, 'fp': fp, 'tmp': tmp, 'od': od, 'bgv': dict(_BGV)}
    preview = '--preview' in sys.argv
    if preview:
        if not sheet: sys.exit('--preview needs --sheet')
        step0 = max(1, int(fps * 0.25)); jobs = [jb for jb in jobs if jb[0] % step0 == 0]
    with mp.Pool(int(spec.get('procs', os.cpu_count() or 2)), initializer=_init, initargs=(g,)) as pool:
        res = pool.map(_render, jobs, chunksize=4 if not preview else 1)
    times = dict(res)
    if not preview: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(fps), '-i', os.path.join(od, 'f%05d.png'),
                    '-vf', 'format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart', out], check=True)
    if sheet:
        step = max(1, int(fps * 0.25)); picks = list(range(0, k, step))
        tw, th = (180, 320) if H > W else (320, 180)
        cols = 12; rows = math.ceil(len(picks) / cols)
        S = Image.new('RGB', (cols * tw, rows * (th + 26)), (0, 0, 0)); d = ImageDraw.Draw(S)
        for n, fi in enumerate(picks):
            im = Image.open(os.path.join(od, 'f%05d.png' % fi)).resize((tw, th), Image.BILINEAR)
            x = (n % cols) * tw; y = (n // cols) * (th + 26)
            S.paste(im, (x, y)); d.text((x + 4, y + th + 2), '%.2fs' % times[fi], font=font(fp, 22), fill=(255, 220, 60))
        S.save(sheet)
    if '--keep' not in sys.argv: shutil.rmtree(tmp)
    if preview: print('PREVIEW only (no mp4): sheet', sheet, '%d frames total, %.2f s' % (k, k / fps)); return
    print('wrote', out, '%d frames, %.2f s' % (k, k / fps))

if __name__ == '__main__':
    main()

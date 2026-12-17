#!/usr/bin/env python3
"""render.py (VIDEO FACTORY, Opus 5.5, 2026-12-16, owner 217 "TONS and TONS of videos"): recipe JSON -> finished TikTok mp4.

    python3 render.py recipe.json [--out DIR] [--keep] [--no-qc] [--crf 21] [--preset veryfast]

Writes DIR/<id>.mp4 (body + the standard 4.6 s outro), DIR/<id>-sheet.png (a frame every 0.25 s, time under each)
and DIR/<id>.json (the recipe, the resolved timeline, the qc result, the render time). DIR defaults to the recipe's folder.
The recipe format is in SCHEMA.md (same folder). Video = ONE ffmpeg filter_complex (C, fast); audio = a separate tiny
ffmpeg mix + two-pass loudnorm (-15 LUFS, true peak <= -1). No frame is composited in Python.
"""
import json, math, os, re, shutil, subprocess, sys, time
from PIL import Image, ImageDraw, ImageFont

H = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, H)
import voice as VOICE

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
from root import ROOT  # PORTABLE (brief 314-T): was '/home/user/Ny mappe'
FONT = ROOT + '/tools/trailer/jersey25.ttf'
SFX_DIR = ROOT + '/docs/videos/trailer/sfx'
OUTRO_DIR = ROOT + '/tools/trailer/outro'
QC = ROOT + '/tools/judge/qc.py'
W, HH, FPS = 1080, 1920, 30
SAFE_X0, SAFE_X1, SAFE_Y0, SAFE_Y1 = 60, 930, 210, 1530
CX = (SAFE_X0 + SAFE_X1) // 2          # 495: captions are centred in the safe zone, clear of TikTok's right-side buttons
SFX_GAIN = {'impact': -6, 'slam': -8, 'whoosh': -12, 'tick': -14, 'riser': -12, 'glitch': -12, 'drone': -16, 'logo': -8}
STYLES = {  # caption styles (knob "caption_style"); any caption may override y/size/color/outline/box
    'classic': {'y': 1410, 'size': 135, 'color': '#E8FFF9', 'outline': '#05070f'},
    'top':     {'y': 300, 'size': 135, 'color': '#E8FFF9', 'outline': '#05070f'},
    'mid':     {'y': 960, 'size': 130, 'color': '#E8FFF9', 'outline': '#05070f'},
    'gold':    {'y': 1410, 'size': 135, 'color': '#FFD23C', 'outline': '#05070f'},
    'boxed':   {'y': 1410, 'size': 105, 'color': '#FFFFFF', 'outline': '#000000', 'box': '#05070f@0.62'},
}
COLORS = {'foam': '#E8FFF9', 'gold': '#FFD23C', 'red': '#FF2E63', 'teal': '#19D3C5', 'green': '#7CF07A', 'white': '#FFFFFF',
          'purple': '#B455FF', 'blue': '#3D8BFF', 'grey': '#9aa4b8', 'ink': '#05070f'}

def col(c, alpha=None):
    c = COLORS.get(c, c) if isinstance(c, str) else '#ffffff'
    if '@' in c: return c
    return c if alpha is None else f'{c}@{alpha}'

def run(cmd, **k):
    return subprocess.run(cmd, capture_output=True, text=True, stdin=subprocess.DEVNULL, **k)

_PROBE = {}
def probe(path):
    if path not in _PROBE:
        o = run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration',
                 '-of', 'json', path]).stdout
        j = json.loads(o or '{}'); s = (j.get('streams') or [{}])[0]
        _PROBE[path] = (int(s.get('width', 0)), int(s.get('height', 0)), float(j.get('format', {}).get('duration', 0) or 0))
    return _PROBE[path]

def adur(path):
    return float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]).stdout.strip() or 0)

# ---------------------------------------------------------------- the catalog
def load_catalog():
    p = os.path.join(H, 'clips.json')
    cat = json.load(open(p)) if os.path.exists(p) else {'clips': []}
    return {c['id']: c for c in cat['clips']}

def abspath(p):
    return p if os.path.isabs(p) else os.path.join(ROOT, p)

# ---------------------------------------------------------------- time references
def tref(x, ctx, what='time'):
    """A time on the body timeline: 3.2 | "s3" (start of shot 3) | "s3+0.2" | "s3e-0.1" (end of shot 3) | "l1" / "l1e+0.1"
    (start / end of voice line 1) | "end" (end of the body, before the outro) | "end-1.5"."""
    if x is None: return None
    if isinstance(x, (int, float)): return float(x)
    m = re.fullmatch(r'\s*(s|l)(\d+)(e?)\s*([+-]\s*[\d.]+)?\s*', str(x)) or re.fullmatch(r'\s*(end)()()\s*([+-]\s*[\d.]+)?\s*', str(x))
    if not m: raise ValueError(f'bad {what} reference {x!r}')
    kind, n, e, off = m.groups(); off = float(off.replace(' ', '')) if off else 0.0
    if kind == 'end': return ctx['body'] + off
    if kind == 's':
        st = ctx['shots'][int(n)]; return (st['T1'] if e else st['T0']) + off
    ln = ctx['lines'][int(n)]
    if 'T0' not in ln: raise ValueError(f'line {n} referenced before it is placed')
    return (ln['T1'] if e else ln['T0']) + off

# ---------------------------------------------------------------- text layout (measured with the real font)
_F = {}
def font(size):
    if size not in _F: _F[size] = ImageFont.truetype(FONT, size)
    return _F[size]

def text_w(t, size, ow):
    return font(size).getlength(t) + 2 * ow

def fit(text, size, maxw=SAFE_X1 - SAFE_X0, minsize=96):
    """Return [(line, size)]: one line shrunk to fit, or two balanced lines if it would get smaller than minsize."""
    ow = max(6, size // 12)
    if text_w(text, size, ow) <= maxw: return [(text, size)]
    s = int(size * maxw / text_w(text, size, ow))
    if s >= minsize or ' ' not in text: return [(text, max(40, s))]
    words = text.split(); best = None
    for i in range(1, len(words)):
        a, b = ' '.join(words[:i]), ' '.join(words[i:]); m = max(text_w(a, size, ow), text_w(b, size, ow))
        if best is None or m < best[0]: best = (m, a, b)
    _, a, b = best
    s2 = min(size, int(size * maxw / best[0]))
    return [(a, s2), (b, s2)]

# ---------------------------------------------------------------- video: one shot
def ease_expr(p, kind):
    return {'linear': p, 'in': f'({p})*({p})', 'out': f'(1-(1-({p}))*(1-({p})))',
            'inout': f'(3*({p})*({p})-2*({p})*({p})*({p}))'}.get(kind or 'out', p)

def shot_filters(i, sh, inputs):
    """Append the shot's input(s) to `inputs` and return the filter chain text producing [v{i}] (n frames, 1080x1920)."""
    n = sh['n']; dur = n / FPS; sp = float(sh.get('speed', 1.0)); fl = []
    fr = dict(sh.get('frame') or {})
    src = sh.get('src')
    if sh.get('black') or not src:
        inputs += ['-f', 'lavfi', '-t', f'{dur + 0.2:.3f}', '-i', f'color=c={col(sh.get("color", "#05070f"))}:s={W}x{HH}:r={FPS}']
        sw, shh = W, HH
    elif src.lower().endswith(('.png', '.jpg', '.jpeg')):
        inputs += ['-loop', '1', '-framerate', str(FPS), '-t', f'{dur + 0.2:.3f}', '-i', src]
        sw, shh, _ = probe(src)
    else:
        sw, shh, sd = probe(src)
        span = dur * sp + 0.4
        t0 = max(0.0, float(sh.get('t0', 0.0)))
        if sh.get('loop'): inputs += ['-stream_loop', '-1']
        inputs += ['-ss', f'{t0:.3f}', '-t', f'{span:.3f}', '-i', src]
    idx = inputs.count('-i') - 1
    pre = f'[{idx}:v]setpts=(PTS-STARTPTS)/{sp:.4f},fps={FPS}' if sp != 1.0 else f'[{idx}:v]setpts=PTS-STARTPTS,fps={FPS}'
    mode = fr.get('mode') or ('fill' if abs(sw / max(1, shh) - W / HH) < 0.05 else 'bands')
    L = f's{i}'
    def flags(scale): return 'neighbor' if scale >= 1.9 else 'lanczos'
    if mode == 'fill':
        s = max(W / sw, HH / shh); nw, nh = int(round(sw * s)) // 2 * 2, int(round(shh * s)) // 2 * 2
        cxp = fr.get('cx', sw / 2) * s; cyp = fr.get('cy', shh / 2) * s
        x0 = int(max(0, min(nw - W, cxp - W / 2))); y0 = int(max(0, min(nh - HH, cyp - HH / 2)))
        sc = '' if (nw, nh) == (W, HH) else f',scale={max(nw, W)}:{max(nh, HH)}:flags={flags(s)},crop={W}:{HH}:{x0}:{y0}'
        fl.append(f'{pre}{sc}[{L}a]')
    elif mode == 'crop':
        w = float(fr.get('w', shh * W / HH)); cx = float(fr.get('cx', sw / 2))
        x0 = int(max(0, min(sw - w, cx - w / 2)))
        fl.append(f'{pre},crop={int(w)}:{shh}:{x0}:0,scale={W}:{HH}:flags={flags(HH / shh)}[{L}a]')
    elif mode == 'zoom':
        bx, by, bw, bh = [int(v) for v in fr['box']]
        s = max(W / bw, HH / bh)
        fl.append(f'{pre},crop={bw}:{bh}:{bx}:{by},scale={int(math.ceil(bw * s / 2) * 2)}:{int(math.ceil(bh * s / 2) * 2)}:flags={flags(s)},crop={W}:{HH}[{L}a]')
    elif mode == 'bands':
        z = float(fr.get('zoom', 1.0)); vw = int(round(sw / z)) // 2 * 2; cx = float(fr.get('cx', sw / 2))
        x0 = int(max(0, min(sw - vw, cx - vw / 2))); nh = int(round(shh * W / vw)) // 2 * 2
        y = float(fr.get('y', 860)); y0 = int(max(0, min(HH - nh, y - nh / 2)))
        bg = fr.get('bg', 'blur')
        tint = f',drawbox=x=0:y=0:w=iw:h=ih:color={col(fr["tint"], fr.get("tint_a", 0.28))}:t=fill' if fr.get('tint') else ''
        fl.append(f'{pre},split=2[{L}f][{L}g]')
        fl.append(f'[{L}f]crop={vw}:{shh}:{x0}:0,scale={W}:{nh}:flags={flags(W / vw)}[{L}fg]')
        dark = float(fr.get('bg_dark', 0.42))
        if bg == 'video' and fr.get('bgsrc'):
            bsrc = abspath(fr['bgsrc']); bw_, bh_, bd = probe(bsrc)
            inputs += ['-stream_loop', '-1', '-ss', f'{float(fr.get("bgoffset", 0)) % max(1, bd):.3f}', '-t', f'{dur + 0.4:.3f}', '-i', bsrc]
            bi = inputs.count('-i') - 1
            fl.append(f'[{L}g]nullsink')
            fl.append(f'[{bi}:v]setpts=PTS-STARTPTS,fps={FPS},scale={W}:{HH}:force_original_aspect_ratio=increase,crop={W}:{HH},'
                      f'lutyuv=y=val*{max(dark, 0.75):.2f}{tint}[{L}bg]')
        elif bg == 'color':
            fl.append(f'[{L}g]scale=8:8,drawbox=x=0:y=0:w=iw:h=ih:color={col(fr.get("bgcolor", "#05070f"))}:t=fill{tint},scale={W}:{HH}[{L}bg]')
        else:  # blur: the same frame zoomed to fill, blurred, darkened (cheap: done at 1/8 size)
            fl.append(f'[{L}g]scale=136:240:force_original_aspect_ratio=increase,crop=136:240,boxblur=5:2,lutyuv=y=val*{dark:.2f}{tint},'
                      f'scale={W}:{HH}:flags=bilinear[{L}bg]')
        line = f',drawbox=x=0:y={max(0, y0 - 5)}:w={W}:h={nh + 10}:color=#05070f:t=fill' if fr.get('edge', True) else ''
        fl.append(f'[{L}bg]setsar=1{line}[{L}bg2];[{L}bg2][{L}fg]overlay=0:{y0}:shortest=1[{L}a]')
    else:
        raise ValueError(f'shot {i}: unknown frame mode {mode}')
    chain = [f'[{L}a]tpad=stop_mode=clone:stop_duration={dur + 0.2:.3f},trim=end_frame={n},setpts=PTS-STARTPTS,setsar=1']
    # camera: push-in / punch / shake, all in ONE zoompan (per-frame expressions)
    push = sh.get('push'); punch = sh.get('punch'); shake = sh.get('shake'); zc = sh.get('zoom')
    if push or punch or shake or zc:
        N = max(1, n - 1); p = f'(on/{N})'
        z0, z1 = (push or [1.0, 1.0])[:2]
        ze = ease_expr(p, (push[2] if push and len(push) > 2 else 'out'))
        z = f'({z0}+({z1}-{z0})*{ze})' if push else f'{float(zc or 1.0)}'
        if punch:  # [t, factor]: from t on the picture is factor x closer (a hard punch-in on a hit)
            z = f'({z})*(1+({float(punch[1])}-1)*gte(on/{FPS},{float(punch[0])}))'
        dx = dy = '0'
        if shake:
            st, ln, px = float(shake[0]), float(shake[1]), float(shake[2])
            env = f'(between(on/{FPS},{st},{st + ln})*(1-(on/{FPS}-{st})/{ln}))'
            z = f'max({z},1+{2.3 * px / W:.4f}*{env}+0.0001)'
            dx = f'{px}*{env}*sin(on*2.9)'; dy = f'{px}*{env}*cos(on*2.3)'
        fx = float(fr.get('focus_x', 0.5)); fy = float(fr.get('focus_y', 0.5))
        chain.append(f"zoompan=z='{z}':x='(iw-iw/zoom)*{fx}+{dx}':y='(ih-ih/zoom)*{fy}+{dy}':d=1:s={W}x{HH}:fps={FPS}")
    flashes = sh.get('flash') or []
    if flashes and not isinstance(flashes[0], (list, tuple)): flashes = [flashes]
    for f in flashes:
        ft = float(f[0]); fln = float(f[1]) if len(f) > 1 else 0.1; fcol = f[2] if len(f) > 2 else '#ffffff'
        for k, a in enumerate((0.85, 0.55, 0.25)):
            a0 = ft + fln * k / 3; a1 = ft + fln * (k + 1) / 3 - 0.001
            chain.append(f"drawbox=x=0:y=0:w=iw:h=ih:color={col(fcol, a)}:t=fill:enable='between(t,{a0:.3f},{a1:.3f})'")
    if sh.get('dim'):
        chain.append(f'lutyuv=y=val*{1 - float(sh["dim"]):.2f}')
    chain.append('format=yuv420p')
    fl.append(','.join(chain) + f'[v{i}]')
    return ';'.join(fl)

# ---------------------------------------------------------------- texts
def drawtext(tf, size, color, outline, cx, cy, t0, t1, slam=False, expansion='none', box=None, slam_k=0.6, width=None):
    ow = max(6, int(size) // 12)
    if slam and width:  # the slam starts big: keep its first frame inside the picture (x 20..1060 around cx)
        slam_k = max(0.0, min(slam_k, (2 * min(cx - 20, W - 20 - cx)) / max(1.0, width) - 1))
    fs = f'{int(size)}' if not slam else f'{int(size)}*(1+{slam_k}*pow(clip(1-(t-{t0:.3f})/0.18,0,1),2))'  # clip: drawtext evaluates this even outside enable
    bx = f':box=1:boxcolor={col(box)}:boxborderw={int(size * 0.18)}' if box else ''
    return (f"drawtext=fontfile='{FONT}':textfile='{tf}':expansion={expansion}:fontsize='{fs}':fontcolor={col(color)}"
            f":borderw={ow}:bordercolor={col(outline)}{bx}:x='{cx}-text_w/2':y='{cy}-text_h/2':enable='between(t,{t0:.3f},{t1:.3f})'")

def count_segments(lo, hi, a, d):
    """Times where the eased count crosses 1e3, 1e6, 1e9: drawtext needs a different template per digit-group count."""
    cuts = []
    for X in (1e3, 1e6, 1e9):
        if lo < X <= hi:
            q = 1 - (X - lo) / (hi - lo); p = 1 - q ** (1 / 3); cuts.append((a + p * d, X))
    return cuts

def num_template(groups, V, prefix, suffix):
    if groups == 1: body = f'%{{eif:floor({V}):d}}'
    else:
        parts = [f'%{{eif:floor(({V})/1e{3 * (groups - 1)}):d}}']
        for g in range(groups - 2, -1, -1):
            parts.append(f'%{{eif:mod(floor(({V})/1e{3 * g}),1000):d:3}}')
        body = ','.join(parts)
    return prefix.replace('%', '%%') + body + suffix.replace('%', '%%')

# ---------------------------------------------------------------- comment card (owner 249)
# comment card (his 249: "make sure the "comment" thing looks good"): a reply-to-comment sticker, drawn with PIL at 2x then downsampled
FB = ROOT + '/tools/trailer/fonts/Inter-Bold.otf'; FS = ROOT + '/tools/trailer/fonts/Inter-SemiBold.otf'
AV = [(255, 94, 87), (255, 184, 0), (61, 139, 255), (25, 211, 197), (180, 85, 255), (124, 240, 122)]
def comment_png(user, text, out, title=None, width=880):
    k = 2; W = width * k
    fu = ImageFont.truetype(FS, 34 * k); ft = ImageFont.truetype(FB, 54 * k); fh = ImageFont.truetype(FB, 38 * k)
    # wrap the comment to the bubble width
    words = text.split(); lines = []; cur = ''
    maxw = W - (60 + 96 + 30) * k
    for w in words:
        t = (cur + ' ' + w).strip()
        if ft.getlength(t) <= maxw: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    lh = 64 * k; pad = 34 * k
    bh = pad + 44 * k + len(lines) * lh + pad - 6 * k
    th = (64 * k + 22 * k) if title else 0
    im = Image.new('RGBA', (W + 40 * k, th + bh + 40 * k), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x0 = 20 * k; y0 = 20 * k
    if title:   # the series title as a dark pill above the bubble
        tw = fh.getlength(title) + 56 * k
        tx = x0 + (W - tw) / 2
        d.rounded_rectangle((tx, y0, tx + tw, y0 + 64 * k), radius=32 * k, fill=(10, 14, 30, 235))
        d.text((tx + 28 * k, y0 + 32 * k), title, font=fh, fill=(255, 210, 60, 255), anchor='lm')
        y0 += th
    # shadow, then the white bubble with a small tail
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh)
    ds.rounded_rectangle((x0 + 6 * k, y0 + 10 * k, x0 + W + 6 * k, y0 + bh + 10 * k), radius=36 * k, fill=(0, 0, 0, 90))
    from PIL import ImageFilter
    sh = sh.filter(ImageFilter.GaussianBlur(10 * k)); im = Image.alpha_composite(sh, im); d = ImageDraw.Draw(im)
    d.rounded_rectangle((x0, y0, x0 + W, y0 + bh), radius=36 * k, fill=(255, 255, 255, 255))
    d.polygon([(x0 + 70 * k, y0 + bh - 2), (x0 + 110 * k, y0 + bh - 2), (x0 + 66 * k, y0 + bh + 30 * k)], fill=(255, 255, 255, 255))
    # avatar: a coloured circle with the first letter
    c = AV[sum(map(ord, user)) % len(AV)]; ax = x0 + 30 * k; ay = y0 + pad
    d.ellipse((ax, ay, ax + 96 * k, ay + 96 * k), fill=c + (255,))
    letter = (user.lstrip('@')[:1] or '?').upper()
    d.text((ax + 48 * k, ay + 50 * k), letter, font=ImageFont.truetype(FB, 52 * k), fill=(255, 255, 255, 255), anchor='mm')
    tx = ax + 96 * k + 30 * k
    d.text((tx, y0 + pad), 'Reply to ' + user + "'s comment", font=fu, fill=(130, 130, 140, 255), anchor='lt')
    for i, ln in enumerate(lines):
        d.text((tx, y0 + pad + 46 * k + i * lh), ln, font=ft, fill=(18, 18, 24, 255), anchor='lt')
    im = im.resize((im.width // k, im.height // k), Image.LANCZOS)
    im.save(out); return im.size

# ---------------------------------------------------------------- speech check (owner 219: every word must be heard)
NUMWORDS = set('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen '
               'nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion'.split())
def _norm(w): return re.sub(r"[^a-z0-9']", '', w.lower())
def stt_check(wav, lines, work):
    """ElevenLabs speech-to-text on the final mix; per line: share of its words heard and whether its LAST word was heard."""
    if not lines: return None
    mp3 = os.path.join(work, 'stt.mp3')
    run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ac', '1', '-b:a', '96k', mp3])
    r = run(['curl', '-sS', '-X', 'POST', 'https://api.elevenlabs.io/v1/speech-to-text', '-H', 'xi-api-key: dummy',
             '-F', 'model_id=scribe_v1', '-F', f'file=@{mp3}', '--max-time', '120'])
    try:
        js = json.loads(r.stdout); words = [w for w in js.get('words', []) if w.get('type') == 'word']
    except Exception:
        return {'error': r.stdout[:200]}
    heard = [(_norm(w['text']), float(w.get('start', 0)), float(w.get('end', 0))) for w in words]
    out = {'said': js.get('text', ''), 'lines': [], 'missing_last': []}
    for j, ln in enumerate(lines):
        exp = [_norm(w) for w in re.sub(r'\[[^\]]*\]', '', ln['text']).split()]; exp = [e for e in exp if e]
        near = [h for h in heard if h[1] >= ln['T0'] - 0.6 and h[2] <= ln['T1'] + 0.8]
        hs = {h[0] for h in near}; hasnum = any(re.search(r'\d', h[0]) for h in near)
        ok = [bool(e in hs or (e in NUMWORDS and hasnum) or (re.search(r'\d', e) and any(c in NUMWORDS for c in hs))) for e in exp]
        last_ok = ok[-1] if ok else True
        out['lines'].append({'i': j, 'heard': ' '.join(h[0] for h in near), 'coverage': round(sum(ok) / max(1, len(ok)), 2), 'last_word_heard': last_ok})
        if not last_ok: out['missing_last'].append(j)
    return out

MUSIC_DIR = ROOT + '/tools/trailer/music'
def music_bed(R, mu, lines, numinfo, ctx, body, T0o, total, work, warns):
    """recipe "music": {"track": "<library.json id>", "gain_db": -14, "start": 0.0, "duck": 8, "gap": 0.3}. Returns the bed's mix plan
    (music/README.md MIX RULE): the track looped with 0.3 s crossfades from `start`, levelled to -16 LUFS + gain_db, ducked under every
    spoken line, silent `gap` s (0.2-0.4) before the biggest hit (recipe "hit_at", else the end of the last count-up), faded out 0.5 s into the outro."""
    lib = {t['id']: t for t in json.load(open(os.path.join(MUSIC_DIR, 'library.json')))}
    t = lib.get(mu['track']) or next((v for k, v in lib.items() if k.split('-', 1)[-1] == mu['track'] or k.startswith(mu['track'])), None)
    if not t: warns.append(f'music track {mu["track"]!r} not in music/library.json'); return None
    src = os.path.join(MUSIC_DIR, t['file']); L = float(t['length']); X = 0.3
    start = float(mu.get('start', 0.0)) % max(1.0, L - X)
    end = (T0o + 0.5) if T0o < total else body           # the bed stops 0.5 s into the outro
    need = start + end + 0.5; n = 1
    while L + (n - 1) * (L - X) < need: n += 1
    loop = os.path.join(work, 'bed.wav')
    if n == 1:
        run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'atrim=start={start:.3f},asetpts=N/SR/TB', '-ar', '44100', '-ac', '2', loop], check=True)
    else:
        ins = sum([['-i', src] for _ in range(n)], []); ch = '[0:a]'; fl = []
        for i in range(1, n):
            fl.append(f'{ch}[{i}:a]acrossfade=d={X}:c1=tri:c2=tri[x{i}]'); ch = f'[x{i}]'
        fl.append(f'{ch}atrim=start={start:.3f},asetpts=N/SR/TB[out]')
        run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fl), '-map', '[out]', '-ar', '44100', '-ac', '2', loop], check=True)
    gain = (-16.0 - float(t.get('loudness_lufs', -16.0))) + float(mu.get('gain_db', -14))
    hit = None
    if R.get('hit_at') is not None: hit = tref(R['hit_at'], ctx)
    elif numinfo: hit = max(n_['from'] + float(n_['count']) for n_ in numinfo)
    gap = min(0.4, max(0.2, float(mu.get('gap', 0.3))))
    expr = ''
    if hit is not None and hit > gap + 0.1:
        a, b = hit - gap, hit   # 40 ms ramp down to silence at hit - gap, back up over 60 ms at the hit
        expr = f"volume='clip(1-(t-{a:.3f})/0.04,0,1)+clip((t-{b:.3f})/0.06,0,1)':eval=frame,"
    elif hit is not None: warns.append(f'music: hit at {hit:.2f}s is too early for a {gap}s silence')
    return {'track': t['id'], 'file': loop, 'gain': round(gain, 2), 'start': start, 'end': round(end, 3), 'fade_at': round(end - 0.5, 3),
            'hit_at': None if hit is None else round(hit, 3), 'gap': gap, 'gap_expr': expr, 'loops': n,
            'threshold': mu.get('threshold', 0.02), 'ratio': mu.get('duck', 8)}

def recipe_hash(R):
    import hashlib
    return hashlib.sha1(json.dumps({k: v for k, v in R.items() if k != 'stt'}, sort_keys=True).encode()).hexdigest()[:12]

# ---------------------------------------------------------------- main render
def render(recipe_path, out_dir=None, keep=False, do_qc=True, crf=21, preset='veryfast', quiet=False):
    t_start = time.time()
    R = json.load(open(recipe_path))
    if 'recipe' in R and 'shots' not in R: R = R['recipe']   # a render output (<id>.json) is re-renderable: it holds its recipe
    rid = R['id']
    if out_dir is None:  # layout: <batch>/recipes/<id>.json -> outputs in <batch>/
        rd = os.path.dirname(os.path.abspath(recipe_path)); out_dir = os.path.dirname(rd) if os.path.basename(rd) == 'recipes' else rd
    os.makedirs(out_dir, exist_ok=True)
    work = os.path.join(H, 'work', rid); shutil.rmtree(work, ignore_errors=True); os.makedirs(work)
    cat = load_catalog(); warns = []
    # 0b. (owner 253) PICTURES WAIT FOR WORDS. A line with "shot": i is pinned to shot i: it starts "lead" s after the shot begins
    #     (default 0.12), and shot i lasts at least the real spoken length of every line pinned to it + "shot_tail" (0.35 s).
    #     This ends the drift where the voice talks about the previous thing while the next one is on screen (f5-02, f9 bosses).
    if any('shot' in l for l in R.get('lines', [])):
        _kv = bool(R.get('keep_voice')); _v = R.get('voice', 'jessica') if _kv else 'jessica'
        _vs = R.get('voice_style', 'ends')
        if _vs == 'flat' and not _kv: _vs = 'ends'
        _m = 'eleven_v3' if _vs == 'ends' else ('eleven_multilingual_v2' if _vs == 'flat' else R.get('model', 'eleven_v3'))
        _nl = len(R['lines']); _need = {}
        for j, l0 in enumerate(R['lines']):
            if 'shot' not in l0: continue
            t = l0['text']
            if not _kv: t = re.sub(r'\[(deadpan|flat|monotone|bored|whispers?)\]\s*', '', t, flags=re.I)
            if _vs == 'ends' and not t.lstrip().startswith('['):
                tag = R.get('start_tag', '[excited]') if j == 0 else (R.get('end_tag', '[excited]') if j == _nl - 1 else R.get('mid_tag', ''))
                if tag: t = f'{tag} {t}'
            tempo = float(l0.get('tempo', R.get('tempo', 1.0)))
            if not _kv: tempo = max(tempo, 1.18)
            _w, d = VOICE.get(t, _v, _m, l0.get('settings', R.get('voice_settings')), tempo)
            i = int(l0['shot']); lead = float(l0.get('lead', 0.12 if i not in _need else 0.08))
            _need.setdefault(i, []).append((j, lead, d))
        for i, lst in _need.items():
            if i >= len(R['shots']): raise SystemExit(f'line pinned to shot {i}, but the recipe has {len(R["shots"])} shots')
            total = sum(lead + d for _, lead, d in lst) + float(R.get('shot_tail', 0.35))
            sh = R['shots'][i]
            if float(sh.get('dur', 1)) < total - 0.01:
                warns.append(f'shot {i} lengthened {float(sh.get("dur", 1)):.2f} -> {total:.2f} s so its words fit on it (owner 253)'); sh['dur'] = round(total, 3)
            for k, (j, lead, d) in enumerate(lst):
                if k == 0: R['lines'][j]['at'] = f's{i}+{lead:.2f}'
                else: R['lines'][j]['at'] = f's{i}+{sum(l_ + d_ for _, l_, d_ in lst[:k]) + lead:.2f}'
    # 1. shots
    shots = []; T = 0.0
    for i, s0 in enumerate(R['shots']):
        sh = dict(s0)
        if sh.get('clip'):
            c = cat.get(sh['clip'])
            if not c: raise SystemExit(f'shot {i}: clip {sh["clip"]!r} is not in clips.json')
            if c.get('rejected'): raise SystemExit(f'shot {i}: clip {sh["clip"]!r} is REJECTED by the owner (clips.json "rejected": true); pick another')
            sh.setdefault('src', abspath(c['file']))
            if 't0' not in sh: sh['t0'] = float(c['t0']) + float(sh.get('off', 0.0))
            if 'frame' not in sh and c.get('frame'): sh['frame'] = c['frame']
            room = float(c['t1']) - sh['t0']; sh['_room'] = room   # the moment's end (6b keeps a lengthened shot inside it)
            if not sh.get('black') and sh.get('dur', 1) * float(sh.get('speed', 1)) > room + 0.05:
                warns.append(f'shot {i}: {sh["dur"]}s x speed {sh.get("speed", 1)} runs past the end of moment {c["id"]} ({room:.2f}s left)')
        elif sh.get('src'): sh['src'] = abspath(sh['src'])
        if sh.get('frame') and sh['frame'].get('bgsrc'): sh['frame'] = dict(sh['frame'], bgsrc=abspath(sh['frame']['bgsrc']))
        sh['n'] = max(1, int(round(float(sh['dur']) * FPS)))
        sh['T0'] = T; T += sh['n'] / FPS; sh['T1'] = T
        shots.append(sh)
    body = T
    ctx = {'shots': shots, 'lines': [], 'body': body}
    # owner 220: every video LOOKS LIKE THE GAME: at least one real-gameplay clip (fight page, chest reveal, fishing page)
    real = [i for i, s0 in enumerate(R['shots']) if s0.get('clip') and cat.get(s0['clip'], {}).get('real')]
    if not real and not R.get('allow_no_real'):
        raise SystemExit(f'{rid}: no real-gameplay clip (owner 220). Use at least one clip with "real": true in clips.json '
                         '(cal-*, myth-*, gold-*, rv-*, gp*-*, fish-*, rods-*, f2m-*, f2r-*), or set "allow_no_real": true for a deliberate test.')
    # 2. voice lines
    # owner 234 (2026-12-16 23:3x UTC): "use JESSICA for the voices from now on": every line is Jessica unless the recipe
    # sets "keep_voice": true for a deliberate exception.
    OWNER_VOICE = 'jessica'
    dv = R.get('voice', OWNER_VOICE); dm = R.get('model', 'eleven_v3'); dset = R.get('voice_settings')
    if not R.get('keep_voice'):
        if dv != OWNER_VOICE: warns.append(f'voice {dv} replaced by {OWNER_VOICE} (owner 234)')
        dv = OWNER_VOICE
        for l0 in R.get('lines', []): l0.pop('voice', None)
    vstyle = R.get('voice_style', 'ends')   # knob (owner 219): as_written | flat | ends
    if not R.get('keep_voice'):
        # owner 235: "the deadpan was honestly boring": no flat delivery and no deadpan tags; Jessica excited
        if vstyle == 'flat': vstyle = 'ends'
        for l0 in R.get('lines', []):
            l0['text'] = re.sub(r'\[(deadpan|flat|monotone|bored|whispers?)\]\s*', '', l0['text'], flags=re.I)
    if vstyle == 'flat': dm = 'eleven_multilingual_v2'
    # owner 242: "fast paced voice": every line at least FAST_TEMPO (atempo keeps the pitch), unless keep_voice
    FAST_TEMPO = 1.18
    if not R.get('keep_voice'):
        for l0 in R.get('lines', []):
            l0['tempo'] = max(float(l0.get('tempo', R.get('tempo', 1.0))), FAST_TEMPO)
    lines = []; prev_end = 0.0; nl = len(R.get('lines', []))
    for j, l0 in enumerate(R.get('lines', [])):
        ln = dict(l0)
        if vstyle == 'flat': ln['model'] = 'eleven_multilingual_v2'
        elif vstyle == 'ends':  # energy at the START and the END, deadpan in the middle (v3 tags)
            ln['model'] = 'eleven_v3'
            if not ln['text'].lstrip().startswith('['):
                tag = R.get('start_tag', '[excited]') if j == 0 else (R.get('end_tag', '[excited]') if j == nl - 1 else R.get('mid_tag', ''))
                if tag: ln['text'] = f'{tag} {ln["text"]}'
        wav, d = VOICE.get(ln['text'], ln.get('voice', dv), ln.get('model', dm), ln.get('settings', dset), ln.get('tempo', R.get('tempo', 1.0)))
        if ln.get('max_dur') and d > float(ln['max_dur']):
            tmp = min(1.45, d / float(ln['max_dur']) * float(ln.get('tempo', R.get('tempo', 1.0))))
            wav, d = VOICE.get(ln['text'], ln.get('voice', dv), ln.get('model', dm), ln.get('settings', dset), tmp)
        ln['wav'] = wav; ln['dur'] = d
        ln['_tempo'] = float(ln.get('tempo', R.get('tempo', 1.0)))
        ln['T0'] = tref(ln['at'], ctx) if ln.get('at') is not None else prev_end + float(ln.get('gap', 0.15))
        if j and ln['T0'] < prev_end + 0.08:  # first try speeding the previous line up (max 1.35x), then push this one
            pv = lines[-1]; room = ln['T0'] - 0.08 - pv['T0']
            if room > 0 and pv['dur'] / room <= 1.35:
                k_ = pv['dur'] / room; pv['_tempo'] *= k_
                pv['wav'], pv['dur'] = VOICE.get(pv['text'], pv.get('voice', dv), pv.get('model', dm), pv.get('settings', dset), pv['_tempo'])
                pv['T1'] = pv['T0'] + pv['dur']; prev_end = pv['T1']
                warns.append(f'line {j - 1} sped up x{k_:.2f} (tempo {pv["_tempo"]:.2f}) so line {j} starts on time')
            warns.append(f'line {j} pushed {prev_end + 0.08 - ln["T0"]:.2f}s later: it started while line {j - 1} was still speaking (shorten line {j - 1} or move line {j})')
            ln['T0'] = prev_end + 0.08
        ln['T1'] = ln['T0'] + d; prev_end = ln['T1']
        if ln['T1'] > body + 0.05: warns.append(f'line {j} ends at {ln["T1"]:.2f}s, after the body ({body:.2f}s): it runs into the outro')
        ctx['lines'].append(ln); lines.append(ln)
    # owner 219: never cut a spoken line. The last word must end >= 0.25 s before the outro starts: lengthen the last shot.
    if lines:
        need = max(l['T1'] for l in lines) + float(R.get('line_tail', 0.3)) + 0.1 - body
        if need > 0:
            sh = shots[-1]; add = int(math.ceil(need * FPS)); sh['n'] += add; sh['T1'] += add / FPS; sh['dur'] = sh['n'] / FPS
            body = sh['T1']; ctx['body'] = body
            warns.append(f'last shot lengthened by {add / FPS:.2f}s so the last line ends before the outro (owner 219)')
            warns[:] = [w_ for w_ in warns if 'runs into the outro' not in w_]
    # 3. captions (explicit + automatic from the lines)
    style = dict(STYLES.get(R.get('caption_style', 'classic'), STYLES['classic']))
    caps = []
    auto = R.get('auto_captions', True)
    for j, ln in enumerate(lines):
        c = ln.get('caption', 'auto' if auto else None)
        if not c: continue
        if c == 'auto':
            words = re.sub(r'\[[^\]]*\]', '', ln['text']).replace('...', '… ').split()
            chunks, cur = [], []
            for w_ in words:
                cur.append(w_)
                if len(cur) >= int(R.get('caption_words', 4)) or len(' '.join(cur)) >= int(R.get('caption_chars', 14)) or re.search(r'[.!?,…:]$', w_):
                    chunks.append(cur); cur = []
            if cur: chunks.append(cur)
            if len(chunks) > 1 and len(chunks[-1]) == 1 and len(' '.join(chunks[-2] + chunks[-1])) <= 16:
                tail_ = chunks.pop(); chunks[-1] = chunks[-1] + tail_
            tot = sum(len(' '.join(ch)) for ch in chunks) or 1; t = ln['T0']
            for k, ch in enumerate(chunks):
                d = ln['dur'] * len(' '.join(ch)) / tot
                txt = ' '.join(ch).upper().replace('…', '...').rstrip(',')
                end = t + d if k < len(chunks) - 1 else ln['T1'] + float(R.get('caption_tail', 0.3))
                caps.append(dict(style, text=txt, T0=t, T1=end, slam=ln.get('slam', k == 0 and R.get('caption_slam', True)), **ln.get('caption_opts', {})))
                t += d
        else:
            caps.append(dict(style, text=str(c), T0=ln['T0'], T1=ln['T1'] + float(R.get('caption_tail', 0.3)), slam=ln.get('slam', True), **ln.get('caption_opts', {})))
    for c0 in R.get('captions', []):
        c = dict(style); c.update(c0)
        c['T0'] = tref(c0.get('at', 0), ctx); c['T1'] = tref(c0['to'], ctx) if c0.get('to') is not None else c['T0'] + float(c0.get('dur', 1.2))
        caps.append(c)
    # 3b. (Opus 5.5, 2026-12-16 23:3x, first c3 look) never two captions on screen in the same place:
    #     (i) a caption in the same band ends when the next one starts (the 0.3 s caption_tail made "OPEN IT. COMMON." sit under "OPEN IT.");
    #     (ii) captions shown at the same time whose boxes would touch are stacked: the later one moves down.
    def _ext(c):
        size = int(c.get('size', 120)); parts = fit(str(c['text']), size); s0 = parts[0][1]
        h = font(s0).getbbox('HQ')[3] - font(s0).getbbox('HQ')[1]
        pad = int(s0 * 0.18) if c.get('box') else max(6, s0 // 12)
        pitch = h + 2 * pad + 8
        n = len(parts); cy = int(c.get('y', 1410))
        # the block is kept inside the safe zone AS A WHOLE (clamping each line separately squashed a 2-line title at y 230 into itself)
        top = cy - (n * pitch) / 2; bot = cy + (n * pitch) / 2
        if top < SAFE_Y0: bot += SAFE_Y0 - top; top = SAFE_Y0
        if bot > SAFE_Y1: top -= bot - SAFE_Y1; bot = SAFE_Y1
        return top, bot, pitch
    caps.sort(key=lambda c: c['T0'])
    for i, a in enumerate(caps):
        a0, a1, _ = _ext(a)
        for b in caps[i + 1:]:
            if b['T0'] >= a['T1']: break
            b0, b1, _ = _ext(b)
            if b0 < a1 and a0 < b1 and b['T0'] - a['T0'] > 0.05:
                a['T1'] = b['T0'] - 0.001; break
    for i, b in enumerate(caps):
        for a in caps[:i]:
            if a['T1'] <= b['T0'] or b['T1'] <= a['T0']: continue
            a0, a1, _ = _ext(a); b0, b1, _ = _ext(b)
            if b0 < a1 and a0 < b1:
                b['y'] = int(b.get('y', 1410) + (a1 - b0) + 4)
                warns.append(f'caption "{b["text"]}" moved down to y {b["y"]} so it does not cover "{a["text"]}"')
    # 4. build texts as drawtext filters (on the body timeline)
    dts = []; tn = 0
    def tfile(s):
        nonlocal tn
        tn += 1; p = os.path.join(work, f'tx{tn}.txt'); open(p, 'w').write(s); return p
    capinfo = []
    for c in caps:
        t0 = max(0.0, c['T0']); t1 = min(body, c['T1'])
        if t1 <= t0: continue
        cy = int(c.get('y', 1410)); size = int(c.get('size', 120)); cx = int(c.get('x', CX))
        parts = fit(str(c['text']), size)
        top_, _, lh = _ext(c)  # line pitch includes the box padding, so line 2's box never covers line 1 (c3 title bug)
        ys = [int(top_ + lh * (k + 0.5)) for k in range(len(parts))]
        for (txt, s), yy in zip(parts, ys):
            dts.append(drawtext(tfile(txt), s, c.get('color', '#E8FFF9'), c.get('outline', '#05070f'), cx, yy, t0, t1,
                                c.get('slam', False), box=c.get('box'), width=text_w(txt, s, max(6, s // 12))))
        capinfo.append({'text': c['text'], 'from': round(t0, 2), 'to': round(t1, 2), 'size': parts[0][1], 'y': cy, 'lines': len(parts)})
    numinfo = []
    for nm in R.get('numbers', []):
        lo, hi = float(nm.get('from', 1)), float(nm['to_value'] if 'to_value' in nm else nm['value'])
        a = tref(nm.get('at', 0), ctx); d = float(nm.get('dur', 0.8)); end = tref(nm['to'], ctx) if nm.get('to') is not None else a + d + float(nm.get('hold', 1.0))
        end = min(end, body)
        prefix, suffix = nm.get('prefix', 'x'), nm.get('suffix', '')
        final = prefix + format(int(round(hi)), ',') + suffix
        size = int(nm.get('size', 170)); maxw = SAFE_X1 - SAFE_X0
        ow = max(6, size // 12)
        if text_w(final, size, ow) > maxw: size = int(size * maxw / text_w(final, size, ow))
        cy = int(nm.get('y', 420)); cy = max(SAFE_Y0 + size // 2, min(SAFE_Y1 - size // 2, cy)); cx = int(nm.get('x', CX))
        color = nm.get('color', 'gold'); outline = nm.get('outline', '#05070f')
        p = f'clip((t-{a:.3f})/{d:.3f},0,1)'
        V = f'({lo}+({hi - lo})*(1-pow(1-{p},3)))' if nm.get('ease', 'out') == 'out' else f'({lo}+({hi - lo})*{p})'
        cuts = count_segments(lo, hi, a, d) if d > 0 else []
        bounds = [a] + [c_[0] for c_ in cuts] + [a + d]
        g0 = len(format(int(max(1, lo)), ',').split(','))
        for k in range(len(bounds) - 1):
            if bounds[k + 1] - bounds[k] < 1e-4: continue
            tpl = num_template(g0 + k, V, prefix, suffix)
            dts.append(drawtext(tfile(tpl), size, color, outline, cx, cy, bounds[k], bounds[k + 1] - 0.0005,
                                slam=(k == 0 and nm.get('slam', True)), expansion='normal', width=text_w(final, size, ow)))
        dts.append(drawtext(tfile(final), size, color, outline, cx, cy, a + d, end, slam=bool(nm.get('land_slam', True)), slam_k=0.35, width=text_w(final, size, ow)))
        if nm.get('label'):
            ls = int(nm.get('label_size', 80))
            dts.append(drawtext(tfile(nm['label']), fit(nm['label'], ls)[0][1], nm.get('label_color', 'foam'), outline, cx,
                                cy + (size // 2 + ls // 2 + 10) * (1 if nm.get('label_below', True) else -1), a, end))
        numinfo.append({'value': final, 'from': round(a, 2), 'count': d, 'to': round(end, 2), 'y': cy, 'size': size})
    for c_ in capinfo:
        for n_ in numinfo:
            if c_['from'] < n_['to'] and n_['from'] < c_['to'] and abs(c_['y'] - n_['y']) < (c_['size'] + n_['size']) * 0.55 * (1 + (c_['lines'] > 1)):
                warns.append(f'caption "{c_["text"]}" (y {c_["y"]}) overlaps number {n_["value"]} (y {n_["y"]}) at {max(c_["from"], n_["from"]):.2f}s: move one')
    # 5. outro
    oc = R.get('outro', {'logo': 'L2', 'vo': 'jessica'})
    if isinstance(oc, str): oc = {'logo': oc}
    outro = None
    if oc:
        logo = oc.get('logo', 'L2'); vo = oc.get('vo', 'jessica')
        if vo not in (None, 'none') and not R.get('keep_voice'): vo = 'jessica'   # owner 234; whisper was banned in 212
        outro = {'file': f'{OUTRO_DIR}/outro-{logo}.mp4', 'vo': None if vo in (None, 'none') else f'{OUTRO_DIR}/vo-{vo}.wav'}
        outro['dur'] = probe(outro['file'])[2]
    X = 0.1
    T0o = body - X if outro else body
    total = T0o + outro['dur'] if outro else body
    # 6. audio: mix -> two-pass loudnorm
    ains, aflt, labels = [], [], []
    def addin(path, delay, gain_db=0.0, extra=''):
        k = len(labels); ains.extend(['-i', path]); ms = max(0, int(round(delay * 1000)))
        aflt.append(f'[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo{extra},volume={gain_db:.1f}dB,adelay={ms}|{ms}[a{k}]')
        labels.append(f'[a{k}]')
    for ln in lines: addin(ln['wav'], ln['T0'], float(ln.get('gain', 0.0)) + float(R.get('voice_gain', 2.0)))
    sfxinfo = []
    for s in R.get('sfx', []):
        nm = s['name']; path = abspath(s['file']) if s.get('file') else f'{SFX_DIR}/{nm}.mp3'
        if not os.path.exists(path): warns.append(f'sfx {nm} not found'); continue
        t = tref(s.get('at', 0), ctx)
        if t >= body: continue
        addin(path, t, float(s.get('gain', SFX_GAIN.get(nm, -10))))
        sfxinfo.append({'name': nm, 'at': round(t, 2)})
    mu = R.get('music'); musinfo = None
    if not mu:  # owner 242: "background music always": pick an upbeat bed from the id, so a family gets a mix of beds
        beds = ['01-hype-trap', '03-pirate-fiddle', '09-chiptune-adventure', '12-tycoon-bouncy', '02-shanty-stomp', '14-playful-whistle', '15-raid-war-drums', '04-funny-pizzicato']
        import zlib
        mu = {'track': beds[zlib.crc32(rid.encode()) % len(beds)], 'gain_db': -14}
        warns.append(f'no music in the recipe: added {mu["track"]} (owner 242: music always)')
    if mu and isinstance(mu, dict) and mu.get('track'):
        musinfo = music_bed(R, mu, lines, numinfo, ctx, body, T0o, total, work, warns)
        mu = None
    if mu:
        if isinstance(mu, str): mu = {'name': mu}
        mp = abspath(mu['file']) if mu.get('file') else (os.path.join(H, 'beds', mu['name'] + '.wav') if os.path.exists(os.path.join(H, 'beds', mu['name'] + '.wav')) else f'{SFX_DIR}/{mu["name"]}.mp3')
        if os.path.exists(mp):
            k = len(labels); ains.extend(['-stream_loop', '-1', '-i', mp])
            fo = max(0.0, body - 0.4)
            aflt.append(f'[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:{body:.3f},volume={float(mu.get("gain", -14)):.1f}dB,'
                        f'afade=t=out:st={fo:.3f}:d=0.4[a{k}]'); labels.append(f'[a{k}]')
        else: warns.append(f'music {mu} not found')
    if outro:
        addin(f'{OUTRO_DIR}/sting.wav', T0o + 0.1, 20 * math.log10(0.55))
        if outro['vo']: addin(outro['vo'], T0o + 0.2, 20 * math.log10(1.3))
    if musinfo and musinfo.get('file'):
        # the bed: looped (0.3 s crossfades), levelled, ducked under the voice (sidechain keyed by the lines only), a hole before the hit, out 0.5 s into the outro
        k = len(labels); ains.extend(['-i', musinfo['file']]); nl_ = len(lines)
        aflt.append(f'[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:{musinfo["end"]:.3f},asetpts=N/SR/TB,'
                    f'volume={musinfo["gain"]:.2f}dB,{musinfo["gap_expr"]}afade=t=out:st={musinfo["fade_at"]:.3f}:d=0.5[bed]')
        if nl_:
            vl = labels[:nl_]
            aflt.append(f'{"".join(vl)}amix=inputs={nl_}:normalize=0:duration=longest,apad,atrim=0:{total:.3f},asplit=2[vbus][vkey]')
            aflt.append(f'[bed]apad,atrim=0:{total:.3f}[bedp];[bedp][vkey]sidechaincompress=threshold={musinfo["threshold"]}:ratio={musinfo["ratio"]}'
                        f':attack=20:release=300[bedd]')
            labels[:] = ['[vbus]'] + labels[nl_:] + ['[bedd]']
        else:
            labels.append('[bed]')
    pre = os.path.join(work, 'pre.wav'); fin = os.path.join(work, 'mix.wav')
    if labels:
        aflt.append(f'{"".join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,apad,atrim=0:{total:.3f}[mix]')
        r = run(['ffmpeg', '-v', 'error', '-y'] + ains + ['-filter_complex', ';'.join(aflt), '-map', '[mix]', '-ar', '44100', pre])
        if r.returncode: raise RuntimeError('audio mix failed: ' + r.stderr[-1500:])
        r = run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json', '-f', 'null', '-'])
        m = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S).group(0))
        lnf = (f'loudnorm=I=-15:TP=-2.0:LRA=11:measured_I={m["input_i"]}:measured_TP={m["input_tp"]}:measured_LRA={m["input_lra"]}'
               f':measured_thresh={m["input_thresh"]}:offset={m["target_offset"]}:linear=true,alimiter=limit=0.79:level=false')
        run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', lnf, '-ar', '44100', fin], check=True)
    else:
        run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-t', f'{total:.3f}', '-i', 'anullsrc=r=44100:cl=stereo', fin], check=True)
    t_audio = time.time() - t_start
    # 6b. (Opus 5.5, 2026-12-17) a shot longer than what is left of its FILM froze on the last frame (qc FAIL "frozen", sk-05/sk-07):
    #     slow it down to fit instead (down to 0.35x); a shot that still cannot fit gets a warning
    _durs = {}
    for i, sh in enumerate(shots):
        src = sh.get('src')
        if not src or sh.get('black') or not str(src).lower().endswith(('.mp4', '.mov', '.webm', '.mkv')): continue
        if src not in _durs:
            pr = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src])
            try: _durs[src] = float(pr.stdout.strip())
            except Exception: _durs[src] = None
        fd = _durs[src]
        if not fd: continue
        left = fd - float(sh.get('t0', 0)) - 0.05
        if sh.get('_room') is not None and not sh.get('free_run'):   # (wording pass) stay inside the catalog MOMENT, not only the film: a pinned
            left = min(left, max(0.25, float(sh['_room'])))           # shot ran on into the next footage (UNCOMMON under "Common. Again.")
        need = sh['n'] / FPS * float(sh.get('speed', 1))
        if left > 0.2 and need > left:
            new = max(0.35, left / (sh['n'] / FPS))
            warns.append(f'shot {i}: slowed x{float(sh.get("speed", 1)):.2f} -> x{new:.2f} so it ends with its moment/film instead of running on or freezing')
            sh['speed'] = new
            if new <= 0.35 + 1e-6 and not sh.get('push'):   # still longer than its film: a slow push-in keeps the held frame alive
                sh['push'] = [1.0, 1.14]; warns.append(f'shot {i}: still longer than its film: slow push-in added (no frozen frame)')
    # 7. video: ONE filter_complex
    vin, vf = [], []
    for i, sh in enumerate(shots): vf.append(shot_filters(i, sh, vin))
    vf.append(''.join(f'[v{i}]' for i in range(len(shots))) + f'concat=n={len(shots)}:v=1:a=0[body0]')
    last = 'body0'
    if dts:
        vf.append(f'[body0]' + ','.join(dts) + '[body1]'); last = 'body1'
    cm = R.get('comment')   # owner 249: the viewer's comment as a reply-to-comment sticker (not stacked text boxes)
    if cm:
        cpng = os.path.join(work, 'comment.png')
        comment_png(str(cm.get('user', '@viewer')), str(cm['text']), cpng, title=cm.get('title'))
        c0 = max(0.0, tref(cm.get('at', 0), ctx)); c1 = min(body, tref(cm['to'], ctx) if cm.get('to') is not None else c0 + float(cm.get('dur', 2.0)))
        vin += ['-loop', '1', '-framerate', str(FPS), '-t', f'{body + 0.2:.3f}', '-i', cpng]; ci = vin.count('-i') - 1
        vf.append(f"[{ci}:v]format=rgba,fade=t=in:st={c0:.3f}:d=0.12:alpha=1,fade=t=out:st={max(c0, c1 - 0.12):.3f}:d=0.12:alpha=1[cmi];"
                  f"[{last}][cmi]overlay=x=(W-w)/2:y={int(cm.get('y', 230))}:enable='between(t,{c0:.3f},{c1:.3f})'[bodyc]")
        last = 'bodyc'
    if outro:
        vin += ['-i', outro['file']]; oi = vin.count('-i') - 1
        vf.append(f'[{oi}:v]setpts=PTS-STARTPTS,scale={W}:{HH},setsar=1,format=yuv420p,fps={FPS},settb=AVTB[ov]')
        vf.append(f'[{last}]fps={FPS},settb=AVTB[bv];[bv][ov]xfade=transition=fade:duration={X}:offset={T0o:.3f},format=yuv420p[vout]')
    else:
        vf.append(f'[{last}]format=yuv420p[vout]')
    vin += ['-i', fin]; ai = vin.count('-i') - 1
    out_mp4 = os.path.join(out_dir, rid + '.mp4')
    graph = ';\n'.join(vf); open(os.path.join(work, 'graph.txt'), 'w').write(graph)
    cmd = (['ffmpeg', '-v', 'error', '-y'] + vin + ['-filter_complex_script', os.path.join(work, 'graph.txt'), '-map', '[vout]', '-map', f'{ai}:a',
           '-c:v', 'libx264', '-preset', preset, '-crf', str(crf), '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac', '-b:a', '160k',
           '-t', f'{total:.3f}', '-movflags', '+faststart', out_mp4 + '.part.mp4'])
    open(os.path.join(work, 'cmd.txt'), 'w').write(' '.join(json.dumps(c) for c in cmd))
    r = run(cmd)
    if r.returncode: raise RuntimeError('video render failed: ' + r.stderr[-3000:])
    os.replace(out_mp4 + '.part.mp4', out_mp4)
    t_video = time.time() - t_start - t_audio
    # 8. sheet (a frame every 0.25 s)
    sheet = os.path.join(out_dir, rid + '-sheet.png'); fd = os.path.join(work, 'sheet'); os.makedirs(fd)
    run(['ffmpeg', '-v', 'error', '-y', '-i', out_mp4, '-vf', 'fps=4,scale=180:320', os.path.join(fd, 'f%04d.png')], check=True)
    fs = sorted(os.listdir(fd)); cols = 12; rows = math.ceil(len(fs) / cols)
    S = Image.new('RGB', (cols * 180, rows * 346), (0, 0, 0)); d = ImageDraw.Draw(S)
    for k, f in enumerate(fs):
        x, y = (k % cols) * 180, (k // cols) * 346
        S.paste(Image.open(os.path.join(fd, f)).convert('RGB'), (x, y))
        tt = k * 0.25
        d.text((x + 4, y + 322), f'{tt:.2f}s' + (' OUTRO' if outro and tt >= T0o else ''), font=font(22), fill=(255, 220, 60) if not (outro and tt >= T0o) else (120, 140, 160))
    S.save(sheet)
    # 9. qc
    qc = None
    if do_qc:
        r = run(['python3', QC, out_mp4, '--outro', f'{(outro["dur"] if outro else 0):.2f}'])
        qc = {'status': (r.stdout.split() or ['?'])[0], 'lines': r.stdout.strip().splitlines()}
    stt = stt_check(fin, lines, work) if R.get('stt', do_qc) else None
    if stt and stt.get('missing_last'): warns.append('SPEECH CHECK: last word not heard in line(s) ' + ', '.join(map(str, stt['missing_last'])))
    info = {'id': rid, 'voice_used': dv, 'render_v': 'j2', 'recipe': R, 'recipe_hash': recipe_hash(R), 'recipe_file': os.path.abspath(recipe_path), 'mp4': out_mp4, 'sheet': sheet,
            'body_seconds': round(body, 3), 'total_seconds': round(total, 3), 'outro_starts': round(T0o, 3) if outro else None,
            'timeline': {'shots': [{'i': i, 'clip': s.get('clip'), 'from': round(s['T0'], 2), 'to': round(s['T1'], 2)} for i, s in enumerate(shots)],
                         'lines': [{'i': j, 'text': l['text'], 'from': round(l['T0'], 2), 'to': round(l['T1'], 2), 'wav': l['wav']} for j, l in enumerate(lines)],
                         'captions': capinfo, 'numbers': numinfo, 'sfx': sfxinfo},
            'music': ({k_: v_ for k_, v_ in musinfo.items() if k_ != 'gap_expr'} if musinfo else None), 'warnings': warns, 'qc': qc, 'stt': stt,
            'render_seconds': {'audio': round(t_audio, 1), 'video': round(t_video, 1), 'total': round(time.time() - t_start, 1)}}
    json.dump(info, open(os.path.join(out_dir, rid + '.json'), 'w'), indent=1)
    if not keep: shutil.rmtree(work, ignore_errors=True)
    if not quiet:
        print(f'{out_mp4}  body {body:.2f}s total {total:.2f}s  render {info["render_seconds"]}  qc {qc["status"] if qc else "-"}')
        for w_ in warns: print('  WARN', w_)
        if qc: print('\n'.join('  ' + l for l in qc['lines'][1:]))
    return info

if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument('recipe'); ap.add_argument('--out'); ap.add_argument('--keep', action='store_true'); ap.add_argument('--no-qc', action='store_true')
    ap.add_argument('--crf', type=int, default=21); ap.add_argument('--preset', default='veryfast')
    a = ap.parse_args()
    render(a.recipe, a.out, a.keep, not a.no_qc, a.crf, a.preset)

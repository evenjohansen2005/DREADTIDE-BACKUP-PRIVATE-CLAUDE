#!/usr/bin/env python3
"""compose.py (BUILDER G, 2026-12-16): turns a raw film of the REAL fight page (film-real.js output) into a 1080x1920 vertical clip.

THE VERTICAL CAMERA
  The fight canvas is 1280x720 with 1 art px = 2x2 px. The camera crops a window of it and scales it by a WHOLE number with
  nearest neighbour only: z=1.5 (3 output px per art px, window 720 x 952, the sky's top row repeated above the canvas: the WIDE shot
  for the boss), z=2 (4 output px per art px, window 540 x 714) or z=3 (6 output px per art px, window 360 x 476). Every zoom is a whole
  number of output px per ART px (1 art px = 2x2 canvas px; the window starts on an even x so art px never split).
  Zoom changes are hard cuts (never a soft zoom). The window x follows the action: 'auto' = between the captain's spot (x 400) and the
  front enemy at z=2, the contact point at z=3 (from SLICE.test.foes()), eased (time constant `pan` ms); a key can pin cx or cut.
  The canvas feet line (y 500) sits at output y ~1100 at every zoom. Above the canvas top the sky's top row is repeated (z<=2).
THE REAL HUD, MOVED NOT REDRAWN
  The page screenshot at deviceScaleFactor 2 is the game's own HUD at 2x. Each HUD piece is cut out with a mask
  (pixels where the screenshot differs from the canvas = the HUD) and placed in a phone layout, at 2x (never rescaled):
  the WAVE/BOSS plate top centre (y 150), the boss intent / BOSS! warning / wave ribbon under it, the crew + captain HP block
  bottom-left over the deck (y 1236), the four skill cards as a 2x2 grid at the bottom (y 1432-1920).
usage: compose.py <spec.json> [--frames-only]   ("segs": [{"from","to","keys"}, ...] instead of from/to/keys = hard cuts between parts of one raw film)
spec: {"raw": "<raw dir>", "out": "<films dir>/<name>", "from": ms, "to": ms, "pan": 260,
       "keys": [[ms, {"z": 2, "cx": null|px, "cut": false, "dx": 0}]], "hud": {"plate":1,"cards":1,"hp":1,"top":1}}
writes <out>.mp4 (30 fps, H.264 crf 17), <out>-sheet.png (a frame every 250 ms), <out>-phone.png (6 frames at 360x640)."""
import sys, os, json, glob, subprocess, shutil
from PIL import Image, ImageChops, ImageDraw, ImageFont
spec = json.load(open(sys.argv[1])); HERE = os.path.dirname(os.path.abspath(__file__))
RAW = spec['raw']; OUT = spec['out']; FPS = 30; STEP = 1000 / FPS
W, H = 1080, 1920; AH = 1428; Y0 = {1.5: -234, 2: -50, 3: 133}   # the feet line (stage y 500) lands at output y ~1100 at every zoom
ST = [json.loads(l) for l in open(os.path.join(RAW, 'state.jsonl'))]
SEGS = spec.get('segs') or [{'from': spec.get('from', 0), 'to': spec.get('to', len(ST) * STEP), 'keys': spec.get('keys', [[0, {'z': 2}]])}]   # segs: hard cuts between takes
PLAN = []
for sg, g in enumerate(SEGS):
    ks = sorted(g.get('keys', [[0, {'z': 2}]]), key=lambda k: k[0])
    for i in range(int(round(g['from'] / STEP)), min(len(ST), int(round(g['to'] / STEP)))): PLAN.append((i, sg, ks))
PAN = spec.get('pan', 260); HUD = spec.get('hud', {})
HUD = {k: HUD.get(k, 1) for k in ('plate', 'cards', 'hp', 'top')}
BG = (5, 7, 15)

def key_at(t, keys):
    k = keys[0]
    for q in keys:
        if q[0] <= t: k = q
    return k

def front_x(st):
    xs = [216 + f['x'] * 2 for f in st['foes'] if not f['dead'] and f['tier'] != 'boss']
    bx = [216 + f['x'] * 2 for f in st['foes'] if not f['dead'] and f['tier'] == 'boss']
    if bx: return min(bx + xs) if xs else bx[0], True
    return (min(xs) if xs else None), False

def auto_cx(st, z):
    fx, boss = front_x(st)
    if fx is None: return 600.0
    if z == 1.5: return max(360.0, min(920.0, (400 + fx) / 2 + 10))
    if z == 2: return max(300.0, min(700.0, (400 + fx) / 2 + (10 if boss else 30)))
    return max(180.0, min(1100.0, fx - 70))

def hud_piece(h, c2, box):
    """box = (x, y, w, h) stage px; returns RGBA crop at 2x where only HUD pixels are opaque."""
    x, y, w, hh = box; b = (2 * x, 2 * y, 2 * (x + w), 2 * (y + hh))
    a = h.crop(b).convert('RGB'); c = c2.crop(b).convert('RGB')
    d = ImageChops.difference(a, c).convert('L').point(lambda v: 255 if v > 10 else 0)
    out = a.convert('RGBA'); out.putalpha(d); return out

def union(rs):
    rs = [r for r in rs if r[2] > 0 and r[3] > 0]
    if not rs: return None
    x0 = min(r[0] for r in rs); y0 = min(r[1] for r in rs); x1 = max(r[0] + r[2] for r in rs); y1 = max(r[1] + r[3] for r in rs)
    return (x0, y0, x1 - x0, y1 - y0)

fdir = spec.get('frames', OUT + '_frames'); shutil.rmtree(fdir, ignore_errors=True); os.makedirs(fdir)
cx = None; z_prev = None; log = []; sg_prev = -1
for n, (i, sg, keys) in enumerate(PLAN):
    if sg != sg_prev: cx = None; sg_prev = sg
    st = ST[i]; t = st['t']; k = key_at(t, keys); kv = k[1]; z = kv.get('z', 2)
    tgt = kv.get('cx'); tgt = auto_cx(st, z) if tgt is None else float(tgt); tgt += kv.get('dx', 0)
    snap = cx is None or z != z_prev or (kv.get('cut') and abs(t - k[0]) < STEP)
    cx = tgt if snap else cx + (tgt - cx) * (1 - pow(2.718281828, -STEP / PAN)); z_prev = z
    ww, wh = int(round(1080 / z)), int(round(AH / z)); x0 = int(round(cx - ww / 2)); x0 = max(0, min(1280 - ww, x0)); x0 -= x0 % 2; y0 = Y0[z]   # x0 even: art px (2x2) stay whole
    c = Image.open(os.path.join(RAW, 'c%04d.png' % (i + 1))).convert('RGB')
    if y0 < 0:   # repeat the sky's top row upward (z=2)
        cc = Image.new('RGB', (1280, 720 - y0)); cc.paste(c, (0, -y0)); top = c.crop((0, 0, 1280, 1)).resize((1280, -y0), Image.NEAREST); cc.paste(top, (0, 0)); src = cc; yy = 0
    else: src = c; yy = y0
    win = src.crop((x0, yy, x0 + ww, yy + wh)).resize((int(round(ww * z)), int(round(wh * z))), Image.NEAREST)
    F = Image.new('RGB', (W, H), BG); F.paste(win, (0, 0))
    hp = os.path.join(RAW, 'h%04d.png' % (i + 1))
    if os.path.exists(hp):
        h = Image.open(hp).convert('RGB'); c2 = c.resize((2560, 1440), Image.NEAREST); R = st.get('rects', {})
        def vis(q): return [r for r in R.get(q, []) if r[4]]
        if HUD['plate'] and vis('.h-plate'):
            r = union(vis('.h-plate')); r = (r[0] - 2, 0, r[2] + 4, r[1] + r[3] + 2); p = hud_piece(h, c2, r); F.paste(p, ((W - p.width) // 2, 150 - 2 * 0), p)
        ytop = 150 + 2 * 80 + 4
        if HUD['top']:
            for q in ('.x-intent', '.h-warn', '.h-rib'):
                for r in vis(q):
                    p = hud_piece(h, c2, (r[0] - 4, r[1] - 4, r[2] + 8, r[3] + 8))
                    if p.getbbox() is None or p.split()[3].getbbox() is None: continue
                    F.paste(p, ((W - p.width) // 2, ytop), p); ytop += p.height + 4
        if HUD['hp']:
            r = union(vis('.x-crew') + vis('.h-hp'))
            if r: p = hud_piece(h, c2, (r[0] - 4, r[1] - 4, r[2] + 8, r[3] + 8)); F.paste(p, (16, 1224), p)
        if HUD['cards']:
            cs = vis('.h-card')
            for j, r in enumerate(cs[:4]):
                p = hud_piece(h, c2, (r[0] - 6, r[1] - 3, r[2] + 12, r[3] + 6)); col, row = j % 2, j // 2
                F.paste(p, (26 + col * (p.width + 12), 1430 + row * 244 - 3), p)
    F.save(os.path.join(fdir, 'f%04d.png' % (n + 1)))
    log.append({'n': n + 1, 'raw_ms': t, 'z': z, 'x0': x0, 'y0': y0})
json.dump(log, open(OUT + '-cam.json', 'w'))
if '--frames-only' in sys.argv: sys.exit(0)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(fdir, 'f%04d.png'), '-vf', 'format=yuv420p',
                '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', OUT + '.mp4'], check=True)
subprocess.run([sys.executable, os.path.join(HERE, 'sheet.py'), fdir, OUT + '-sheet.png', '--every', '250', '--tw', '180', '--cols', '10', '--title', os.path.basename(OUT)], check=True)
# phone check: 6 frames at 360x640 (what a phone shows at ~1/3 of the pixels)
fs = sorted(glob.glob(os.path.join(fdir, 'f*.png'))); pick = [fs[int(j * (len(fs) - 1) / 5)] for j in range(6)]
P = Image.new('RGB', (6 * 364, 640), (30, 30, 30))
for j, f in enumerate(pick): P.paste(Image.open(f).resize((360, 640), Image.LANCZOS), (j * 364, 0))
P.save(OUT + '-phone.png'); print(OUT, len(fs), 'frames')

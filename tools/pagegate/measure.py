#!/usr/bin/env python3
"""THE PAGE GATE, part A2 (image measurements). Brief 313-G, 2026-12-17, Opus 5.5 helper.
Reads <outdir>/gate.json + the PNG stills that gate.js wrote, and adds, per page x state:
  PIXEL  tools/pixelgrid.py's run counter on the page body (y 64..640), in 128-px tiles: each tile that looks like pixel art (enough colour runs,
         6-80 colours) gets its EFFECTIVE pixel size (the largest of 2,3,4,6,8 with >= 78% of runs on it). Reported: the page's own grid, the share
         of art tiles >= 80% on it, and MIXEL tiles (effective size >= 2x the page's, or a grid the page's is not a factor of). Big flat letters
         can also read as a coarse tile: LOOK at every MIXEL tile before calling it a fault. Plus the MAIN crop (CFG below) measured on the page's own grid.
  EYE    tools/salience.py's map: the top-3 hotspots; PASS if one lies in the page's MAIN or NEXT box (CFG, from ANSWERS.md / the layout).
  TEXT   smallest text (screen px of the font) and the WCAG contrast of every text against the median of the still's pixels in its box that are
         not its own colour (an approximation: an outline drawn round the letters is not counted, as WCAG does not count it). Words on screen.
  BUTTONS  big gold / lime-green blobs in the body (button-shaped, >= 2,500 px): how many buttons LOOK primary.
Usage: python3 tools/pagegate/measure.py <outdir>   -> <outdir>/measured.json and a table on stdout."""
import sys, os, json, re
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import pixelgrid, salience  # noqa: E402  (the existing tools, reused, not copied)

# MAIN = the page's main thing, NEXT = the one NEXT (screen px, from the layout as drawn in code; see ANSWERS.md). grid = the page's own art grid in code.
CFG = {   # boxes set from ANSWERS.md + the layout each page draws (checked on the run-1 stills, 2026-12-17)
    'fight':   {'grid': 2, 'main': (150, 340, 1100, 512), 'next': (300, 515, 1270, 640)},
    'armory':  {'grid': 2, 'main': (10, 70, 550, 390), 'next': (10, 490, 550, 640)},
    'skills':  {'grid': 3, 'main': (475, 70, 1130, 445), 'next': (10, 140, 465, 445)},
    'rolls':   {'grid': 3, 'main': (100, 150, 700, 500), 'next': (840, 400, 1270, 520)},
    'fishing': {'grid': 2, 'main': (0, 230, 1060, 580), 'next': (395, 535, 785, 635)},
    'crew':    {'grid': 3, 'main': (170, 260, 850, 510), 'next': (865, 580, 1275, 640)},
    'daily':   {'grid': 2, 'main': (700, 260, 920, 460), 'next': (40, 520, 415, 625)},
    'pass':    {'grid': 2, 'main': (15, 185, 420, 545), 'next': (190, 265, 385, 325)},
    'store':   {'grid': 2, 'main': (15, 120, 1265, 370), 'next': (55, 280, 290, 340)},
    'ranks':   {'grid': 2, 'main': (0, 120, 500, 590), 'next': (512, 160, 1260, 560)},
    'guild':   {'grid': 2, 'main': (20, 150, 850, 615), 'next': (520, 180, 660, 600)},
}


def grid_share(im, g):
    c = pixelgrid.runs(im, True) + pixelgrid.runs(im, False)
    t = sum(c.values())
    return (sum(v for k, v in c.items() if k % g == 0) / t if t else 0), t


def pixel(im, cfg):
    body = im.crop((0, 64, 1280, 640)); tiles = []
    for y in range(0, 576 - 127, 128):
        for x in range(0, 1280 - 127, 128):
            t = body.crop((x, y, x + 128, y + 128)); cols = len(set((t.get_flattened_data() if hasattr(t, 'get_flattened_data') else t.getdata())))
            if cols < 6 or cols > 80: continue   # flat fill or smooth / text-heavy: not pixel art to judge
            sh = {g: grid_share(t, g)[0] for g in (2, 3, 4, 6, 8)}
            if grid_share(t, 2)[1] < 300: continue
            eff = max([g for g in sh if sh[g] >= 0.78] or [1])   # the effective pixel size of this tile (largest grid it sits on)
            tiles.append((x, y + 64, sh, eff))
    dom = cfg['grid']; on = [t for t in tiles if t[2][dom] >= 0.8]
    # MIXEL: a tile whose art sits on a pixel at least 2x the page's own size (e.g. a 6-px object beside 2-px art), or on a grid the page's is not a factor of
    mix = [(x, y, eff) for x, y, sh, eff in tiles if eff >= 2 * dom or (eff > 1 and eff % dom != 0 and sh[dom] < 0.6)]
    main = cfg['main']; ms = grid_share(im.crop(main), dom)[0]
    return {'grid': dom, 'tiles': len(tiles), 'onGrid': round(len(on) / len(tiles), 2) if tiles else None, 'mixels': mix[:8], 'mainShare': round(ms, 2)}


def eye(arr, cfg):
    S = salience.salience(arr); h, w = S.shape; cells = []
    for y in range(0, h - 79, 40):
        for x in range(0, w - 79, 40):
            cells.append((S[y:y + 80, x:x + 80].mean(), x + 40, y + 40))
    cells.sort(reverse=True); hot = []
    for v, x, y in cells:
        if all(abs(x - hx) > 120 or abs(y - hy) > 120 for _, hx, hy in hot): hot.append((v, x, y))
        if len(hot) == 3: break
    inside = lambda b, x, y: b[0] <= x <= b[2] and b[1] <= y <= b[3]
    hit = [('main' if inside(cfg['main'], x, y) else 'next' if inside(cfg['next'], x, y) else 'other') for _, x, y in hot]
    return {'hot': [(x, y) for _, x, y in hot], 'where': hit, 'pass': any(h != 'other' for h in hit)}


def lum(c):
    c = np.asarray(c, dtype=np.float64) / 255.0
    c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def parse_col(s):
    s = (s or '').strip()
    m = re.match(r'#([0-9a-fA-F]{6})', s)
    if m: return [int(m.group(1)[i:i + 2], 16) for i in (0, 2, 4)]
    m = re.match(r'#([0-9a-fA-F]{3})$', s)
    if m: return [int(ch * 2, 16) for ch in m.group(1)]
    m = re.match(r'rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)', s)
    if m: return [int(float(m.group(i))) for i in (1, 2, 3)]
    return None


def text(arr, R):
    items = [x for x in R.get('canvas', []) if not x.get('stroke')] + [x for x in R.get('dom', []) if 'box' in x]
    out = []
    for it in items:
        col = parse_col(it.get('col')); x, y, w, h = it['box']
        if col is None or w < 2 or h < 2: continue
        x0, y0, x1, y1 = max(0, x), max(0, y), min(1280, x + w), min(720, y + h)
        if x1 - x0 < 2 or y1 - y0 < 2: continue
        px = arr[y0:y1, x0:x1].reshape(-1, 3).astype(np.int32)
        bg = px[np.abs(px - np.array(col)).sum(1) > 90]
        if len(bg) < 4: continue
        L1, L2 = float(lum(np.array(col))), float(lum(np.median(bg, 0)))
        cr = (max(L1, L2) + 0.05) / (min(L1, L2) + 0.05)
        out.append({'t': it['t'], 'px': it['px'], 'cr': round(cr, 2), 'y': y})
    words = set()
    for it in items:
        for wd in re.findall(r"[A-Za-z0-9']+", it['t']):
            words.add((wd.upper(), it['box'][0] // 40, it['box'][1] // 20))
    if not out: return {'minPx': None, 'words': len(words), 'small': [], 'lowContrastSmall': 0}
    mn = min(o['px'] for o in out)
    small = sorted([o for o in out if o['px'] <= mn + 2], key=lambda o: o['cr'])[:4]
    low = [o for o in out if o['px'] < 24 and o['cr'] < 4.5]
    return {'minPx': mn, 'words': len(words), 'small': small, 'lowContrastSmall': len(low), 'lowEx': [(o['t'], o['px'], o['cr']) for o in low[:5]]}


def buttons(arr):
    a = arr[64:644].astype(np.float32) / 255.0
    mx, mn = a.max(2), a.min(2); s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    hue = np.degrees(np.arctan2(np.sqrt(3) * (g - b), 2 * r - g - b)) % 360
    gold = (hue >= 38) & (hue <= 58) & (s > 0.55) & (mx > 0.75)
    green = (hue >= 75) & (hue <= 150) & (s > 0.5) & (mx > 0.6)
    found = []
    for name, m in (('gold', gold), ('green', green)):
        h, w = m.shape; cs = 4
        small = m[:h - h % cs, :w - w % cs].reshape(h // cs, cs, w // cs, cs).mean((1, 3)) > 0.5
        seen = np.zeros_like(small); H, W = small.shape
        for yy in range(H):
            for xx in range(W):
                if not small[yy, xx] or seen[yy, xx]: continue
                st = [(yy, xx)]; seen[yy, xx] = 1; pts = []
                while st:
                    cy, cx = st.pop(); pts.append((cy, cx))
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < H and 0 <= nx < W and small[ny, nx] and not seen[ny, nx]: seen[ny, nx] = 1; st.append((ny, nx))
                ys, xs = zip(*pts); bw, bh = (max(xs) - min(xs) + 1) * cs, (max(ys) - min(ys) + 1) * cs; area = len(pts) * cs * cs
                if area >= 2500 and 70 <= bw <= 560 and 28 <= bh <= 150 and 1.2 <= bw / bh <= 9 and area / (bw * bh) > 0.5:
                    found.append({'kind': name, 'box': [min(xs) * cs, min(ys) * cs + 64, bw, bh]})
    return found


def main():
    d = sys.argv[1]; G = json.load(open(os.path.join(d, 'gate.json'))); M = {}
    for k, R in sorted(G.items()):
        im = Image.open(R['shot']).convert('RGB'); arr = np.asarray(im); cfg = CFG[R['page']]
        m = {'load': R['loadMs'], 'errors': len(R['errors']) + len(R.get('console', [])), 'failed': len(R['failed']),
             'pixel': pixel(im, cfg), 'eye': eye(arr.astype(np.float32) / 255.0, cfg), 'text': text(arr, R), 'buttons': buttons(arr)}
        M[k] = m
        t = m['text']
        print(f"{k:14s} load {m['load']:5d} err {m['errors']} fail {m['failed']} | grid{m['pixel']['grid']} tiles {m['pixel']['tiles']} on {m['pixel']['onGrid']} main {m['pixel']['mainShare']} mixels {len(m['pixel']['mixels'])}"
              f" | eye {m['eye']['where']} | text min {t['minPx']} low<4.5 {t['lowContrastSmall']} words {t['words']} | primary {len(m['buttons'])}")
    json.dump(M, open(os.path.join(d, 'measured.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()

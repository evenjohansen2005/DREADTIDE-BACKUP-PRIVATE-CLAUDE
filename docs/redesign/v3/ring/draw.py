# Draws the proving-ring board from the values its own script returns (frames.json), so the layout can be looked at
# without a browser. Fonts are stand-ins (Impact for Luckiest Guy, Arial for the rest); glows are simplified.
import json, re, io, sys, math
from PIL import Image, ImageDraw, ImageChops, ImageFont, ImageFilter
F = json.load(io.open('frames.json', encoding='utf-8'))
def font(n, f='impact'): return ImageFont.truetype('C:/Windows/Fonts/%s.ttf' % f, int(n))
def css(style):
    out = {}
    for part in re.split(r';(?![^(]*\))', style or ''):
        if ':' in part: k, v = part.split(':', 1); out[k.strip()] = v.strip()
    return out
def num(v): m = re.search(r'-?[\d.]+', v or ''); return float(m.group(0)) if m else 0.0
def col(c, a=1.0):
    c = (c or '').strip()
    m = re.match(r'rgba?\(([^)]+)\)', c)
    if m: p = [float(x) for x in m.group(1).split(',')]; return (int(p[0]), int(p[1]), int(p[2]), int(255 * (p[3] if len(p) > 3 else 1) * a))
    m = re.search(r'#([0-9A-Fa-f]{8}|[0-9A-Fa-f]{6})', c)
    if not m: return (0, 0, 0, 0)
    h = m.group(1); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int((int(h[6:8], 16) if len(h) == 8 else 255) * a))
def flat(d):
    toks = re.findall(r'[MLCZ]|-?\d+\.?\d*', d or ''); subs, cur, i, pen = [], [], 0, (0, 0)
    while i < len(toks):
        c = toks[i]; i += 1
        if c == 'M': pen = (float(toks[i]), float(toks[i + 1])); i += 2; cur = [pen]; subs.append(cur)
        elif c == 'L': pen = (float(toks[i]), float(toks[i + 1])); i += 2; cur.append(pen)
        elif c == 'C':
            p1, p2, p3 = [(float(toks[i + j]), float(toks[i + j + 1])) for j in (0, 2, 4)]; i += 6; p0 = pen
            for t in [x / 10 for x in range(1, 11)]:
                u = 1 - t; cur.append((u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0], u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]))
            pen = p3
    return subs
def icon(d, size, fill, rule='evenodd', edge=None):
    S = 3; n = max(3, int(size * S)); m = Image.new('L', (n, n), 0); k = n / 100.0
    for pts in flat(d):
        if len(pts) < 3: continue
        t = Image.new('L', (n, n), 0); ImageDraw.Draw(t).polygon([(x * k, y * k) for x, y in pts], fill=255)
        m = ImageChops.difference(m, t) if rule == 'evenodd' else ImageChops.lighter(m, t)
    a = m.resize((int(size), int(size)), Image.LANCZOS); img = Image.new('RGBA', a.size, fill[:3] + (0,)); img.putalpha(a.point(lambda v: v * fill[3] // 255))
    if edge:
        o = Image.new('RGBA', a.size, edge[:3] + (0,)); o.putalpha(a.filter(ImageFilter.MaxFilter(3))); o.alpha_composite(img); img = o
    return img
class Board:
    def __init__(self):
        self.im = Image.new('RGBA', (1280, 720), (10, 18, 34, 255)); d = ImageDraw.Draw(self.im)
        d.ellipse([-60, 40, 760, 680], fill=(22, 40, 76, 255)); self.im = self.im.filter(ImageFilter.GaussianBlur(70))
    def layer(self): return Image.new('RGBA', (1280, 720), (0, 0, 0, 0))
    def put(self, lay): self.im.alpha_composite(lay)
    def circle(self, style, dx=0, dy=0):
        s = css(style)
        if s.get('display') == 'none' or 'left' not in s: return
        l, t, w, h = num(s['left']) + dx, num(s['top']) + dy, num(s['width']), num(s['height']); op = num(s['opacity']) if 'opacity' in s else 1
        sc = re.search(r'scale\(([\d.]+)\)', s.get('transform', '')); sc = float(sc.group(1)) if sc else 1
        cx, cy = l + w / 2, t + h / 2; w, h = w * sc, h * sc; box = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; lay = self.layer(); d = ImageDraw.Draw(lay)
        bg = s.get('background', '')
        if bg:
            cs = re.findall(r'#[0-9A-Fa-f]{6,8}|rgba?\([^)]+\)', bg)
            if cs: c = col(cs[1] if 'radial' in bg and len(cs) > 1 and 'closest-side,#FFFFFF' in bg.replace(' ', '') else cs[-1] if 'radial' in bg else cs[0], op); d.ellipse(box, fill=c)
        b = s.get('border', '')
        if b: d.ellipse(box, outline=col(b, op), width=max(1, int(round(num(b)))))
        self.put(lay)
    def text(self, xy, s, size, fill, anchor='la', f='impact', stroke=0):
        ImageDraw.Draw(self.im).text(xy, s, font=font(size, f), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=(10, 18, 34))
def render(fr):
    B = Board(); im = B.im; d = ImageDraw.Draw(im, 'RGBA')
    B.text((28, 30), 'THE PROVING RING', 30, (255, 196, 64)); B.text((340, 32), 'BUILD x6.20  x  TRAINING x%s  x  LEGACY x1.69  =  YOUR POWER x%s' % (fr['trainText'], fr['powerText']), 16, (220, 228, 240), f='arialbd')
    # left: stats and coming up
    lay = B.layer(); ld = ImageDraw.Draw(lay); ld.rounded_rectangle([28, 92, 300, 404], 20, fill=(12, 20, 40, 235), outline=(120, 150, 200, 110), width=2); ld.rounded_rectangle([28, 418, 300, 600], 16, fill=(6, 10, 20, 160), outline=(120, 150, 200, 64)); B.put(lay)
    B.text((44, 106), 'WHAT THIS TRAINS', 10, (143, 163, 198), f='arialbd'); y = 128
    for x in fr['stats']:
        s = css(x['row']); act = 'rgba(255,255,255' in s.get('background', ''); lay = B.layer(); ld = ImageDraw.Draw(lay)
        ld.rounded_rectangle([44, y, 284, y + 50], 12, fill=(255, 255, 255, 18) if act else (0, 0, 0, 0), outline=col(s['border']), width=2); B.put(lay)
        ImageDraw.Draw(im).ellipse([56, y + 20, 66, y + 30], fill=col(css(x['dot'])['background']))
        B.text((76, y + 8), x['label'], 9, (143, 163, 198), f='arialbd'); k = re.search(r'scale\(([\d.]+)\)', x['nowStyle']); B.text((76, y + 20), x['now'], 22 * float(k.group(1)), (255, 224, 122) if 'FFE07A' in x['nowStyle'] else (255, 255, 255))
        B.text((276, y + 30), x['next'], 15, (127, 233, 240), anchor='rm'); y += 58
    B.text((164, 386), 'The lit numbers go up every level.', 11, (168, 184, 210), anchor='mm', f='arialbd')
    B.text((44, 430), 'COMING UP', 10, (255, 196, 64), f='arialbd'); y = 452
    for g in fr['goals']:
        B.text((44, y), g['at'], 13, (255, 224, 122), f='consolab'); words = g['text'].split(' '); line = ''
        for w in words + ['']:
            if w == '' or ImageDraw.Draw(im).textlength(line + ' ' + w, font=font(13, 'arialbd')) > 172:
                B.text((112, y), line.strip(), 13, (238, 242, 248), f='arialbd'); y += 17; line = w
            else: line += ' ' + w
        y += 8
    # title
    B.text((560, 90), fr['headText'], 28, (255, 255, 255), anchor='mm', stroke=3); B.text((560, 116), fr['featText'], 14, col(css(fr['featStyle'])['color']), anchor='mm', f='arialbd')
    # ring (with shake offset)
    m = re.search(r'translate\((-?[\d.]+)px,(-?[\d.]+)px\)', fr['shake']); dx, dy = float(m.group(1)), float(m.group(2))
    lay = B.layer(); ld = ImageDraw.Draw(lay); ld.ellipse([372 + dx, 152 + dy, 748 + dx, 528 + dy], fill=(255, 196, 64, 12), outline=(255, 196, 64, 128), width=2); ld.ellipse([384 + dx, 164 + dy, 736 + dx, 516 + dy], outline=(143, 163, 198, 70), width=1); B.put(lay)
    for k in fr['ticks']:
        s = css(k['style']); a = math.radians(float(re.search(r'rotate\((-?[\d.]+)deg\)', s['transform']).group(1))); c = (560 + dx + 201 * math.sin(a), 340 + dy - 201 * math.cos(a)); u = (math.sin(a), -math.cos(a))
        lay = B.layer(); ImageDraw.Draw(lay).line([c[0] - u[0] * 8, c[1] - u[1] * 8, c[0] + u[0] * 8, c[1] + u[1] * 8], fill=col(s['background']), width=6); B.put(lay)
    B.circle(fr['aim'], dx, dy); B.circle(fr['approach'], dx, dy)
    if fr['isFist']:
        o = css(fr['objStyle'])
        if o.get('display') != 'none':
            S = num(o['width']); ox, oy = num(o['left']) + dx, num(o['top']) + dy; sc = float(re.search(r'scale\(([\d.]+)\)', o['transform']).group(1)); oop = num(o['opacity']); k = S / 100 * sc; ox += S * (1 - sc) / 2; oy += S * (1 - sc) / 2
            glow = B.layer(); gd = ImageDraw.Draw(glow); body = B.layer(); bd = ImageDraw.Draw(body)
            for h in fr['shards']:
                s = css(h['style']); pts = flat(h['d'])[0]; tf = s.get('transform', ''); op = (num(s['opacity']) if 'opacity' in s else 1) * oop
                if tf:
                    tr = re.search(r'translate\((-?[\d.]+)px,(-?[\d.]+)px\)', tf); ro = math.radians(float(re.search(r'rotate\((-?[\d.]+)deg\)', tf).group(1))); org = [float(v) for v in re.findall(r'[\d.]+', s['transform-origin'])]
                    pts = [(org[0] + (x - org[0]) * math.cos(ro) - (y - org[1]) * math.sin(ro) + float(tr.group(1)) / k, org[1] + (x - org[0]) * math.sin(ro) + (y - org[1]) * math.cos(ro) + float(tr.group(2)) / k) for x, y in pts]
                P = [(ox + x * k, oy + y * k) for x, y in pts]; c = col(h['fill'], op); bd.polygon(P, fill=c, outline=c); gd.polygon(P, fill=(232, 217, 168, int(255 * op)))
            edge = glow.filter(ImageFilter.MaxFilter(3)); halo = glow.filter(ImageFilter.GaussianBlur(num(re.findall(r'drop-shadow\(0 0 (\d+)px rgba', o['filter'])[0]) / 2 + 1))
            ha = float(re.search(r'rgba\(255,196,64,([\d.]+)\)', o['filter']).group(1)); halo.putalpha(halo.split()[3].point(lambda v: int(v * ha))); hl = Image.new('RGBA', (1280, 720), (255, 196, 64, 0)); hl.putalpha(halo.split()[3]); B.put(hl); B.put(edge); B.put(body)
            lay = B.layer(); ld = ImageDraw.Draw(lay)
            for dd, c, w in [(fr['crackD'], (255, 215, 102, 255), 3), (fr['crackNew'], (255, 255, 255, 255), 5)]:
                for seg in flat(dd): ld.line([(ox + x * k, oy + y * k) for x, y in seg], fill=c, width=w)
            B.put(lay)
        for l in fr['speed']:
            s = css(l['style']); lay = B.layer(); ImageDraw.Draw(lay).rounded_rectangle([num(s['left']) + dx, num(s['top']) + dy, num(s['left']) + dx + num(s['width']), num(s['top']) + dy + 3], 2, fill=col(css(fr['featStyle'])['color'], num(s['opacity']))); B.put(lay)
        s = css(fr['fistStyle']); fs = num(s['width']); sc = float(re.search(r'scale\(([\d.]+)\)', s['transform']).group(1)); edge = col(re.search(r'drop-shadow\(0 0 1.2px (#[0-9A-Fa-f]{6})', s['filter']).group(1))
        fi = icon(fr['fistD'], fs * sc, col(fr['fistFill']), 'nonzero', edge); fi.alpha_composite(icon('M22 31 L40 31 L40 38 L22 38 Z M34 13.5 L66 13.5 L66 17 L34 17 Z', fs * sc, (255, 255, 255, 102), 'nonzero'))
        im.alpha_composite(fi, (int(num(s['left']) + dx - fs * (sc - 1) / 2), int(num(s['top']) + dy - fs * (sc - 1) / 2)))
        B.circle(fr['impact'], dx, dy)
        for p in fr['chips']:
            s = css(p['style']); lay = B.layer(); ImageDraw.Draw(lay).rectangle([num(s['left']) + dx, num(s['top']) + dy, num(s['left']) + dx + num(s['width']), num(s['top']) + dy + num(s['height'])], fill=col(s['background'], num(s['opacity']))); B.put(lay)
    if fr['isSight']:
        B.circle(fr['sightRing'], dx, dy); s = css(fr['sightLabel']); B.text((560 + dx, num(s['top']) + dy + 6), fr['sightText'], 9, (127, 233, 240), anchor='mm', f='arialbd')
        p = css(fr['pathLine'])
        if p.get('display') != 'none':
            a = math.radians(float(re.search(r'rotate\((-?[\d.]+)deg\)', p['transform']).group(1))); L = num(p['width']); lay = B.layer(); ld = ImageDraw.Draw(lay)
            for q in range(0, int(L), 14): ld.line([560 + dx + math.cos(a) * q, 340 + dy + math.sin(a) * q, 560 + dx + math.cos(a) * min(L, q + 8), 340 + dy + math.sin(a) * min(L, q + 8)], fill=(40, 200, 210, 220), width=2)
            B.put(lay)
        B.circle(fr['pastBall'], dx, dy); B.circle(fr['ballStyle'], dx, dy)
        s = css(fr['youStyle']); cx, cy = num(s['left']) + 9 + dx, num(s['top']) + 9 + dy; ImageDraw.Draw(im).polygon([(cx, cy - 12), (cx + 12, cy), (cx, cy + 12), (cx - 12, cy)], fill=(255, 224, 122), outline=(42, 20, 6))
        B.text((560 + dx, 382 + dy), 'YOU', 9, (255, 231, 160), anchor='mm', f='arialbd')
    if fr['isKing']:
        B.circle(fr['roarStyle'], dx, dy); lay = B.layer(); ld = ImageDraw.Draw(lay)
        for e in fr['crowd']:
            s = css(e['style']); x, y = num(s['left']) + dx, num(s['top']) + dy; c = col(css(e['head'])['background'], num(s['opacity'])); r = float(re.search(r'rotate\((-?[\d.]+)deg\)', s['transform']).group(1))
            if r == 0: ld.ellipse([x + 4, y, x + 14, y + 10], fill=c); ld.rounded_rectangle([x + 2, y + 11, x + 16, y + 28], 4, fill=c)
            else: sg = 1 if r > 0 else -1; bx, by = x + 9, y + 28; ld.ellipse([bx + sg * 18 - 5 + sg * 5, by - 14, bx + sg * 18 + 5 + sg * 5, by - 4], fill=c); ld.rounded_rectangle([min(bx, bx + sg * 17), by - 16, max(bx, bx + sg * 17), by - 2], 4, fill=c)
        b = css(fr['boltStyle'])
        if b.get('display') != 'none':
            for seg in flat(fr['boltD']): ld.line([(372 + dx + x, 152 + dy + y) for x, y in seg], fill=(233, 219, 255, int(255 * num(b['opacity']))), width=3)
        B.put(lay); s = css(fr['crownStyle']); sc = float(re.search(r'scale\(([\d.]+)\)', s['transform']).group(1)); im.alpha_composite(icon(fr['crownD'], 68 * sc, (155, 92, 246, 255), 'evenodd', (10, 18, 34, 255)), (int(num(s['left']) + dx - 34 * (sc - 1)), int(num(s['top']) + dy - 34 * (sc - 1))))
    if css(fr['stormStyle']).get('display') != 'none':
        lay = B.layer(); ld = ImageDraw.Draw(lay)
        for seg in flat(fr['stormD']): ld.line([(372 + dx + x, 152 + dy + y) for x, y in seg], fill=(255, 243, 176, 240), width=3)
        B.put(lay)
    lay = B.layer(); ImageDraw.Draw(lay).rounded_rectangle([425, 508, 695, 548], 12, fill=(6, 10, 20, 235), outline=(255, 196, 64, 140), width=2); B.put(lay); B.text((560, 520), fr['objLabel'], 9, (255, 231, 160), anchor='mm', f='arialbd'); B.text((560, 535), fr['leftText'], 12, (201, 214, 236), anchor='mm', f='consolab')
    if fr['flash']: lay = B.layer(); ImageDraw.Draw(lay).ellipse([400, 180, 720, 500], outline=(255, 255, 255, 200), width=4); B.put(lay)
    for c in fr['comets']: B.circle(c['style'].replace('background:#FFFFFF', 'background:#FFE9A8'))
    for w in fr['toasts']: s = css(w['style']); B.text((num(s['left']) + 200, num(s['top']) + num(s['font-size']) / 2), w['text'], num(s['font-size']), col(s['color']), anchor='mm', stroke=3)
    if fr['awayOn']: lay = B.layer(); ImageDraw.Draw(lay).rounded_rectangle([452, 166, 668, 192], 10, fill=(6, 10, 20, 220), outline=(255, 196, 64, 255), width=2); B.put(lay); B.text((560, 179), fr['awayText'], 9, (255, 231, 160), anchor='mm', f='arialbd')
    # press
    d = ImageDraw.Draw(im, 'RGBA'); glow = 'rgba(255,224,122' in fr['btnGlow'] and ' 26px' in fr['btnGlow']
    d.rounded_rectangle([380, 566, 616, 622], 14, fill=(255, 201, 63), outline=(255, 255, 255) if glow else (74, 44, 4), width=3); B.text((498, 586), fr['verb'], 26, (42, 20, 6), anchor='mm'); B.text((498, 609), 'press as the ring closes', 10, (90, 58, 8), anchor='mm', f='arialbd')
    B.text((684, 574), 'EACH ONE COUNTS', 8, (143, 163, 198), anchor='mm', f='arialbd'); B.text((684, 596), 'x' + fr['streakText'], 26, col(css(fr['streakStyle'])['color']), anchor='mm'); B.text((684, 617), fr['streakNote'], 10, (168, 184, 210), anchor='mm', f='arialbd')
    # right: rack and scale
    y = 92
    for r in fr['rack']:
        act = r['sub'] == 'TRAINING NOW'; lay = B.layer(); ImageDraw.Draw(lay).rounded_rectangle([820, y, 1254, y + 76], 14, fill=(40, 28, 6, 235) if act else (12, 22, 42, 225), outline=col(r['fill']) if act else (120, 150, 200, 77), width=3 if act else 2); B.put(lay)
        im.alpha_composite(icon(r['u'] or r['d'], 48, col(r['fill']), 'nonzero' if r['u'] else 'evenodd'), (836, y + 14)); B.text((900, y + 16), r['name'], 20, (255, 255, 255) if r['lv'] != 'LOCKED' else (143, 163, 198)); B.text((900, y + 44), r['what'], 12, (201, 214, 236), f='arialbd')
        B.text((1238, y + 28), r['lv'], 22, col(css(r['lvStyle'])['color']), anchor='rm'); B.text((1238, y + 52), r['sub'], 11, col(css(r['subStyle'])['color']), anchor='rm', f='arialbd'); y += 84
    lay = B.layer(); ImageDraw.Draw(lay).rounded_rectangle([820, y + 2, 1254, y + 128], 14, fill=(6, 10, 20, 150), outline=(120, 150, 200, 64)); B.put(lay); B.text((832, y + 14), fr['scaleTitle'], 9.5, (255, 196, 64), f='arialbd')
    n = len(fr['scale']); w = (410 - 6 * (n - 1)) / n
    for i, f in enumerate(fr['scale']):
        x0 = 832 + i * (w + 6); s = css(f['box']); lay = B.layer(); ImageDraw.Draw(lay).rounded_rectangle([x0, y + 34, x0 + w, y + 120], 10, outline=col(s['border']), width=2, fill=(255, 255, 255, 15) if 'rgba(255,255,255' in s['background'] else (0, 0, 0, 0)); B.put(lay)
        im.alpha_composite(icon(f['u'] or f['d'], 44, col(f['fill']), 'nonzero' if f['u'] else 'evenodd'), (int(x0 + w / 2 - 22), y + 41)); B.text((x0 + w / 2, y + 94), f['name'], 7.5, col(css(f['nameStyle'])['color']), anchor='mm', f='arialbd'); B.text((x0 + w / 2, y + 108), f['lv'], 13, col(css(f['lvStyle'])['color']), anchor='mm')
    lay = B.layer(); ImageDraw.Draw(lay).rectangle([0, 648, 1280, 720], fill=(6, 10, 20, 240)); B.put(lay); B.text((640, 684), 'HOME   FIGHT   JOBS   REROLLS   [TRAIN]   MORE', 12, (168, 184, 210), anchor='mm', f='arialbd')
    return im.convert('RGB')
mode, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]
if mode == 'full': render(F[names[0]]).save(out)
else:
    box = (310, 66, 812, 636); crops = [render(F[n]).crop(box) for n in names]; sheet = Image.new('RGB', (502 * len(crops), 570))
    for i, c in enumerate(crops): sheet.paste(c, (502 * i, 0))
    sheet.save(out)
print('drawn', out)

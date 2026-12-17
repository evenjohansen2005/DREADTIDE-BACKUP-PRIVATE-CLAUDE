# Black-shape sketches of the proposed catches (design thinking only: the SILHOUETTE is the design).
import math
from PIL import Image, ImageDraw

def spindle(top, bot, n=60):
    """outline of a body from top and bottom height profiles over x in 0..1 (nose at x=0)"""
    def ev(p, x):
        k = len(p) - 1; f = x * k; i = min(int(f), k - 1); t = f - i
        t = t * t * (3 - 2 * t)
        return p[i] * (1 - t) + p[i + 1] * t
    up = [(i / n, -ev(top, i / n)) for i in range(n + 1)]
    dn = [(i / n, ev(bot, i / n)) for i in range(n, -1, -1)]
    return up + dn

def bend(pts, amt):
    """curve a shape like a leaping fish: rotate each point by an angle that grows along x"""
    out = []
    for x, y in pts:
        a = amt * (x - .35)
        r = 1.0 / amt if abs(amt) > 1e-6 else 0
        if not r: out.append((x, y)); continue
        cx, cy = .35, -r
        rr = r + y
        out.append((cx + rr * math.sin(a), cy + rr * math.cos(a)))
    return out

def parts(name):
    P = []
    if name == 'sardine':
        P.append(spindle([0, .07, .1, .1, .08, .05, .025], [0, .07, .1, .1, .08, .05, .025]))
        P.append([(.93, 0), (1.12, -.14), (1.05, 0), (1.12, .14)])
        P.append([(.42, -.09), (.52, -.19), (.62, -.085)])
    elif name == 'eel':
        pts = []
        for i in range(41):
            t = i / 40; pts.append((t * 1.5, .16 * math.sin(t * 7.2) * (.4 + t * .6)))
        w = lambda t: .075 * (1 - t) ** .5 + .012
        up = [(x, y - w(i / 40)) for i, (x, y) in enumerate(pts)]
        dn = [(x, y + w(i / 40)) for i, (x, y) in enumerate(pts)][::-1]
        P.append(up + dn)
        P.append([(-.02, -.06), (-.1, 0), (-.02, .06)])
    elif name == 'cutlass':
        P.append(spindle([0, .1, .15, .14, .1, .05, .02], [0, .08, .11, .1, .07, .04, .02]))
        # the bill: a curved cutlass blade, with a hand-guard where it meets the head
        P.append([(.04, -.03), (-.25, -.07), (-.5, -.2), (-.62, -.34), (-.5, -.12), (-.25, .02), (.04, .03)])
        P.append([(.0, -.13), (.07, -.15), (.09, .1), (.02, .12)])
        P.append([(.2, -.14), (.3, -.42), (.38, -.3), (.5, -.22), (.62, -.12)])
        P.append([(.95, 0), (1.2, -.3), (1.08, 0), (1.2, .26)])
    elif name == 'puffer':
        c = [(.5 + .34 * math.cos(a / 30 * math.pi), .34 * math.sin(a / 30 * math.pi)) for a in range(60)]
        P.append(c)
        P.append([(.82, -.05), (1.0, -.14), (.96, 0), (1.0, .14), (.82, .05)])
        P.append([(.5, -.33), (.47, -.5), (.56, -.56), (.6, -.5), (.54, -.47), (.56, -.33)])
        for a in (40, 75, 110, 250, 285, 320):
            r = math.radians(a); P.append([(.5 + .32 * math.cos(r - .09), .32 * math.sin(r - .09)), (.5 + .43 * math.cos(r), .43 * math.sin(r)), (.5 + .32 * math.cos(r + .09), .32 * math.sin(r + .09))])
    elif name == 'parrot':
        P.append(spindle([0, .16, .23, .22, .15, .07, .03], [0, .13, .2, .2, .13, .06, .03]))
        P.append([(.02, -.05), (-.1, .0), (-.06, .07), (.03, .08)])
        P.append([(.12, -.2), (.1, -.4), (.2, -.3), (.24, -.46), (.31, -.31), (.4, -.42), (.44, -.24)])
        P.append([(.95, -.02), (1.5, -.28), (1.15, -.05), (1.45, 0), (1.15, .05), (1.5, .28), (.95, .02)])
    elif name == 'shark':
        P.append(spindle([.1, .15, .17, .15, .1, .05, .02], [.1, .1, .11, .1, .07, .04, .02]))
        # the armoured head: a blunt helmet with a ram edge
        P.append([(-.06, -.17), (.2, -.2), (.24, -.05), (.2, .13), (-.06, .11), (-.12, -.02)])
        P.append([(.38, -.15), (.5, -.48), (.6, -.14)])
        P.append([(.3, .1), (.42, .3), (.46, .1)])
        P.append([(.95, 0), (1.25, -.42), (1.08, -.02), (1.18, .2)])
    elif name == 'ray':
        P.append([(0, 0), (.3, -.12), (.55, -.62), (.6, -.1), (.85, 0), (.6, .1), (.55, .62), (.3, .12)])
        P.append([(.8, -.02), (1.5, -.015), (1.5, .015), (.8, .02)])
        # the tail ends in an anchor
        P.append([(1.42, -.16), (1.5, -.12), (1.56, 0), (1.5, .12), (1.42, .16), (1.5, .04), (1.5, -.04)])
        P.append([(.02, -.05), (-.1, -.13), (-.04, -.02)]); P.append([(.02, .05), (-.1, .13), (-.04, .02)])
    elif name == 'koi':
        P.append(spindle([0, .13, .19, .19, .14, .07, .03], [0, .12, .18, .18, .13, .06, .03]))
        P.append([(.93, -.02), (1.3, -.5), (1.6, -.42), (1.32, -.2), (1.7, -.06), (1.3, 0), (1.7, .1), (1.32, .22), (1.55, .46), (1.25, .44), (.93, .02)])
        P.append([(.25, -.17), (.4, -.42), (.7, -.34), (.72, -.12)])
        P.append([(.35, .16), (.3, .42), (.55, .3), (.55, .14)])
    elif name == 'seaking':
        P.append(spindle([.05, .2, .26, .27, .27, .27, .27], [.03, .16, .2, .22, .22, .22, .22]))
        P.append([(.2, -.24), (.05, -.62), (.34, -.3)])
        P.append([(.38, -.26), (.3, -.5), (.5, -.28)])
        P.append([(.02, .04), (-.3, .3), (-.34, .52), (-.2, .3), (.06, .1)])
        for i in range(5):
            x = .5 + i * .11; P.append([(x, -.26), (x + .05, -.4), (x + .1, -.26)])
    return P

def draw(img, name, x, y, size, col, flip=False, curve=0.0, rot=0.0):
    """size = pixels for one unit of length"""
    d = ImageDraw.Draw(img, 'RGBA')
    for poly in parts(name):
        pts = bend(poly, curve) if curve else poly
        out = []
        for px, py in pts:
            if flip: px = 1 - px
            c, s = math.cos(rot), math.sin(rot)
            qx, qy = (px - .5) * c - py * s, (px - .5) * s + py * c
            out.append((x + qx * size, y + qy * size))
        d.polygon(out, fill=col)

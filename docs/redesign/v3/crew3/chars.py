# crew3/chars.py: the crew figures. Runs inside Blender:  blender -b --python chars.py -- <outdir> <who> <body> [yaw]
#   who: swordsman ...      body: chibi | hero | blox (the proportions being tried)
# Figures face -Y (the viewer); +X is the viewer's right. Heights are in units of about a third of the figure.
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector as V
from lib import *

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, WHO, BODY = argv[0], argv[1], argv[2]
YAW = float(argv[3]) if len(argv) > 3 else -14.0
GOLD = '#FFC440'


def limb(a, b, c, r, **kw):
    a, b, c = V(a), V(b), V(c)
    return tube([a, a.lerp(b, 0.55), b, b.lerp(c, 0.45), c], [r[0], (r[0] + r[1]) * 0.51, r[1], (r[1] + r[2]) * 0.5, r[2]], **kw)


def skull(hr, chin=0.86, n=10, **kw):
    prof = []
    for i in range(n + 1):
        th = math.pi * i / n; z = -math.cos(th); rr = math.sin(th)
        if z < 0: rr *= 1 - (1 - chin) * (-z) ** 1.3
        prof.append((rr * hr[0], z * hr[2]))
    prof[0] = (0, -hr[2]); prof[-1] = (0, hr[2])
    return lathe(prof, sides=18, sy=hr[1] / hr[0], **kw)


def katana(parent, length=1.45, glow=True, wrap='#2B2F45', name='katana'):
    """a drawn blade in its own space: the grip runs from z = -0.36 to 0, the blade from 0 up to `length`. Its flat side
    faces the viewer, its cutting edge is on +X and it curves back toward -X"""
    tube([(0, 0, -0.36), (0, 0, -0.02)], [(0.045, 0.052)] * 2, sides=8, parent=parent, col=wrap, cls='cloth', key=name + 'grip', name=name + 'grip', up=(0, -1, 0))
    ball((0.055, 0.047, 0.035), parent=parent, loc=(0, 0, -0.385), col=GOLD, cls='metal', key=name + 'gold', name=name + 'pommel')
    lathe([(0.0, -0.035), (0.14, -0.03), (0.15, 0.0), (0.14, 0.03), (0.0, 0.035)], sides=12, parent=parent, col=GOLD, cls='metal', key=name + 'gold', name=name + 'guard')
    n = 7; pts = []; rr = []
    for i in range(n):
        t = i / (n - 1); pts.append((-0.10 * t * t * length, 0, 0.04 + t * length)); w = 0.095 * (1 - 0.22 * t) if i < n - 1 else 0.012
        rr.append((0.024 if i < n - 1 else 0.008, w))
    tube(pts, rr, sides=8, cap=('flat', 'point'), parent=parent, col='#C3D2E0', cls='metal', key=name + 'blade', name=name + 'blade', up=(0, -1, 0), sub=1)
    if glow:      # the cutting edge is lit: a thin line the page can make pulse
        tube([(p[0] + rr[i][1] * 0.96, 0, p[2]) for i, p in enumerate(pts[:-1])] + [(pts[-1][0], 0, pts[-1][2])], [0.036] * (n - 1) + [0.008], sides=6, cap=('flat', 'point'), parent=parent, col='#7DF0FF', cls='glow', em=1.0, key=name + 'edge', name=name + 'edge', sub=1)


def sheathed(parent, col, length=1.25, name='sh', hilt=True, wrap='#2B2F45'):
    """a sword in its scabbard, in its own space: the scabbard's mouth at 0, running down -Z with a slight curve; the grip above"""
    n = 6; pts = [(0, 0.10 * (i / (n - 1)) ** 2 * length, -(i / (n - 1)) * length) for i in range(n)]
    tube(pts, [(0.075, 0.055)] * (n - 1) + [(0.06, 0.045)], sides=8, parent=parent, col=col, cls='gloss', key=name, name=name, up=(0, -1, 0))
    for zz in (-0.04, -length * 0.42): tube([(0, 0.10 * (zz / length) ** 2 * length, zz - 0.035), (0, 0.10 * (zz / length) ** 2 * length, zz + 0.035)], [(0.088, 0.068)] * 2, sides=8, cap=('flat', 'flat'), parent=parent, col=GOLD, cls='metal', key=name + 'gold', name=name + 'band', up=(0, -1, 0), sub=1)
    if hilt:
        lathe([(0.0, 0.015), (0.125, 0.02), (0.135, 0.045), (0.125, 0.07), (0.0, 0.075)], sides=12, parent=parent, col=GOLD, cls='metal', key=name + 'gold', name=name + 'guard')
        tube([(0, 0, 0.08), (0, -0.02, 0.44)], [(0.050, 0.045)] * 2, sides=8, parent=parent, col=wrap, cls='cloth', key=name + 'grip', name=name + 'grip', up=(0, -1, 0))
        ball((0.052, 0.047, 0.035), parent=parent, loc=(0, -0.02, 0.46), col=GOLD, cls='metal', key=name + 'gold', name=name + 'pommel')


def boot(x, y, yaw, col, sole='#15100D', s=1.0, name='boot'):
    g = group(name, loc=(x, y, 0), rot=(0, 0, yaw))
    tube([(0, 0.16 * s, 0.17 * s), (0, -0.06 * s, 0.18 * s), (0, -0.34 * s, 0.15 * s)], [(0.17 * s, 0.20 * s), (0.18 * s, 0.24 * s), (0.14 * s, 0.22 * s)], sides=10, parent=g, col=col, cls='gloss', key=name, name=name + 'foot')
    tube([(0, 0.18 * s, 0.045 * s), (0, -0.06 * s, 0.045 * s), (0, -0.37 * s, 0.045 * s)], [(0.045 * s, 0.21 * s), (0.045 * s, 0.25 * s), (0.045 * s, 0.23 * s)], sides=10, parent=g, col=sole, cls='cloth', key=name + 'sole', name=name + 'sole')
    return g


def sword_head(hr, loc, rot, SKIN, COAT, HAIR, blox=False):
    G = group('head', loc=loc, rot=rot)
    proj = group('proj', parent=G, scale=hr)
    fm = face_mat(SKIN, os.path.join(OUT, 'face_swordsman.png'), proj)
    if blox: lathe([(0, -hr[2]), (hr[0] * 0.80, -hr[2]), (hr[0], -hr[2] * 0.72), (hr[0], hr[2] * 0.72), (hr[0] * 0.80, hr[2]), (0, hr[2])], sides=18, sy=hr[1] / hr[0], parent=G, col=SKIN, cls='skin', key='head', name='skull', mat=fm)
    else: skull(hr, chin=0.86, parent=G, col=SKIN, cls='skin', key='head', name='skull', mat=fm)
    for s in (-1, 1): ball((hr[0] * 0.14, hr[1] * 0.10, hr[2] * 0.20), parent=G, loc=(s * hr[0] * 0.98, 0.03, -hr[2] * 0.08), col=SKIN, cls='skin', key='head', name='ear')
    def hairline(a): return 0.30 if abs(a) < 62 else (0.30 + (abs(a) - 62) / 40 * (-0.56) if abs(a) < 102 else -0.26 - (abs(a) - 102) / 78 * 0.30)
    cap((hr[0] * 1.08, hr[1] * 1.09, hr[2] * 1.12), edge=hairline, parent=G, col=HAIR, cls='hair', key='hair', name='hair')
    def clump(az, pol, ln, w, lean=0.0):      # one hard lock of hair: a flattened spike rooted on the skull
        az = math.radians(az); pol = math.radians(pol)
        d = V((math.sin(pol) * math.sin(az), -math.sin(pol) * math.cos(az), math.cos(pol))).normalized()
        b = V((d.x * hr[0], d.y * hr[1], d.z * hr[2])) * 0.86; side = V((math.cos(az), math.sin(az), 0)); up2 = V((0, 0, 1)); bend = side * lean + up2 * ln * 0.30
        tube([b, b + d * ln * 0.40 + bend * 0.2, b + d * ln * 0.78 + bend * 0.65, b + d * ln + bend], [(w * 0.80, w), (w * 0.70, w * 0.92), (w * 0.38, w * 0.52), 0.012], sides=8, cap=(None, 'point'), parent=G, col=HAIR, cls='hair', key='hair', name='spike', sub=2, up=tuple(d.cross(side)))
    for az, pol, ln, w, lean in ((-25, 36, 0.60, 0.36, -0.06), (25, 34, 0.66, 0.36, 0.08), (0, 14, 0.62, 0.38, 0.0), (-70, 50, 0.60, 0.36, -0.16), (72, 48, 0.62, 0.36, 0.18), (-112, 62, 0.50, 0.34, -0.14), (114, 60, 0.52, 0.34, 0.14),
                                 (-150, 48, 0.56, 0.38, -0.06), (152, 46, 0.58, 0.38, 0.06), (180, 30, 0.60, 0.40, 0.0), (180, 66, 0.46, 0.36, 0.0), (-48, 18, 0.56, 0.34, -0.05), (50, 20, 0.54, 0.34, 0.05)):
        clump(az, pol, ln * hr[2] * 1.15, w * hr[0], lean * hr[0])
    for sgn in (-1, 1):      # a lock in front of each ear, under the bandana
        tube([(sgn * hr[0] * 0.90, -hr[1] * 0.34, hr[2] * 0.26), (sgn * hr[0] * 0.95, -hr[1] * 0.30, -hr[2] * 0.02), (sgn * hr[0] * 0.90, -hr[1] * 0.34, -hr[2] * 0.30)], [(0.05, 0.09), (0.05, 0.08), 0.012], sides=7, cap=(None, 'point'), parent=G, col=HAIR, cls='hair', key='hair', name='lock', sub=1)
    # the bandana: a band round the brow, knotted behind, its two tails blown sideways
    zb0, zb1 = 0.27 * hr[2], 0.60 * hr[2]
    def rb(z): return 1.085 * math.sqrt(max(0.0, 1 - (z / (hr[2] * 1.02)) ** 2))
    lathe([(rb(zb0) * hr[0] * 0.97, zb0 - 0.015), (rb(zb0) * hr[0], zb0), (rb((zb0 + zb1) / 2) * hr[0] * 1.015, (zb0 + zb1) / 2), (rb(zb1) * hr[0], zb1), (rb(zb1) * hr[0] * 0.97, zb1 + 0.015)], sides=20, sy=hr[1] / hr[0], parent=G, col=COAT, key='bandana', name='bandana')
    kb = V((hr[0] * 0.55, hr[1] * 0.92, (zb0 + zb1) / 2)); ball((0.09, 0.08, 0.08), parent=G, loc=kb, col=COAT, key='bandana', name='bknot')
    for dz, ln in ((0.10, 0.62), (-0.10, 0.50)):
        tube([kb, kb + V((ln * 0.45, 0.05, dz * 0.6 + 0.05)), kb + V((ln * 0.80, 0.02, dz)), kb + V((ln, 0.0, dz - 0.07))], [(0.03, 0.07), (0.03, 0.085), (0.03, 0.08), (0.02, 0.04)], sides=8, parent=G, col=COAT, key='bandana', name='btail', up=(0, -1, 0))




def swordsman(P):
    SKIN = '#E6AC7C'; COAT = '#1F7059'; SASH = '#CF3B2E'; PANTS = '#272B3F'; BOOT = '#2E231D'; HAIR = '#2A2E3C'
    k = P['k']      # body scale relative to the chibi build
    # ---- legs and boots
    for s in (-1, 1):
        hip = (s * P['hipx'], 0, P['hipz']); knee = (s * P['kneex'], -0.05, P['kneez']); ank = (s * P['footx'], 0.02, 0.36 * k)
        limb(hip, knee, ank, (P['thigh'], P['thigh'] * 0.92, P['thigh'] * 0.88), col=PANTS, key='pants', name='leg')
        tube([(ank[0], 0.02, 0.50 * k), (ank[0], 0.03, 0.20 * k)], [0.235 * k, 0.215 * k], sides=10, cap=('flat', 'flat'), col=BOOT, cls='gloss', key='boot%d' % s, name='shaft')
        tube([(ank[0], 0.02, 0.47 * k), (ank[0], 0.02, 0.54 * k)], [0.26 * k, 0.26 * k], sides=10, cap=('flat', 'flat'), col=GOLD, cls='metal', key='cuff', name='cuff', sub=1)
        boot(ank[0], 0.0, s * 16, BOOT, s=k, name='boot%d' % s)
    # ---- torso (bare under the open coat), coat, sash
    lathe(P['torso'], sides=16, sx=P['tsx'], sy=P['tsy'], col=SKIN, cls='skin', key='chest', name='torso')
    coat = P['coat']; a0 = 24.0
    lathe(coat, sides=18, sx=P['tsx'] * 1.03, sy=P['tsy'] * 1.06, a0=a0, a1=360 - a0, thick=0.05, col=COAT, key='coat', name='coat')
    for s in (-1, 1):      # gold along the coat's open edge
        ar = math.radians(a0) * s
        tube([(r * math.sin(ar) * P['tsx'] * 1.03, -r * math.cos(ar) * P['tsy'] * 1.06 - 0.01, z) for r, z in coat], [0.036] * len(coat), sides=6, col=GOLD, cls='metal', key='trim', name='trim', sub=1)
    w0, w1 = P['waist']; wr = P['waistr']
    lathe([(wr * 0.80, w0 - 0.02), (wr * 1.04, w0), (wr * 1.09, (w0 + w1) / 2), (wr * 1.04, w1), (wr * 0.80, w1 + 0.02)], sides=16, sx=P['tsx'] * 1.03, sy=P['tsy'] * 1.10, col=SASH, key='sash', name='sash')
    kn = V((-0.30 * P['tsx'], -wr * P['tsy'] * 1.16, (w0 + w1) / 2)); ball((0.10, 0.08, 0.09), loc=kn, col=SASH, key='sash', name='knot')
    for dx, ln in ((-0.10, 0.52), (0.05, 0.40)):
        tube([kn, kn + V((dx * 0.5, -0.03, -ln * 0.5)), kn + V((dx, 0.02, -ln))], [(0.03, 0.075), (0.03, 0.085), (0.02, 0.06)], sides=8, col=SASH, key='sash', name='tail')
    # ---- neck and arms
    tube([(0, 0, P['neck'][0]), (0, -0.01, P['neck'][1])], [P['neckr']] * 2, sides=10, cap=('flat', 'flat'), col=SKIN, cls='skin', key='neck', name='neck')
    shx, shz = P['sh']; ar = P['arm']
    # the viewer's left arm: a drawn blade resting on the shoulder
    S = V((-shx, 0, shz)); E = S + V((-0.30, -0.02, -0.36)) * P['al']; Wr = E + V((-0.05, -0.26, 0.20)) * P['al']
    limb(S, S.lerp(E, 0.5), E, (ar * 1.12, ar * 1.10, ar * 1.0), col=COAT, key='sleeveL', name='sleeveL')
    limb(E, E.lerp(Wr, 0.5), Wr, (ar, ar * 1.05, ar * 1.12), col=SKIN, cls='skin', key='armL', name='forearmL')
    tube([E.lerp(Wr, 0.45), E.lerp(Wr, 0.92)], [ar * 1.20, ar * 1.26], sides=10, cap=('flat', 'flat'), col='#2B2F45', cls='gloss', key='bracerL', name='bracerL')
    hand = Wr + (Wr - E).normalized() * ar * 0.9; ball((ar * 1.25, ar * 1.2, ar * 1.25), loc=hand, col=SKIN, cls='skin', key='handL', name='handL')
    ball((ar * 0.55, ar * 0.6, ar * 0.6), loc=hand + V((ar * 0.9, -ar * 0.7, ar * 0.5)), col=SKIN, cls='skin', key='handL', name='thumbL')
    kg = group('blade', loc=hand + V((0.0, -0.03, 0.20)), rot=(4, 13, 180)); katana(kg, length=1.30 * P['al'] + 0.12)
    # the viewer's right arm: hand resting on the two blades still at the hip
    S = V((shx, 0, shz)); E = S + V((0.30, 0.06, -0.36)) * P['al']; Wr = V((P['hilt'][0] - 0.10, P['hilt'][1] - 0.14, P['hilt'][2] + 0.46))
    limb(S, S.lerp(E, 0.5), E, (ar * 1.12, ar * 1.10, ar * 1.0), col=COAT, key='sleeveR', name='sleeveR')
    limb(E, E.lerp(Wr, 0.5), Wr, (ar, ar * 1.05, ar * 1.12), col=SKIN, cls='skin', key='armR', name='forearmR')
    tube([E.lerp(Wr, 0.40), E.lerp(Wr, 0.90)], [ar * 1.20, ar * 1.26], sides=10, cap=('flat', 'flat'), col='#2B2F45', cls='gloss', key='bracerR', name='bracerR')
    ball((ar * 1.25, ar * 1.2, ar * 1.2), loc=Wr + V((-0.05, -0.05, 0.02)), col=SKIN, cls='skin', key='handR', name='handR')
    ball((ar * 0.55, ar * 0.6, ar * 0.6), loc=Wr + V((-0.20, -0.14, 0.10)), col=SKIN, cls='skin', key='handR', name='thumbR')
    # ---- the three scabbards, fanned at the hip: two still hold their swords, the third is empty (its blade is on his shoulder)
    hx, hy, hz = P['hilt']
    for i, (c, tilt, dy, hilt) in enumerate((('#F3ECDD', 22, 0.00, True), ('#B92A22', 33, 0.07, True), ('#25262E', 44, 0.14, False))):
        g = group('sh%d' % i, loc=(hx + 0.02 * i, hy + dy, hz - 0.03 * i), rot=(16, -tilt, 0)); sheathed(g, c, length=1.18 * P['al'] + 0.1, name='sh%d' % i, hilt=hilt)
    # ---- head
    sword_head(P['hr'], (0, -0.02, P['hz']), (-5, 3, 6), SKIN, COAT, HAIR)


def blk(a, b, w, d, **kw):
    """a block from point a to point b, w wide and d deep"""
    a, b = V(a), V(b); o = box((w, d, (b - a).length), loc=(a + b) / 2, **kw); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (b - a).to_track_quat('Z', 'Y'); return o


def swordsman_blox(P=None):
    """the same swordsman built the Roblox way: blocks for the body, a can for the head, the gear as accessories"""
    SKIN = '#E6AC7C'; COAT = '#1F7059'; SASH = '#CF3B2E'; PANTS = '#272B3F'; BOOT = '#2E231D'; HAIR = '#2A2E3C'
    for s in (-1, 1):
        blk((s * 0.31, 0, 1.22), (s * 0.34, 0, 0.56), 0.56, 0.50, col=PANTS, key='pants', name='leg', bevel=0.05)
        blk((s * 0.34, 0, 0.60), (s * 0.36, 0, 0.0), 0.62, 0.56, col=BOOT, cls='gloss', key='boot%d' % s, name='boot', bevel=0.06)
        blk((s * 0.36, -0.20, 0.14), (s * 0.38, -0.46, 0.12), 0.62, 0.28, col=BOOT, cls='gloss', key='boot%d' % s, name='toe', bevel=0.06)
        blk((s * 0.345, 0, 0.66), (s * 0.345, 0, 0.56), 0.68, 0.62, col=GOLD, cls='metal', key='cuff', name='cuff', bevel=0.03)
    blk((0, 0, 1.20), (0, 0, 2.30), 1.20, 0.60, col=SKIN, cls='skin', key='chest', name='torso', bevel=0.06)
    for s in (-1, 1):      # the coat: two panels and a back, open down the middle
        blk((s * 0.43, 0, 2.34), (s * 0.47, 0, 0.74), 0.46, 0.70, col=COAT, key='coat', name='coatside', bevel=0.05)
        blk((s * 0.20, -0.36, 2.32), (s * 0.24, -0.37, 0.76), 0.06, 0.06, col=GOLD, cls='metal', key='trim', name='trim', bevel=0.02)
    blk((0, 0.20, 2.34), (0, 0.22, 0.74), 1.30, 0.32, col=COAT, key='coat', name='coatback', bevel=0.05)
    blk((0, 0, 1.26), (0, 0, 1.58), 1.38, 0.78, col=SASH, key='sash', name='sash', bevel=0.05)
    blk((-0.40, -0.42, 1.42), (-0.46, -0.44, 0.92), 0.16, 0.06, col=SASH, key='sash', name='tail', bevel=0.02); blk((-0.24, -0.42, 1.42), (-0.22, -0.44, 1.02), 0.14, 0.06, col=SASH, key='sash', name='tail', bevel=0.02)
    blk((0, 0, 2.28), (0, 0, 2.44), 0.34, 0.34, col=SKIN, cls='skin', key='neck', name='neck', bevel=0.04)
    # arms: upper block, lower block, a block hand
    S = V((-0.86, 0, 2.12)); E = S + V((-0.16, -0.04, -0.52)); Wr = E + V((-0.02, -0.34, 0.30))
    blk(S + V((0, 0, 0.12)), E, 0.46, 0.46, col=COAT, key='sleeveL', name='upL', bevel=0.05); blk(E, Wr, 0.44, 0.44, col=SKIN, cls='skin', key='armL', name='loL', bevel=0.05)
    blk(E.lerp(Wr, 0.35), E.lerp(Wr, 0.85), 0.50, 0.50, col='#2B2F45', cls='gloss', key='bracerL', name='bracerL', bevel=0.04)
    hand = Wr + (Wr - E).normalized() * 0.16; blk(Wr - (Wr - E).normalized() * 0.04, hand + (Wr - E).normalized() * 0.16, 0.46, 0.46, col=SKIN, cls='skin', key='handL', name='handL', bevel=0.07)
    kg = group('blade', loc=hand + V((0.0, -0.02, 0.22)), rot=(4, 10, 180)); katana(kg, length=1.55)
    S = V((0.86, 0, 2.12)); E = S + V((0.14, 0.04, -0.52)); Wr = V((0.36, -0.46, 1.74))
    blk(S + V((0, 0, 0.12)), E, 0.46, 0.46, col=COAT, key='sleeveR', name='upR', bevel=0.05); blk(E, Wr, 0.44, 0.44, col=SKIN, cls='skin', key='armR', name='loR', bevel=0.05)
    blk(E.lerp(Wr, 0.30), E.lerp(Wr, 0.80), 0.50, 0.50, col='#2B2F45', cls='gloss', key='bracerR', name='bracerR', bevel=0.04)
    blk(Wr - (Wr - E).normalized() * 0.04, Wr + (Wr - E).normalized() * 0.30, 0.46, 0.46, col=SKIN, cls='skin', key='handR', name='handR', bevel=0.07)
    for i, (c, tilt, dy, hilt) in enumerate((('#F3ECDD', 22, 0.00, True), ('#B92A22', 33, 0.07, True), ('#25262E', 44, 0.14, False))):
        g = group('sh%d' % i, loc=(0.62 + 0.02 * i, -0.36 + dy, 1.30 - 0.03 * i), rot=(16, -tilt, 0)); sheathed(g, c, length=1.36, name='sh%d' % i, hilt=hilt)
    sword_head((0.60, 0.60, 0.52), (0, -0.02, 2.94), (-4, 3, 6), SKIN, COAT, HAIR, blox=True)


BODIES = {
    # the chunky figure: a third of it is head
    'chibi': dict(k=1.0, hz=2.36, hr=(0.63, 0.60, 0.61), neck=(1.66, 1.86), neckr=0.18, sh=(0.64, 1.56), arm=0.165, al=1.0, hipx=0.21, hipz=1.00, kneex=0.31, kneez=0.62, footx=0.37, thigh=0.235,
                  torso=[(0, 0.88), (0.30, 0.90), (0.42, 1.00), (0.41, 1.16), (0.48, 1.38), (0.56, 1.56), (0.50, 1.68), (0.22, 1.76), (0, 1.78)], tsx=1.14, tsy=0.70,
                  coat=[(0.46, 1.74), (0.60, 1.60), (0.53, 1.40), (0.46, 1.18), (0.47, 1.00), (0.57, 0.80), (0.66, 0.62)], waist=(0.98, 1.24), waistr=0.47, hilt=(0.50, -0.30, 1.04)),
    # closer to the show: long legs, a wide chest, a smaller head
    'hero': dict(k=1.0, hz=2.74, hr=(0.43, 0.42, 0.44), neck=(2.20, 2.36), neckr=0.15, sh=(0.74, 2.10), arm=0.17, al=1.28, hipx=0.21, hipz=1.36, kneex=0.30, kneez=0.82, footx=0.40, thigh=0.235,
                 torso=[(0, 1.24), (0.30, 1.26), (0.40, 1.36), (0.37, 1.54), (0.50, 1.84), (0.64, 2.08), (0.58, 2.20), (0.22, 2.28), (0, 2.30)], tsx=1.16, tsy=0.66,
                 coat=[(0.50, 2.26), (0.68, 2.12), (0.56, 1.86), (0.43, 1.56), (0.44, 1.36), (0.56, 1.02), (0.70, 0.70)], waist=(1.34, 1.58), waistr=0.44, hilt=(0.48, -0.28, 1.40)),
}

reset()
(swordsman_blox if BODY == 'blox' else swordsman)(BODIES.get(BODY))
ST['root'].rotation_euler = (0, 0, math.radians(YAW))
bpy.context.view_layer.update()
print('META', render(OUT, '%s_%s' % (WHO, BODY), beauty='beauty' in argv))

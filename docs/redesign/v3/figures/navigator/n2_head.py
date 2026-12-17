# navigator stage 2: her head (softer and rounder than the swordsman's), small ears, and LONG WAVY HAIR that is skinned to bones so it can bend. Opens s1.blend.
import sys, os, math, random; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, mesh, cloth
from mathutils import Vector as V
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's1.blend'))
body = bpy.data.objects['GEO-body_female_stylized']; arm = bpy.data.objects['rig']
print('N2 cut', rig.cut_by_weight(body, 'Head', 0.55))
hj = rig.bone_point(arm, 'Head'); SKIN = '#EFAE80'
HH = 0.555; WW = 0.262      # head height chin to crown, half width at the cheekbones
G = bpy.data.objects.new('HEAD', None); bpy.context.scene.collection.objects.link(G); G.location = (0, hj.y - 0.030, hj.z - 0.070)
# outline tables, bottom to top. Against the swordsman: a smaller, rounder chin, fuller cheeks lower down, a rounder skull
ZF = [0.015, 0.06, 0.13, 0.22, 0.32, 0.43, 0.54, 0.65, 0.76, 0.86, 0.94, 0.985]
WF = [0.14, 0.32, 0.54, 0.76, 0.91, 0.99, 1.00, 0.985, 0.92, 0.78, 0.55, 0.22]
FR = [0.140, 0.180, 0.212, 0.234, 0.248, 0.256, 0.260, 0.258, 0.243, 0.206, 0.148, 0.060]
BK = [-0.070, -0.012, 0.070, 0.152, 0.218, 0.258, 0.278, 0.282, 0.268, 0.230, 0.162, 0.064]
SQ = [2.0, 2.0, 2.10, 2.18, 2.20, 2.18, 2.12, 2.08, 2.03, 2.0, 2.0, 2.0]
rings = []; N = 26
for i in range(N):
    t = ZF[0] + (ZF[-1] - ZF[0]) * i / (N - 1); w = mesh.spline(ZF, WF, t) * WW; f = mesh.spline(ZF, FR, t); b = mesh.spline(ZF, BK, t)
    rings.append((t * HH, w, (b - f) / 2, (b + f) / 2, mesh.spline(ZF, SQ, t)))
head = mesh.loft(rings, sides=40, name='head', col=SKIN, cls='skin', key='head', parent=G, sub=2)
def features(p):
    x, y, z = p; zf = z / HH
    if y < 0:
        dz = zf - 0.375; k = math.exp(-(x / 0.017) ** 2) * math.exp(-(dz / (0.050 if dz > 0 else 0.018)) ** 2); y -= 0.022 * k      # a small soft nose
        y += 0.008 * math.exp(-((zf - 0.47) / 0.07) ** 2) * (math.exp(-((abs(x) - 0.105) / 0.06) ** 2))      # the eyes sit in a shallow plane
    return V((x, y, z))
mesh.push(head, features)
for s in (-1, 1):      # small ears, mostly under the hair
    mesh.ball((0.026, 0.050, 0.068), name='ear', col=SKIN, cls='skin', key='head', parent=G, loc=(s * WW * 0.99, 0.030, HH * 0.39), rot=(-8, s * 22, s * -20), sub=2)
# ---- hair. A cap gives the hairline; a side-swept fringe; a strand in front of each ear; and the long wavy mass down the back to the waist.
HAIR = '#EE7420'; C = V((0, 0.010, HH * 0.56)); R = V((WW * 1.035, 0.290, HH * 0.47))      # the skull under the hair: centre and radii (in the head's own space)
def hairline(a):      # how low the cap reaches, by direction (0 front, 180 back), as height / HH
    a = abs(a)
    if a < 40: return 0.775
    if a < 62: return 0.775 + (a - 40) / 22 * (0.52 - 0.775)
    if a < 80: return 0.52 + (a - 62) / 18 * (0.30 - 0.52)
    return 0.30 + (a - 80) / 100 * (0.12 - 0.30)
verts = [C + V((0, 0, R.z))]; faces = []; SD = 40; RG = 9
for k in range(SD):
    a = 360.0 * k / SD; aa = a if a <= 180 else a - 360; ar = math.radians(a); zb = hairline(aa) * HH; tb = math.acos(max(-0.98, min(0.98, (zb - C.z) / R.z)))
    for i in range(1, RG + 1):
        th = tb * i / RG; verts.append(C + V((R.x * 1.02 * math.sin(th) * math.sin(ar), -R.y * 1.02 * math.sin(th) * math.cos(ar), R.z * 1.03 * math.cos(th))))
for k in range(SD):
    k2 = (k + 1) % SD; faces.append((0, 1 + k * RG, 1 + k2 * RG))
    for i in range(RG - 1):
        a = 1 + k * RG + i; b = 1 + k2 * RG + i; faces.append((a, a + 1, b + 1, b))
parts = [mesh.obj('haircap', verts, faces, col=HAIR, cls='hair', key='hair', parent=G, thick=0.024, sub=2)]
random.seed(11)
def skull(az, z, k=1.06):
    """a point on the hair's surface over the skull, in direction az (0 front, 90 her left) at height z (head space); below the skull's widest part it hangs straight"""
    s = math.sqrt(max(0.0, 1 - ((z - C.z) / R.z) ** 2)) if z > C.z else 1.0; a = math.radians(az)
    return V((R.x * s * math.sin(a) * k, C.y - R.y * s * math.cos(a) * k, z))
def strand(pts, w, thick=0.020, tip=0.4, up=None, sides=8):
    n = len(pts); rad = [(thick * (1 - (1 - tip) * (i / (n - 1)) ** 2), w * (0.75 + 0.25 * math.sin(math.pi * min(1, i / (n - 1) * 1.6))) * (1 - (1 - tip) * (i / (n - 1)) ** 3)) for i in range(n)]
    parts.append(mesh.tube(pts, rad, sides=sides, cap=('round', 'round'), up=up, name='lock', col=HAIR, cls='hair', key='hair', parent=G, sub=1))
# v4 (owner: "her hair is odd"): the swordsman's hair works because it is SCULPTED FROM DISTINCT LOCKS that catch light. So the top of her head is locks too:
# they swirl out of a parting on her right, over the skull, down to where the long fall begins. The smooth cap is only what shows between them.
PART = -62
for azi in range(-170, 191, 19):
    aa = (azi + 180) % 360 - 180
    if -46 < aa < 46: continue
    pts = []; turn_by = ((azi - PART + 180) % 360 - 180); wj = random.uniform(-5, 5)
    for j in range(7):
        t = j / 6; pts.append(skull(PART + (turn_by + wj) * t ** 0.72, HH * (0.992 - (0.58 + 0.06 * random.random()) * t ** 1.35), 1.050 + 0.034 * math.sin(math.pi * t)))
    strand(pts, random.uniform(0.066, 0.080), thick=0.036, tip=0.55, up=tuple(skull(aa, 0.72 * HH, 1.0) - C))
# the fringe: thick locks swept across the forehead from the parting, standing off the brow, tips at different heights
for az0, az1, ztip, w in ((-54, -64, 0.47, 0.052), (-36, -46, 0.585, 0.060), (-20, -10, 0.665, 0.064), (-5, 13, 0.690, 0.066), (12, 31, 0.650, 0.064), (29, 49, 0.580, 0.060), (47, 64, 0.47, 0.052)):
    pts = [skull(PART * 0.55 + az0 * 0.45, 0.955 * HH, 1.03)]
    for j in range(1, 5):
        t = j / 4; az = az0 + (az1 - az0) * t ** 1.3; z = (0.955 + (ztip - 0.955) * t) * HH; pts.append(skull(az, z, 1.085 + 0.045 * math.sin(math.pi * t)))
    strand(pts, w, thick=0.030, tip=0.30, up=tuple(skull((az0 + az1) / 2, 0.75 * HH, 1.0) - C))
# measurements of the body the hair must lie ON, never in: the back and the chest at a few heights (the arms are left out)
gz = G.location.z; gy = G.location.y
def torso(zw):
    ex = cloth.extent(body, zw - 0.03, zw + 0.03, xlim=(-0.105, 0.105)); return ex if ex else (-0.10, 0.10, -0.08, 0.08)
zsh = rig.bone_point(arm, 'UpperArm.L').z; zhip = rig.bone_point(arm, 'UpperLeg.L').z; zneck = rig.bone_point(arm, 'Neck').z
print('N2 shoulder z %.3f hip z %.3f neck z %.3f head space origin z %.3f' % (zsh, zhip, zneck, gz))
def back_pt(az, zw, out=0.030):      # world point just behind the back at height zw, in direction az (180 = straight back), returned in head space
    x0, x1, y0, y1 = torso(zw); a = math.radians(az); rx = (x1 - x0) / 2 + out; ry = (y1 - y0) / 2 + out; cy = (y0 + y1) / 2
    return V((rx * math.sin(a), cy - ry * math.cos(a) - gy, zw - gz))
# the long mass. v1 and v2 were bundles of separate locks: they read as tentacles under a knitted cap. Long hair is ONE BODY first: a broad cape lofted from
# the back of the skull down behind the shoulders to the hips, then waved by rule, then a few locks laid on it so the surface and the tips break up.
x0, x1, y0, y1 = torso(zsh); yb0 = y1 + 0.028 - gy; ztip = zhip - 0.03 - gz
cape_rings = [(ztip, 0.160, yb0 + 0.030, 0.026, 2.4), (ztip + 0.07, 0.205, yb0 + 0.036, 0.034, 2.6), (ztip + 0.17, 0.230, yb0 + 0.042, 0.042, 2.7), (-0.06, 0.248, yb0 + 0.052, 0.052, 2.7),
              (0.04, 0.262, 0.185, 0.105, 2.5), (0.16, 0.272, 0.170, 0.132, 2.3), (0.30, 0.268, 0.165, 0.140, 2.2), (0.40, 0.230, 0.150, 0.130, 2.1)]
cape = mesh.loft(cape_rings, sides=48, name='cape', col=HAIR, cls='hair', key='hair', parent=G, sub=2)
def waves(p):
    t = max(0.0, min(1.0, (0.10 - p.z) / (0.10 - ztip))); cy = yb0 + 0.05; a = math.atan2(p.x, p.y - cy + 0.10)
    k = 1.0 + t * (0.15 * math.sin(5 * a + 12 * p.z) + 0.06 * math.sin(11 * a + 1.7 - 9 * p.z)); back = max(0.0, p.y - yb0)      # only the outside waves: the side against the back stays flat
    sway = 0.050 * t * math.sin(15.0 * p.z + 0.6)      # the whole fall swings left and right as it drops: a wavy outline, not a curtain
    return V((p.x * (1 + (k - 1) * 0.8) + sway, p.y + back * (k - 1) * 1.6, p.z - 0.115 * t * t * (0.5 + 0.5 * math.sin(5 * a + 0.9))))      # the hem ends in points
mesh.push(cape, waves); parts.append(cape)
def on_cape(u, zh, out=0.012):      # a point on the cape's outside: u from -1 (her right edge) to 1 (her left edge), at head-space height zh
    t = max(0.0, min(1.0, (0.30 - zh) / (0.30 - ztip))); w = mesh.spline([0, 0.25, 0.45, 0.62, 0.80, 1.0], [0.268, 0.268, 0.255, 0.240, 0.215, 0.150], t)
    c = mesh.spline([0, 0.25, 0.45, 0.62, 0.80, 1.0], [0.165, 0.180, yb0 + 0.058, yb0 + 0.052, yb0 + 0.046, yb0 + 0.036], t); d = mesh.spline([0, 0.25, 0.45, 0.62, 0.80, 1.0], [0.140, 0.110, 0.058, 0.052, 0.044, 0.030], t)
    a = u * math.radians(82); return V(((w + out) * math.sin(a), c + (d + out) * math.cos(a), zh))
for i, u0 in enumerate((-0.92, -0.62, -0.30, 0.02, 0.33, 0.64, 0.93)):
    ph = random.uniform(0, 6.28); ln = random.uniform(0.92, 1.10); pts = []
    for j in range(9):
        t = j / 8; zh = 0.34 + (ztip - 0.03 * ln - 0.34) * t * ln; pts.append(on_cape(u0 + 0.17 * math.sin(ph + 6.0 * t) * (0.25 + t) + 0.040 * math.sin(15.0 * zh + 0.6) * t / 0.2 * 0.2, max(zh, ztip - 0.10), out=-0.012 + 0.024 * min(1.0, t * 3)))
    strand(pts, random.uniform(0.060, 0.074), thick=0.024, tip=0.22, up=tuple(V((math.sin(u0 * 1.4), math.cos(u0 * 1.4), 0))), sides=8)
for sgn in (-1, 1):      # at each edge of the fall two big locks swing OUT and curl up at the tip: seen from the front they give the hair an outline that is not a sheet
    for q, (u1, zs, ze, flare) in enumerate(((1.00, 0.20, ztip + 0.10, 0.085), (0.92, 0.10, ztip + 0.02, 0.060))):
        pts = []
        for j in range(8):
            t = j / 7; zh = zs + (ze - zs) * t; pts.append(on_cape(sgn * (u1 + 0.10 * math.sin(3.0 * t + q)), zh, out=0.006 + flare * t ** 2.2) + V((sgn * flare * 0.5 * t ** 3, 0, 0.045 * max(0.0, t - 0.78) / 0.22)))
        strand(pts, 0.058 - 0.008 * q, thick=0.026, tip=0.20, up=tuple(V((sgn * 0.9, 0.45, 0))), sides=8)
for s in (-1, 1):      # a strand in front of each ear, down over the collarbone
    x0, x1, y0, y1 = torso(zsh - 0.02); ph = 1.0 + s
    pts = [skull(s * 66, 0.56 * HH, 1.04), skull(s * 70, 0.36 * HH, 1.09), skull(s * 66, 0.16 * HH, 1.02), V((s * 0.150, y0 - gy + 0.035, zneck + 0.005 - gz)), V((s * 0.128, y0 - gy - 0.012, zsh - 0.035 - gz)), V((s * 0.120, y0 - gy - 0.026, zsh - 0.090 - gz))]
    pts[-1] = pts[-1] + V((s * 0.022, -0.012, 0.012)); strand(pts, 0.031, thick=0.015, tip=0.16, up=(0, -1, 0))      # thinner, tapering to a curled tip (v1's read as rope)
bpy.context.view_layer.update()
hair = mesh.clay(parts, voxel=0.0075, smooth=3, name='hair', col=HAIR, cls='hair', key='hair')
# the hair bends: above the nape it follows the head, below it follows two hair bones that hang from the chest (so a head turn twists it, as real hair)
mw = hair.matrix_world.copy(); hair.data.transform(mw); hair.matrix_world.identity(); bpy.context.view_layer.update()
x0, x1, y0, y1 = torso(zsh); yb = y1 + 0.03; zmid = (zneck + zhip) / 2 + 0.03
rig.add_bone(arm, 'Hair1', (0, yb, zneck + 0.01), (0, yb + 0.01, zmid), 'UpperTorso'); rig.add_bone(arm, 'Hair2', (0, yb + 0.01, zmid), (0, yb + 0.02, zhip - 0.02), 'Hair1')
gh = hair.vertex_groups.new(name='Head'); g1 = hair.vertex_groups.new(name='Hair1'); g2 = hair.vertex_groups.new(name='Hair2')
sm = lambda a, b, x: max(0.0, min(1.0, (x - a) / (b - a)))
for v in hair.data.vertices:
    z = v.co.z; t1 = sm(zneck + 0.07, zneck - 0.07, z); t2 = sm(zmid + 0.07, zmid - 0.07, z)      # 0 above, 1 below
    w0 = 1 - t1; w2 = t1 * t2; w1 = t1 * (1 - t2)
    for g, w in ((gh, w0), (g1, w1), (g2, w2)):
        if w > 1e-4: g.add([v.index], w, 'REPLACE')
m = hair.modifiers.new('Armature', 'ARMATURE'); m.object = arm; hair.parent = arm
rig.attach(G, arm, 'Head')
print('N2 head top', G.location.z + HH, 'chin', G.location.z, 'hair verts', len(hair.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's2.blend'))
base.grey_views(OUT, 's2', views=((0, 0), (40, 5), (90, 0), (180, 0)), target=(0, 0, 0.85), ortho=1.95)
base.grey_views(OUT, 's2h', views=((0, 0), (35, 5)), target=(0, 0, 1.28), ortho=0.95, res=(640, 640))

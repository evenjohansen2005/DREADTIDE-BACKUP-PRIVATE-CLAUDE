# swordsman stage 2: our own anime head (lofted from outline numbers read off the references), ears, and the hair mass. Opens s1.blend.
import sys, os, math, random; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, mesh
from mathutils import Vector as V
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's1.blend'))
body = bpy.data.objects['GEO-body_male_stylized']; arm = bpy.data.objects['rig']
print('S2 cut', rig.cut_by_weight(body, 'Head', 0.55))
hj = rig.bone_point(arm, 'Head')
HH = 0.58; WW = 0.272      # head height chin to crown, half width at the cheekbones
G = bpy.data.objects.new('HEAD', None); bpy.context.scene.collection.objects.link(G); G.location = (0, hj.y - 0.035, hj.z - 0.075)      # the chin's level; the head overlaps the short neck
# outline tables, bottom to top: height (fraction), half width (fraction), front and back reach from the head's axis (metres), squareness
ZF = [0.015, 0.06, 0.13, 0.22, 0.32, 0.43, 0.54, 0.65, 0.76, 0.86, 0.94, 0.985]
WF = [0.15, 0.33, 0.55, 0.75, 0.90, 0.98, 1.00, 0.985, 0.92, 0.78, 0.55, 0.22]
FR = [0.150, 0.190, 0.222, 0.243, 0.256, 0.264, 0.268, 0.266, 0.250, 0.212, 0.152, 0.062]
BK = [-0.070, -0.010, 0.075, 0.160, 0.228, 0.268, 0.288, 0.292, 0.277, 0.237, 0.167, 0.066]
SQ = [2.0, 2.05, 2.25, 2.35, 2.35, 2.30, 2.20, 2.12, 2.05, 2.0, 2.0, 2.0]
rings = []; N = 26
for i in range(N):
    t = ZF[0] + (ZF[-1] - ZF[0]) * i / (N - 1); w = mesh.spline(ZF, WF, t) * WW; f = mesh.spline(ZF, FR, t); b = mesh.spline(ZF, BK, t)
    rings.append((t * HH, w, (b - f) / 2, (b + f) / 2, mesh.spline(ZF, SQ, t)))
head = mesh.loft(rings, sides=40, name='head', col='#E3A77A', cls='skin', key='head', parent=G, sub=2)
def features(p):
    x, y, z = p; zf = z / HH
    if y < 0:
        dz = zf - 0.385; k = math.exp(-(x / 0.020) ** 2) * math.exp(-(dz / (0.060 if dz > 0 else 0.020)) ** 2); y -= 0.030 * k      # a small pointed nose, sharp underneath
        y -= 0.006 * math.exp(-((zf - 0.60) / 0.045) ** 2) * math.exp(-(x / 0.17) ** 4)      # the brow, a little forward
        y += 0.010 * math.exp(-((zf - 0.47) / 0.07) ** 2) * (math.exp(-((abs(x) - 0.105) / 0.06) ** 2))      # the eyes sit in a shallow plane
    return V((x, y, z))
mesh.push(head, features)
for s in (-1, 1):      # ears: low on the sides, standing out a little
    e = mesh.ball((0.032, 0.060, 0.082), name='ear', col='#E3A77A', cls='skin', key='head', parent=G, loc=(s * WW * 1.01, 0.030, HH * 0.395), rot=(-8, s * 26, s * -24), sub=2)
    mesh.push(e, lambda p, s=s: V((p.x - s * 0.016 * math.exp(-((p.y + 0.004) / 0.030) ** 2 - (p.z / 0.045) ** 2) * (1 if p.x * s > 0 else 0), p.y, p.z)))
# ---- hair: a cap that gives the hairline, then the mass: short hard locks standing up and out all over the crown
HAIR = '#2C9A57'; C = V((0, 0.012, HH * 0.56)); R = V((WW * 1.035, 0.300, HH * 0.47))      # the skull under the hair: centre and radii
def hairline(a):      # how low the hair reaches, by direction (0 front, 180 back), as height / HH
    a = abs(a)
    if a < 38: return 0.770 - 0.02 * math.cos(math.radians(a * 4.7))
    if a < 58: return 0.770 + (a - 38) / 20 * (0.600 - 0.770)
    if a < 72: return 0.600 + (a - 58) / 14 * (0.400 - 0.600)      # the sideburn, down in front of the ear
    if a < 84: return 0.400 + (a - 72) / 12 * (0.600 - 0.400)      # back up
    if a < 112: return 0.600      # over the ear
    return 0.600 + (a - 112) / 68 * (0.22 - 0.600)      # down to the nape
verts = [C + V((0, 0, R.z))]; faces = []; SD = 40; RG = 8
for k in range(SD):
    a = 360.0 * k / SD; aa = a if a <= 180 else a - 360; ar = math.radians(a); zb = hairline(aa) * HH; tb = math.acos(max(-0.98, min(0.98, (zb - C.z) / R.z)))
    for i in range(1, RG + 1):
        th = tb * i / RG; verts.append(C + V((R.x * 1.02 * math.sin(th) * math.sin(ar), -R.y * 1.02 * math.sin(th) * math.cos(ar), R.z * 1.03 * math.cos(th))))
for k in range(SD):
    k2 = (k + 1) % SD; faces.append((0, 1 + k * RG, 1 + k2 * RG))
    for i in range(RG - 1):
        a = 1 + k * RG + i; b = 1 + k2 * RG + i; faces.append((a, a + 1, b + 1, b))
parts = [mesh.obj('haircap', verts, faces, col=HAIR, cls='hair', key='hair', parent=G, thick=0.040, sub=2)]
random.seed(5)
def lock(az, pol, ln, w, up=0.55, lean=0.0, flat=0.55):
    """one hard lock: rooted on the skull in direction (az, pol), standing mostly UP (`up` blends its direction toward the sky)"""
    a = math.radians(az); p = math.radians(pol); d = V((math.sin(p) * math.sin(a), -math.sin(p) * math.cos(a), math.cos(p)))
    root = C + V((d.x * R.x, d.y * R.y, d.z * R.z)) * 0.90; axis = (d * (1 - up) + V((0, 0, 1)) * up).normalized(); side = V((math.cos(a), math.sin(a), 0))
    axis = (axis + side * lean).normalized(); bend = (V((0, 0, 1)) - axis * axis.z) * 0.20 * ln
    pts = [root, root + axis * ln * 0.34 + bend * 0.15, root + axis * ln * 0.70 + bend * 0.6, root + axis * ln + bend]
    parts.append(mesh.tube(pts, [(w * flat, w), (w * flat * 0.92, w * 0.94), (w * flat * 0.58, w * 0.60), 0.006], sides=8, cap=('round', 'round'), up=tuple(axis.cross(side).normalized()), name='lock', col=HAIR, cls='hair', key='hair', parent=G, sub=1))
rowsL = [  # polar angle from the crown, how many round the head, length, width, how much they stand up. v2: a low, wide, untidy brush (v1 stood tall like a crown)
    (0, 1, 0.115, 0.098, 1.0), (18, 5, 0.125, 0.102, 0.66), (36, 8, 0.130, 0.104, 0.46), (54, 10, 0.128, 0.102, 0.28), (70, 12, 0.120, 0.096, 0.14), (84, 12, 0.108, 0.088, 0.04)]
for pol, n, ln, w, up in rowsL:
    for i in range(n):
        az = 360.0 * (i + random.uniform(0.0, 0.9)) / n + random.uniform(-12, 12); aa = (az + 180) % 360 - 180
        zroot = C.z + R.z * math.cos(math.radians(pol))
        if zroot < hairline(aa) * HH + 0.020: continue      # no lock below the hairline (the forehead and the ears stay clear)
        u2 = min(1.0, up * random.uniform(0.7, 1.3)); u2 = max(u2, 0.78) if abs(aa) < 65 else u2      # locks over the face sweep UP, never forward (a forward one read as a horn)
        lock(az, pol + random.uniform(-8, 8), ln * random.uniform(0.70, 1.35), w * random.uniform(0.85, 1.15), u2, lean=random.uniform(-0.42, 0.42))
for az, pol, ln, up in ((-26, 45, 0.090, 0.70), (-9, 42, 0.075, 0.72), (9, 42, 0.080, 0.72), (27, 45, 0.095, 0.70), (-46, 50, 0.100, 0.66), (46, 50, 0.100, 0.66)):      # small tufts along the front hairline
    lock(az, pol, ln, 0.060, up=up, lean=az / 160.0)
bpy.context.view_layer.update()
hair = mesh.clay(parts, voxel=0.0075, smooth=3, name='hair', col=HAIR, cls='hair', key='hair')
mw = hair.matrix_world.copy(); hair.parent = G; hair.matrix_world = mw
rig.attach(G, arm, 'Head')
print('S2 head top', G.location.z + HH, 'chin', G.location.z)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's2.blend'))
base.grey_views(OUT, 's2', views=((0, 0), (40, 5)), target=(0, 0, 0.95), ortho=2.1)
base.grey_views(OUT, 's2h', views=((0, 0), (35, 5), (90, 0)), target=(0, 0, 1.45), ortho=0.95, res=(640, 640))

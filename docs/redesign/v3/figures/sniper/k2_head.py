# sniper stage 2: his head with THE NOSE as real shape, a goatee, the bushy curly hair as a mass of round curls, and the white hat with goggles and headphones. Opens s1.blend.
import sys, os, math, random; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, mesh
from mathutils import Vector as V
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's1.blend'))
body = bpy.data.objects['GEO-body_male_stylized']; arm = bpy.data.objects['rig']
print('K2 cut', rig.cut_by_weight(body, 'Head', 0.55))
hj = rig.bone_point(arm, 'Head'); SKIN = '#C98E62'; HAIR = '#1E1B22'; HAT = '#F1ECDD'
HH = 0.565; WW = 0.262
G = bpy.data.objects.new('HEAD', None); bpy.context.scene.collection.objects.link(G); G.location = (0, hj.y - 0.035, hj.z - 0.072)
# a longer, more oval face than the other two: narrower jaw, the widest point higher
ZF = [0.015, 0.06, 0.13, 0.22, 0.32, 0.43, 0.54, 0.65, 0.76, 0.86, 0.94, 0.985]
WF = [0.15, 0.32, 0.52, 0.72, 0.87, 0.96, 1.00, 0.99, 0.93, 0.79, 0.56, 0.22]
FR = [0.150, 0.188, 0.218, 0.238, 0.252, 0.260, 0.264, 0.262, 0.247, 0.210, 0.150, 0.060]
BK = [-0.070, -0.010, 0.074, 0.158, 0.224, 0.264, 0.284, 0.288, 0.273, 0.234, 0.165, 0.065]
SQ = [2.0, 2.02, 2.15, 2.25, 2.25, 2.22, 2.15, 2.10, 2.04, 2.0, 2.0, 2.0]
rings = []; N = 26
for i in range(N):
    t = ZF[0] + (ZF[-1] - ZF[0]) * i / (N - 1); w = mesh.spline(ZF, WF, t) * WW; f = mesh.spline(ZF, FR, t); b = mesh.spline(ZF, BK, t)
    rings.append((t * HH, w, (b - f) / 2, (b + f) / 2, mesh.spline(ZF, SQ, t)))
head = mesh.loft(rings, sides=40, name='head', col=SKIN, cls='skin', key='head', parent=G, sub=2)
def features(p):
    x, y, z = p; zf = z / HH
    if y < 0: y += 0.008 * math.exp(-((zf - 0.50) / 0.07) ** 2) * (math.exp(-((abs(x) - 0.105) / 0.06) ** 2))      # the eyes sit in a shallow plane
    return V((x, y, z))
mesh.push(head, features)
# THE NOSE: straight out, long, a little droop, round at the end. It is the first thing a fan checks, so it is shape and not paint.
zn = 0.400 * HH; yf = -mesh.spline(ZF, FR, 0.400) + 0.012
nose = mesh.tube([V((0, yf + 0.03, zn + 0.004)), V((0, yf - 0.060, zn + 0.004)), V((0, yf - 0.125, zn - 0.002)), V((0, yf - 0.185, zn - 0.010))], [0.040, 0.034, 0.031, 0.029], sides=12, cap=('round', 'round'), name='nose', col=SKIN, cls='skin', key='head', parent=G, sub=2)
for s in (-1, 1):
    e = mesh.ball((0.030, 0.056, 0.076), name='ear', col=SKIN, cls='skin', key='head', parent=G, loc=(s * WW * 1.00, 0.030, HH * 0.40), rot=(-8, s * 24, s * -22), sub=2)
goat = mesh.tube([V((0, -0.128, 0.030)), V((0, -0.146, 0.004)), V((0, -0.150, -0.020))], [(0.020, 0.036), (0.020, 0.030), 0.012], sides=8, name='goatee', col=HAIR, cls='hair', key='hair', parent=G, sub=2)
# ---- hair: a bushy black mass of ROUND CURLS: a low cap, a big puff tied behind the head, curls in front of the ears and under the hat's brim
C = V((0, 0.012, HH * 0.56)); R = V((WW * 1.035, 0.295, HH * 0.47)); random.seed(7); parts = []
def skull(az, z, k=1.04):
    s = math.sqrt(max(0.0, 1 - ((z - C.z) / R.z) ** 2)) if z > C.z else 1.0; a = math.radians(az)
    return V((R.x * s * math.sin(a) * k, C.y - R.y * s * math.cos(a) * k, z))
def curl(p, r): parts.append(mesh.ball((r, r, r * 0.92), name='curl', col=HAIR, cls='hair', key='hair', parent=G, loc=p, rot=(random.uniform(0, 90), random.uniform(0, 90), 0), sub=1))
for az in range(70, 291, 14):      # round the back and sides of the head, from the hat down to the nape
    for zf in (0.62, 0.48, 0.34, 0.20):
        curl(skull(az + random.uniform(-5, 5), zf * HH + random.uniform(-0.01, 0.01), 1.05 + random.uniform(0, 0.05)), random.uniform(0.050, 0.068))
PUFF = V((0, C.y + R.y + 0.12, HH * 0.30))      # the puff: a ball of curls behind the head
for i in range(46):
    u = random.uniform(-1, 1); th = random.uniform(0, 2 * math.pi); rr = math.sqrt(1 - u * u); d = V((rr * math.cos(th), rr * math.sin(th) * 0.85, u)); curl(PUFF + V((d.x * 0.185, d.y * 0.150, d.z * 0.170)), random.uniform(0.055, 0.080))
parts.append(mesh.ball((0.17, 0.14, 0.155), name='puffcore', col=HAIR, cls='hair', key='hair', parent=G, loc=PUFF, sub=2))
for s in (-1, 1):      # curls in front of each ear, down to the jaw
    for zf, k, r in ((0.60, 1.05, 0.046), (0.50, 1.07, 0.044), (0.40, 1.07, 0.040), (0.31, 1.05, 0.034)): curl(skull(s * 64 + random.uniform(-3, 3), zf * HH, k), r)
bpy.context.view_layer.update()
hair = mesh.clay(parts, voxel=0.008, smooth=2, name='hair', col=HAIR, cls='hair', key='hair'); mw = hair.matrix_world.copy(); hair.parent = G; hair.matrix_world = mw
# ---- the hat: a soft white crown and a wide brim that waves; it sits low, down to the brows. Goggles on its front, orange headphones over the ears.
ZH = 0.705 * HH
crown = mesh.loft([(ZH - 0.02, WW * 1.10, C.y, R.y * 1.09, 2.2), (ZH + 0.06, WW * 1.12, C.y, R.y * 1.10, 2.3), (ZH + 0.15, WW * 1.06, C.y + 0.005, R.y * 1.05, 2.5), (ZH + 0.205, WW * 0.94, C.y + 0.01, R.y * 0.93, 2.5), (ZH + 0.232, WW * 0.70, C.y + 0.012, R.y * 0.70, 2.3), (ZH + 0.240, WW * 0.36, C.y + 0.012, R.y * 0.36, 2.0), (ZH + 0.236, WW * 0.10, C.y + 0.012, R.y * 0.10, 2.0)], sides=40, name='hat', col=HAT, key='hat', parent=G, sub=2)
brim = mesh.lathe([(WW * 1.02, ZH + 0.010, C.y), (WW * 1.20, ZH - 0.002, C.y), (WW * 1.35, ZH - 0.028, C.y), (WW * 1.38, ZH - 0.040, C.y), (WW * 1.34, ZH - 0.046, C.y), (WW * 1.18, ZH - 0.022, C.y), (WW * 1.00, ZH - 0.014, C.y)], sides=40, sy=(R.y * 1.08) / (WW * 1.02), name='hatbrim', col=HAT, key='hat', parent=G, sub=2)
def wave(p):
    a = math.atan2(p.x, -(p.y - C.y)); r = math.hypot(p.x, p.y - C.y); k = max(0.0, (r - WW) / (WW * 0.38)); return V((p.x, p.y, p.z + k * (0.030 * math.sin(3 * a + 0.5) + 0.016 * math.sin(5 * a + 2.0)) + 0.030 * k * max(0.0, math.cos(a))))      # the front of the brim turns up a little: the face must show
mesh.push(brim, wave)
band = mesh.lathe([(WW * 1.125, ZH + 0.030, C.y), (WW * 1.165, ZH + 0.040, C.y), (WW * 1.165, ZH + 0.072, C.y), (WW * 1.125, ZH + 0.082, C.y)], sides=40, sy=(R.y * 1.135) / (WW * 1.15), name='hatband', col='#3A3F4A', key='hatband', parent=G, sub=2)      # the goggles' strap round the crown
for s in (-1, 1):
    gp = V((s * 0.085, C.y - R.y * 1.115, ZH + 0.058))
    mesh.ball((0.062, 0.030, 0.052), name='gogglerim', col='#6B6F78', cls='metal', key='goggle', parent=G, loc=gp, sub=2); mesh.ball((0.048, 0.030, 0.040), name='gogglelens', col='#9FD6E8', cls='gloss', key='lens', parent=G, loc=gp + V((0, -0.012, 0)), sub=2)
    # (the orange headphones of the references are left out: under the curls and the hat they could not be seen, and they kept his raised hand away from his head)
rig.attach(G, arm, 'Head')
print('K2 head top', G.location.z + HH, 'hat top', G.location.z + ZH + 0.26, 'hair verts', len(hair.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's2.blend'))
base.grey_views(OUT, 's2', views=((0, 0), (40, 5), (90, 0), (180, 0)), target=(0, 0, 0.95), ortho=2.15)
base.grey_views(OUT, 's2h', views=((0, 0), (35, 5)), target=(0, 0, 1.42), ortho=1.05, res=(640, 640))

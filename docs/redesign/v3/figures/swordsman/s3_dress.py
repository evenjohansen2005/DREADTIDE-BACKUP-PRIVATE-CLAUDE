# swordsman stage 3: clothes cut from the body (coat, trousers), the sash, boots, the arm bandana and three sheathed swords. Rest pose. Opens s2.blend.
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, mesh, cloth
from mathutils import Vector as V, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's2.blend'))
body = bpy.data.objects['GEO-body_male_stylized']; arm = bpy.data.objects['rig']; body['col'] = '#E3A77A'; body['cls'] = 'skin'; body['key'] = 'skin'
bp = lambda b, t=0.0: rig.bone_point(arm, b, t)
zp = bp('LowerTorso').z; zc = bp('UpperTorso').z; zn = bp('Neck').z; kneez = bp('LowerLeg.L').z; anklez = bp('Foot.L').z
ZS = zp + 0.075; SH = 0.066      # the sash: its middle height and half its height
print('S3 heights pelvis %.3f chest %.3f neck %.3f knee %.3f ankle %.3f sash %.3f' % (zp, zc, zn, kneez, anklez, ZS))
COAT = '#17593F'; EDGE = '#0E3D2B'; SASH = '#931F3C'; PANTS = '#22242F'; BOOT = '#1C1C24'; GOLD = '#F2B63C'; BAND = '#1B1D24'
side = lambda p: '.L' if p.x > 0 else '.R'
# ---- trousers: the legs and hips of the body, pushed out a little
BOOT_TOP = kneez - 0.085      # tall boots, to under the knee; the top stays well below the skirt's hem so a boot can never poke through it
trousers = cloth.shell(body, arm, 'trousers', keep=lambda i, p, w: w('LowerTorso', 'UpperLeg', 'LowerLeg') > 0.5 and anklez + 0.04 < p.z < ZS + 0.03,      # down INTO the boot, so its edge never shows
                       offset=lambda i, p, w: 0.012, smooth=6, thick=0.0, col=PANTS, key='trousers')
# ---- the coat's top: chest, shoulders and sleeves to mid forearm, open in a V down to the sash
zV = ZS + SH + 0.004; ztop = zn + 0.012; kV = 0.150 / (ztop - zV)      # a wide V: the chest shows down to the sash
def keep_coat(i, p, w):
    if w('UpperTorso', 'LowerTorso', 'Clavicle', 'UpperArm', 'LowerArm') < 0.5 or w('Neck') > 0.30 or p.z < ZS - 0.035: return False
    if w('LowerArm') > 0.5 and cloth.bone_t(arm, 'LowerArm' + side(p), p) > 0.52: return False
    if p.y < 0.0 and p.z > zV and abs(p.x) < (p.z - zV) * kV: return False
    return True
def off_coat(i, p, w):
    a = w('UpperArm') + w('LowerArm')
    if a > 0.5:
        s = 0.5 * max(0.0, min(1.0, cloth.bone_t(arm, 'UpperArm' + side(p), p))) if w('UpperArm') > w('LowerArm') else 0.5 + 0.5 * max(0.0, min(1.0, cloth.bone_t(arm, 'LowerArm' + side(p), p) / 0.52))
        return 0.016 + 0.021 * s      # the sleeve widens toward the cuff (v1's 0.030 made the arm across the chest bulky)
    return 0.018
def snap_coat(p):
    if p.y < 0.0 and p.z > zV - 0.03 and abs(abs(p.x) - max(p.z - zV, 0) * kV) < 0.035: return V((math.copysign(max(p.z - zV, 0) * kV, p.x), p.y, p.z))
    return None
shx = bp('UpperArm.L').x - 0.015
def post_coat(p):      # what makes it read as a sewn coat: a seam round each armhole, a rolled hem on each sleeve, soft creases above the elbow, a seam down the back
    d = 0.0; sd = side(p)
    if abs(p.x) > shx:
        tu = cloth.bone_t(arm, 'UpperArm' + sd, p); tl = cloth.bone_t(arm, 'LowerArm' + sd, p)
        d -= 0.007 * math.exp(-((tu - 0.05) / 0.045) ** 2)
        if tu > 0.95: d += 0.011 * math.exp(-((tl - 0.47) / 0.055) ** 2)
        for t0 in (0.66, 0.80, 0.94): d -= 0.0045 * math.exp(-((tu - t0) / 0.028) ** 2)
    elif p.y > 0.03: d -= 0.0045 * math.exp(-(p.x / 0.007) ** 2)
    return d
coat = cloth.shell(body, arm, 'coat', keep=keep_coat, offset=off_coat, smooth=7, thick=0.014, snap=snap_coat, post=post_coat, col=COAT, key='coat')
# the collar: one band up the right edge of the V, round the back of the neck, and down the left edge
path = []
for sgn in (-1, 1):
    seg = []
    for j in range(7):
        z = zV + (ztop - zV) * j / 6; x = sgn * (z - zV) * kV; q, n = cloth.surface(coat, (x, -0.6, z)); seg.append(q + n * 0.004)
    path.append(seg)
back = []
for j in range(1, 6):
    a = math.pi * j / 6; q, n = cloth.surface(coat, (-0.150 * math.cos(a) * 1.6, 0.6 * math.sin(a) + 0.02, ztop + 0.02)); back.append(V((-0.150 * math.cos(a), q.y * 0.62 + 0.02, ztop + 0.006 + 0.016 * math.sin(a))))
pts = path[0] + back + path[1][::-1]
collar = mesh.tube(pts, [(0.011, 0.022)] * len(pts), sides=8, cap=('round', 'round'), up=(0, -1, 0), name='collar', col=EDGE, key='coatedge', sub=2)
m = collar.modifiers.new('Armature', 'ARMATURE'); m.object = arm; vg = collar.vertex_groups.new(name='UpperTorso'); vg.add(list(range(len(collar.data.vertices))), 1.0, 'REPLACE'); collar.parent = arm
# ---- the coat's skirt: from under the sash down to the shin, flaring; and the sash over the join
x0, x1, y0, y1 = cloth.extent(trousers, ZS - 0.04, ZS + 0.02); rx = (x1 - x0) / 2 + 0.012; ry = (y1 - y0) / 2 + 0.012; cy = (y0 + y1) / 2      # the waist, measured on the hips (never on the coat: its sleeves hang beside it)
print('S3 waist half width %.3f half depth %.3f' % (rx, ry))
HEM = kneez - 0.035
srings = []; NS = 9
for j in range(NS):      # from under the sash (j = 0) down to the hem: never tighter than the hips at that height, wider and wider below
    t = j / (NS - 1); z = ZS + 0.035 - (ZS + 0.035 - HEM) * t; ex = cloth.extent(trousers, max(z - 0.03, BOOT_TOP), max(z + 0.03, BOOT_TOP + 0.06))
    hw = (ex[1] - ex[0]) / 2 + 0.014; hd = (ex[3] - ex[2]) / 2 + 0.016; hc = (ex[2] + ex[3]) / 2; fl = 1.0 + 0.62 * t ** 1.5
    srings.append((z, max(hw, rx * fl), hc * (1 - t) + (cy - 0.012) * t, max(hd, ry * fl * 1.02), 2.25))
skirt = mesh.loft(srings[::-1], sides=56, caps=False, name='skirt', col=COAT, key='coat', thick=0.014, sub=2)
def folds(p):      # the cloth hangs in a few soft folds that deepen toward the hem
    t = max(0.0, min(1.0, (ZS - 0.02 - p.z) / (ZS - 0.02 - HEM))); a = math.atan2(p.x, -(p.y - cy)); k = 1.0 + t ** 1.4 * (0.050 * math.sin(5 * a + 0.7) + 0.030 * math.sin(9 * a + 2.0) + 0.018 * math.sin(14 * a + 4.1))
    return V((p.x * k, cy + (p.y - cy) * k, p.z + 0.012 * t * math.sin(5 * a + 0.7)))
mesh.push(skirt, folds)
wrap = []
for j in range(8):      # the wrap's edge: runs on from the bottom of the V, slanting to his left, down to the hem
    z = zV - 0.02 - (zV - 0.02 - HEM) * j / 7; x = 0.012 + 0.085 * (j / 7); q, n = cloth.surface(skirt, (x, -0.8, z)); wrap.append(q + n * 0.010 if z < ZS - SH else V((x, q.y - 0.02, z)))
wrapb = mesh.tube(wrap, [(0.010, 0.020)] * len(wrap), sides=8, up=(0, -1, 0), name='wrap', col=EDGE, key='coatedge', sub=2)
tog = []
for j, z in enumerate((ZS - SH - 0.055, ZS - SH - 0.125, ZS - SH - 0.195)):      # three gold toggles across the wrap
    t = (zV - 0.02 - z) / (zV - 0.02 - HEM); x = 0.012 + 0.085 * t; q, n = cloth.surface(skirt, (x, -0.8, z))
    tog.append(mesh.tube([q + n * 0.018 + V((-0.045, 0, 0.004)), q + n * 0.020, q + n * 0.018 + V((0.045, 0, -0.004))], [0.011, 0.014, 0.011], sides=8, name='toggle', col=GOLD, cls='metal', key='gold', sub=2))
sx0, sx1, sy0, sy1 = cloth.extent(skirt, ZS - 0.02, ZS + 0.02); srx = (sx1 - sx0) / 2 + 0.012; sry = (sy1 - sy0) / 2 + 0.012; scy = (sy0 + sy1) / 2
sash = mesh.lathe([(srx * 0.90, ZS - SH - 0.012, scy), (srx * 1.00, ZS - SH, scy), (srx * 1.035, ZS - SH * 0.4, scy), (srx * 1.035, ZS + SH * 0.4, scy), (srx * 1.00, ZS + SH, scy), (srx * 0.90, ZS + SH + 0.012, scy)],
                  sides=28, sy=sry / srx, name='sash', col=SASH, key='sash', sub=2)
ka = math.radians(-58); kn = V((srx * 1.04 * math.sin(ka), scy - sry * 1.04 * math.cos(ka), ZS - 0.005))      # the knot sits on his right hip, the ends hang long
knot = mesh.ball((0.040, 0.034, 0.038), name='knot', col=SASH, key='sash', loc=kn + V((-0.012, -0.012, 0)), sub=2)
tails = []
for dx, dy, ln, wd in ((-0.075, -0.010, 0.330, 0.036), (-0.020, -0.030, 0.250, 0.030)):
    tails.append(mesh.tube([kn + V((-0.01, -0.012, -0.01)), kn + V((dx * 0.45, dy * 0.6 - 0.020, -ln * 0.35)), kn + V((dx * 0.85, dy - 0.022, -ln * 0.72)), kn + V((dx * 1.12, dy - 0.010, -ln))],
                           [(0.012, wd * 0.8), (0.011, wd), (0.010, wd * 1.05), (0.007, wd * 0.7)], sides=8, up=(0, -1, 0), name='sashtail', col=SASH, key='sash', sub=2))
# what hangs gets its own bone, so it can sway in the animation and still export to Roblox
rig.add_bone(arm, 'Skirt', (0, cy, ZS), (0, cy, ZS - 0.22), 'LowerTorso')
for i in (0, 1): rig.add_bone(arm, 'SashEnd%d' % i, kn, kn + V((-0.02, 0, -0.22)), 'LowerTorso')
for o in [sash, knot]: rig.attach(o, arm, 'LowerTorso')
for o in [skirt, wrapb] + tog: rig.attach(o, arm, 'Skirt')
for i, o in enumerate(tails): rig.attach(o, arm, 'SashEnd%d' % i)
# what the skirt hides is cut away, so a moving thigh can never poke through it
import bmesh
bm = bmesh.new(); bm.from_mesh(trousers.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > HEM + 0.075], context='VERTS'); bm.to_mesh(trousers.data); bm.free(); trousers.data.update()
# ---- boots: shaft on the shin, a big round foot, a sole
killed = 0
for b in ('Foot.L', 'Foot.R', 'Toe.L', 'Toe.R'): killed += rig.cut_by_weight(body, b, 0.5)
for s, sg in (('.L', 1), ('.R', -1)):
    ex = cloth.extent(body, anklez + 0.03, BOOT_TOP, xlim=(0, 1) if sg > 0 else (-1, 0)); rs = max(ex[1] - ex[0], ex[3] - ex[2]) / 2
    top = bp('LowerLeg' + s, 1 - (BOOT_TOP - anklez) / (kneez - anklez)); ank = bp('LowerLeg' + s, 1.0)
    shaft = mesh.tube([top + V((0, 0, 0.01)), top.lerp(ank, 0.5), V((ank.x, ank.y, 0.085))], [rs + 0.014, rs + 0.002, rs - 0.004], sides=14, cap=(None, 'round'), name='boot' + s, col=BOOT, cls='gloss', key='boot' + s, thick=0.012, sub=2)
    cuff = mesh.tube([top + V((0, 0, -0.030)), top + V((0, 0, 0.018))], [rs + 0.019, rs + 0.022], sides=14, cap=('round', 'round'), name='cuff' + s, col=BOOT, cls='gloss', key='bootcuff' + s, sub=2)
    fx = ank.x + sg * 0.006; heel = ank.y + 0.075; toe = ank.y - 0.215; w = rs + 0.006
    foot = mesh.tube([V((fx, heel, 0.072)), V((fx, ank.y - 0.02, 0.076)), V((fx + sg * 0.006, toe + 0.075, 0.070)), V((fx + sg * 0.008, toe, 0.060))], [(0.058, w * 0.92), (0.062, w), (0.060, w * 1.08), (0.046, w * 0.92)],
                     sides=14, name='bootfoot' + s, col=BOOT, cls='gloss', key='boot' + s, sub=2)
    sole = mesh.tube([V((fx, heel + 0.012, 0.014)), V((fx, ank.y - 0.02, 0.014)), V((fx + sg * 0.008, toe - 0.010, 0.014))], [(0.014, w * 0.90), (0.014, w * 0.98), (0.014, w * 0.94)], sides=14, name='sole' + s, col='#0B0B10', key='sole', sub=2)
    for o in (shaft, cuff): rig.attach(o, arm, 'LowerLeg' + s)
    for o in (foot, sole): rig.attach(o, arm, 'Foot' + s)
# ---- the bandana tied round his left upper arm
a0 = bp('UpperArm.L', 0.50); a1 = bp('UpperArm.L', 0.68); ax = (a1 - a0).normalized(); am = a0.lerp(a1, 0.5)
ds = [((v.co - am) - ax * (v.co - am).dot(ax)).length for v in coat.data.vertices if abs((v.co - am).dot(ax)) < 0.03 and (v.co - am).length < 0.16]; ra = (sum(ds) / len(ds) if ds else 0.09) + 0.018; print('S3 arm radius under the band %.3f' % ra)
band = mesh.tube([a0, a1], [ra, ra * 1.02], sides=14, cap=('round', 'round'), name='armband', col=BAND, key='armband', sub=2)
bk = a0.lerp(a1, 0.5) + V((ra * 0.85, -ra * 0.55, 0)); bknot = mesh.ball((0.026, 0.024, 0.026), name='bandknot', col=BAND, key='armband', loc=bk, sub=2)
btails = [mesh.tube([bk, bk + V((0.035, -0.02, -0.05)), bk + V((0.050 + d, -0.015, -0.115))], [(0.009, 0.026), (0.009, 0.030), (0.006, 0.018)], sides=8, name='bandtail', col=BAND, key='armband', sub=2) for d in (0.0, -0.045)]
rig.add_bone(arm, 'BandEnd', bk, bk + V((0.03, 0, -0.10)), 'UpperArm.L')
for o in [band, bknot]: rig.attach(o, arm, 'UpperArm.L')
for o in btails: rig.attach(o, arm, 'BandEnd')
# ---- three sheathed swords at his right hip, thrust through the sash, hilts forward
def sword(name, scab, wrapc, guard_sides, L=0.74, G=0.27, K=1.38):
    g = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(g); n = 7
    pts = [V((0.055 * (i / (n - 1)) ** 2 * L * -1, 0, -(i / (n - 1)) * L)) for i in range(n)]      # the scabbard: a long flat curve
    mesh.tube(pts, [(0.031 * K, 0.020 * K)] * (n - 1) + [(0.026 * K, 0.017 * K)], sides=10, up=(1, 0, 0), name=name + '_saya', col=scab, cls='gloss', key=name + 'saya', parent=g, sub=2)
    for z in (-0.020, -L * 0.30): mesh.tube([V((0.055 * (z / L) ** 2 * L * -1, 0, z - 0.016)), V((0.055 * (z / L) ** 2 * L * -1, 0, z + 0.016))], [(0.035 * K, 0.024 * K)] * 2, sides=10, cap=('round', 'round'), up=(1, 0, 0), name=name + '_band', col=GOLD, cls='metal', key='gold', parent=g, sub=1)
    mesh.tube([pts[-1] + V((0, 0, 0.03)), pts[-1] + V((0.0, 0, -0.012))], [(0.028 * K, 0.019 * K), (0.024 * K, 0.016 * K)], sides=10, up=(1, 0, 0), name=name + '_tip', col=GOLD, cls='metal', key='gold', parent=g, sub=1)
    mesh.lathe([(0.0, 0.004), (0.074, 0.007), (0.082, 0.019), (0.074, 0.031), (0.0, 0.034)], sides=guard_sides, name=name + '_tsuba', col=GOLD, cls='metal', key='gold', parent=g, sub=1 if guard_sides < 10 else 2)
    gp = []; gr = []
    for i in range(9): gp.append(V((0, 0, 0.034 + (G - 0.034) * i / 8))); k = 1.0 + (0.10 if i % 2 else 0.0); gr.append((0.022 * k * K, 0.018 * k * K))
    mesh.tube(gp, gr, sides=10, cap=('round', 'round'), up=(1, 0, 0), name=name + '_tsuka', col=wrapc, key=name + 'tsuka', parent=g, sub=1)
    mesh.ball((0.024 * K, 0.020 * K, 0.016), name=name + '_kashira', col=GOLD, cls='metal', key='gold', parent=g, loc=(0, 0, G + 0.008), sub=1)
    return g
M0 = V((-srx * 0.84, scy - sry * 0.74, ZS - 0.030)); hilts = []
for i, (nm, scab, wrapc, gs, h) in enumerate((('swA', '#F1E9D6', '#EDE2C8', 16, (0.46, -0.66, 0.60)), ('swB', '#1F8A8C', '#16595C', 4, (0.38, -0.76, 0.53)), ('swC', '#23242C', '#3B2C55', 8, (0.30, -0.84, 0.45)))):
    g = sword(nm, scab, wrapc, gs); z = V(h).normalized(); x = (V((0, 0, 1)) - z * z.z).normalized(); y = z.cross(x)
    mo = M0 + V((-0.034 * i, 0.016 * i, -0.026 * i)); g.matrix_world = Matrix(((x.x, y.x, z.x, mo.x), (x.y, y.y, z.y, mo.y), (x.z, y.z, z.z, mo.z), (0, 0, 0, 1)))
    rig.attach(g, arm, 'LowerTorso'); hilts.append(mo + z * 0.19)
    if i == 0: arm['pommel'] = list(mo + z * 0.30); arm['hiltdir'] = list(z)
# ---- the body under the clothes is REMOVED: what is not there cannot poke through (it did, at the back of the knees and through the skirt).
# Kept: the neck, the chest inside the V, the lower part of the upper arms (seen up the sleeves), the forearms and hands.
import numpy as np
Wt, names, _ = rig.weights(body, arm); col = lambda *pre: [j for j, n in enumerate(names) if n.startswith(pre)]
cN = col('Neck', 'Head'); cH = col('Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky', 'LowerArm'); cU = col('UpperArm'); kill = []
for v in body.data.vertices:
    p = v.co; w = Wt[v.index]
    keep = w[cN].sum() > 0.25 or w[cH].sum() > 0.30 or (w[cU].sum() > 0.5 and cloth.bone_t(arm, 'UpperArm' + side(p), p) > 0.55) or (p.y < 0.02 and p.z > zV - 0.04 and abs(p.x) < max(p.z - zV, 0) * kV + 0.07)
    if not keep: kill.append(v.index)
bmb = bmesh.new(); bmb.from_mesh(body.data); bmb.verts.ensure_lookup_table(); bmesh.ops.delete(bmb, geom=[bmb.verts[i] for i in kill], context='VERTS'); bmb.to_mesh(body.data); bmb.free(); body.data.update()
print('S3 body under the clothes removed: %d vertices, %d kept' % (len(kill), len(body.data.vertices)))
arm['hilt'] = list(hilts[0]); arm['ZS'] = ZS; arm['HEM'] = HEM
print('S3 done: body verts cut for boots', killed, 'hilt', [round(c, 3) for c in hilts[0]])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's3.blend'))
base.grey_views(OUT, 's3', target=(0, 0, 0.95), ortho=2.1)

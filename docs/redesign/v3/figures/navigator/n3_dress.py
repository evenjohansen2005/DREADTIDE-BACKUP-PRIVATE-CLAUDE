# navigator stage 3: a white top with blue stripes and a skirt (her first outfit, covered), belt with a ring buckle, tall boots, bangle and wrist compass,
# a map tube on the hip, and the blue three-part staff. Rest pose. Opens s2.blend.
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, bmesh, base, rig, mesh, cloth
from mathutils import Vector as V, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's2.blend'))
body = bpy.data.objects['GEO-body_female_stylized']; arm = bpy.data.objects['rig']; SKIN = '#EFAE80'; body['col'] = SKIN; body['cls'] = 'skin'; body['key'] = 'skin'
bp = lambda b, t=0.0: rig.bone_point(arm, b, t)
zhip = bp('UpperLeg.L').z; zc = bp('UpperTorso').z; zn = bp('Neck').z; zsh = bp('UpperArm.L').z; kneez = bp('LowerLeg.L').z; anklez = bp('Foot.L').z
TOP = '#FAF6EE'; STRIPE = '#27489C'; SKIRT = '#F2961C'; BELT = '#4A2C16'; BOOT = '#5A3014'; CUFF = '#8E5C30'; GOLD = '#E8B54A'; STAFF = '#2E8FD0'; GLASS = '#BFE8F5'
side = lambda p: '.L' if p.x > 0 else '.R'; TX = (-0.115, 0.115)      # the torso without the arms
ws = [(z / 100.0, cloth.extent(body, z / 100.0 - 0.012, z / 100.0 + 0.012, xlim=TX)) for z in range(int((zhip + 0.05) * 100), int((zsh - 0.10) * 100))]
ZW = min(ws, key=lambda r: (r[1][1] - r[1][0]) if r[1] else 9)[0]      # the waist: where the torso is narrowest (measured, not assumed)
HEM = kneez + 0.085; BOOT_TOP = kneez - 0.060
print('N3 heights hip %.3f waist %.3f chest %.3f shoulder %.3f neck %.3f knee %.3f ankle %.3f hem %.3f' % (zhip, ZW, zc, zsh, zn, kneez, anklez, HEM))
# ---- the top: chest, shoulders and short sleeves, a wide round neck. Tucked into the skirt.
def keep_top(i, p, w):
    if w('UpperTorso', 'LowerTorso', 'Clavicle', 'UpperArm') < 0.5 or w('Neck') > 0.42 or p.z < ZW - 0.035: return False
    if w('UpperArm') > 0.5 and cloth.bone_t(arm, 'UpperArm' + side(p), p) > 0.66: return False
    return True
def off_top(i, p, w): return 0.013 + (0.014 * max(0.0, min(1.0, cloth.bone_t(arm, 'UpperArm' + side(p), p) / 0.66)) if w('UpperArm') > 0.5 else 0.0)      # the sleeve stands off the arm a little
shx = bp('UpperArm.L').x - 0.012
def post_top(p):      # what makes it a sewn shirt: a seam round each armhole, a rolled sleeve hem, creases where it tucks into the belt
    d = 0.0; sd = side(p)
    if abs(p.x) > shx:
        tu = cloth.bone_t(arm, 'UpperArm' + sd, p); d -= 0.006 * math.exp(-((tu - 0.06) / 0.05) ** 2); d += 0.008 * math.exp(-((tu - 0.62) / 0.045) ** 2)
    else:
        a = math.atan2(p.x, -p.y); d -= 0.0035 * math.exp(-((p.z - ZW - 0.035) / 0.03) ** 2) * (0.5 + 0.5 * math.sin(9 * a))
    return d
top = cloth.shell(body, arm, 'top', keep=keep_top, offset=off_top, smooth=9, thick=0.010, post=post_top, col=TOP, key='top')
cloth.shell(body, arm, 'stripeN', keep=lambda i, p, w: 0.24 < w('Neck') < 0.44 and p.z > zsh - 0.01, offset=lambda i, p, w: 0.0255, smooth=5, thick=0.005, col=STRIPE, key='stripe')      # a navy band round the neck
# stripes are thin bands of cloth lying on the top (real shape, no painted texture): two across the chest, one at each sleeve's hem
def band(name, z0, z1):
    snap = lambda p: V((p.x, p.y, z0 if abs(p.z - z0) < abs(p.z - z1) else z1))
    return cloth.shell(body, arm, name, keep=lambda i, p, w: w('UpperTorso', 'LowerTorso', 'Clavicle') > 0.5 and w('UpperArm') < 0.35 and z0 - 0.012 < p.z < z1 + 0.012, offset=lambda i, p, w: 0.0255, smooth=9, thick=0.004, snap=snap, col=STRIPE, key='stripe')
zb = ZW + (zsh - ZW) * 0.50; band('stripe0', zb, zb + 0.030); band('stripe1', zb + 0.052, zb + 0.082)
cloth.shell(body, arm, 'stripeS', keep=lambda i, p, w: w('UpperArm') > 0.5 and 0.50 < cloth.bone_t(arm, 'UpperArm' + side(p), p) < 0.69, offset=lambda i, p, w: 0.0265 + 0.014 * max(0.0, min(1.0, cloth.bone_t(arm, 'UpperArm' + side(p), p) / 0.66)), smooth=6, thick=0.004, col=STRIPE, key='stripe')
# ---- the skirt: from the waist to just above the knee, flaring, in soft folds
Wt, names, _ = rig.weights(body, arm); col = lambda *pre: [j for j, n in enumerate(names) if n.startswith(pre)]; cT = col('LowerTorso', 'UpperTorso', 'UpperLeg', 'LowerLeg')
core = [v.co.copy() for v in body.data.vertices if Wt[v.index][cT].sum() > 0.6]      # torso and legs only: the arms and hands hang beside the hips and once doubled a waist
def hips(z):
    q = [p for p in core if abs(p.z - z) < 0.025]; return (min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q))
x0, x1, y0, y1 = hips(ZW); rx = (x1 - x0) / 2 + 0.014; ry = (y1 - y0) / 2 + 0.014; cy = (y0 + y1) / 2
srings = []; NS = 9
for j in range(NS):
    t = j / (NS - 1); z = ZW + 0.012 - (ZW + 0.012 - HEM) * t; ex = hips(max(z, zhip - 0.10)); hw = (ex[1] - ex[0]) / 2 + 0.016; hd = (ex[3] - ex[2]) / 2 + 0.018; hc = (ex[2] + ex[3]) / 2; fl = 1.0 + 0.95 * t ** 1.3
    srings.append((z, max(hw, rx * fl), hc, max(hd, ry * fl * 1.05), 2.15))
skirt = mesh.loft(srings[::-1], sides=56, caps=False, name='skirt', col=SKIRT, key='skirt', thick=0.012, sub=2)
def folds(p):
    t = max(0.0, min(1.0, (ZW - p.z) / (ZW - HEM))); a = math.atan2(p.x, -(p.y - cy)); k = 1.0 + t ** 1.2 * (0.105 * math.sin(5 * a + 0.4) + 0.035 * math.sin(11 * a + 2.0))      # five deep pleats (v1's were too shallow to shade)
    return V((p.x * k, cy + (p.y - cy) * k, p.z + 0.016 * t * math.sin(5 * a + 0.4)))
mesh.push(skirt, folds)
BH = 0.020
belt = mesh.lathe([(rx * 0.97, ZW - BH - 0.006, cy), (rx * 1.035, ZW - BH, cy), (rx * 1.045, ZW, cy), (rx * 1.035, ZW + BH, cy), (rx * 0.97, ZW + BH + 0.006, cy)], sides=28, sy=ry / rx, name='belt', col=BELT, key='belt', sub=2)
ba = math.radians(22); bpos = V((rx * 1.06 * math.sin(ba), cy - ry * 1.06 * math.cos(ba), ZW))      # a gold ring buckle, a little to her left of the middle
ring = mesh.lathe([(0.030 + 0.008 * math.cos(q), 0.008 * math.sin(q)) for q in [2 * math.pi * i / 8 for i in range(9)]], sides=16, name='buckle', col=GOLD, cls='metal', key='gold', loc=bpos, rot=(90, 0, 22), sub=1)
pa = math.radians(58); pp = V((rx * 1.10 * math.sin(pa), cy - ry * 1.10 * math.cos(pa), ZW - 0.050))      # a coin pouch on her left hip (she loves money: ours)
pouch = mesh.ball((0.040, 0.030, 0.048), name='pouch', col='#8A5226', key='pouch', loc=pp, rot=(0, 0, 58), sub=2); flap = mesh.ball((0.042, 0.032, 0.022), name='pouchflap', col=BELT, key='belt', loc=pp + V((0, 0, 0.030)), rot=(0, 0, 58), sub=2)
clasp = mesh.ball((0.011, 0.011, 0.011), name='clasp', col=GOLD, cls='metal', key='gold', loc=pp + V((0.030 * math.sin(pa), -0.030 * math.cos(pa), 0.022)), sub=1)
for o in (pouch, flap, clasp): rig.attach(o, arm, 'LowerTorso')
rig.add_bone(arm, 'Skirt', (0, cy, ZW), (0, cy, ZW - 0.20), 'LowerTorso')
for o in (belt, ring): rig.attach(o, arm, 'LowerTorso')
# t is 0 at the waist and 1 at the hem (an earlier line turned it upside down: the hem stayed put, her leg came 35 mm through the cloth, and the owner saw it)
# the skirt FOLLOWS THE LEGS (a rigid skirt let her forward leg swing out from under it and showed the cut thigh): at the waist it belongs to the Skirt bone,
# toward the hem each side belongs more and more to the thigh under it
sm = lambda a_, b_, x_: max(0.0, min(1.0, (x_ - a_) / (b_ - a_)))
gS = skirt.vertex_groups.new(name='Skirt'); gL = skirt.vertex_groups.new(name='UpperLeg.L'); gR = skirt.vertex_groups.new(name='UpperLeg.R')
for v in skirt.data.vertices:
    t = sm(ZW - 0.04, HEM, v.co.z); wl = min(0.96, 1.25 * t); sl = sm(-0.05, 0.05, v.co.x)
    for g_, w_ in ((gS, 1 - wl), (gL, wl * sl), (gR, wl * (1 - sl))):
        if w_ > 1e-4: g_.add([v.index], w_, 'REPLACE')
skirt.parent = arm; am = skirt.modifiers.new('Armature', 'ARMATURE'); am.object = arm; rig.active(skirt); bpy.ops.object.modifier_move_to_index(modifier='Armature', index=0)
# ---- a map tube hanging from the belt on her right hip (ours: she is the navigator)
ta = math.radians(-78); tp = V((rx * 1.10 * math.sin(ta), cy - ry * 1.10 * math.cos(ta), ZW - 0.045)); tdir = V((-0.10, 0.50, -0.86)).normalized()
tube = mesh.tube([tp - tdir * 0.03, tp + tdir * 0.21], [0.030, 0.030], sides=12, cap=('round', 'round'), name='maptube', col='#8A5A32', key='tube', sub=2)
caps = [mesh.tube([tp + tdir * a, tp + tdir * b], [0.034, 0.034], sides=12, cap=('round', 'round'), name='tubecap', col=GOLD, cls='metal', key='gold', sub=1) for a, b in ((-0.040, -0.012), (0.192, 0.220))]
rig.add_bone(arm, 'Tube', tp, tp + tdir * 0.2, 'LowerTorso')
for o in [tube] + caps: rig.attach(o, arm, 'Tube')
# ---- tall boots with a folded cuff and a small heel
killed = 0
for b in ('Foot.L', 'Foot.R', 'Toe.L', 'Toe.R'): killed += rig.cut_by_weight(body, b, 0.5)
for s, sg in (('.L', 1), ('.R', -1)):
    ex = cloth.extent(body, anklez + 0.03, BOOT_TOP, xlim=(0, 1) if sg > 0 else (-1, 0)); rs = max(ex[1] - ex[0], ex[3] - ex[2]) / 2
    top_p = bp('LowerLeg' + s, 1 - (BOOT_TOP - anklez) / (kneez - anklez)); ank = bp('LowerLeg' + s, 1.0)
    shaft = mesh.tube([top_p + V((0, 0, 0.01)), top_p.lerp(ank, 0.5), V((ank.x, ank.y, 0.080))], [rs + 0.009, rs + 0.000, rs - 0.004], sides=14, cap=(None, 'round'), name='boot' + s, col=BOOT, cls='gloss', key='boot' + s, thick=0.010, sub=2)
    cuff = mesh.tube([top_p + V((0, 0, -0.034)), top_p + V((0, 0, 0.016))], [rs + 0.015, rs + 0.019], sides=14, cap=('round', 'round'), name='cuff' + s, col=CUFF, key='bootcuff' + s, sub=2)
    fx = ank.x + sg * 0.004; heel = ank.y + 0.060; toe = ank.y - 0.175; w = rs + 0.004
    foot = mesh.tube([V((fx, heel, 0.068)), V((fx, ank.y - 0.02, 0.070)), V((fx + sg * 0.005, toe + 0.065, 0.062)), V((fx + sg * 0.006, toe, 0.050))], [(0.052, w * 0.90), (0.056, w), (0.052, w * 1.04), (0.038, w * 0.86)],
                     sides=14, name='bootfoot' + s, col=BOOT, cls='gloss', key='boot' + s, sub=2)
    sole = mesh.tube([V((fx, heel + 0.010, 0.014)), V((fx, ank.y - 0.02, 0.012)), V((fx + sg * 0.006, toe - 0.008, 0.012))], [(0.016, w * 0.86), (0.012, w * 0.96), (0.012, w * 0.88)], sides=14, name='sole' + s, col='#3A2414', key='sole', sub=2)
    heel = mesh.tube([V((fx, heel - 0.012, 0.004)), V((fx, heel - 0.016, 0.050))], [(0.030, w * 0.62), (0.034, w * 0.70)], sides=10, name='heel' + s, col='#2A180C', key='sole', sub=1); btn = mesh.ball((0.013, 0.013, 0.013), name='bootbtn' + s, col=GOLD, cls='metal', key='gold', loc=top_p + V((sg * (rs + 0.020), -0.006, -0.008)), sub=1)
    rig.attach(heel, arm, 'Foot' + s); rig.attach(btn, arm, 'LowerLeg' + s)
    for o in (shaft, cuff): rig.attach(o, arm, 'LowerLeg' + s)
    for o in (foot, sole): rig.attach(o, arm, 'Foot' + s)
# ---- on her left wrist: a gold bangle and the wrist compass (a glass ball in a brass ring on a strap)
def arm_radius(p0, ax, half=0.02):
    ds = [((v.co - p0) - ax * (v.co - p0).dot(ax)).length for v in body.data.vertices if abs((v.co - p0).dot(ax)) < half and (v.co - p0).length < 0.10]; return sum(ds) / len(ds) if ds else 0.03
a0 = bp('LowerArm.L', 0.66); a1 = bp('LowerArm.L', 0.74); ax = (a1 - a0).normalized(); rw = arm_radius(a0.lerp(a1, 0.5), ax)
bangle = mesh.tube([a0, a1], [rw + 0.010, rw + 0.010], sides=14, cap=('round', 'round'), name='bangle', col=GOLD, cls='metal', key='gold', sub=2)
c0 = bp('LowerArm.L', 0.84); c1 = bp('LowerArm.L', 0.93); rc = arm_radius(c0.lerp(c1, 0.5), ax); cm = c0.lerp(c1, 0.5)
strap = mesh.tube([c0, c1], [rc + 0.007, rc + 0.007], sides=14, cap=('round', 'round'), name='strap', col=BELT, key='belt', sub=2)
outw = (V((1, 0, 0)) - ax * ax.x).normalized() * 0.55 + V((0, -1, 0)) * 0.45; outw = (outw - ax * outw.dot(ax)).normalized()      # the back of the wrist: outward and a little forward
dial = mesh.ball((0.040, 0.040, 0.018), name='dial', col=GOLD, cls='metal', key='gold', loc=cm + outw * (rc + 0.010), sub=2); glass = mesh.ball((0.031, 0.031, 0.030), name='glass', col=GLASS, cls='gloss', key='glass', loc=cm + outw * (rc + 0.026), sub=2)
for o in (dial, glass):
    q = V((0, 0, 1)).rotation_difference(outw); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q
for o in (bangle, strap, dial, glass): rig.attach(o, arm, 'LowerArm.L')
# ---- the staff: three blue sections, brass ball joints and end knobs. Built upright on the floor beside her; stage 4 puts it in her hand.
SG = bpy.data.objects.new('STAFF', None); bpy.context.scene.collection.objects.link(SG); SL = 1.50; r0 = 0.021      # thin enough for her fingers to close round (at 0.027 no fist fitted: half its girth was longer than a finger)
for k in range(3): mesh.tube([V((0, 0, SL * k / 3 + 0.03)), V((0, 0, SL * (k + 1) / 3 - 0.03))], [r0, r0], sides=10, cap=('round', 'round'), name='staff%d' % k, col=STAFF, cls='gloss', key='staff', parent=SG, sub=1)
for k in (1, 2): mesh.ball((0.038, 0.038, 0.038), name='staffjoint', col=GOLD, cls='metal', key='gold', parent=SG, loc=(0, 0, SL * k / 3), sub=1)
for z in (0.012, SL - 0.012): mesh.ball((0.040, 0.040, 0.032), name='staffend', col=GOLD, cls='metal', key='gold', parent=SG, loc=(0, 0, z), sub=1)
SG.location = (0.36, -0.10, 0.0); arm['SL'] = SL
# ---- the body under the clothes is removed (what is not there cannot poke through). Kept: neck, arms below the sleeves, hands, knees between hem and boot.
Wt, names, _ = rig.weights(body, arm)      # read again: cutting the feet off for the boots renumbered the vertices (the old table once deleted her right forearm)
cN = col('Neck', 'Head'); cH = col('Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky', 'LowerArm'); cU = col('UpperArm'); cL = col('UpperLeg', 'LowerLeg'); kill = []
# leg skin is kept only where ONE leg owns it: inner-thigh skin shared by both legs stretched into a flat sheet between them when she stood with her legs apart
cLl = [j for j, n in enumerate(names) if n in ('UpperLeg.L', 'LowerLeg.L')]; cLr = [j for j, n in enumerate(names) if n in ('UpperLeg.R', 'LowerLeg.R')]
for v in body.data.vertices:
    p = v.co; w = Wt[v.index]
    keep = w[cN].sum() > 0.30 or (w[cH].sum() > 0.55 and abs(p.x) > 0.13) or (w[cU].sum() > 0.5 and cloth.bone_t(arm, 'UpperArm' + side(p), p) > 0.52) or (max(w[cLl].sum(), w[cLr].sum()) > 0.88 and BOOT_TOP + 0.006 < p.z < HEM + 0.06) or (p.z > zsh + 0.02 and w[cU].sum() < 0.5)
    if not keep: kill.append(v.index)
bmb = bmesh.new(); bmb.from_mesh(body.data); bmb.verts.ensure_lookup_table(); bmesh.ops.delete(bmb, geom=[bmb.verts[i] for i in kill], context='VERTS'); bmb.to_mesh(body.data); bmb.free(); body.data.update()
print('N3 body under the clothes removed: %d vertices, %d kept; waist half width %.3f depth %.3f' % (len(kill), len(body.data.vertices), rx, ry))
arm['ZW'] = ZW; arm['HEM'] = HEM; arm['hipx'] = rx; arm['hipy'] = cy
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's3.blend'))
base.grey_views(OUT, 's3', target=(0, 0, 0.85), ortho=1.95)

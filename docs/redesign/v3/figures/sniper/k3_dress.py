# sniper stage 3: a cream sleeveless shirt under red suspenders, yellow balloon trousers gathered below the knee, a fur-topped belt with a pouch flap, ankle boots,
# a red satchel on a strap across the chest, a striped wrist band, and the big black slingshot. Rest pose. Opens s2.blend.
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, bmesh, base, rig, mesh, cloth
from mathutils import Vector as V, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's2.blend'))
body = bpy.data.objects['GEO-body_male_stylized']; arm = bpy.data.objects['rig']; SKIN = '#C98E62'; body['col'] = SKIN; body['cls'] = 'skin'; body['key'] = 'skin'
bp = lambda b, t=0.0: rig.bone_point(arm, b, t)
zhip = bp('UpperLeg.L').z; zsh = bp('UpperArm.L').z; zn = bp('Neck').z; kneez = bp('LowerLeg.L').z; anklez = bp('Foot.L').z
SHIRT = '#F2E6C4'; RED = '#C8322E'; YEL = '#E2B432'; FUR = '#F3EBD6'; LEATHER = '#7A4A22'; BAG = '#C23A2A'; STRAP = '#E9DFC6'; BOOT = '#6E4E26'; GOLD = '#E8B54A'; BLUE = '#2F5FB3'; BLACK = '#23242B'
side = lambda p: '.L' if p.x > 0 else '.R'
Wt, names, _ = rig.weights(body, arm); col = lambda *pre: [j for j, n in enumerate(names) if n.startswith(pre)]; cT = col('LowerTorso', 'UpperTorso', 'UpperLeg', 'LowerLeg')
core = [v.co.copy() for v in body.data.vertices if Wt[v.index][cT].sum() > 0.6]      # torso and legs only (never measure a waist with the hanging arms in it)
def hips(z):
    q = [p for p in core if abs(p.z - z) < 0.025]; return (min(p.x for p in q), max(p.x for p in q), min(p.y for p in q), max(p.y for p in q))
ws = [(z / 100.0, hips(z / 100.0)) for z in range(int((zhip + 0.05) * 100), int((zsh - 0.12) * 100))]; ZW = min(ws, key=lambda r: r[1][1] - r[1][0])[0]
CUFF = kneez - 0.075; BOOT_TOP = anklez + 0.150
print('K3 heights hip %.3f waist %.3f shoulder %.3f neck %.3f knee %.3f ankle %.3f cuff %.3f' % (zhip, ZW, zsh, zn, kneez, anklez, CUFF))
# ---- the shirt: sleeveless, a round neck, tucked into the belt
def post_shirt(p):
    a = math.atan2(p.x, -p.y); return -0.0035 * math.exp(-((p.z - ZW - 0.04) / 0.035) ** 2) * (0.5 + 0.5 * math.sin(9 * a))
shirt = cloth.shell(body, arm, 'shirt', keep=lambda i, p, w: w('UpperTorso', 'LowerTorso', 'Clavicle') > 0.5 and w('UpperArm') < 0.40 and w('Neck') < 0.40 and p.z > ZW - 0.04,
                    offset=lambda i, p, w: 0.013, smooth=9, thick=0.010, post=post_shirt, col=SHIRT, key='shirt')
LIFT = 0.010 + 0.011      # the shirt's thickness plus the strap's own half thickness and a hair
def front(x, z, lift=LIFT): return cloth.hit(shirt, (x, -1.0, z), (0, 1, 0), lift)
def back(x, z, lift=LIFT): return cloth.hit(shirt, (x, 1.0, z), (0, -1, 0), lift)
def over(x, y, lift=LIFT): return cloth.hit(shirt, (x, y, 3.0), (0, 0, -1), lift)
def path(*pts): return [p for p in pts if p is not None]
def strap(name, pts, colr, w=0.019, th=0.008, key='strap'):
    o = mesh.tube(pts, [(th, w)] * len(pts), sides=8, cap=('round', 'round'), up=(0, -1, 0), name=name, col=colr, key=key, sub=2)
    m = o.modifiers.new('Armature', 'ARMATURE'); m.object = arm; vg = o.vertex_groups.new(name='UpperTorso'); vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE'); o.parent = arm; return o
ztop = zsh + 0.035
for sgn in (-1, 1):      # red suspenders: up the front, over the shoulder, down the back (each point found by a ray, so the strap lies where it is aimed)
    x = sgn * 0.082; pts = path(*[front(x, ZW + 0.03 + (ztop - ZW - 0.03) * j / 5) for j in range(6)], over(x * 1.02, -0.035), over(x * 1.02, 0.010), over(x * 1.02, 0.055), *[back(x * (1 - 0.30 * j / 5), ztop - (ztop - ZW - 0.03) * j / 5) for j in range(6)])
    strap('suspender', pts, RED, key='suspender')
# ---- balloon trousers: wide from the hip, widest at the knee, gathered into a cuff below it
def off_tr(i, p, w):      # slim at the hips, ballooning toward the knee, gathered at the cuff (bulging at the hips made a pear)
    t = max(0.0, min(1.0, (ZW - p.z) / (ZW - CUFF))); k = max(0.0, min(1.0, (t - 0.18) / 0.55)); k = k * k * (3 - 2 * k); g = max(0.0, min(1.0, (1.0 - t) / 0.16)); g = g * g * (3 - 2 * g)
    return 0.015 + 0.078 * k * (0.35 + 0.65 * g)
def post_tr(p):
    a = math.atan2(p.x - math.copysign(0.07, p.x), -p.y); t = max(0.0, min(1.0, (ZW - p.z) / (ZW - CUFF))); return -0.013 * t * (0.5 + 0.5 * math.sin(7 * a + 1.0))      # gathered folds, deeper toward the cuff
trousers = cloth.shell(body, arm, 'trousers', keep=lambda i, p, w: w('LowerTorso', 'UpperLeg', 'LowerLeg') > 0.5 and CUFF < p.z < ZW + 0.02, offset=off_tr, smooth=10, thick=0.012,
                       snap=lambda p: V((p.x, p.y, CUFF)) if p.z < CUFF + 0.03 else None, post=post_tr, col=YEL, key='trousers')
def leg_radius(s, z):
    q = [p for p in core if abs(p.z - z) < 0.02 and (p.x > 0) == (s == '.L')]; cx = sum(p.x for p in q) / len(q); cy = sum(p.y for p in q) / len(q); return cx, cy, max(math.hypot(p.x - cx, p.y - cy) for p in q)
for s, sg in (('.L', 1), ('.R', -1)):
    cx, cy, r = leg_radius(s, CUFF); cf = mesh.tube([V((cx, cy, CUFF - 0.022)), V((cx, cy, CUFF + 0.022))], [r + 0.022, r + 0.026], sides=14, cap=('round', 'round'), name='trcuff' + s, col=FUR, key='trcuff', sub=2); rig.attach(cf, arm, 'LowerLeg' + s)
# ---- the belt: wide leather with a fur top, a pouch flap hanging in front with two studs
x0, x1, y0, y1 = cloth.extent(trousers, ZW - 0.03, ZW + 0.01); rx = (x1 - x0) / 2 + 0.010; ry = (y1 - y0) / 2 + 0.010; cy0 = (y0 + y1) / 2
belt = mesh.lathe([(rx * 0.97, ZW - 0.034, cy0), (rx * 1.03, ZW - 0.028, cy0), (rx * 1.04, ZW, cy0), (rx * 1.03, ZW + 0.022, cy0), (rx * 0.97, ZW + 0.028, cy0)], sides=28, sy=ry / rx, name='belt', col=LEATHER, key='belt', sub=2)
fur = mesh.lathe([(rx * 0.98, ZW + 0.014, cy0), (rx * 1.085, ZW + 0.022, cy0), (rx * 1.10, ZW + 0.040, cy0), (rx * 1.07, ZW + 0.058, cy0), (rx * 0.96, ZW + 0.062, cy0)], sides=36, sy=ry / rx, name='fur', col=FUR, key='fur', sub=2)
mesh.push(fur, lambda p: V((p.x * (1 + 0.035 * math.sin(11 * math.atan2(p.x, -(p.y - cy0)))), cy0 + (p.y - cy0) * (1 + 0.035 * math.sin(11 * math.atan2(p.x, -(p.y - cy0)))), p.z + 0.006 * math.sin(7 * math.atan2(p.x, -(p.y - cy0))))))
fp = V((0, cy0 - ry * 1.06, ZW - 0.070)); flap = mesh.ball((0.070, 0.020, 0.078), name='flap', col=LEATHER, key='flap', loc=fp, sub=2); flapedge = mesh.ball((0.078, 0.016, 0.086), name='flapedge', col=FUR, key='fur', loc=fp + V((0, 0.006, 0)), sub=2)
studs = [mesh.ball((0.011, 0.011, 0.011), name='stud', col=GOLD, cls='metal', key='gold', loc=fp + V((sx, -0.020, 0.020)), sub=1) for sx in (-0.030, 0.030)]
for o in [belt, fur, flap, flapedge] + studs: rig.attach(o, arm, 'LowerTorso')
# ---- ankle boots with a folded top
killed = 0
for b in ('Foot.L', 'Foot.R', 'Toe.L', 'Toe.R'): killed += rig.cut_by_weight(body, b, 0.5)
for s, sg in (('.L', 1), ('.R', -1)):
    ex = cloth.extent(body, anklez + 0.03, BOOT_TOP, xlim=(0, 1) if sg > 0 else (-1, 0)); rs = max(ex[1] - ex[0], ex[3] - ex[2]) / 2
    top_p = bp('LowerLeg' + s, 1 - (BOOT_TOP - anklez) / (kneez - anklez)); ank = bp('LowerLeg' + s, 1.0)
    shaft = mesh.tube([top_p + V((0, 0, 0.01)), top_p.lerp(ank, 0.5), V((ank.x, ank.y, 0.085))], [rs + 0.014, rs + 0.004, rs - 0.002], sides=14, cap=(None, 'round'), name='boot' + s, col=BOOT, key='boot' + s, thick=0.010, sub=2)
    cuff = mesh.tube([top_p + V((0, 0, -0.030)), top_p + V((0, 0, 0.014))], [rs + 0.022, rs + 0.027], sides=14, cap=('round', 'round'), name='cuff' + s, col='#A8854C', key='bootcuff' + s, sub=2)
    fx = ank.x + sg * 0.006; heel = ank.y + 0.075; toe = ank.y - 0.215; w = rs + 0.008
    foot = mesh.tube([V((fx, heel, 0.072)), V((fx, ank.y - 0.02, 0.078)), V((fx + sg * 0.006, toe + 0.075, 0.074)), V((fx + sg * 0.008, toe, 0.064))], [(0.058, w * 0.92), (0.064, w), (0.064, w * 1.10), (0.052, w * 0.96)], sides=14, name='bootfoot' + s, col=BOOT, key='boot' + s, sub=2)
    sole = mesh.tube([V((fx, heel + 0.012, 0.014)), V((fx, ank.y - 0.02, 0.014)), V((fx + sg * 0.008, toe - 0.010, 0.014))], [(0.016, w * 0.92), (0.016, w * 1.0), (0.016, w * 0.98)], sides=14, name='sole' + s, col='#3A2A16', key='sole', sub=2)
    for o in (shaft, cuff): rig.attach(o, arm, 'LowerLeg' + s)
    for o in (foot, sole): rig.attach(o, arm, 'Foot' + s)
# ---- the striped band on his left wrist
def arm_radius(p0, ax, half=0.02):
    ds = [((v.co - p0) - ax * (v.co - p0).dot(ax)).length for v in body.data.vertices if abs((v.co - p0).dot(ax)) < half and (v.co - p0).length < 0.10]; return sum(ds) / len(ds) if ds else 0.03
ax_ = (bp('LowerArm.L', 1.0) - bp('LowerArm.L', 0.0)).normalized()
for k, (t0, t1, c_) in enumerate(((0.60, 0.69, BLUE), (0.69, 0.78, '#F4F1EA'), (0.78, 0.87, BLUE), (0.87, 0.95, '#F4F1EA'))):
    a0 = bp('LowerArm.L', t0); a1 = bp('LowerArm.L', t1); r = arm_radius(a0.lerp(a1, 0.5), ax_); o = mesh.tube([a0, a1], [r + 0.008, r + 0.008], sides=14, cap=('round', 'round'), name='band%d' % k, col=c_, key='band', sub=2); rig.attach(o, arm, 'LowerArm.L')
# ---- the satchel: a strap from the right shoulder across the chest to the left hip and round the back, the red bag on the hip
def cx_(t): return -0.100 + (0.100 + rx * 0.90) * t
def cz_(t): return ztop - (ztop - ZW - 0.060) * t
strap('bagstrap', path(over(-0.100, 0.010, LIFT + 0.010), over(-0.100, -0.035, LIFT + 0.010), *[front(cx_(j / 7), cz_(j / 7), LIFT + 0.010) for j in range(8)]), STRAP, w=0.022)
strap('bagstrapb', path(over(-0.100, 0.010, LIFT + 0.010), over(-0.100, 0.055, LIFT + 0.010), *[back(cx_(j / 7), cz_(j / 7), LIFT + 0.010) for j in range(8)]), STRAP, w=0.022)
bp_ = V((rx * 1.02 + 0.075, cy0 + 0.005, ZW - 0.045)); bag = mesh.ball((0.105, 0.070, 0.088), name='bag', col=BAG, key='bag', loc=bp_, rot=(0, 12, 0), sub=2); bflap = mesh.ball((0.108, 0.074, 0.046), name='bagflap', col='#A52E24', key='bagflap', loc=bp_ + V((0, 0, 0.046)), rot=(0, 12, 0), sub=2)
bbuck = mesh.ball((0.016, 0.012, 0.020), name='bagbuckle', col=GOLD, cls='metal', key='gold', loc=bp_ + V((0.010, -0.072, 0.016)), sub=1)
rig.add_bone(arm, 'Bag', bp_ + V((0, 0, 0.09)), bp_ + V((0, 0, -0.08)), 'LowerTorso')
for o in (bag, bflap, bbuck): rig.attach(o, arm, 'Bag')
# ---- the big black slingshot: a long handle with a grip, a wide fork, two rubber bands down to a leather pad. Built upright; stage 4 puts it in his fist.
SG = bpy.data.objects.new('SLING', None); bpy.context.scene.collection.objects.link(SG); HL = 0.62; r0 = 0.019
mesh.tube([V((0, 0, 0.0)), V((0, 0, HL))], [r0, r0], sides=10, cap=('round', 'round'), name='slinghandle', col=BLACK, cls='gloss', key='sling', parent=SG, sub=1)
mesh.tube([V((0, 0, 0.045)), V((0, 0, 0.215))], [0.0215, 0.0215], sides=10, cap=('round', 'round'), name='slinggrip', col='#6B6F78', key='slinggrip', parent=SG, sub=1)
mesh.ball((0.030, 0.030, 0.024), name='slingend', col=GOLD, cls='metal', key='gold', parent=SG, loc=(0, 0, 0.0), sub=1)
for sgn in (-1, 1):
    mesh.tube([V((0, 0, HL - 0.02)), V((sgn * 0.065, 0, HL + 0.05)), V((sgn * 0.122, 0, HL + 0.17)), V((sgn * 0.122, 0, HL + 0.30))], [0.022, 0.021, 0.019, 0.017], sides=10, cap=('round', 'round'), name='slingfork', col=BLACK, cls='gloss', key='sling', parent=SG, sub=2)
    mesh.ball((0.026, 0.026, 0.026), name='slingtip', col=GOLD, cls='metal', key='gold', parent=SG, loc=(sgn * 0.122, 0, HL + 0.31), sub=1)
    mesh.tube([V((sgn * 0.122, 0, HL + 0.27)), V((sgn * 0.072, 0.035, HL + 0.13)), V((sgn * 0.028, 0.050, HL + 0.045))], [0.007, 0.007, 0.007], sides=6, name='slingband', col='#B0763A', key='slingband', parent=SG, sub=1)
mesh.ball((0.040, 0.014, 0.030), name='slingpad', col=LEATHER, key='slingpad', parent=SG, loc=(0, 0.052, HL + 0.035), sub=2)
mesh.ball((0.034, 0.034, 0.030), name='slingyoke', col=GOLD, cls='metal', key='gold', parent=SG, loc=(0, 0, HL - 0.01), sub=1)
SG.location = (-0.45, -0.10, 0.0); arm['grip_at'] = 0.130; arm['sling_r'] = 0.0215
# ---- the body under the clothes is removed. Kept: neck, the chest inside the shirt's neck, the whole arms (he is sleeveless), hands, shins between cuff and boot.
Wt, names, _ = rig.weights(body, arm)      # read again: cutting the feet off renumbered the vertices
cN = col('Neck', 'Head'); cA = col('UpperArm', 'LowerArm', 'Hand', 'Thumb', 'Index', 'Middle', 'Ring', 'Pinky'); cC = col('Clavicle'); kill = []
cLl = [j for j, n in enumerate(names) if n in ('UpperLeg.L', 'LowerLeg.L')]; cLr = [j for j, n in enumerate(names) if n in ('UpperLeg.R', 'LowerLeg.R')]
for v in body.data.vertices:
    p = v.co; w = Wt[v.index]
    keep = w[cN].sum() > 0.30 or (w[cA].sum() > 0.30 and abs(p.x) > 0.12) or (w[cC].sum() + w[cA].sum() > 0.45 and abs(p.x) > 0.14) or (max(w[cLl].sum(), w[cLr].sum()) > 0.88 and BOOT_TOP - 0.012 < p.z < CUFF + 0.03) or (p.z > zsh + 0.03 and abs(p.x) < 0.13)
    if not keep: kill.append(v.index)
bmb = bmesh.new(); bmb.from_mesh(body.data); bmb.verts.ensure_lookup_table(); bmesh.ops.delete(bmb, geom=[bmb.verts[i] for i in kill], context='VERTS'); bmb.to_mesh(body.data); bmb.free(); body.data.update()
print('K3 body under the clothes removed: %d vertices, %d kept; waist half width %.3f depth %.3f' % (len(kill), len(body.data.vertices), rx, ry))
arm['ZW'] = ZW; arm['hipx'] = rx; arm['hipy'] = cy0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's3.blend'))
base.grey_views(OUT, 's3', target=(0, 0, 0.95), ortho=2.15)

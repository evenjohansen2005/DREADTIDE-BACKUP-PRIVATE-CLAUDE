# navigator stage 4 (v2): the pose. The first one stood like a doll and did not hold her staff (owner). Now: weight on her right leg with the hip pushed out, the other
# leg forward and bent, shoulders tipped the other way, head tilted with the chin up; right hand planted on the hip; the staff IN her left fist.
# Both hands are placed by search with the clipping check. Opens s3.blend.
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, pose, anim, check
from mathutils import Vector as V, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's3.blend'))
arm = bpy.data.objects['rig']; body = bpy.data.objects['GEO-body_female_stylized']; SG = bpy.data.objects['STAFF']; ZW = arm['ZW']; hipx = arm['hipx']; hipy = arm['hipy']
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); PALM_R = (1, 0, 0); PALM_L = (-1, 0, 0)      # in the rest pose the palms face the thighs
# ---- the stand: a line of action from the planted right foot up through the hip, back across the chest, to the tilted head
pose.turn(arm, 'LowerTorso', Y, 6.0); pose.turn(arm, 'LowerTorso', Z, -6)
pose.turn(arm, 'UpperLeg.R', Y, -6.0 + 4.0); pose.turn(arm, 'UpperLeg.R', Z, -6); pose.turn(arm, 'Foot.R', Y, -4)      # the standing leg: under the body, upright again after the hip's tilt
pose.turn(arm, 'UpperLeg.L', Y, -6.0 - 15.0); pose.turn(arm, 'UpperLeg.L', X, -15); pose.turn(arm, 'UpperLeg.L', Z, 20); pose.turn(arm, 'LowerLeg.L', X, 15); pose.turn(arm, 'Foot.L', Y, 12)      # the free leg: out, forward, knee soft, toes turned out
pose.turn(arm, 'UpperTorso', Y, -9.0); pose.turn(arm, 'UpperTorso', Z, 12); pose.turn(arm, 'UpperTorso', X, -3)      # shoulders tip against the hips and turn toward the staff: the twist
pose.turn(arm, 'Head', Y, 8); pose.turn(arm, 'Head', Z, -14); pose.turn(arm, 'Head', X, -5)      # head tilted, turned back to the viewer, chin up: she is sizing you up
lowz = min(rig.bone_point(arm, b, 1.0).z for b in ('Foot.L', 'Foot.R')); restz = arm.data.bones['Foot.R'].tail_local.z      # put the lower foot back on the floor
arm.pose.bones['Root'].location.z += 0.0; drop = restz - lowz
if abs(drop) > 0.002:
    for b in ('LowerTorso',): pb = arm.pose.bones[b]; M = pb.matrix.copy(); M.translation.z += drop; pb.matrix = M
bpy.context.view_layer.update()
cloth_objs = [bpy.data.objects[n] for n in ('skirt', 'belt', 'top', 'maptube', 'pouch') if n in bpy.data.objects]; lower = [o for o in cloth_objs if o.name != 'top']
RARM = ['LowerArm.R', 'Hand.R'] + [f + j + '.R' for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for j in ('', '2')]; snap = anim.snapshot(arm); found = None
for step in range(0, 18):      # right hand on the hip: move the wrist out a centimetre at a time until no point of hand or forearm is inside the clothes
    dx = 0.01 * step; anim.restore(arm, snap); hb = rig.bone_point(arm, 'LowerTorso'); wrist = V((hb.x - (hipx + 0.018 + dx), hipy + 0.035, hb.z + (ZW - arm.data.bones['LowerTorso'].head_local.z) + 0.012))
    pose.reach(arm, 'UpperArm.R', 'LowerArm.R', wrist, pole=(-1.0, 0.55, 0.15)); pose.roll_to(arm, 'LowerArm.R', PALM_R, (1.0, 0.0, -0.2))
    pose.aim(arm, 'Hand.R', rig.bone_point(arm, 'Hand.R') + V((0.030, -0.090, -0.022))); pose.roll_to(arm, 'Hand.R', PALM_R, (1.0, 0.15, 0.0)); pose.curl(arm, '.R', 10, PALM_R, thumb=6, deg2=22, thumb2=10)
    n, deep, gap = check.clip(check.part_points(body, arm, RARM), lower, hollow=True); n1, deep1, gap1 = check.clip(check.part_points(body, arm, RARM[1:]), [bpy.data.objects['top']], hollow=True); n += n1; deep = max(deep, deep1)
    if n == 0: found = dx; print('N4 hip hand: clear of the clothes %.2f out (nearest gap %.1f mm)' % (dx, min(gap, gap1) * 1000)); break
assert found is not None, 'the hip hand never cleared the clothes'
# ---- the grip. The fist is built round the staff: the staff lies in the crook between palm and fingers, along the knuckle line; the fingers close at both
# joints as far as the check allows, and the configuration with the most finger points TOUCHING the staff wins. Then the thumb closes from the other side.
sh = rig.bone_point(arm, 'UpperArm.L'); # the staff stands clear of her, out to her left, its top leaning a little AWAY from her head (leaning in, it went through her hair; leaning far out, its foot crossed her legs)
lean = V((0.035, -0.02, 1.0)).normalized(); hdir = V((-0.30, -1.0, 0.0)); hdir = (hdir - lean * hdir.dot(lean)).normalized(); pnw = lean.cross(hdir).normalized()
if pnw.x > 0: pnw = -pnw      # the palm faces inward, toward her body
pose.reach(arm, 'UpperArm.L', 'LowerArm.L', sh + V((0.215, -0.130, -0.125)), pole=(0.9, 0.6, -0.5)); pose.aim(arm, 'Hand.L', rig.bone_point(arm, 'Hand.L') + hdir * 0.1); pose.roll_to(arm, 'Hand.L', PALM_L, pnw)
staff = [o for o in SG.children if o.type == 'MESH']; FING = [f + j + '.L' for f in ('Index', 'Middle', 'Ring', 'Pinky') for j in ('', '2')]; THUMB = ['Thumb.L', 'Thumb2.L']; snap2 = anim.snapshot(arm); R0 = 0.021
K = sum((rig.bone_point(arm, f + '.L') for f in ('Index', 'Middle', 'Ring', 'Pinky')), V()) / 4; hd = (rig.bone_point(arm, 'Hand.L', 1.0) - rig.bone_point(arm, 'Hand.L')).normalized(); pn = V(pose.carried(arm, 'Hand.L', PALM_L)).normalized(); ax = hd.cross(pn).normalized()
if ax.z < 0: ax = -ax
def stand(a, b):      # the staff through the crook: `a` back from the knuckles toward the wrist, `b` off the hand on the palm side
    c = K - hd * a + pn * b; foot = c - ax * (c.z / ax.z); xq = (V((1, 0, 0)) - ax * ax.x).normalized(); yq = ax.cross(xq)
    SG.matrix_world = Matrix(((xq.x, yq.x, ax.x, foot.x), (xq.y, yq.y, ax.y, foot.y), (xq.z, yq.z, ax.z, foot.z), (0, 0, 0, 1))); bpy.context.view_layer.update(); return c, foot
def touching(pts, c):      # how many points lie within 7 mm of the staff's surface near the grip
    k = 0
    for p in pts:
        d = (p - c) - ax * (p - c).dot(ax)
        if d.length < R0 + 0.007: k += 1
    return k
best = None
for a in (-0.010, 0.0, 0.012, 0.024, 0.036):
    for b in (R0 + 0.010, R0 + 0.016, R0 + 0.022, R0 + 0.030, R0 + 0.038):
        c, foot = stand(a, b)
        for c1 in (100, 85, 70, 55, 40):
            for c2 in (110, 90, 70, 50, 30):
                anim.restore(arm, snap2); pose.curl(arm, '.L', c1, PALM_L, thumb=-60, deg2=c2); pts = check.part_points(body, arm, ['Hand.L'] + FING)
                if check.clip(pts, staff)[0] == 0:
                    sc_ = touching(check.part_points(body, arm, FING), c)
                    if best is None or sc_ > best[0]: best = (sc_, a, b, c1, c2)
if best is None:
    for b_ in (R0 + 0.006, R0 + 0.026, R0 + 0.05, R0 + 0.08):
        for sgn in (1, -1):
            c = K - hd * 0.012 + pn * sgn * b_; foot = c - ax * (c.z / ax.z); xq = (V((1, 0, 0)) - ax * ax.x).normalized(); yq = ax.cross(xq)
            SG.matrix_world = Matrix(((xq.x, yq.x, ax.x, foot.x), (xq.y, yq.y, ax.y, foot.y), (xq.z, yq.z, ax.z, foot.z), (0, 0, 0, 1))); bpy.context.view_layer.update()
            for cc in ((-10, -10), (40, 40), (90, 90)):
                anim.restore(arm, snap2); pose.curl(arm, '.L', cc[0], PALM_L, thumb=-60, deg2=cc[1])
                print('N4 DEBUG side %+d off %.0f mm curl %s: hand %d, fingers %d, thumb %d | per staff part %s | grip height %.2f' % (sgn, b_ * 1000, cc, check.clip(check.part_points(body, arm, ['Hand.L']), staff)[0], check.clip(check.part_points(body, arm, FING), staff)[0],
                      check.clip(check.part_points(body, arm, THUMB), staff)[0], {o.name: check.clip(check.part_points(body, arm, ['Hand.L'] + FING), [o])[0] for o in staff if check.clip(check.part_points(body, arm, ['Hand.L'] + FING), [o])[0]}, c.z))
    print('N4 DEBUG K', [round(x, 3) for x in K], 'hd', [round(x, 2) for x in hd], 'pn', [round(x, 2) for x in pn], 'ax', [round(x, 2) for x in ax], 'points hand/fingers/thumb', len(check.part_points(body, arm, ['Hand.L'])), len(check.part_points(body, arm, FING)), len(check.part_points(body, arm, THUMB)))
assert best is not None, 'no fist fits the staff'
sc_, a, b, c1, c2 = best; grip, foot = stand(a, b); th = None; lat = hd.cross(pn).normalized()
for u in (0, 20, -20, 40, -40, 60, -60, 80, -80):      # the thumb has two ways to move: across the palm (about the palm's normal) and toward it (about the knuckle line).
    for v in (40, 20, 0, -20, -40, -60):                # Try them all; keep the pose that is clear of the staff with the most thumb points touching it.
        anim.restore(arm, snap2); pose.curl(arm, '.L', c1, PALM_L, deg2=c2); pose.turn(arm, 'Thumb.L', pn, u); pose.turn(arm, 'Thumb.L', lat, v)
        if check.clip(check.part_points(body, arm, ['Hand.L'] + FING + THUMB), staff)[0] == 0:
            k = touching(check.part_points(body, arm, THUMB), grip)
            if th is None or k > th[0]: th = (k, u, v)
assert th is not None, 'the thumb never cleared the staff'
anim.restore(arm, snap2); pose.curl(arm, '.L', c1, PALM_L, deg2=c2); pose.turn(arm, 'Thumb.L', pn, th[1]); pose.turn(arm, 'Thumb.L', lat, th[2]); th = '%d across, %d toward the palm, %d of its points touching' % (th[1], th[2], th[0])
print('N4 grip: staff %.0f mm back from the knuckles, %.0f mm off the palm; fingers closed %d + %d degrees; thumb %s; %d finger points touch the staff, 0 inside' % (a * 1000, b * 1000, c1, c2, th, sc_))
n3, deep3, gap3 = check.clip(check.part_points(body, arm, ['LowerArm.L', 'Hand.L'] + FING + THUMB), lower, hollow=True); print('N4 staff arm against skirt, belt, tube, pouch: inside %d, deepest %.1f mm' % (n3, deep3 * 1000)); assert n3 == 0
hairo = bpy.data.objects['hair']; n4, deep4, gap4 = check.clip(check.part_points(body, arm, ['UpperArm.R', 'LowerArm.R', 'UpperArm.L', 'LowerArm.L']), [hairo]); print('N4 arms against the hair: inside %d, deepest %.1f mm' % (n4, deep4 * 1000)); assert deep4 < 0.006, 'an arm is in her hair'
dg = bpy.context.evaluated_depsgraph_get(); n5, deep5, gap5 = check.clip([p for o in staff for p in check._world(o, dg)[0]], [hairo])      # every point of the staff, not the corners of its box (a box corner can sit in the hair while the staff does not); print('N4 staff against the hair: points inside %d, deepest %.1f mm, nearest gap %.1f mm' % (n5, deep5 * 1000, gap5 * 1000)); assert n5 == 0, 'the staff is in her hair'
LEGS = ['UpperLeg.L', 'LowerLeg.L', 'UpperLeg.R', 'LowerLeg.R']; pk, pkd = check.poke(check.part_points(body, arm, LEGS), bpy.data.objects['skirt']); print('N4 legs through the skirt: %d points out, furthest %.1f mm' % (pk, pkd * 1000)); assert pk == 0, 'a leg is through her skirt'
rig.add_bone(arm, 'Staff', foot, foot + ax * 0.3, 'Hand.L'); rig.attach(SG, arm, 'Staff')
arm['grip'] = list(grip)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's4.blend'))
base.grey_views(OUT, 's4', views=((0, 0), (40, 5), (-40, 5), (180, 0)), target=(0, 0, 0.85), ortho=1.95)
base.grey_views(OUT, 's4c', views=((-14, 6), (-60, 8), (50, 8)), target=(0.10, 0, 0.90), ortho=0.80, res=(640, 640))

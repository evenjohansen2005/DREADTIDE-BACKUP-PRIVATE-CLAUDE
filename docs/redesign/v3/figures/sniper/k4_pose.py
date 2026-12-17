# sniper stage 4: the pose. Weight on his left leg, the big slingshot's handle in his RIGHT fist with the fork up over his shoulder, his LEFT fist in the air,
# head thrown back: the brag. Every hand is placed by search with the clipping checks (clothes are hollow; the slingshot must clear hat, hair and head). Opens s3.blend.
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, pose, anim, check
from mathutils import Vector as V, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's3.blend'))
arm = bpy.data.objects['rig']; body = bpy.data.objects['GEO-body_male_stylized']; SG = bpy.data.objects['SLING']; GRIP_AT = arm['grip_at']; R0 = arm['sling_r']
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1); PALM_R = (1, 0, 0); PALM_L = (-1, 0, 0)
# ---- the stand (09-craft, section 1), mirrored from the Navigator: weight on the LEFT leg
pose.turn(arm, 'LowerTorso', Y, -5.5); pose.turn(arm, 'LowerTorso', Z, 5)
pose.turn(arm, 'UpperLeg.L', Y, 5.5 - 3.0); pose.turn(arm, 'UpperLeg.L', Z, 8); pose.turn(arm, 'Foot.L', Y, 3)
pose.turn(arm, 'UpperLeg.R', Y, 5.5 + 15.0); pose.turn(arm, 'UpperLeg.R', X, -12); pose.turn(arm, 'UpperLeg.R', Z, -20); pose.turn(arm, 'LowerLeg.R', X, 13); pose.turn(arm, 'Foot.R', Y, -12)
pose.turn(arm, 'UpperTorso', Y, 8.0); pose.turn(arm, 'UpperTorso', Z, -9); pose.turn(arm, 'UpperTorso', X, 5)      # chest out, leaning back: he is boasting
pose.turn(arm, 'Head', Y, -6); pose.turn(arm, 'Head', Z, 11); pose.turn(arm, 'Head', X, 7)
lowz = min(rig.bone_point(arm, b, 1.0).z for b in ('Foot.L', 'Foot.R')); drop = arm.data.bones['Foot.L'].tail_local.z - lowz
if abs(drop) > 0.002: pb = arm.pose.bones['LowerTorso']; M = pb.matrix.copy(); M.translation.z += drop; pb.matrix = M
bpy.context.view_layer.update()
names = [o.name for o in bpy.data.objects]; cloth_objs = [bpy.data.objects[n] for n in ('shirt', 'trousers') if n in names]; solid = [bpy.data.objects[n] for n in ('belt', 'fur', 'flap', 'bag', 'bagflap') if n in names]
# only CLOSED shapes can be asked "is this point inside you": the goggle strap is an open band (its test called every point of the slingshot inside, 413 mm deep)
headparts = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith(('hat', 'hair', 'head', 'nose', 'ear', 'goggle', 'phone')) and not o.name.startswith('hatband')]
FB = lambda sd: [f + j + sd for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for j in ('', '2')]
# ---- the right hand holds the slingshot upright beside him, its fork leaning OUT past his hat brim (over the shoulder it went through hat and hair).
# The lean is searched: tip it further out until no point of the slingshot is inside hat, hair or head.
shR = rig.bone_point(arm, 'UpperArm.R'); sling = [o for o in SG.children if o.type == 'MESH']; FING = [f + j + '.R' for f in ('Index', 'Middle', 'Ring', 'Pinky') for j in ('', '2')]; THUMB = ['Thumb.R', 'Thumb2.R']
snap0 = anim.snapshot(arm); setup = None
def stand(a, b):      # the handle through the crook of the fist; the prop's own origin is its lower end, GRIP_AT below the grip
    c = K - hd * a + pn * b; org = c - ax * GRIP_AT; xq = (V((1, 0, 0)) - ax * ax.x).normalized(); yq = ax.cross(xq)
    SG.matrix_world = Matrix(((xq.x, yq.x, ax.x, org.x), (xq.y, yq.y, ax.y, org.y), (xq.z, yq.z, ax.z, org.z), (0, 0, 0, 1))); bpy.context.view_layer.update(); return c
for lx in (-0.30, -0.34, -0.38, -0.42, -0.46, -0.52, -0.58, -0.64, -0.70):
    lean = V((lx, -0.08, 0.90)).normalized(); hdir = V((0.30, -1.0, 0.0)); hdir = (hdir - lean * hdir.dot(lean)).normalized(); pnw = hdir.cross(lean).normalized()
    if pnw.x < 0: pnw = -pnw      # the right palm faces inward, toward his body
    ok = False
    for step in range(0, 12):      # the wrist moves forward a centimetre at a time until forearm and hand are clear of shirt, straps, belt and bag
        anim.restore(arm, snap0); pose.reach(arm, 'UpperArm.R', 'LowerArm.R', shR + V((-0.075, -0.150 - 0.01 * step, -0.135)), pole=(-0.9, 0.5, -0.6)); pose.aim(arm, 'Hand.R', rig.bone_point(arm, 'Hand.R') + hdir * 0.1); pose.roll_to(arm, 'Hand.R', PALM_R, pnw)
        pts = check.part_points(body, arm, ['LowerArm.R', 'Hand.R'] + FB('.R'))
        if check.clip(pts, cloth_objs, hollow=True)[0] + check.clip(pts, solid)[0] == 0: ok = True; break
    if not ok: continue
    K = sum((rig.bone_point(arm, f + '.R') for f in ('Index', 'Middle', 'Ring', 'Pinky')), V()) / 4; hd = (rig.bone_point(arm, 'Hand.R', 1.0) - rig.bone_point(arm, 'Hand.R')).normalized(); pn = V(pose.carried(arm, 'Hand.R', PALM_R)).normalized(); ax = hd.cross(pn).normalized()
    if ax.z < 0: ax = -ax
    stand(0.018, R0 + 0.022); dg = bpy.context.evaluated_depsgraph_get(); nh, _, gaph = check.clip([p for o in sling for p in check._world(o, dg)[0]], headparts)
    print('K4 slingshot leaning %.2f out: %d of its points inside hat, hair or head, nearest gap %.0f mm' % (-lx, nh, gaph * 1000))
    # a clear 4 cm, not just zero: the finger search then moves the handle a few centimetres in the hand
    if nh == 0 and gaph > 0.035: setup = lx; break
assert setup is not None, 'the slingshot never cleared his hat'
snap2 = anim.snapshot(arm)
def touching(pts, c):
    return sum(1 for p in pts if ((p - c) - ax * (p - c).dot(ax)).length < R0 + 0.007)
grip_parts = [o for o in sling if o.name.startswith(('slinghandle', 'slinggrip', 'slingend'))]; best = None
for a in (-0.010, 0.004, 0.018, 0.032):
    for b in (R0 + 0.010, R0 + 0.018, R0 + 0.026, R0 + 0.036):
        c = stand(a, b)
        for c1 in (100, 85, 70, 55):
            for c2 in (110, 90, 70, 50):
                anim.restore(arm, snap2); pose.curl(arm, '.R', c1, PALM_R, thumb=-60, deg2=c2)
                if check.clip(check.part_points(body, arm, ['Hand.R'] + FING), grip_parts)[0] == 0:
                    sc_ = touching(check.part_points(body, arm, FING), c)
                    if best is None or sc_ > best[0]: best = (sc_, a, b, c1, c2)
assert best is not None, 'no fist fits the handle'
sc_, a, b, c1, c2 = best; grip = stand(a, b); th = None; lat = hd.cross(pn).normalized()
for u in (0, 20, -20, 40, -40, 60, -60, 80, -80):
    for v in (40, 20, 0, -20, -40, -60):
        anim.restore(arm, snap2); pose.curl(arm, '.R', c1, PALM_R, deg2=c2); pose.turn(arm, 'Thumb.R', pn, u); pose.turn(arm, 'Thumb.R', lat, v)
        if check.clip(check.part_points(body, arm, ['Hand.R'] + FING + THUMB), grip_parts)[0] == 0:
            k = touching(check.part_points(body, arm, THUMB), grip)
            if th is None or k > th[0]: th = (k, u, v)
assert th is not None, 'the thumb never cleared the handle'
anim.restore(arm, snap2); pose.curl(arm, '.R', c1, PALM_R, deg2=c2); pose.turn(arm, 'Thumb.R', pn, th[1]); pose.turn(arm, 'Thumb.R', lat, th[2])
print('K4 grip: handle %.0f mm back from the knuckles, %.0f mm off the palm; fingers closed %d + %d degrees; %d finger points and %d thumb points touch it, 0 inside' % (a * 1000, b * 1000, c1, c2, sc_, th[0]))
dg = bpy.context.evaluated_depsgraph_get(); spts = [p for o in sling for p in check._world(o, dg)[0]]
n1, d1, g1 = check.clip(spts, headparts); n2 = check.clip(spts, cloth_objs, hollow=True)[0] + check.clip(spts, solid)[0]; n3 = check.clip(check.part_points(body, arm, ['UpperArm.R', 'UpperArm.L', 'Neck']), sling)[0]
print('K4 slingshot: points inside hat, hair or head %d (deepest %.1f mm, nearest gap %.1f mm); inside clothes or bag %d; shoulder or neck points inside it %d' % (n1, d1 * 1000, g1 * 1000, n2, n3))
assert n1 == 0 and n3 == 0, 'the slingshot is in his head or shoulder'
# ---- the left hand, raised in front of his shoulder (beside his head it made him wider than the sprite frame)
shL = rig.bone_point(arm, 'UpperArm.L'); snap3 = anim.snapshot(arm); out = None
for step in range(0, 14):
    dx = 0.01 * step; anim.restore(arm, snap3)
    pose.reach(arm, 'UpperArm.L', 'LowerArm.L', shL + V((0.105 + dx, -0.150, 0.085)), pole=(0.8, 0.3, -0.9)); pose.aim(arm, 'Hand.L', rig.bone_point(arm, 'Hand.L') + V((0.03, -0.03, 0.10))); pose.roll_to(arm, 'Hand.L', PALM_L, (-0.3, -1.0, 0.0)); pose.curl(arm, '.L', 92, PALM_L, thumb=40, deg2=100, thumb2=30)
    pts = check.part_points(body, arm, ['LowerArm.L', 'Hand.L'] + FB('.L')); nL = check.clip(pts, headparts)[0] + check.clip(pts, sling)[0]
    if nL == 0: out = dx; break
assert out is not None, 'the raised fist never cleared his hat and hair'
print('K4 raised fist clear of hat and hair %.2f out' % out)
org = SG.matrix_world.translation.copy(); rig.add_bone(arm, 'Sling', org, org + ax * 0.3, 'Hand.R'); rig.attach(SG, arm, 'Sling')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's4.blend'))
base.grey_views(OUT, 's4', views=((0, 0), (40, 5), (-40, 5), (180, 0)), target=(0, 0, 0.95), ortho=2.25)

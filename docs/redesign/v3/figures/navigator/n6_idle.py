# navigator stage 6: the idle loop (breath, a slow weight shift, head tilt, hair, skirt and map tube swaying late, a blink), keyed and rendered. Opens s5.blend.
# Every pose is also run through the clipping check: both hands against the skirt, belt, tube and staff.
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, pose, anim, paint, check
OUT = sys.argv[sys.argv.index('--') + 1]; N = 32; MOOD = (sys.argv[sys.argv.index('--') + 2:] or ['studio'])[0]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's5.blend'))
arm = bpy.data.objects['rig']; body = bpy.data.objects['GEO-body_female_stylized']; sc = bpy.context.scene; X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
snap = anim.snapshot(arm)
face_node = [n for n in bpy.data.objects['head'].data.materials[0].node_tree.nodes if n.bl_idname == 'ShaderNodeTexImage'][0]
open_img = face_node.image; shut_img = bpy.data.images.load(os.path.join(OUT, 'face_blink.png'))
CHECK = MOOD == 'check'; MOOD = 'studio' if CHECK else MOOD      # `check` poses and tests every frame, renders nothing
paint.lights(**paint.MOODS[MOOD]); cam = base.stage_camera(sc, x=0.04)
os.makedirs(os.path.join(OUT, 'idle_' + MOOD), exist_ok=True); W = 2 * math.pi
staff = [o for o in bpy.data.objects['STAFF'].children if o.type == 'MESH']; worst = (0, 0.0, 0)
FB = lambda sd: [f + j + sd for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for j in ('', '2')]
HANDS = ['LowerArm.R', 'Hand.R'] + FB('.R'); GRIP = ['Hand.L'] + FB('.L'); lower = [bpy.data.objects[n] for n in ('skirt', 'belt', 'maptube', 'pouch')]
# HER HABIT: once a loop she lifts the staff a little and taps it back down. The forearm lifts, the hand turns back by the same angle, so the staff rises upright.
el = rig.bone_point(arm, 'LowerArm.L'); wr = rig.bone_point(arm, 'Hand.L'); fa = (wr - el).normalized(); TAPAX = fa.cross(pose.Vector((0, 0, 1))).normalized(); z0 = rig.bone_point(arm, 'Staff').z
pose.turn(arm, 'LowerArm.L', TAPAX, 3.0); TAPSIGN = 1.0 if rig.bone_point(arm, 'Staff').z > z0 else -1.0; anim.restore(arm, snap)
def tap(u):      # 0..1 over the loop -> how far the staff is lifted (0..1): up slowly from 0.50, down fast at 0.68, a small bounce
    if 0.50 <= u < 0.66: return math.sin(math.pi / 2 * (u - 0.50) / 0.16) ** 2
    if 0.66 <= u < 0.72: return math.cos(math.pi / 2 * (u - 0.66) / 0.06) ** 2
    if 0.72 <= u < 0.80: return 0.18 * math.sin(math.pi * (u - 0.72) / 0.08)
    return 0.0
legs_out = 0
for f in range(N):      # pass 1: pose every frame from the base pose and KEY it. Every motion is a whole number of sine waves, so the loop closes.
    u = f / N; s = math.sin(W * u); lag = math.sin(W * u - 0.9); lag2 = math.sin(W * u - 1.7); lag3 = math.sin(W * u - 2.4)
    sc.frame_set(f + 1); anim.restore(arm, snap)
    pose.turn(arm, 'UpperTorso', X, -1.8 * s); pose.turn(arm, 'UpperTorso', Z, 1.2 * math.sin(W * u + 0.6))      # the breath, and the shoulders turning a little
    pose.turn(arm, 'Clavicle.L', Y, -1.2 * s); pose.turn(arm, 'Clavicle.R', Y, 0.5 + 1.1 * (1 + s))      # her hip-hand shoulder only ever LIFTS from the base pose: dropping it pushed the hand 11 mm into the skirt
    pose.turn(arm, 'Head', Y, 3.4 * math.sin(W * u + 0.4)); pose.turn(arm, 'Head', Z, 4.0 * math.sin(W * u + 1.3)); pose.turn(arm, 'Head', X, 1.6 * s)
    lift = 8.0 * tap(u) * TAPSIGN; pose.turn(arm, 'LowerArm.L', TAPAX, lift); pose.turn(arm, 'Hand.L', TAPAX, -lift)      # the head tips from side to side: she is weighing you up
    pose.turn(arm, 'Hair1', Y, 3.2 * lag); pose.turn(arm, 'Hair1', X, 1.6 * lag2); pose.turn(arm, 'Hair2', Y, 5.5 * lag2); pose.turn(arm, 'Hair2', X, 2.4 * lag3)      # the hair follows late, the tips latest
    pose.turn(arm, 'Skirt', Y, 1.3 * lag); pose.turn(arm, 'Skirt', X, 0.9 * lag2); pose.turn(arm, 'Tube', Y, 4.0 * lag2); pose.turn(arm, 'Tube', X, 3.0 * lag3)
    anim.key(arm, f + 1)
    a = check.clip(check.part_points(body, arm, HANDS), lower, hollow=True); b = check.clip(check.part_points(body, arm, GRIP), staff)
    pk = check.poke(check.part_points(body, arm, ['UpperLeg.L', 'LowerLeg.L', 'UpperLeg.R', 'LowerLeg.R']), bpy.data.objects['skirt']); legs_out = max(legs_out, pk[0]); a = (a[0] + pk[0], max(a[1], pk[1]), a[2])
    if a[0] + b[0] > worst[0]: worst = (a[0] + b[0], max(a[1], b[1]), f)
    if CHECK and a[0] + b[0] and f % 8 == 0: print('N6 pose %d: hand or leg in or through the clothes %d (%.1f mm), grip in the staff %d' % (f, a[0], a[1] * 1000, b[0]))
print('N6 legs through the skirt over all poses: most points out %d' % legs_out)
print('N6 clipping over the %d poses: worst pose %d has %d points inside, deepest %.1f mm' % (N, worst[2], worst[0], worst[1] * 1000))
if CHECK: sys.exit(0)
for f in range(N):      # pass 2: render
    sc.frame_set(f + 1); face_node.image = shut_img if f in (22, 23) else open_img
    paint.render(os.path.join(OUT, 'idle_' + MOOD, 'f%02d.png' % f), cam, res=(384, 576), samples=28)
sc.frame_start = 1; sc.frame_end = N; face_node.image = open_img
if MOOD == 'studio': bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's6.blend'))      # one writer only
dg = bpy.context.evaluated_depsgraph_get(); tris = {}
for o in sc.objects:
    if o.type == 'MESH':
        me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); tris[o.name] = len(me.loop_triangles); o.evaluated_get(dg).to_mesh_clear()
print('N6 triangles total', sum(tris.values()), 'largest', sorted(tris.items(), key=lambda kv: -kv[1])[:5])

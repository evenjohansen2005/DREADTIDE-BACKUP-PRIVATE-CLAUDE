# sniper stage 6: the idle. HIS HABIT: he laughs (the chest and head shake) and waves his raised hand. Plus breath, a slow look, the bag swaying late, a blink.
# Every pose goes through the clipping checks. Opens s5.blend. `... check` poses and tests without rendering.
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, pose, anim, paint, check
OUT = sys.argv[sys.argv.index('--') + 1]; N = 32; MOOD = (sys.argv[sys.argv.index('--') + 2:] or ['studio'])[0]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's5.blend'))
arm = bpy.data.objects['rig']; body = bpy.data.objects['GEO-body_male_stylized']; sc = bpy.context.scene; X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
snap = anim.snapshot(arm)
face_node = [n for n in bpy.data.objects['head'].data.materials[0].node_tree.nodes if n.bl_idname == 'ShaderNodeTexImage'][0]
open_img = face_node.image; shut_img = bpy.data.images.load(os.path.join(OUT, 'face_blink.png'))
CHECK = MOOD == 'check'; MOOD = 'studio' if CHECK else MOOD
paint.lights(**paint.MOODS[MOOD]); LO = 1e9; HI = -1e9; shown = [o for o in sc.objects if o.type == 'MESH']
os.makedirs(os.path.join(OUT, 'idle_' + MOOD), exist_ok=True); W = 2 * math.pi
names = [o.name for o in bpy.data.objects]; cloth_objs = [bpy.data.objects[n] for n in ('shirt', 'trousers') if n in names]; solid = [bpy.data.objects[n] for n in ('belt', 'fur', 'flap', 'bag', 'bagflap') if n in names]
headparts = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith(('hat', 'hair', 'head', 'nose', 'ear', 'goggle', 'phone')) and not o.name.startswith('hatband')]
sling = [o for o in bpy.data.objects['SLING'].children if o.type == 'MESH']; FB = lambda sd: [f + j + sd for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky') for j in ('', '2')]
el = rig.bone_point(arm, 'LowerArm.L'); wr = rig.bone_point(arm, 'Hand.L'); WAVEAX = pose.Vector((0, -1, 0))      # the wave: the raised forearm rocks left and right about the line toward the viewer
x0 = rig.bone_point(arm, 'Hand.L').x; pose.turn(arm, 'LowerArm.L', WAVEAX, 3.0); WSIGN = 1.0 if rig.bone_point(arm, 'Hand.L').x > x0 else -1.0; anim.restore(arm, snap)      # which way is AWAY from his head
def laugh(u):      # a burst of laughter between 0.10 and 0.42 of the loop: grows, shakes five times, dies away
    if not 0.10 <= u <= 0.42: return 0.0
    k = (u - 0.10) / 0.32; return math.sin(math.pi * k) ** 1.5 * math.sin(2 * math.pi * 5 * k)
worst = (0, 0.0, 0)
for f in range(N):
    u = f / N; s = math.sin(W * u); lag = math.sin(W * u - 0.9); lag2 = math.sin(W * u - 1.7); lf = laugh(u)
    sc.frame_set(f + 1); anim.restore(arm, snap)
    pose.turn(arm, 'UpperTorso', X, -1.6 * s + 1.4 * lf); pose.turn(arm, 'Head', X, 1.2 * s - 2.2 * lf)      # breath, and the laugh shaking chest and head against each other
    pose.turn(arm, 'Head', Y, 2.4 * math.sin(W * u + 0.4)); pose.turn(arm, 'Head', Z, 3.0 * math.sin(W * u + 1.3))
    wv = 0.5 + 0.5 * math.sin(2 * W * u + 0.6); wv2 = 0.5 + 0.5 * math.sin(2 * W * u + 0.1)
    pose.turn(arm, 'LowerArm.L', WAVEAX, WSIGN * (3.0 + 7.0 * wv)); pose.turn(arm, 'Hand.L', WAVEAX, WSIGN * 7.0 * wv2)      # the wave swings OUT from the base pose and back, never toward the hat (a limb beside something may only move away from it)      # the wave, the hand a little behind the forearm
    pose.turn(arm, 'Bag', Y, 4.0 * lag2 + 2.0 * lf); pose.turn(arm, 'Bag', X, 2.5 * lag)
    anim.key(arm, f + 1)
    rp = check.part_points(body, arm, ['LowerArm.R', 'Hand.R'] + FB('.R')); lp = check.part_points(body, arm, ['LowerArm.L', 'Hand.L'] + FB('.L')); dg = bpy.context.evaluated_depsgraph_get(); sp = [p for o in sling for p in check._world(o, dg)[0]]
    a = check.clip(rp, cloth_objs, hollow=True); b = check.clip(rp, solid); c = check.clip(lp, headparts); d = check.clip(sp, headparts); e = check.clip(check.part_points(body, arm, ['Hand.R'] + FB('.R')), [o for o in sling if o.name.startswith(('slinghandle', 'slinggrip', 'slingend'))])
    tot = a[0] + b[0] + c[0] + d[0] + e[0]
    lo, hi = base.spread(shown, dg); LO = min(LO, lo); HI = max(HI, hi)
    if tot > worst[0]: worst = (tot, max(a[1], b[1], c[1], d[1], e[1]), f, (a[0], b[0], c[0], d[0], e[0]))
print('K6 clipping over the %d poses: worst pose %d has %d points inside, deepest %.1f mm %s' % (N, worst[2], worst[0], worst[1] * 1000, worst[3] if len(worst) > 3 else ''))
STAGE_X, width, room = base.stage_fit(LO, HI); arm['stage_x'] = STAGE_X; cam = base.stage_camera(sc, x=STAGE_X)
print('K6 frame: over all poses he is %.3f m wide, the frame holds %.3f; stage camera x = %.3f %s' % (width, room, STAGE_X, '(fits)' if width <= room else '(TOO WIDE: narrow the pose)'))
if CHECK: sys.exit(0)
for f in range(N):
    sc.frame_set(f + 1); face_node.image = shut_img if f in (22, 23) else open_img
    paint.render(os.path.join(OUT, 'idle_' + MOOD, 'f%02d.png' % f), cam, res=(384, 576), samples=28)
sc.frame_start = 1; sc.frame_end = N; face_node.image = open_img
if MOOD == 'studio': bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's6.blend'))
dg = bpy.context.evaluated_depsgraph_get(); tris = {}
for o in sc.objects:
    if o.type == 'MESH':
        me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); tris[o.name] = len(me.loop_triangles); o.evaluated_get(dg).to_mesh_clear()
print('K6 triangles total', sum(tris.values()), 'largest', sorted(tris.items(), key=lambda kv: -kv[1])[:5])

# swordsman stage 6: the idle loop (breath, shoulders, a slow look, fingers drumming on the hilts, sash ends swaying, a blink), keyed and rendered.
import sys, os, math, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, pose, anim, paint
OUT = sys.argv[sys.argv.index('--') + 1]; N = 32; MOOD = (sys.argv[sys.argv.index('--') + 2:] or ['studio'])[0]      # 32 poses a loop: v1's 16 at 10 a second looked choppy
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's5.blend'))
arm = bpy.data.objects['rig']; sc = bpy.context.scene; X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
snap = anim.snapshot(arm)
face_node = [n for n in bpy.data.objects['head'].data.materials[0].node_tree.nodes if n.bl_idname == 'ShaderNodeTexImage'][0]
open_img = face_node.image; shut_img = bpy.data.images.load(os.path.join(OUT, 'face_blink.png'))
paint.lights(**paint.MOODS[MOOD])
cam = base.camera(sc, (-0.10, 0, 0.93), ortho=1.98); base.aim(cam, (-0.10, 0, 0.93), 8, -14, 6)
os.makedirs(os.path.join(OUT, 'idle_' + MOOD), exist_ok=True)
W = 2 * math.pi
for f in range(N):      # pass 1: pose every frame from the base pose and KEY it (a render re-reads the keys, so they must exist first). Every motion is a whole number of sine waves, so the loop closes.
    u = f / N; s = math.sin(W * u); lag = math.sin(W * u - 0.9); lag2 = math.sin(W * u - 1.5)
    sc.frame_set(f + 1); anim.restore(arm, snap)
    pose.turn(arm, 'UpperTorso', X, -2.4 * s)                                   # the breath lifts the chest
    pose.turn(arm, 'Clavicle.L', Y, -3.2 * s); pose.turn(arm, 'Clavicle.R', Y, 3.2 * s)      # and the shoulders with it
    pose.turn(arm, 'Head', X, 1.8 * s); pose.turn(arm, 'Head', Z, 3.6 * math.sin(W * u + 1.1))      # the head stays level and looks slowly across
    pose.turn(arm, 'LowerArm.L', X, 2.8 * lag); pose.turn(arm, 'UpperArm.L', Y, -1.4 * lag)      # the loose arm follows late
    for fb, ph in (('Index.R', 0.0), ('Middle.R', 0.8), ('Ring.R', 1.6), ('Pinky.R', 2.4)): pose.turn(arm, fb, X, 6.5 * math.sin(2 * W * u - ph))      # fingers move one after another, twice a loop
    pose.turn(arm, 'Skirt', Y, 1.2 * lag); pose.turn(arm, 'Skirt', X, 0.8 * lag2)      # what hangs follows the body, late
    pose.turn(arm, 'SashEnd0', Y, 5.0 * lag2); pose.turn(arm, 'SashEnd1', Y, 6.0 * math.sin(W * u - 1.9)); pose.turn(arm, 'BandEnd', Y, 5.0 * lag2)
    anim.key(arm, f + 1)
for f in range(N):      # pass 2: render
    sc.frame_set(f + 1); face_node.image = shut_img if f in (22, 23) else open_img
    paint.render(os.path.join(OUT, 'idle_' + MOOD, 'f%02d.png' % f), cam, res=(384, 576), samples=28)
sc.frame_start = 1; sc.frame_end = N; face_node.image = open_img
if MOOD == 'studio': bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's6.blend'))      # one writer only: two moods rendered side by side once collided on this file
dg = bpy.context.evaluated_depsgraph_get(); tris = {}
for o in sc.objects:
    if o.type == 'MESH':
        me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); tris[o.name] = len(me.loop_triangles); o.evaluated_get(dg).to_mesh_clear()
print('S6 triangles total', sum(tris.values()), 'largest', sorted(tris.items(), key=lambda kv: -kv[1])[:5])
try:
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'swordsman.glb'), export_animations=True, export_apply=False)
    print('S6 glb', os.path.getsize(os.path.join(OUT, 'swordsman.glb')))
except Exception as e: print('S6 glb failed', str(e)[:200])

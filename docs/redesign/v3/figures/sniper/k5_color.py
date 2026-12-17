# sniper stage 5: colour, the drawn face, light, and the pictures for checkpoint 3. Opens s4.blend.
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, paint
OUT = sys.argv[sys.argv.index('--') + 1]; VIEWS = sys.argv[sys.argv.index('--') + 2:] or ['front']
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's4.blend'))
head = bpy.data.objects['head']; G = bpy.data.objects['HEAD']
paint.materials(face=(head, os.path.join(OUT, 'face.png'), G, 0.262, 0.565)); paint.lights()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's5.blend'))
T = (0.0, 0, 0.93); cam = base.camera(bpy.context.scene, T, ortho=1.98)
SET = {'front': (-14, 6, (768, 1152), 1.98, T), 'side': (-62, 4, (768, 1152), 1.98, T), 'back': (160, 6, (768, 1152), 1.98, T), 'face': (-10, 4, (768, 768), 1.00, (0, -0.05, 1.45)), 'q34': (38, 6, (768, 1152), 1.98, T)}
for v in VIEWS:
    yaw, elev, res, ortho, tgt = SET[v]; cam.data.ortho_scale = ortho; base.aim(cam, tgt, 8, yaw, elev); paint.render(os.path.join(OUT, 's5_%s.png' % v), cam, res=res, samples=64)

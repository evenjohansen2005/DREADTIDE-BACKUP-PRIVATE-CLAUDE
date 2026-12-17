# swordsman stage 5: colour, the drawn face, light, and the pictures for checkpoint 3. Opens s4.blend.
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, paint
OUT = sys.argv[sys.argv.index('--') + 1]; VIEWS = sys.argv[sys.argv.index('--') + 2:] or ['front']
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's4.blend'))
head = bpy.data.objects['head']; G = bpy.data.objects['HEAD']
paint.materials(face=(head, os.path.join(OUT, 'face.png'), G, 0.272, 0.58)); paint.lights()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's5.blend'))
cam = base.camera(bpy.context.scene, (0, 0, 0.93), ortho=2.02)
SET = {'front': (-14, 6, (768, 1152), 2.02, (0, 0, 0.93)), 'side': (-62, 4, (768, 1152), 2.02, (0, 0, 0.93)), 'back': (160, 6, (768, 1152), 2.02, (0, 0, 0.93)), 'face': (-14, 4, (768, 768), 0.86, (0, 0, 1.44))}
SET['q34'] = (38, 6, (768, 1152), 2.02, (0, 0, 0.93))
for v in VIEWS:
    yaw, elev, res, ortho, tgt = SET[v]; cam.data.ortho_scale = ortho; base.aim(cam, tgt, 8, yaw, elev); paint.render(os.path.join(OUT, 's5_%s.png' % v), cam, res=res, samples=64)

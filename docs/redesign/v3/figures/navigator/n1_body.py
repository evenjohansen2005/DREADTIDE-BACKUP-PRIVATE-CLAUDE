# navigator stage 1: the FEMALE base body in small-figure proportions (about 3 heads), rigged. Slimmer and a little shorter than the swordsman.
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig
OUT = sys.argv[sys.argv.index('--') + 1]
sc = base.fresh(); body, eyes = base.load_body('female'); J = base.joints('female')
for e in eyes: bpy.data.objects.remove(e)
for p in body.data.polygons: p.use_smooth = True
arm = rig.make(J); rig.bind(body, arm)
# (thick, long) for limbs, (width, long, depth) for the torso. Against the swordsman: narrower chest and shoulders, thinner limbs, smaller hands and feet.
rig.proportion([body], arm, {'LowerTorso': (0.95, 0.80, 0.98), 'UpperTorso': (0.93, 0.82, 0.97), 'Neck': (1.25, 0.55), 'Head': (1.0, 1.0),
                'Clavicle': (1.04, 0.90), 'UpperArm': (1.10, 0.72), 'LowerArm': (1.18, 0.70), 'Hand': (1.30, 1.30),
                'Thumb': (1.30, 1.30), 'Index': (1.30, 1.30), 'Middle': (1.30, 1.30), 'Ring': (1.30, 1.30), 'Pinky': (1.30, 1.30),
                'UpperLeg': (1.06, 0.78), 'LowerLeg': (1.18, 0.82), 'Foot': (1.30, 1.30), 'Toe': (1.30, 1.30)})      # v3: limbs and hands with WEIGHT (v2's thin bare arms read as "disabled", owner)
print('N1 second finger joints:', len(rig.split_fingers(arm, [body])))
zmin = min((body.matrix_world @ v.co).z for v in body.data.vertices)
print('N1 height', max((body.matrix_world @ v.co).z for v in body.data.vertices) - zmin, 'feet at', zmin, 'neck joint', rig.bone_point(arm, 'Neck'), 'head joint', rig.bone_point(arm, 'Head'), 'shoulder', rig.bone_point(arm, 'UpperArm.L'), 'hip', rig.bone_point(arm, 'UpperLeg.L'))
import numpy as np
W, names, bad = rig.weights(body, arm); print('N1 unweighted', bad, 'verts', len(body.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's1.blend'))
base.grey_views(OUT, 's1', target=(0, 0, 0.75), ortho=1.7)

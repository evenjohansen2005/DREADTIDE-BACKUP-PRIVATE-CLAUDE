# swordsman stage 1: the base body in SMALL-FIGURE proportions (about 3 heads), rigged. Saves s1.blend and a grey sheet.
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig
OUT = sys.argv[sys.argv.index('--') + 1]
sc = base.fresh(); body, eyes = base.load_body(); J = base.joints()
for e in eyes: bpy.data.objects.remove(e)
for p in body.data.polygons: p.use_smooth = True
arm = rig.make(J); rig.bind(body, arm)
# proportions of a small figure: short thick legs and arms, a squat wide torso, a short thick neck, big hands and feet (the head is made separately)
rig.proportion([body], arm, {'LowerTorso': (1.00, 0.80, 1.10), 'UpperTorso': (0.98, 0.80, 1.12), 'Neck': (1.55, 0.55), 'Head': (1.0, 1.0),
                'Clavicle': (1.10, 0.94), 'UpperArm': (1.34, 0.70), 'LowerArm': (1.44, 0.68), 'Hand': (1.42, 1.42),
                'Thumb': (1.42, 1.42), 'Index': (1.42, 1.42), 'Middle': (1.42, 1.42), 'Ring': (1.42, 1.42), 'Pinky': (1.42, 1.42),
                'UpperLeg': (1.36, 0.68), 'LowerLeg': (1.50, 0.70), 'Foot': (1.45, 1.45), 'Toe': (1.45, 1.45)})
zmin = min((body.matrix_world @ v.co).z for v in body.data.vertices)
print('S1 height', max((body.matrix_world @ v.co).z for v in body.data.vertices) - zmin, 'feet at', zmin, 'neck joint', rig.bone_point(arm, 'Neck'), 'head joint', rig.bone_point(arm, 'Head'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's1.blend'))
base.grey_views(OUT, 's1', target=(0, 0, 0.75), ortho=1.7)

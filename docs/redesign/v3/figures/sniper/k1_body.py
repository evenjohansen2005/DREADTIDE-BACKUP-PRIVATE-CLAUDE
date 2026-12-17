# sniper stage 1: the male base body, LANKY (longer, thinner limbs than the swordsman; never the first Navigator's sticks), two-joint fingers. About 3 heads with the head on.
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig
OUT = sys.argv[sys.argv.index('--') + 1]
sc = base.fresh(); body, eyes = base.load_body(); J = base.joints()
for e in eyes: bpy.data.objects.remove(e)
for p in body.data.polygons: p.use_smooth = True
arm = rig.make(J); rig.bind(body, arm)
rig.proportion([body], arm, {'LowerTorso': (0.94, 0.80, 1.02), 'UpperTorso': (0.92, 0.82, 1.04), 'Neck': (1.40, 0.55), 'Head': (1.0, 1.0),
                'Clavicle': (1.04, 0.92), 'UpperArm': (1.14, 0.76), 'LowerArm': (1.22, 0.74), 'Hand': (1.38, 1.38),
                'Thumb': (1.38, 1.38), 'Index': (1.38, 1.38), 'Middle': (1.38, 1.38), 'Ring': (1.38, 1.38), 'Pinky': (1.38, 1.38),
                'UpperLeg': (1.16, 0.72), 'LowerLeg': (1.26, 0.74), 'Foot': (1.42, 1.42), 'Toe': (1.42, 1.42)})
print('K1 second finger joints:', len(rig.split_fingers(arm, [body])))
zmin = min((body.matrix_world @ v.co).z for v in body.data.vertices)
print('K1 height', max((body.matrix_world @ v.co).z for v in body.data.vertices) - zmin, 'neck joint', rig.bone_point(arm, 'Neck'), 'head joint', rig.bone_point(arm, 'Head'), 'shoulder', rig.bone_point(arm, 'UpperArm.L'), 'hip', rig.bone_point(arm, 'UpperLeg.L'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's1.blend'))
base.grey_views(OUT, 's1', target=(0, 0, 0.75), ortho=1.7)

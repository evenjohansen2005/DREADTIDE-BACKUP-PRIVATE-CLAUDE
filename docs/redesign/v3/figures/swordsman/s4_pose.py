# swordsman stage 4: the pose. Planted, right forearm resting ACROSS the three hilts with the hand hanging free past them, left arm loose.
# The arm is placed by a search: lift it until the machine check finds no point of the hand or forearm inside a sword. Opens s3.blend.
import sys, os, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, pose, anim, check
from mathutils import Vector as V
OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's3.blend'))
arm = bpy.data.objects['rig']; body = bpy.data.objects['GEO-body_male_stylized']; pommel = V(arm['pommel']); hd = V(arm['hiltdir'])
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
for s, sg in (('.L', 1), ('.R', -1)):      # legs apart, feet flat and turned out
    pose.turn(arm, 'UpperLeg' + s, Y, -9 * sg); pose.turn(arm, 'UpperLeg' + s, Z, 10 * sg); pose.turn(arm, 'Foot' + s, Y, 9 * sg)
pose.turn(arm, 'UpperTorso', X, -4); pose.turn(arm, 'UpperTorso', Z, -5)      # chest open, a little back
pose.turn(arm, 'Head', X, 7); pose.turn(arm, 'Head', Z, -9); pose.turn(arm, 'Head', Y, 3)      # a look from under the brow, toward his sword side
PALM_R = (1, 0, 0); PALM_L = (-1, 0, 0)      # in the rest pose the palms face the thighs
swords = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('sw')]
RARM = ['LowerArm.R', 'Hand.R', 'Thumb.R', 'Index.R', 'Middle.R', 'Ring.R', 'Pinky.R']
snap = anim.snapshot(arm); found = None
for step in range(0, 16):      # raise the wrist a centimetre at a time until nothing of the arm is inside a sword
    lift = 0.01 * step; anim.restore(arm, snap)
    wrist = pommel + V((0.075, -0.020, 0.030 + lift))      # just past the pommels, toward his left
    pose.reach(arm, 'UpperArm.R', 'LowerArm.R', wrist, pole=(-1.0, 0.9, -0.2)); pose.roll_to(arm, 'LowerArm.R', PALM_R, (0.1, 0.0, -1.0))
    pose.aim(arm, 'Hand.R', rig.bone_point(arm, 'Hand.R') + V((0.070, -0.040, -0.085))); pose.roll_to(arm, 'Hand.R', PALM_R, (0.0, 0.35, -1.0)); pose.curl(arm, '.R', 22, PALM_R, thumb=12)
    n, deep, gap = check.clip(check.part_points(body, arm, RARM), swords)
    print('S4 try lift %.2f: points inside a sword %d, deepest %.1f mm, nearest gap %.1f mm' % (lift, n, deep * 1000, gap * 1000))
    if n == 0: found = lift; break
assert found is not None, 'the arm never cleared the swords'
cloth_objs = [bpy.data.objects[n] for n in ('skirt', 'sash') if n in bpy.data.objects]; LARM = ['LowerArm.L', 'Hand.L', 'Thumb.L', 'Index.L', 'Middle.L', 'Ring.L', 'Pinky.L']
snap2 = anim.snapshot(arm); sh = rig.bone_point(arm, 'UpperArm.L'); out = None
for step in range(0, 14):      # the left arm hangs loose: move it out a centimetre at a time until the hand is clear of the skirt and sash
    dx = 0.01 * step; anim.restore(arm, snap2)
    pose.reach(arm, 'UpperArm.L', 'LowerArm.L', sh + V((0.110 + dx, -0.060, -0.330)), pole=(0.6, 1.0, 0.0)); pose.roll_to(arm, 'LowerArm.L', PALM_L, (-1.0, 0.25, 0.0)); pose.curl(arm, '.L', 34, PALM_L, thumb=10)
    n2, deep2, gap2 = check.clip(check.part_points(body, arm, LARM), cloth_objs)
    print('S4 left arm out %.2f: points inside the skirt or sash %d, deepest %.1f mm' % (dx, n2, deep2 * 1000))
    if n2 == 0: out = dx; break
assert out is not None, 'the left hand never cleared the skirt'
arm['lift'] = found
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 's4.blend'))
base.grey_views(OUT, 's4', target=(0, 0, 0.95), ortho=2.1)

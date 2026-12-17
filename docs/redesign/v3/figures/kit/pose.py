# figures/kit/pose.py: posing by saying where things should point, not by guessing bone angles.
import bpy, math
from mathutils import Vector, Matrix


def _upd(): bpy.context.view_layer.update()


def turn(arm, bone, axis, deg):
    """rotate a bone about a WORLD axis through its own joint (pose parents before children)"""
    _upd(); pb = arm.pose.bones[bone]; M = pb.matrix.copy(); h = M.translation.copy()
    pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, Vector(axis)) @ Matrix.Translation(-h) @ M; _upd()


def aim(arm, bone, target):
    """swing a bone about its joint so it points at a world point"""
    _upd(); pb = arm.pose.bones[bone]; M = pb.matrix.copy(); h = M.translation.copy(); d0 = (pb.tail - pb.head).normalized(); d1 = (Vector(target) - h).normalized()
    q = d0.rotation_difference(d1); pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ M; _upd()


def reach(arm, upper, lower, target, pole):
    """two-bone reach (an arm or a leg): the end of `lower` goes to target, the middle joint bends toward `pole` (a world direction)"""
    _upd(); pu = arm.pose.bones[upper]; pl = arm.pose.bones[lower]; S = pu.head.copy(); L1 = (pu.tail - pu.head).length; L2 = (pl.tail - pl.head).length
    T = Vector(target); d = T - S; D = min(d.length, (L1 + L2) * 0.999); dn = d.normalized()
    a = (L1 * L1 - L2 * L2 + D * D) / (2 * D); h = math.sqrt(max(L1 * L1 - a * a, 0.0))
    pv = Vector(pole) - dn * Vector(pole).dot(dn); pv = pv.normalized() if pv.length > 1e-6 else dn.orthogonal()
    elbow = S + dn * a + pv * h
    aim(arm, upper, elbow); aim(arm, lower, S + dn * D)
    return elbow


def carried(arm, bone, rest_vec):
    """where a direction fixed to a bone in the rest pose points now"""
    _upd(); pb = arm.pose.bones[bone]; return (pb.matrix.to_3x3() @ arm.data.bones[bone].matrix_local.to_3x3().inverted() @ Vector(rest_vec)).normalized()


def roll_to(arm, bone, rest_vec, want):
    """twist a bone about its own length until a direction fixed to it (given in the rest pose, e.g. the palm's normal) faces `want`"""
    _upd(); pb = arm.pose.bones[bone]; ax = (pb.tail - pb.head).normalized(); cur = carried(arm, bone, rest_vec)
    a = cur - ax * cur.dot(ax); b = Vector(want) - ax * Vector(want).dot(ax)
    if a.length < 1e-6 or b.length < 1e-6: return
    a.normalize(); b.normalize(); ang = math.atan2(ax.dot(a.cross(b)), a.dot(b)); turn(arm, bone, ax, math.degrees(ang))


def curl(arm, side, deg, palm_rest, thumb=None, deg2=None, thumb2=None):
    """close the four fingers toward the palm by `deg` at the knuckles (and `deg2` at the second joints, where the rig has them: rig.split_fingers);
    the thumb by `thumb` (+ `thumb2`). palm_rest: the palm's normal in the rest pose. Negative angles open the hand."""
    pn = carried(arm, 'Hand' + side, palm_rest); hb = arm.pose.bones['Hand' + side]; hd = (hb.tail - hb.head).normalized(); lat = hd.cross(pn).normalized()
    def bend(name, axis, d):
        if name not in arm.pose.bones or not d: return
        pb = arm.pose.bones[name]; d0 = (pb.tail - pb.head).normalized(); turn(arm, name, axis, d); _upd(); d1 = (pb.tail - pb.head).normalized()
        if (d1 - d0).dot(pn) * (1 if d > 0 else -1) < 0: turn(arm, name, axis, -2 * d)
    for f in ('Index', 'Middle', 'Ring', 'Pinky'):
        bend(f + side, lat, deg); bend(f + '2' + side, lat, deg2)
    bend('Thumb' + side, hd, thumb); bend('Thumb2' + side, hd, thumb2)

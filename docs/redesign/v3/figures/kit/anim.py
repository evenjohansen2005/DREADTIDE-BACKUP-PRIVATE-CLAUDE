# figures/kit/anim.py: animation as "base pose + small changes per frame", keyed on the skeleton so the same motion can go to Roblox.
import bpy, math
from mathutils import Matrix, Vector
import pose


def snapshot(arm): bpy.context.view_layer.update(); return {pb.name: pb.matrix_basis.copy() for pb in arm.pose.bones}


def restore(arm, snap):
    for pb in arm.pose.bones: pb.matrix_basis = snap[pb.name]
    bpy.context.view_layer.update()


def key(arm, frame):
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'; pb.keyframe_insert('rotation_quaternion', frame=frame); pb.keyframe_insert('location', frame=frame)


class Swing:
    """a rigid hanging part (a sash end, a ribbon) that sways about a pivot, a little behind the body"""
    def __init__(self, obj, pivot, axis=(0, 1, 0)):
        bpy.context.view_layer.update(); self.o = obj; self.p = Vector(pivot); self.axis = Vector(axis); self.base = obj.matrix_world.copy()
    def set(self, deg, frame=None):
        self.o.matrix_world = Matrix.Translation(self.p) @ Matrix.Rotation(math.radians(deg), 4, self.axis) @ Matrix.Translation(-self.p) @ self.base
        if frame is not None: self.o.keyframe_insert('location', frame=frame); self.o.keyframe_insert('rotation_euler', frame=frame)

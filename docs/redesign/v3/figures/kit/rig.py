# figures/kit/rig.py: ONE skeleton for every character (Roblox-style names), fitted to the base body from the kit's joints.
# The same skeleton is used twice: first to change the body's PROPORTIONS (scale bones, bake), then to pose and animate.
import bpy, math
from mathutils import Vector

ARMS = ('Clavicle', 'UpperArm', 'LowerArm', 'Hand'); LEGS = ('UpperLeg', 'LowerLeg', 'Foot', 'Toe'); FINGERS = ('thumb', 'finger_index', 'finger_middle', 'finger_ring', 'finger_pinky')


def active(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o


def make(J, name='rig'):
    """build the armature from the joint table of base.joints()"""
    sc = bpy.context.scene; ad = bpy.data.armatures.new(name); ao = bpy.data.objects.new(name, ad); sc.collection.objects.link(ao); active(ao)
    bpy.ops.object.mode_set(mode='EDIT'); E = ad.edit_bones
    def B(n, head, tail, parent=None, connect=False):
        b = E.new(n); b.head = Vector(head); b.tail = Vector(tail); b.parent = E[parent] if parent else None; b.use_connect = connect; return b
    top = max(1.80, J['head'].z + 0.27)
    B('Root', (0, 0, 0), (0, 0.15, 0))
    B('LowerTorso', J['pelvis'], J['chest'], 'Root'); B('UpperTorso', J['chest'], J['neck'], 'LowerTorso', True)
    B('Neck', J['neck'], J['head'], 'UpperTorso', True); B('Head', J['head'], (J['head'].x, J['head'].y, top), 'Neck', True)
    for s, sx in (('.L', 1), ('.R', -1)):
        m = lambda v: Vector((v.x * sx, v.y, v.z))
        sh, ua, la, ha = m(J['shoulder.L']), m(J['arm_upper.L']), m(J['arm_lower.L']), m(J['hand.L'])
        B('Clavicle' + s, (0.035 * sx, sh.y, J['neck'].z - 0.03), sh.lerp(ua, 0.6), 'UpperTorso')
        B('UpperArm' + s, ua, la, 'Clavicle' + s); B('LowerArm' + s, la, ha, 'UpperArm' + s, True)
        kn = (m(J['finger_index.L']) + m(J['finger_middle.L']) + m(J['finger_ring.L']) + m(J['finger_pinky.L'])) / 4
        B('Hand' + s, ha, kn, 'LowerArm' + s, True)
        for f in FINGERS:
            p = m(J[f + '.L']); ax = J[f + '.L:mat'].col[0].normalized(); ax = Vector((ax.x * sx, ax.y, ax.z)); ln = J[f + '.L:dim'].x
            if ax.dot(p - ha) < 0: ax = -ax
            B(f.replace('finger_', '').capitalize() + s, p, p + ax * ln, 'Hand' + s)
        ul, ll, ft = m(J['leg_upper.L']), m(J['leg_lower.L']), m(J['foot.L']); tb = m(J['toe_middle.L'])
        B('UpperLeg' + s, ul, ll, 'LowerTorso'); B('LowerLeg' + s, ll, ft, 'UpperLeg' + s, True)
        B('Foot' + s, ft, (tb.x, tb.y + 0.02, tb.z), 'LowerLeg' + s, True); B('Toe' + s, (tb.x, tb.y + 0.02, tb.z), (tb.x, tb.y - 0.07, tb.z), 'Foot' + s, True)
    bpy.ops.object.mode_set(mode='OBJECT')
    ad.bones['Root'].use_deform = False
    return ao


def bind(mesh, arm):
    """automatic weights (bone heat). Returns the Armature modifier"""
    bpy.ops.object.select_all(action='DESELECT'); mesh.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    return [m for m in mesh.modifiers if m.type == 'ARMATURE'][0]


def weights(mesh, arm):
    """the skin weights as a table: (vertex count x bone count), rows normalised. Also returns the bone names in order"""
    import numpy as np
    names = [b.name for b in arm.data.bones if b.use_deform]; gi = {g.index: names.index(g.name) for g in mesh.vertex_groups if g.name in names}
    W = np.zeros((len(mesh.data.vertices), len(names)), np.float64)
    for v in mesh.data.vertices:
        for g in v.groups:
            if g.group in gi: W[v.index, gi[g.group]] = g.weight
    tot = W.sum(1); bad = int((tot < 1e-6).sum()); W[tot > 1e-6] /= tot[tot > 1e-6][:, None]
    return W, names, bad


def proportion(meshes, arm, table):
    """change the body's PROPORTIONS exactly, with our own matrices (no bone-scale tricks). table: bone (without .L/.R for both
    sides) -> (thick, long) or (width, long, depth) for upright bones. Each bone region is scaled about its own joint and carried
    along by its parent, the skin weights blend the regions, and the skeleton's rest pose is moved to match."""
    import numpy as np
    S = {}
    for n, s in table.items():
        for nm in ([n] if n in arm.data.bones else [n + '.L', n + '.R']): S[nm] = s
    bones = list(arm.data.bones); T = {}      # bone -> (3x3 matrix, new head, old head)
    for b in bones:      # armature bones list parents before children
        h = np.array(b.head_local); t = np.array(b.tail_local); a = (t - h) / max(np.linalg.norm(t - h), 1e-9); s = S.get(b.name, (1.0, 1.0))
        if len(s) == 2: M = s[1] * np.outer(a, a) + s[0] * (np.eye(3) - np.outer(a, a))
        else: M = np.diag([s[0], s[2], s[1]])      # upright bones: width (X), depth (Y), length (Z)
        if b.parent and b.parent.name in T:
            Mp, hp_new, hp_old = T[b.parent.name]; hn = hp_new + Mp @ (h - hp_old)
        else: hn = h.copy()
        T[b.name] = (M, hn, h)
    for me in meshes:
        W, names, bad = weights(me, arm); P = np.array([v.co[:] for v in me.data.vertices]); out = np.zeros_like(P)
        for j, nm in enumerate(names):
            M, hn, h = T[nm]; w = W[:, j:j + 1]
            if w.max() > 0: out += w * (hn + (P - h) @ M.T)
        un = W.sum(1) < 1e-6; out[un] = P[un]
        for v, p in zip(me.data.vertices, out): v.co = p
        me.data.update(); print('proportion:', me.name, 'vertices without weights', bad)
    active(arm); bpy.ops.object.mode_set(mode='EDIT')
    for eb in arm.data.edit_bones:
        if eb.name in T:
            M, hn, h = T[eb.name]; t = np.array(eb.tail); eb.use_connect = False; eb.head = Vector(hn); eb.tail = Vector(hn + M @ (t - h))
    bpy.ops.object.mode_set(mode='OBJECT'); bpy.context.view_layer.update()
    zmin = min(min(v.co.z for v in me.data.vertices) for me in meshes)      # stand it back on the ground
    for me in meshes:
        for v in me.data.vertices: v.co.z -= zmin
        me.data.update()
    active(arm); bpy.ops.object.mode_set(mode='EDIT')
    for eb in arm.data.edit_bones:
        if eb.name != 'Root': eb.head.z -= zmin; eb.tail.z -= zmin
    bpy.ops.object.mode_set(mode='OBJECT'); bpy.context.view_layer.update()
    return T


def pose(arm, table, mode='XYZ'):
    """table: bone -> (rx, ry, rz) in degrees, in the bone's own axes"""
    for n, r in table.items():
        pb = arm.pose.bones[n]; pb.rotation_mode = mode; pb.rotation_euler = [math.radians(a) for a in r]
    bpy.context.view_layer.update()


def bone_point(arm, name, t=0.0):
    """a point along a bone (0 = head, 1 = tail) in world space, as posed"""
    pb = arm.pose.bones[name]; return arm.matrix_world @ (pb.head.lerp(pb.tail, t))


def attach(o, arm, bone):
    """make an object ride a bone rigidly (a head, a boot, a sword), keeping where it is now"""
    bpy.context.view_layer.update(); mw = o.matrix_world.copy(); o.parent = arm; o.parent_type = 'BONE'; o.parent_bone = bone; bpy.context.view_layer.update(); o.matrix_world = mw


def cut_by_weight(mesh, bone, above=0.5):
    """delete the part of a mesh that belongs to one bone (used to take the base head off before our own head goes on)"""
    import bmesh
    gi = mesh.vertex_groups[bone].index; kill = set()
    for v in mesh.data.vertices:
        for g in v.groups:
            if g.group == gi and g.weight > above: kill.add(v.index)
    bm = bmesh.new(); bm.from_mesh(mesh.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in kill], context='VERTS'); bm.to_mesh(mesh.data); bm.free(); mesh.data.update()
    return len(kill)


def add_bone(arm, name, head, tail, parent, deform=True):
    """an extra bone for something that hangs or swings (a skirt, a sash end, a ribbon): parts attached to it can be animated AND exported"""
    active(arm); bpy.ops.object.mode_set(mode='EDIT'); E = arm.data.edit_bones; b = E.new(name); b.head = Vector(head); b.tail = Vector(tail); b.parent = E[parent]; b.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT'); arm.data.bones[name].use_deform = deform; bpy.context.view_layer.update(); return name


def split_fingers(arm, meshes, at=0.46, names=('Thumb', 'Index', 'Middle', 'Ring', 'Pinky')):
    """give every finger a SECOND joint (owner, 2026-12-13: "shes not even holding the staff": a finger that bends only at the knuckle cannot wrap anything).
    Adds <Finger>2.L/.R from `at` along each finger bone and moves the skin beyond it onto the new bone, with a soft blend. Call after proportion(), before clothes."""
    made = []
    for n in names:
        for s in ('.L', '.R'):
            b = arm.data.bones.get(n + s)
            if b is None or (n + '2' + s) in arm.data.bones: continue
            h = arm.matrix_world @ b.head_local; t = arm.matrix_world @ b.tail_local; made.append((n + s, n + '2' + s, h.copy(), t.copy()))
    for first, second, h, t in made: add_bone(arm, second, h.lerp(t, at), t, first)
    sm = lambda a, b, x: max(0.0, min(1.0, (x - a) / (b - a)))
    for me in meshes:
        for first, second, h, t in made:
            g1 = me.vertex_groups.get(first)
            if g1 is None: continue
            g2 = me.vertex_groups.get(second) or me.vertex_groups.new(name=second); d = t - h; L2 = d.length_squared
            for v in me.data.vertices:
                w = next((x.weight for x in v.groups if x.group == g1.index), 0.0)
                if w <= 1e-5: continue
                k = sm(at - 0.10, at + 0.10, ((me.matrix_world @ v.co) - h).dot(d) / L2); k = k * k * (3 - 2 * k)
                if k > 1e-4: g2.add([v.index], w * k, 'REPLACE'); g1.add([v.index], w * (1 - k), 'REPLACE')
    bpy.context.view_layer.update(); return [m[1] for m in made]

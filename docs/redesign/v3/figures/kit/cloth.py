# figures/kit/cloth.py: clothes cut from the body itself, so they fit and move with the same skeleton.
# shell() copies part of the skinned body, pushes it out and smooths it: a sleeve, a trouser leg, a coat body. The copy keeps the skin weights.
import bpy, bmesh, math
from mathutils import Vector
import rig


def shell(body, arm, name, keep, offset, smooth=8, thick=0.012, sub=1, snap=None, post=None, **tags):
    """keep(i, p, w) -> bool for every vertex (w(prefix, ...) = summed weight of the bones whose names start with a prefix).
    offset(i, p, w) -> metres to push out. snap(p) -> new position for vertices on the open edge (to straighten a cut), or None."""
    import numpy as np
    W, names, _ = rig.weights(body, arm)
    def wsum(i, *pre): return float(sum(W[i, j] for j, n in enumerate(names) if n.startswith(pre)))
    o = body.copy(); o.data = body.data.copy(); o.name = name; bpy.context.scene.collection.objects.link(o)
    for m in list(o.modifiers):
        if m.type != 'ARMATURE': o.modifiers.remove(m)
    bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bm.normal_update()
    w_of = lambda i: (lambda *pre: wsum(i, *pre))
    keepv = [keep(v.index, v.co, w_of(v.index)) for v in bm.verts]; off = [offset(v.index, v.co, w_of(v.index)) if keepv[v.index] else 0.0 for v in bm.verts]
    for v in bm.verts: v.co += v.normal * off[v.index]
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not all(keepv[v.index] for v in f.verts)], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    for _ in range(smooth):
        inner = [v for v in bm.verts if not v.is_boundary]
        bmesh.ops.smooth_vert(bm, verts=inner, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    if post:      # details AFTER the smoothing, so they survive it: a seam groove, a rolled hem (metres along the normal)
        bm.normal_update(); bm.verts.ensure_lookup_table()
        for v in bm.verts: v.co += v.normal * post(v.co)
    if snap:
        for v in bm.verts:
            if v.is_boundary:
                q = snap(v.co)
                if q is not None: v.co = q
    bm.normal_update(); bm.to_mesh(o.data); bm.free(); o.data.update()
    for p in o.data.polygons: p.use_smooth = True
    if thick:
        so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 1
    if sub:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    o['col'] = tags.get('col', '#888888'); o['cls'] = tags.get('cls', 'cloth'); o['key'] = tags.get('key', name)
    return o


def extent(objs, z0, z1, xlim=None):
    """the box of everything between two heights (world space, modifiers applied): xmin, xmax, ymin, ymax"""
    dg = bpy.context.evaluated_depsgraph_get(); xs = []; ys = []
    for o in (objs if isinstance(objs, (list, tuple)) else [objs]):
        ev = o.evaluated_get(dg); me = ev.to_mesh(); mw = ev.matrix_world
        for v in me.vertices:
            p = mw @ v.co
            if z0 <= p.z <= z1 and (xlim is None or xlim[0] <= p.x <= xlim[1]): xs.append(p.x); ys.append(p.y)
        ev.to_mesh_clear()
    return (min(xs), max(xs), min(ys), max(ys)) if xs else None


def surface(o, p):
    """the nearest point on an object's surface (as modelled, before modifiers), and its normal"""
    ok, loc, nrm, idx = o.closest_point_on_mesh(o.matrix_world.inverted() @ Vector(p)); return o.matrix_world @ loc, (o.matrix_world.to_3x3() @ nrm).normalized()


def bone_t(arm, bone, p):
    """where a point sits along a bone: 0 at its head, 1 at its tail"""
    b = arm.data.bones[bone]; h = b.head_local; t = b.tail_local; d = t - h; return (Vector(p) - h).dot(d) / d.length_squared


def hit(o, origin, direction, lift=0.0):
    """where a ray meets an object's surface (as modelled, before modifiers), pushed `lift` along the surface normal. For laying a strap, a seam or a badge ON a
    garment: `surface()` (nearest point from far away) slides to the wrong place; a ray lands where it is aimed. Returns None if the ray misses."""
    inv = o.matrix_world.inverted(); ok, loc, nrm, idx = o.ray_cast(inv @ Vector(origin), (inv.to_3x3() @ Vector(direction)).normalized())
    if not ok: return None
    n = (o.matrix_world.to_3x3() @ nrm).normalized(); return o.matrix_world @ loc + n * lift

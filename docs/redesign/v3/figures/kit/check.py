# figures/kit/check.py: checks made by the machine on every build, so faults are caught before anyone looks.
#   clip()      does one set of parts poke into another (a hand through a sword)? how deep?
#   budget()    triangles per mesh and in total, against Roblox's limit
#   skin()      most bones on one vertex (Roblox allows 4)
#   atlas()     how much of the texture is used, and whether two pieces lie on top of each other
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def _world(o, dg, only=None):
    """evaluated world-space vertices and faces of an object; only(vertex index, original vertex) can restrict to part of a skinned mesh"""
    ev = o.evaluated_get(dg); me = ev.to_mesh(); mw = ev.matrix_world; verts = [mw @ v.co for v in me.vertices]; polys = [tuple(p.vertices) for p in me.polygons]; ev.to_mesh_clear()
    return verts, polys


def clip(a_points, b_objs, tolerance=0.002, hollow=False, reach=0.15):
    """a_points: world points of the part that must stay outside (e.g. a hand's vertices). b_objs: meshes it must not enter.
    hollow=True is for CLOTHES: a shirt or skirt is a thin wall round an empty space, and a hand in that space is not "inside the wall" (this let an
    arm sit inside a torso unnoticed). The thickness is switched off for the test and anything BEHIND the outer surface, up to `reach`, counts as inside.
    Returns (how many points are inside, the deepest penetration in metres, the smallest gap of the points that are outside)."""
    off = []
    if hollow:
        for o in b_objs:
            for m in o.modifiers:
                if m.type == 'SOLIDIFY' and m.show_viewport: m.show_viewport = False; off.append(m)
        bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); inside = 0; deep = 0.0; gap = 1e9
    for o in b_objs:
        verts, polys = _world(o, dg)
        if not polys: continue
        tree = BVHTree.FromPolygons(verts, polys)
        for p in a_points:
            loc, nrm, idx, dist = tree.find_nearest(p)
            if loc is None: continue
            d = (p - loc).dot(nrm)
            if d < -1e-5 and dist > tolerance and (not hollow or (dist < reach and -d > 0.6 * dist)): inside += 1; deep = max(deep, dist)      # hollow: a point whose nearest spot is an open EDGE (a cuff, a hem) lies beside the cloth, not behind it
            else: gap = min(gap, dist)
    for m in off: m.show_viewport = True
    if off: bpy.context.view_layer.update()
    return inside, deep, gap


def poke(points, cloth_obj, reach=0.05, skin=0.0015):
    """a limb UNDER a garment (a thigh under a skirt, an arm in a sleeve): how many of its points have come OUT through the cloth, and how far.
    (The owner, twice: a hand through swords, then "her leg is clipping through her skirt". clip() asks "is it inside what it must stay out of";
    this asks the opposite.) Points beside an open edge (below the hem) do not count."""
    off = [m for m in cloth_obj.modifiers if m.type == 'SOLIDIFY' and m.show_viewport]
    for m in off: m.show_viewport = False
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); verts, polys = _world(cloth_obj, dg); tree = BVHTree.FromPolygons(verts, polys); out = 0; far = 0.0
    for p in points:
        loc, nrm, idx, dist = tree.find_nearest(p)
        if loc is None or dist > reach: continue
        d = (p - loc).dot(nrm)
        if d > skin and d > 0.6 * dist: out += 1; far = max(far, d)
    for m in off: m.show_viewport = True
    bpy.context.view_layer.update(); return out, far


def part_points(mesh, arm, bones, above=0.5):
    """world points of the skin that belongs to some bones (the hand and its fingers), as posed now"""
    dg = bpy.context.evaluated_depsgraph_get(); ev = mesh.evaluated_get(dg); me = ev.to_mesh(); mw = ev.matrix_world
    gi = {mesh.vertex_groups[b].index for b in bones if b in mesh.vertex_groups}; pts = []
    for v in mesh.data.vertices:      # the weights are read from the original; the positions from the evaluated mesh (same order while no modifier adds vertices before the armature)
        if sum(g.weight for g in v.groups if g.group in gi) > above and v.index < len(me.vertices): pts.append(mw @ me.vertices[v.index].co)
    ev.to_mesh_clear(); return pts


def budget(limit=20000):
    dg = bpy.context.evaluated_depsgraph_get(); out = {}
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and not o.hide_render:
            me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); out[o.name] = len(me.loop_triangles); o.evaluated_get(dg).to_mesh_clear()
    return sum(out.values()), {k: v for k, v in out.items() if v > limit}, out


def skin(mesh):
    return max((sum(1 for g in v.groups if g.weight > 1e-4) for v in mesh.data.vertices), default=0)


def atlas(mesh, size=512):
    """the texture layout, checked: (share of the picture that is used, share of used pixels claimed by more than one triangle)"""
    import numpy as np
    me = mesh.data; me.calc_loop_triangles(); uv = me.uv_layers.active.data; cover = np.zeros((size, size), dtype=np.uint8)
    for t in me.loop_triangles:
        a, b, c = (np.array(uv[i].uv[:]) * size for i in t.loops)
        x0 = max(0, int(min(a[0], b[0], c[0]))); x1 = min(size - 1, int(max(a[0], b[0], c[0])) + 1); y0 = max(0, int(min(a[1], b[1], c[1]))); y1 = min(size - 1, int(max(a[1], b[1], c[1])) + 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-12: continue
        l1 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; l2 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; l3 = 1 - l1 - l2
        cover[y0:y1 + 1, x0:x1 + 1] += ((l1 > 1e-6) & (l2 > 1e-6) & (l3 > 1e-6)).astype(np.uint8)
    used = int((cover > 0).sum()); return used / float(size * size), int((cover > 1).sum()) / float(max(1, used))

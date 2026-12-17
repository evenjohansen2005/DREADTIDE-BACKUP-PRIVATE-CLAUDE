# figures/kit/mesh.py: shapes made in code for the parts the base body does not give (an anime head, hair locks, clothes, props).
# Every part carries three tags used later for colour and shading: o['col'] (hex), o['cls'] (skin, cloth, hair, metal, gloss, glow), o['key'] (part id).
import bpy, bmesh, math
from mathutils import Vector, Euler


def obj(name, verts, faces, col='#BBBBBB', cls='cloth', key=None, sub=2, smooth=True, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), thick=0.0):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if parent is not None: o.parent = parent
    o.location = loc; o.rotation_euler = Euler([math.radians(a) for a in rot], 'XYZ'); o.scale = scale
    if thick:
        so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 0
    if sub:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    o['col'] = col; o['cls'] = cls; o['key'] = key or name
    return o


def _frames(pts, up=None):
    n = len(pts); T = []
    for i in range(n):
        t = pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]; T.append(t.normalized() if t.length > 1e-9 else Vector((0, 0, 1)))
    u = Vector(up) if up is not None else (Vector((0, -1, 0)) if abs(T[0].y) < 0.9 else Vector((0, 0, 1)))
    nr = u - T[0] * u.dot(T[0]); nr = nr.normalized() if nr.length > 1e-6 else T[0].orthogonal().normalized(); N = []
    for i in range(n):
        if i:
            q = nr - T[i] * nr.dot(T[i]); nr = q.normalized() if q.length > 1e-6 else nr
        N.append(nr.copy())
    return T, N


def tube(pts, radii, sides=10, cap=('round', 'round'), up=None, **kw):
    """a skin along a path. radii: a number per point, or (r_up, r_side): r_up along `up` (default the figure's front, -Y)"""
    pts = [Vector(p) for p in pts]; T, N = _frames(pts, up); rr = [(r, r) if not isinstance(r, (tuple, list)) else r for r in radii]; rings = []; c0, c1 = cap
    if c0 == 'round': rings.append((pts[0] - T[0] * max(rr[0]) * 0.55, T[0], N[0], (rr[0][0] * 0.70, rr[0][1] * 0.70)))
    for i in range(len(pts)): rings.append((pts[i], T[i], N[i], rr[i]))
    if c1 == 'round': rings.append((pts[-1] + T[-1] * max(rr[-1]) * 0.55, T[-1], N[-1], (rr[-1][0] * 0.70, rr[-1][1] * 0.70)))
    verts = []; faces = []
    for c, t, nrm, (rn, rb) in rings:
        b = t.cross(nrm)
        for k in range(sides):
            a = 2 * math.pi * k / sides; verts.append(c + nrm * (math.cos(a) * rn) + b * (math.sin(a) * rb))
    for i in range(len(rings) - 1):
        for k in range(sides):
            a = i * sides + k; b2 = i * sides + (k + 1) % sides; faces.append((a, b2, b2 + sides, a + sides))
    if c0:
        c, t, nrm, r = rings[0]; verts.append(c - t * max(r) * (0.42 if c0 == 'round' else 0.0)); p = len(verts) - 1
        for k in range(sides): faces.append((p, (k + 1) % sides, k))
    if c1:
        c, t, nrm, r = rings[-1]; verts.append(c + t * max(r) * (0.42 if c1 == 'round' else 0.0)); p = len(verts) - 1; o = (len(rings) - 1) * sides
        for k in range(sides): faces.append((p, o + k, o + (k + 1) % sides))
    return obj(kw.pop('name', 'tube'), verts, faces, **kw)


def lathe(prof, sides=16, sx=1.0, sy=1.0, a0=0.0, a1=360.0, **kw):
    """turn a profile round Z. prof: (r, z) or (r, z, dy). Angle 0 = the figure's front (-Y), 90 = its left (+X)"""
    full = (a1 - a0) >= 359.9; cols = sides if full else sides + 1; verts = []; ring0 = []
    for p in prof:
        r, z = p[0], p[1]; dy = p[2] if len(p) > 2 else 0.0
        if r < 1e-6: ring0.append((len(verts), 1)); verts.append(Vector((0, dy, z)))
        else:
            ring0.append((len(verts), cols))
            for k in range(cols):
                a = math.radians(a0 + (a1 - a0) * k / sides); verts.append(Vector((r * math.sin(a) * sx, -r * math.cos(a) * sy + dy, z)))
    faces = []
    for i in range(len(prof) - 1):
        (s0, n0), (s1, n1) = ring0[i], ring0[i + 1]
        for k in range(cols if full else cols - 1):
            k2 = (k + 1) % cols
            if n0 == 1 and n1 == 1: continue
            if n0 == 1: faces.append((s0, s1 + k, s1 + k2))
            elif n1 == 1: faces.append((s0 + k, s1, s0 + k2))
            else: faces.append((s0 + k, s0 + k2, s1 + k2, s1 + k))
    return obj(kw.pop('name', 'lathe'), verts, faces, **kw)


def ball(r=(1, 1, 1), n=8, sides=14, **kw):
    r = (r, r, r) if not isinstance(r, (tuple, list)) else r
    prof = [(math.sin(math.pi * i / n) * r[0], -math.cos(math.pi * i / n) * r[2]) for i in range(n + 1)]; prof[0] = (0, -r[2]); prof[-1] = (0, r[2])
    return lathe(prof, sides=sides, sy=r[1] / r[0], **kw)


def spline(xs, ys, x):
    """smooth curve through control points (Catmull-Rom), for profiles given as a few numbers"""
    import bisect
    i = max(1, min(len(xs) - 1, bisect.bisect_right(xs, x))); x0, x1 = xs[i - 1], xs[i]; t = 0 if x1 == x0 else (x - x0) / (x1 - x0)
    p0 = ys[max(i - 2, 0)]; p1 = ys[i - 1]; p2 = ys[i]; p3 = ys[min(i + 1, len(ys) - 1)]
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)


def loft(rings, sides=32, caps=True, **kw):
    """a closed surface through cross-sections from bottom to top. Each ring: (z, half_width, centre_y, half_depth, squareness)
    squareness 2 = ellipse, higher = boxier. The first and last ring should be small: they are closed with a point."""
    verts = []; faces = []
    for (z, w, c, d, n) in rings:
        for k in range(sides):
            a = 2 * math.pi * k / sides; cs, sn = math.sin(a), -math.cos(a)      # k = 0 is the front (-Y)
            ex = 2.0 / n; verts.append(Vector((w * math.copysign(abs(cs) ** ex, cs), c + d * math.copysign(abs(sn) ** ex, sn), z)))
    for i in range(len(rings) - 1):
        for k in range(sides):
            a = i * sides + k; b2 = i * sides + (k + 1) % sides; faces.append((a, b2, b2 + sides, a + sides))
    if caps:
        z0, w0, c0, d0, _ = rings[0]; verts.append(Vector((0, c0, z0 - 0.4 * min(w0, d0)))); p = len(verts) - 1
        for k in range(sides): faces.append((p, (k + 1) % sides, k))
        z1, w1, c1, d1, _ = rings[-1]; verts.append(Vector((0, c1, z1 + 0.4 * min(w1, d1)))); p = len(verts) - 1; o = (len(rings) - 1) * sides
        for k in range(sides): faces.append((p, o + k, o + (k + 1) % sides))
    return obj(kw.pop('name', 'loft'), verts, faces, **kw)


def push(o, fn):
    """sculpt by rule: fn(Vector) -> Vector for every vertex (in the object's own space)"""
    for v in o.data.vertices: v.co = fn(v.co.copy())
    o.data.update()


def clay(objs, voxel=0.01, smooth=6, name='clay', **tags):
    """fuse separate shapes into ONE smooth surface (apply modifiers, join, voxel remesh, smooth). UVs and weights are lost: do it before rigging"""
    dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new()
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); res = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(res)
    first = objs[0]; res['col'] = tags.get('col', first.get('col', '#BBBBBB')); res['cls'] = tags.get('cls', first.get('cls', 'cloth')); res['key'] = tags.get('key', name)
    for o in objs: bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT'); res.select_set(True); bpy.context.view_layer.objects.active = res
    me.remesh_voxel_size = voxel; bpy.ops.object.voxel_remesh()
    if smooth:
        m = res.modifiers.new('sm', 'SMOOTH'); m.iterations = smooth; m.factor = 0.5; bpy.ops.object.modifier_apply(modifier=m.name)
    for p in res.data.polygons: p.use_smooth = True
    return res

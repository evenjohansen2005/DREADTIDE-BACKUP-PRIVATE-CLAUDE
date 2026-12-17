# crew3/lib.py: the modelling and render kit for the crew figures. Runs inside Blender (5.2, headless, Cycles on CPU).
# A figure is built from a few kinds of smooth shapes (tube, lathe, cap, box), each with ONE flat colour, a material
# class (skin, cloth, hair, metal, gloss, fur, glow) and a part key. Blender never shades the figure: it renders a
# G-buffer (flat colour, normals, part ids, depth, key-light shadow, AO), and comp.py draws the cel shading and the ink.
import bpy, bmesh, math, os, json
from mathutils import Vector, Matrix, Euler

CLS = {'skin': 1, 'cloth': 2, 'hair': 3, 'metal': 4, 'gloss': 5, 'fur': 6, 'glow': 7}
ST = {'root': None, 'ids': {}, 'mats': {}, 'scene': None}


def lin(c):
    """'#RRGGBB' (sRGB) -> linear rgba for a node input"""
    if isinstance(c, str):
        c = c.lstrip('#'); c = tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1.0)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; ST['scene'] = sc; ST['ids'] = {}; ST['mats'] = {}
    root = bpy.data.objects.new('root', None); sc.collection.objects.link(root); ST['root'] = root
    return root


def group(name, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, scale=(1, 1, 1)):
    """an empty: parts made with parent=<this> are in its space, so a head or a hand with its prop moves as one"""
    e = bpy.data.objects.new(name, None); ST['scene'].collection.objects.link(e)
    e.parent = parent or ST['root']; e.location = loc; e.rotation_euler = Euler([math.radians(a) for a in rot], 'XYZ'); e.scale = scale
    return e


def _mat(col):
    if col in ST['mats']: return ST['mats'][col]
    m = bpy.data.materials.new('c' + col); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = lin(col)
    out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], out.inputs['Surface'])
    ST['mats'][col] = m; return m


def obj(name, verts, faces, col='#FFFFFF', cls='cloth', key=None, sub=2, smooth=True, em=0.0, parent=None,
        loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), thick=0.0, mat=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); ST['scene'].collection.objects.link(o)
    o.parent = parent or ST['root']; o.location = loc; o.rotation_euler = Euler([math.radians(a) for a in rot], 'XYZ'); o.scale = scale
    if thick:
        so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 0
    if sub:
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    k = key or name
    if k not in ST['ids']: ST['ids'][k] = len(ST['ids']) + 1
    o.color = (ST['ids'][k] / 255.0, CLS[cls] / 255.0, em, 1.0)
    o.data.materials.append(mat or _mat(col)); o['col'] = col; o['cls'] = cls
    return o


def _frames(pts, up=None):
    n = len(pts); T = []
    for i in range(n):
        t = pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]
        T.append(t.normalized() if t.length > 1e-9 else Vector((0, 0, 1)))
    u = Vector(up) if up is not None else (Vector((0, -1, 0)) if abs(T[0].y) < 0.9 else Vector((0, 0, 1)))
    nr = u - T[0] * u.dot(T[0]); nr = nr.normalized() if nr.length > 1e-6 else T[0].orthogonal().normalized()
    N = []
    for i in range(n):
        if i:
            q = nr - T[i] * nr.dot(T[i]); nr = q.normalized() if q.length > 1e-6 else nr
        N.append(nr.copy())
    return T, N


def tube(pts, radii, sides=10, cap=('round', 'round'), up=None, **kw):
    """a smooth skin along a path. radii: one number per point, or (r_front, r_side): r_front along `up` (default: the
    figure's front, -Y), r_side across it. cap: 'round', 'flat', 'point' or None for each end"""
    pts = [Vector(p) for p in pts]; T, N = _frames(pts, up)
    rr = [(r, r) if not isinstance(r, (tuple, list)) else r for r in radii]
    rings = []      # (centre, tangent, normal, (rn, rb))
    c0, c1 = cap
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
        c, t, nrm, r = rings[0]; d = {'round': 0.42, 'flat': 0.0, 'point': 0.0}[c0]
        verts.append(c - t * max(r) * d); p = len(verts) - 1
        for k in range(sides): faces.append((p, (k + 1) % sides, k))
    if c1:
        c, t, nrm, r = rings[-1]; d = {'round': 0.42, 'flat': 0.0, 'point': 0.0}[c1]
        verts.append(c + t * max(r) * d); p = len(verts) - 1; o = (len(rings) - 1) * sides
        for k in range(sides): faces.append((p, o + k, o + (k + 1) % sides))
    return obj(kw.pop('name', 'tube'), verts, faces, **kw)


def lathe(prof, sides=16, sx=1.0, sy=1.0, a0=0.0, a1=360.0, **kw):
    """turn a profile round the Z axis. prof: (r, z) or (r, z, dy) or (r, z, dy, kx, ky): dy pushes that ring forward (-) or
    back (+), kx / ky widen it. Angle 0 is the figure's front (-Y), 90 its left (+X). a0..a1 under 360 leaves an opening"""
    full = (a1 - a0) >= 359.9; cols = sides if full else sides + 1
    verts = []; ring0 = []      # start index of each profile point's ring, and its vertex count
    for p in prof:
        r, z = p[0], p[1]; dy = p[2] if len(p) > 2 else 0.0; kx = p[3] if len(p) > 3 else 1.0; ky = p[4] if len(p) > 4 else 1.0
        if r < 1e-6:
            ring0.append((len(verts), 1)); verts.append(Vector((0, dy, z)))
        else:
            ring0.append((len(verts), cols))
            for k in range(cols):
                a = math.radians(a0 + (a1 - a0) * k / (sides if not full else sides))
                verts.append(Vector((r * math.sin(a) * sx * kx, -r * math.cos(a) * sy * ky + dy, z)))
    faces = []
    for i in range(len(prof) - 1):
        (s0, n0), (s1, n1) = ring0[i], ring0[i + 1]; span = cols if full else cols - 1
        for k in range(span):
            k2 = (k + 1) % cols
            if n0 == 1 and n1 == 1: continue
            if n0 == 1: faces.append((s0, s1 + k, s1 + k2))
            elif n1 == 1: faces.append((s0 + k, s1, s0 + k2))
            else: faces.append((s0 + k, s0 + k2, s1 + k2, s1 + k))
    return obj(kw.pop('name', 'lathe'), verts, faces, **kw)


def ball(r=(1, 1, 1), n=8, sides=14, **kw):
    """an ellipsoid (r = radius, or the three radii x, y, z)"""
    r = (r, r, r) if not isinstance(r, (tuple, list)) else r
    prof = [(math.sin(math.pi * i / n) * r[0], -math.cos(math.pi * i / n) * r[2]) for i in range(n + 1)]
    prof[0] = (0, -r[2]); prof[-1] = (0, r[2])
    return lathe(prof, sides=sides, sy=r[1] / r[0], **kw)


def cap(r=(1, 1, 1), edge=None, sides=24, rings=7, **kw):
    """a shell over the top of a head, for hair, a bandana or a hood. edge(angle in degrees, 0 = front, +-180 = back) gives
    how far down it reaches there, as a height from -1 (chin) to 1 (crown), so a hairline or a fringe is one function"""
    edge = edge or (lambda a: 0.0)
    verts = [Vector((0, 0, r[2]))]; faces = []
    for k in range(sides):
        a = 360.0 * k / sides; aa = a if a <= 180 else a - 360
        tb = math.acos(max(-0.98, min(0.98, edge(aa))))
        for i in range(1, rings + 1):
            th = tb * i / rings; ar = math.radians(a)
            verts.append(Vector((r[0] * math.sin(th) * math.sin(ar), -r[1] * math.sin(th) * math.cos(ar), r[2] * math.cos(th))))
    for k in range(sides):
        k2 = (k + 1) % sides; faces.append((0, 1 + k * rings, 1 + k2 * rings))
        for i in range(rings - 1):
            a = 1 + k * rings + i; b = 1 + k2 * rings + i; faces.append((a, a + 1, b + 1, b))
    kw.setdefault('thick', 0.03)
    return obj(kw.pop('name', 'cap'), verts, faces, **kw)


def box(size=(1, 1, 1), bevel=0.04, **kw):
    """a block with rounded edges and flat faces (a crate, a book, a blade's guard)"""
    hx, hy, hz = size[0] / 2, size[1] / 2, size[2] / 2
    verts = [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, hy, -hz), (-hx, hy, -hz), (-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)]
    faces = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
    kw.setdefault('sub', 0)
    o = obj(kw.pop('name', 'box'), verts, faces, **kw)
    if bevel:
        bv = o.modifiers.new('b', 'BEVEL'); bv.width = bevel; bv.segments = 3
        try: o.modifiers.new('wn', 'WEIGHTED_NORMAL')
        except Exception: pass
    return o


def face_mat(skin, image_path, proj, zoom=1.0):
    """skin colour with a drawn face printed on the front of the head. proj: an empty at the head's middle whose scale is
    the head's radii, so the picture's middle is the middle of the face and its edge is the edge of the head"""
    m = bpy.data.materials.new('face'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    tc = N('ShaderNodeTexCoord'); tc.object = proj; sep = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sep.inputs[0])
    def aff(sock, mul, add):
        n = N('ShaderNodeMath'); n.operation = 'MULTIPLY_ADD'; L(sock, n.inputs[0]); n.inputs[1].default_value = mul; n.inputs[2].default_value = add; return n.outputs[0]
    comb = N('ShaderNodeCombineXYZ'); L(aff(sep.outputs['X'], 0.5 * zoom, 0.5), comb.inputs['X']); L(aff(sep.outputs['Z'], 0.5 * zoom, 0.5), comb.inputs['Y'])
    img = N('ShaderNodeTexImage'); img.image = bpy.data.images.load(image_path); img.extension = 'CLIP'; img.interpolation = 'Cubic'; L(comb.outputs[0], img.inputs['Vector'])
    front = N('ShaderNodeMath'); front.operation = 'LESS_THAN'; L(sep.outputs['Y'], front.inputs[0]); front.inputs[1].default_value = -0.05
    fac = N('ShaderNodeMath'); fac.operation = 'MULTIPLY'; L(img.outputs['Alpha'], fac.inputs[0]); L(front.outputs[0], fac.inputs[1])
    mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'; L(fac.outputs[0], mix.inputs['Factor']); mix.inputs['A'].default_value = lin(skin); L(img.outputs['Color'], mix.inputs['B'])
    em = N('ShaderNodeEmission'); L(mix.outputs['Result'], em.inputs['Color']); out = N('ShaderNodeOutputMaterial'); L(em.outputs[0], out.inputs['Surface'])
    return m


# ---------------------------------------------------------------------------------------------------------- render
def _override(kind, near=0.0, far=1.0):
    m = bpy.data.materials.new('ov_' + kind); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    out = N('ShaderNodeOutputMaterial'); em = N('ShaderNodeEmission')
    if kind == 'normal':
        g = N('ShaderNodeNewGeometry'); vt = N('ShaderNodeVectorTransform'); vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'CAMERA'
        L(g.outputs['Normal'], vt.inputs[0]); ma = N('ShaderNodeVectorMath'); ma.operation = 'MULTIPLY_ADD'
        L(vt.outputs[0], ma.inputs[0]); ma.inputs[1].default_value = (0.5, 0.5, -0.5); ma.inputs[2].default_value = (0.5, 0.5, 0.5); L(ma.outputs[0], em.inputs['Color'])
    elif kind == 'id':
        oi = N('ShaderNodeObjectInfo'); L(oi.outputs['Color'], em.inputs['Color'])
    elif kind == 'depth':
        cd = N('ShaderNodeCameraData'); mr = N('ShaderNodeMapRange'); L(cd.outputs['View Z Depth'], mr.inputs['Value'])
        mr.inputs['From Min'].default_value = near; mr.inputs['From Max'].default_value = far; L(mr.outputs[0], em.inputs['Color'])
    elif kind == 'ao':
        ao = N('ShaderNodeAmbientOcclusion'); ao.samples = 8; ao.inputs['Distance'].default_value = 0.45; L(ao.outputs['AO'], em.inputs['Color'])
    if kind == 'key':
        d = N('ShaderNodeBsdfDiffuse'); d.inputs['Color'].default_value = (1, 1, 1, 1); L(d.outputs[0], out.inputs['Surface'])
    else:
        L(em.outputs[0], out.inputs['Surface'])
    return m


def bounds(cam_up):
    dg = bpy.context.evaluated_depsgraph_get(); xs = []; us = []; ys = []
    for o in ST['scene'].objects:
        if o.type != 'MESH': continue
        ev = o.evaluated_get(dg); me = ev.to_mesh(); mw = ev.matrix_world
        for v in me.vertices:
            w = mw @ v.co; xs.append(w.x); us.append(w.dot(cam_up)); ys.append(w.y)
        ev.to_mesh_clear()
    return min(xs), max(xs), min(us), max(us), min(ys), max(ys)


def to_lit():
    """swap every flat colour for a lit, glossy material (the look of the Devil Fruit renders)"""
    R = {'skin': (0.42, 0.0, 0.25), 'cloth': (0.55, 0.0, 0.12), 'hair': (0.30, 0.0, 0.35), 'metal': (0.22, 1.0, 0.0), 'gloss': (0.16, 0.0, 0.6), 'fur': (0.8, 0.0, 0.0), 'glow': (0.5, 0.0, 0.0)}
    cache = {}
    for o in ST['scene'].objects:
        if o.type != 'MESH': continue
        m = o.data.materials[0]; cls = o['cls']; rough, metal, coat = R[cls]
        if m.name.startswith('face'):
            nt = m.node_tree; mix = [n for n in nt.nodes if n.bl_idname == 'ShaderNodeMix'][0]; out = [n for n in nt.nodes if n.bl_idname == 'ShaderNodeOutputMaterial'][0]
            b = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(mix.outputs['Result'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
            nt.links.new(b.outputs[0], out.inputs['Surface']); continue
        k = (o['col'], cls)
        if k not in cache:
            mm = bpy.data.materials.new('lit'); mm.use_nodes = True; nt = mm.node_tree; nt.nodes.clear(); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], out.inputs['Surface'])
            b.inputs['Base Color'].default_value = lin(o['col']); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
            if cls == 'glow': b.inputs['Emission Color'].default_value = lin(o['col']); b.inputs['Emission Strength'].default_value = 5.0
            cache[k] = mm
        o.data.materials[0] = cache[k]


def render(out, name, cell=(256, 384), ss=4, elev=7.0, light=(-0.50, -0.62, 0.60), margin=9, passes=('albedo', 'normal', 'id', 'depth', 'key', 'ao'), beauty=False):
    """fit an orthographic camera to the figure (feet on the cell's bottom line) and write one PNG per pass at ss x the cell"""
    sc = ST['scene']; e = math.radians(elev)
    back = Vector((0, -math.cos(e), math.sin(e))); up = Vector((0, math.sin(e), math.cos(e)))
    x0, x1, u0, u1, y0, y1 = bounds(up)
    mh = margin / cell[0]; mv = margin / cell[1]; asp = cell[0] / cell[1]
    cx = (x0 + x1) / 2 * 0.65      # mostly the middle of everything, pulled a little toward the body
    W = 2 * max(x1 - cx, cx - x0); H = u1 - u0
    s = max(H / (1 - 2 * mv), W / (asp * (1 - 2 * mh)))
    cu = u0 - s * mv + s / 2
    cd = bpy.data.cameras.new('cam'); cd.type = 'ORTHO'; cd.ortho_scale = s; cd.clip_start = 0.1; cd.clip_end = 100
    cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
    cam.location = Vector((cx, 0, 0)) + up * cu + back * 30; cam.rotation_euler = back.to_track_quat('Z', 'Y').to_euler()
    sun = bpy.data.lights.new('key', 'SUN'); sun.energy = math.pi; sun.angle = 0.0
    so = bpy.data.objects.new('key', sun); sc.collection.objects.link(so); so.rotation_euler = Vector(light).normalized().to_track_quat('Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background')
    if bg: bg.inputs['Color'].default_value = (0, 0, 0, 1); bg.inputs['Strength'].default_value = 0.0
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.use_denoising = False; c.use_adaptive_sampling = False
    c.max_bounces = 0; c.diffuse_bounces = 0; c.glossy_bounces = 0; c.transmission_bounces = 0; c.transparent_max_bounces = 8
    try: c.pixel_filter_type = 'BOX'; c.filter_width = 1.0
    except Exception: pass
    r.resolution_x = cell[0] * ss; r.resolution_y = cell[1] * ss; r.resolution_percentage = 100; r.film_transparent = True; r.dither_intensity = 0.0
    r.image_settings.file_format = 'PNG'; r.image_settings.compression = 20
    sc.view_settings.look = 'None'; sc.view_settings.exposure = 0.0; sc.view_settings.gamma = 1.0
    vl = sc.view_layers[0]; near = 30 - (y1 - y0) - 3; far = 30 + (y1 - y0) + 3
    for p in passes:
        vl.material_override = None if p == 'albedo' else _override(p, near, far)
        sc.view_settings.view_transform = 'Standard' if p == 'albedo' else 'Raw'
        c.samples = 12 if p == 'ao' else 1
        r.image_settings.color_mode = 'BW' if p == 'depth' else 'RGBA'; r.image_settings.color_depth = '16' if p == 'depth' else '8'
        r.filepath = os.path.join(out, '%s_%s.png' % (name, p)); bpy.ops.render.render(write_still=True)
    if beauty:      # the glossy look: real light on real materials, warm key, cool rim, soft sky
        to_lit(); vl.material_override = None; sc.view_settings.view_transform = 'Standard'
        try: sc.view_settings.look = 'Medium High Contrast'
        except Exception: pass
        bpy.data.objects.remove(so)
        def area(nm, pos, energy, colr, size):
            L = bpy.data.lights.new(nm, 'AREA'); L.energy = energy; L.color = colr; L.size = size; ob = bpy.data.objects.new(nm, L); sc.collection.objects.link(ob)
            ob.location = pos; ob.rotation_euler = (Vector(pos) - Vector((0, 0, 1.6))).to_track_quat('Z', 'Y').to_euler()
        area('k', (-4.0, -6.0, 6.0), 1500, (1.0, 0.94, 0.84), 5.0); area('r', (4.5, 4.5, 4.0), 2600, (0.55, 0.80, 1.0), 3.0); area('f', (5.0, -5.0, 1.5), 260, (1.0, 0.8, 0.6), 6.0)
        if bg: bg.inputs['Color'].default_value = (0.45, 0.55, 0.80, 1); bg.inputs['Strength'].default_value = 0.45
        c.samples = 96; c.use_denoising = True; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 3
        try: c.pixel_filter_type = 'BLACKMAN_HARRIS'; c.filter_width = 1.5
        except Exception: pass
        r.resolution_x = cell[0] * 2; r.resolution_y = cell[1] * 2; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '8'
        r.filepath = os.path.join(out, '%s_beauty.png' % name); bpy.ops.render.render(write_still=True)
    meta = {'name': name, 'ortho': s, 'height': H, 'width': x1 - x0, 'near': near, 'far': far, 'light_cam': [light[0], light[2] * math.cos(e) + (-light[1]) * math.sin(e) * -1, -light[1]]}
    # the light in camera space (x right, y up, z toward the viewer), for the compositor's highlights
    Lw = Vector(light).normalized(); meta['light_cam'] = [Lw.x, Lw.dot(up), Lw.dot(back)]
    json.dump(meta, open(os.path.join(out, name + '.json'), 'w'))
    return meta

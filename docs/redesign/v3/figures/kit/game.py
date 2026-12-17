# figures/kit/game.py: the ROBLOX version of a finished figure. One skinned mesh under 20,000 triangles, one texture with the light
# baked in, 4 bones per vertex at most, Roblox-style bone names, the animation retimed to 30 frames a second with a closing key.
# Limits and sources: docs/blender/07-animation-and-roblox.md. Runs inside Blender on the stage-6 file (figure + idle).
#
# What keeps the result from being lost on the way (each one was a visible fault in the first try, 2026-12-13):
#   - clothes with thickness lose their hidden inner layer instead of their shape (the triangles go to what is seen)
#   - open edges (hems, cuffs) are protected while the rest is thinned
#   - every part is cut into a front and a back piece for its texture (a few big islands, not a thousand crumbs)
#   - the light is baked FROM THE DETAILED FIGURE onto the light one, in the pose and from the camera the game shows it in
import bpy, bmesh, math, os
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import rig, check, paint

ROBLOX_NAMES = {'.L': 'Left', '.R': 'Right'}


def bone_of(o):
    p = o
    while p is not None:
        if p.parent_type == 'BONE' and p.parent_bone: return p.parent_bone
        p = p.parent
    return None


def _hidden(bm, covers, depth=0.004, reach=0.015, rings=2):
    """faces of a part that lie under other parts (scalp under the hair): every corner is inside a cover, or has it close above, and so do its neighbours two rings out"""
    dg = bpy.context.evaluated_depsgraph_get(); trees = []
    for c in covers:
        verts, polys = check._world(c, dg)
        if polys: trees.append(BVHTree.FromPolygons(verts, polys))
    bm.normal_update(); cov = {}
    for v in bm.verts:
        hid = False
        for t in trees:
            loc, nrm, idx, dist = t.find_nearest(v.co)
            if loc is not None and (v.co - loc).dot(nrm) < 0 and dist > depth: hid = True; break
            if t.ray_cast(v.co + v.normal * 0.001, v.normal, reach)[0] is not None: hid = True; break
        cov[v] = hid
    for _ in range(rings): cov = {v: cov[v] and all(cov[e.other_vert(v)] for e in v.link_edges) for v in bm.verts}
    return [f for f in bm.faces if all(cov[v] for v in f.verts)]


def light_copy(o, arm, sub, tris, one_sided=True, protect=10.0, covers=None):
    """a light copy of one part at the rest pose: world-space mesh, same material, skin weights kept (or one bone for a rigid part), thinned to `tris`.
    covers: detailed parts that hide some of this one; what they hide is cut away. The source object is left exactly as it was."""
    saved = [(m, m.levels, m.render_levels) for m in o.modifiers if m.type == 'SUBSURF']
    for m, _, _ in saved:
        if sub is not None: m.levels = sub; m.render_levels = sub
    so = next((m for m in o.modifiers if m.type == 'SOLIDIFY'), None)
    if so:      # ask the thickness modifier to label what it adds: the inner layer and the rim
        for nm, attr in (('g_shell', 'shell_vertex_group'), ('g_rim', 'rim_vertex_group')):
            if nm not in o.vertex_groups: o.vertex_groups.new(name=nm)
            setattr(so, attr, nm)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg); me.transform(o.matrix_world)
    for m, a, b in saved: m.levels = a; m.render_levels = b
    if so:
        for nm, attr in (('g_shell', 'shell_vertex_group'), ('g_rim', 'rim_vertex_group')): setattr(so, attr, ''); o.vertex_groups.remove(o.vertex_groups[nm])
    n = bpy.data.objects.new('g_' + o.name, me); bpy.context.scene.collection.objects.link(n); n['part'] = o.name
    skinned = any(m.type == 'ARMATURE' for m in o.modifiers)
    if not skinned:
        b = bone_of(o); assert b, 'no bone for ' + o.name
        for g in [g for g in n.vertex_groups if g.name not in ('g_shell', 'g_rim')]: n.vertex_groups.remove(g)
        (n.vertex_groups.get(b) or n.vertex_groups.new(name=b)).add(list(range(len(me.vertices))), 1.0, 'REPLACE')
    keep = n.vertex_groups.new(name='g_keep')
    bm = bmesh.new(); bm.from_mesh(me); dl = bm.verts.layers.deform.verify()
    si = n.vertex_groups['g_shell'].index if 'g_shell' in n.vertex_groups else -1; ri = n.vertex_groups['g_rim'].index if 'g_rim' in n.vertex_groups else -1
    if so and one_sided:
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v[dl].get(si, 0.0) > 0.5 for v in f.verts)], context='FACES')
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    cut = 0
    if covers:
        gone = _hidden(bm, covers); cut = len(gone); bmesh.ops.delete(bm, geom=gone, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    nkeep = 0
    for v in bm.verts:
        if v.is_boundary or v[dl].get(ri, 0.0) > 0.5: v[dl][keep.index] = 1.0; nkeep += 1
    bm.to_mesh(me); bm.free(); me.update()
    me.calc_loop_triangles(); cur = len(me.loop_triangles)
    if tris and cur > tris:
        rig.active(n); d = n.modifiers.new('d', 'DECIMATE'); d.ratio = tris / cur
        if nkeep: d.vertex_group = 'g_keep'; d.invert_vertex_group = True; d.vertex_group_factor = protect      # measured: the group is thinned MORE unless inverted
        bpy.ops.object.modifier_apply(modifier=d.name)
    for nm in ('g_shell', 'g_rim', 'g_keep'):
        if nm in n.vertex_groups: n.vertex_groups.remove(n.vertex_groups[nm])
    for p in n.data.polygons: p.use_smooth = True
    n.data.calc_loop_triangles(); return n, cur, len(n.data.loop_triangles)


def _pieces(faces, crossing):
    """groups of faces that are joined through edges for which crossing(edge) is true"""
    left = set(faces); out = []
    while left:
        f0 = left.pop(); grp = [f0]; stack = [f0]
        while stack:
            f = stack.pop()
            for e in f.edges:
                if not crossing(e): continue
                for g in e.link_faces:
                    if g in left: left.discard(g); grp.append(g); stack.append(g)
        out.append(grp)
    return out


def unwrap(n, axis=None, density=1.0):
    """texture layout of one part: every connected piece is cut in two across its thinnest direction (or `axis`), each half laid flat with least stretch,
    then sized so that `density` texture pixels cover the same amount of surface everywhere. density may be a function(island centre, island normal)."""
    me = n.data
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    me.uv_layers.new(name='uv'); bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
    for e in bm.edges: e.seam = False
    for comp in _pieces(bm.faces, lambda e: True):
        vs = {v for f in comp for v in f.verts}; P = np.array([v.co[:] for v in vs]); c = P.mean(0)
        if axis is not None: a = np.array(axis, dtype=float)
        else: w, V = np.linalg.eigh(np.cov((P - c).T)) if len(P) > 3 else (None, np.eye(3)); a = V[:, 0]
        side = {f: float(np.dot(np.array(f.calc_center_median()[:]) - c, a)) >= 0 for f in comp}
        for f in comp:
            for e in f.edges:
                if len(e.link_faces) == 2 and side[e.link_faces[0]] != side[e.link_faces[1]]: e.seam = True
    bm.to_mesh(me); bm.free()
    rig.active(n); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    try: bpy.ops.uv.unwrap(method='MINIMUM_STRETCH', margin=0.002)
    except Exception as e: print('unwrap fallback for', n.name, str(e)[:80]); bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=0.002)
    bpy.ops.object.mode_set(mode='OBJECT')
    bm = bmesh.new(); bm.from_mesh(me); uv = bm.loops.layers.uv.verify(); count = 0
    for isl in _pieces(bm.faces, lambda e: not e.seam):
        a3 = sum(f.calc_area() for f in isl); a2 = 0.0; cu = Vector((0, 0)); k = 0
        for f in isl:
            pts = [l[uv].uv for l in f.loops]; a2 += abs(sum(pts[i].x * pts[(i + 1) % len(pts)].y - pts[(i + 1) % len(pts)].x * pts[i].y for i in range(len(pts)))) * 0.5
            for p in pts: cu += p; k += 1
        cu /= max(k, 1)
        if a2 < 1e-12 or a3 < 1e-12: continue
        dn = density
        if callable(density):
            cen = sum((f.calc_center_median() * f.calc_area() for f in isl), Vector()) / a3; nor = sum((f.normal * f.calc_area() for f in isl), Vector()); dn = density(cen, nor)
        s = dn * math.sqrt(a3 / a2)
        for f in isl:
            for l in f.loops: l[uv].uv = cu + (l[uv].uv - cu) * s
        count += 1
    bm.to_mesh(me); bm.free(); return count


def build(arm, table, name='Figure', scale=1.0, floor=24, axes=None, density=None, hides=None):
    """table: rows of (name prefix, subdivision level or None, triangles it may keep); the first matching row wins. scale thins every budget (a small version).
    hides: {part: [parts that cover it]}: what is covered is cut away before the thinning. Returns the joined, laid-out, skinned mesh, the detailed source objects, and a per-part report."""
    sc = bpy.context.scene; arm.data.pose_position = 'REST'; bpy.context.view_layer.update(); axes = axes or {}; density = density or {}; hides = hides or {}
    src = [o for o in sc.objects if o.type == 'MESH' and 'col' in o]; parts = []; report = []; islands = 0
    pick = lambda d, nm, dflt: next((v for k, v in d.items() if nm.startswith(k)), dflt)
    for o in src:
        row = next((r for r in table if o.name.startswith(r[0])), None); assert row, 'no budget row for ' + o.name
        n, before, after = light_copy(o, arm, row[1] if scale >= 1.0 else (0 if row[1] is not None else None), max(floor, int(row[2] * scale)) if row[2] else None,
                                      covers=[c for c in src if any(c.name.startswith(h) for h in pick(hides, o.name, []))] or None)
        islands += unwrap(n, pick(axes, o.name, None), pick(density, o.name, 1.0)); parts.append(n); report.append((o.name, before, after))
    bpy.ops.object.select_all(action='DESELECT')
    for n in parts: n.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); g = parts[0]; g.name = name; g.data.name = name
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT')
    try: bpy.ops.uv.pack_islands(rotate=True, rotate_method='ANY', scale=True, margin_method='FRACTION', margin=0.004, shape_method='CONCAVE')
    except Exception as e: print('pack_islands fallback:', str(e)[:120]); bpy.ops.uv.pack_islands(rotate=True, margin=0.004)
    bpy.ops.object.mode_set(mode='OBJECT')
    g.parent = arm; md = g.modifiers.new('Armature', 'ARMATURE'); md.object = arm; rig.active(g)      # skin: at most 4 bones a vertex, weights adding to 1
    for vg in [vg for vg in g.vertex_groups if vg.name not in arm.data.bones]: g.vertex_groups.remove(vg)
    bpy.ops.object.vertex_group_limit_total(group_select_mode='ALL', limit=4); bpy.ops.object.vertex_group_normalize_all(group_select_mode='ALL', lock_active=False)
    g.data.calc_loop_triangles(); return g, src, report, islands


def _pixels(img):
    a = np.empty(img.size[0] * img.size[1] * 4, dtype=np.float32); img.pixels.foreach_get(a); return a.reshape(img.size[1], img.size[0], 4)


def bake(g, arm, src, cam, mood, tex=1024, samples=64, cage=0.006, reach=0.024, frame=1, neutral=False, swap=None):
    """the light, baked into one picture for the light mesh. Default: the figure stands in its display pose (the given frame), lit by `mood`, seen from `cam`,
    and the colour comes from the DETAILED figure (rays from the light mesh find it). Where a ray finds nothing, the light mesh's own shading is used.
    neutral=True bakes soft even light at the rest pose instead: for animations that move far from the idle pose."""
    sc = bpy.context.scene; r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = samples; c.use_denoising = False; c.max_bounces = 4
    arm.data.pose_position = 'REST' if neutral else 'POSE'; sc.frame_set(frame); bpy.context.view_layer.update()
    if neutral: paint.lights(key=0.55, rim=0.30, fill=0.8, sky=(0.82, 0.86, 0.95), sky_strength=1.05)
    else: paint.lights(**paint.MOODS[mood])
    sc.camera = cam; bk = r.bake; bk.view_from = 'ABOVE_SURFACE' if neutral else 'ACTIVE_CAMERA'; bk.margin = 3; bk.margin_type = 'EXTEND'; bk.use_clear = True
    old = None
    if swap: node, picture = swap; old = node.image; node.image = picture      # e.g. the face with its eyes shut: the same bake gives a blink texture
    img = bpy.data.images.new('bake_%s' % mood, tex, tex, alpha=True, float_buffer=True)
    for m in g.data.materials:
        nt = m.node_tree; nd = nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage'); nd.name = 'BAKE'; nd.image = img
        for x in nt.nodes: x.select = False
        nd.select = True; nt.nodes.active = nd
    def only(objs, act):
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = act
    for o in src: o.hide_render = True
    g.hide_render = False; only([g], g); bk.use_selected_to_active = False; bpy.ops.object.bake(type='COMBINED'); A = _pixels(img).copy()
    for o in src: o.hide_render = False
    only(list(src) + [g], g); bk.use_selected_to_active = True; bk.use_cage = False; bk.cage_extrusion = cage; bk.max_ray_distance = reach
    bpy.ops.object.bake(type='COMBINED'); B = _pixels(img).copy()
    for o in src: o.hide_render = True
    bk.use_selected_to_active = False
    hit = B[..., 3] > 0.5; inside = A[..., 3] > 0.5
    # a light face that lies INSIDE the detailed figure sends its ray into the figure's unlit inside and comes back black (black shards in the Navigator's thinned hair).
    # Such a texel is far darker than the same face shaded on its own (both carry the same shadows, so a real shadow is dark in both): use the face's own shading there.
    wl = np.array([0.2126, 0.7152, 0.0722], dtype=np.float32); la = A[..., :3] @ wl; lb = B[..., :3] @ wl; buried = hit & (lb < 0.45 * la) & (la > 0.02)
    out = np.where((hit & ~buried)[..., None], B, A); out[..., 3] = 1.0
    img.pixels.foreach_set(out.ravel()); img.update()
    if swap: swap[0].image = old
    print('bake %s: texels that sampled the inside of the detailed figure and fell back to own shading: %.2f%%' % (mood, 100.0 * float((buried & inside).sum()) / max(1, int(inside.sum()))))
    return img, float((hit & inside).sum()) / max(1, int(inside.sum()))


def save_texture(img, path):
    """write the baked picture with the same view transform and look the sprite renders use, so both come out with the same contrast"""
    sc = bpy.context.scene; sc.view_settings.view_transform = 'Standard'
    try: sc.view_settings.look = 'Medium High Contrast'
    except Exception: pass
    s = sc.render.image_settings; s.file_format = 'PNG'; s.color_mode = 'RGB'; s.color_depth = '8'; s.compression = 60
    img.save_render(path, scene=sc); return bpy.data.images.load(path, check_existing=False)


def one_material(g, picture, name):
    """the single material Roblox gets: the baked picture, shown as it is"""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); t = nt.nodes.new('ShaderNodeTexImage'); t.image = picture; t.name = 'TEX'
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = 1.0; nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    try: b.inputs['Specular IOR Level'].default_value = 0.0
    except Exception: pass
    out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], out.inputs['Surface'])
    g.data.materials.clear(); g.data.materials.append(m)
    for p in g.data.polygons: p.material_index = 0
    return m


def unlit(g, picture, cull=False):
    """what an unlit Roblox viewport shows: the picture and nothing else. cull=True also hides back faces, as Roblox does unless DoubleSided is on."""
    m = g.data.materials[0]; nt = m.node_tree; nt.nodes.clear(); t = nt.nodes.new('ShaderNodeTexImage'); t.image = picture; em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(t.outputs['Color'], em.inputs['Color'])
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    if cull:
        geo = nt.nodes.new('ShaderNodeNewGeometry'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(geo.outputs['Backfacing'], mix.inputs[0]); nt.links.new(em.outputs[0], mix.inputs[1]); nt.links.new(tr.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    else: nt.links.new(em.outputs[0], out.inputs['Surface'])


def shot(path, cam, res=(384, 576), samples=12):
    """a picture of the unlit game model, with no look applied on top (the look is already in the texture)"""
    sc = bpy.context.scene; sc.camera = cam; r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.samples = samples; c.use_denoising = False; c.use_adaptive_sampling = False; c.max_bounces = 8; c.transparent_max_bounces = 16
    r.resolution_x, r.resolution_y = res; r.resolution_percentage = 100; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; r.filepath = path; bpy.ops.render.render(write_still=True)


def roblox_names(arm):
    """UpperArm.L -> LeftUpperArm: unique names, no dots. Blender renames the vertex groups and the animation paths with the bones."""
    for b in list(arm.data.bones):
        for suf, pre in ROBLOX_NAMES.items():
            if b.name.endswith(suf): b.name = pre + b.name[:-len(suf)]


def fcurves(action):
    try: return [fc for layer in action.layers for strip in layer.strips for cb in strip.channelbags for fc in cb.fcurves]
    except Exception: return list(getattr(action, 'fcurves', []))


def retime(arm, n_keys, step=3, fps=30):
    """spread the keyed poses to 30 frames a second (step frames apart) and close the loop with a copy of the first pose: Roblox does not blend the last key back to the first"""
    sc = bpy.context.scene; act = arm.animation_data.action
    for fc in fcurves(act):
        for kp in fc.keyframe_points: kp.co.x = 1 + (kp.co.x - 1) * step; kp.handle_left.x = kp.co.x - 1; kp.handle_right.x = kp.co.x + 1; kp.interpolation = 'BEZIER'
        fc.update()
    sc.frame_set(1); bpy.context.view_layer.update(); end = 1 + n_keys * step
    for pb in arm.pose.bones: pb.keyframe_insert('rotation_quaternion', frame=end); pb.keyframe_insert('location', frame=end)
    sc.render.fps = fps; sc.frame_start = 1; sc.frame_end = end; return end


def keyed_channels(arm):
    """which kinds of movement the animation uses. Roblox plays bone rotation and position only: a scale key would be lost."""
    kinds = {}
    for fc in fcurves(arm.animation_data.action):
        k = fc.data_path.rsplit('.', 1)[-1]; vals = [kp.co.y for kp in fc.keyframe_points]
        if max(vals) - min(vals) > 1e-5: kinds[k] = kinds.get(k, 0) + 1
    return kinds


def stage(figure, OUT, DST, SIZE, TABLE, axes, density, hides, cam_at=(-0.10, 0, 0.93), ortho=1.98, yaw=-14, elev=6, blink=(22, 23), poses=32, head='head', turn_at=(0, 0, 0.93)):
    """the whole Roblox stage for one figure and one size ('hero' or 'small'): build, bake cabin / studio / blink / plain, name, retime, save .blend .glb .fbx,
    write the report, and render what an unlit viewport would show (every keyed pose in cabin light, stills in studio light). Opens <OUT>/s6.blend."""
    import json, time, base
    t0 = time.time(); os.makedirs(DST, exist_ok=True); bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's6.blend')); arm = bpy.data.objects['rig']; sc = bpy.context.scene
    LOD = {'hero': dict(scale=1.0, tex=1024), 'small': dict(scale=0.34, tex=512)}[SIZE]; mesh_name = figure.capitalize() + 'Mesh'
    if cam_at is None: cam_at = (float(arm.get('stage_x', 0.0)), 0, base.STAGE['z'])      # the x the idle stage measured, so sprite frames and the Roblox light share one camera
    g, src, report, islands = build(arm, TABLE, name=mesh_name, scale=LOD['scale'], axes=axes, density=density, hides=hides)
    tri = len(g.data.loop_triangles); infl = check.skin(g); verts = len(g.data.vertices); fill, overlap = check.atlas(g, 512)
    cam = base.camera(sc, cam_at, ortho=ortho); base.aim(cam, cam_at, 8, yaw, elev); tex = {}; hits = {}; SPP = 64
    face_node = [n for n in bpy.data.objects[head].data.materials[0].node_tree.nodes if n.bl_idname == 'ShaderNodeTexImage' and n.name != 'BAKE'][0]; shut = bpy.data.images.load(os.path.join(OUT, 'face_blink.png'))
    P = lambda kind: os.path.join(DST, '%s_%s_%s.png' % (figure, SIZE, kind))
    for mood in ('cabin', 'studio'):
        img, hits[mood] = bake(g, arm, src, cam, mood, tex=LOD['tex'], samples=SPP); tex[mood] = save_texture(img, P(mood))
    img, _ = bake(g, arm, src, cam, 'cabin', tex=LOD['tex'], samples=SPP, swap=(face_node, shut)); tex['blink'] = save_texture(img, P('cabin_blink'))
    img, hits['neutral'] = bake(g, arm, src, cam, 'studio', tex=LOD['tex'], samples=SPP, neutral=True); tex['neutral'] = save_texture(img, P('neutral'))
    arm.data.pose_position = 'POSE'
    for o in src: o.hide_render = True; o.hide_viewport = True
    one_material(g, tex['cabin'], figure.capitalize() + 'Mat'); kinds = keyed_channels(arm); roblox_names(arm); end = retime(arm, poses)
    bones = [b.name for b in arm.data.bones]; deform = [b.name for b in arm.data.bones if b.use_deform]
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(DST, '%s_%s.blend' % (figure, SIZE)))
    bpy.ops.object.select_all(action='DESELECT'); g.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm; res = {}
    try:
        f = os.path.join(DST, '%s_%s.glb' % (figure, SIZE)); bpy.ops.export_scene.gltf(filepath=f, use_selection=True, export_animations=True, export_format='GLB'); res['glb'] = os.path.getsize(f)
    except Exception as e: res['glb'] = 'failed: ' + str(e)[:160]
    try:
        f = os.path.join(DST, '%s_%s.fbx' % (figure, SIZE))
        bpy.ops.export_scene.fbx(filepath=f, use_selection=True, object_types={'ARMATURE', 'MESH'}, add_leaf_bones=False, bake_anim=True, bake_anim_use_all_bones=True, bake_anim_use_nla_strips=False,
                                 bake_anim_use_all_actions=False, bake_anim_simplify_factor=0.0, apply_scale_options='FBX_SCALE_UNITS', path_mode='COPY', embed_textures=True); res['fbx'] = os.path.getsize(f)
    except Exception as e: res['fbx'] = 'failed: ' + str(e)[:160]
    rep = {'figure': figure, 'size': SIZE, 'stage_x': round(cam_at[0], 4), 'triangles': tri, 'vertices': verts, 'limit': 20000, 'max_bones_on_a_vertex': infl, 'bones': len(bones), 'deform_bones': len(deform), 'texture': LOD['tex'], 'texture_islands': islands,
           'texture_used': round(fill, 3), 'texture_overlap': round(overlap, 4), 'rays_that_found_the_detailed_figure': {k: round(v, 3) for k, v in hits.items()}, 'animation_frames_at_30': end, 'animated_channels': kinds,
           'files': res, 'parts': [{'part': a, 'before': b, 'after': c} for a, b, c in report], 'bone_names': bones, 'seconds': round(time.time() - t0, 1)}
    json.dump(rep, open(os.path.join(DST, 'report_%s.json' % SIZE), 'w'), indent=1)
    print('S7 %s %s: triangles %d (limit 20000), vertices %d, max bones on a vertex %d, bones %d, islands %d, texture used %.0f%%, overlap %.2f%%, rays hit %s, channels %s, anim frames %d, files %s' % (
        figure, SIZE, tri, verts, infl, len(bones), islands, fill * 100, overlap * 100, {k: round(v, 3) for k, v in hits.items()}, kinds, end, res))
    PV = os.path.join(OUT, 'game_%s' % SIZE); os.makedirs(PV, exist_ok=True)
    for mood in ('cabin', 'studio'):
        unlit(g, tex[mood])
        for i in range(poses if mood == 'cabin' else 1):
            if mood == 'cabin' and i in blink: unlit(g, tex['blink'])
            sc.frame_set(1 + 3 * i); shot(os.path.join(PV, '%s_f%02d.png' % (mood, i)), cam)
            if mood == 'cabin' and i in blink: unlit(g, tex[mood])
    unlit(g, tex['cabin'], cull=True); sc.frame_set(1); shot(os.path.join(PV, 'cabin_cull.png'), cam, res=(512, 768)); unlit(g, tex['studio'])
    for v, yw in (('q34', 38), ('back', 160)):
        cam.data.ortho_scale = ortho + 0.04; base.aim(cam, turn_at, 8, yw, 6); shot(os.path.join(PV, 'studio_%s.png' % v), cam, res=(512, 768))
    print('S7 done in %.0f s' % (time.time() - t0)); return rep

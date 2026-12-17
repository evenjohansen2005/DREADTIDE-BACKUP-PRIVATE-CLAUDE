# Seven Devil Fruits, one per rarity (Rolls v4, second pass 2026-12-08). Rule from the owner: chunky, bold, and you GET IT at a glance.
# Every fruit is a round swirled Devil Fruit FIRST, with its element big on it. Composed for the camera (front = -Y), no thin details.
# usage: blender.exe -b --python fruits_v2.py -- <ABS outdir> <kind> <frames: 1 or N turntable> [res] [samples] [startdeg]
# kinds: bomb (Common), flower (Uncommon), ice (Rare), flame (Epic), darkness (Legendary), lightning (Mythical, Awakened), sungod (Secret)
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT, KIND = argv[0], argv[1]
FRAMES = int(argv[2]) if len(argv) > 2 else 1
RES = int(argv[3]) if len(argv) > 3 else 448
SAMPLES = int(argv[4]) if len(argv) > 4 else 40
START = float(argv[5]) if len(argv) > 5 else 0.0
PI = math.pi

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0); return t * t * (3 - 2 * t)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
root = bpy.data.objects.new("root", None); scene.collection.objects.link(root)

# ------------------------------------------------------------------ mesh helpers
def add_obj(name, me, parent=True):
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o)
    if parent: o.parent = root
    return o

def set_attrs(me, n, **vals):
    for name in ("glow", "tone", "grad", "emit"):
        v = vals.get(name)
        if v is None: v = np.ones(n) if name == "tone" else np.zeros(n)
        v = np.clip(np.asarray(v, dtype=np.float32), 0, 1)
        ca = me.color_attributes.new(name, "FLOAT_COLOR", "POINT")
        ca.data.foreach_set("color", np.stack([v, v, v, np.ones(n, dtype=np.float32)], 1).ravel())

def fix_normals(me):
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()

def from_grid(name, P, wrap_u=False, wrap_v=False, smooth_shade=True):
    nu, nv = P.shape[0], P.shape[1]
    faces = []
    for i in range(nu if wrap_u else nu - 1):
        for j in range(nv if wrap_v else nv - 1):
            a = i * nv + j; b = ((i + 1) % nu) * nv + j; c = ((i + 1) % nu) * nv + (j + 1) % nv; d = i * nv + (j + 1) % nv
            faces.append((a, b, c, d))
    me = bpy.data.meshes.new(name); me.from_pydata(P.reshape(-1, 3).tolist(), [], faces); me.update()
    if smooth_shade:
        for poly in me.polygons: poly.use_smooth = True
    return me

def torus(name, R, r, nu=64, nv=14, a0=0.0, a1=2 * PI, plane="xy"):
    full = abs(a1 - a0 - 2 * PI) < 1e-6
    u = np.linspace(a0, a1, nu, endpoint=not full)[:, None]; v = np.linspace(0, 2 * PI, nv, endpoint=False)[None, :]
    A = (R + r * np.cos(v)) * np.cos(u); Bc = (R + r * np.cos(v)) * np.sin(u); Cc = r * np.sin(v) + 0 * u
    P = np.stack([A, Bc, Cc], -1) if plane == "xy" else np.stack([A, Cc, Bc], -1)
    me = from_grid(name, P, full, True); set_attrs(me, nu * nv); return me

def cube_sphere(cuts):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    me = bpy.data.meshes.new("body"); bm.to_mesh(me); bm.free()
    nv = len(me.vertices); co = np.empty(nv * 3, dtype=np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    return me, co / np.linalg.norm(co, axis=1, keepdims=True)

def swirl_field(d, n, turns, seed, jitter=0.07):
    rng = np.random.default_rng(seed)
    i = np.arange(n) + 0.5; phi = np.arccos(1 - 2 * i / n); th = PI * (1 + 5 ** 0.5) * i
    C = np.stack([np.cos(th) * np.sin(phi), np.sin(th) * np.sin(phi), np.cos(phi)], 1) + rng.normal(0, jitter, (n, 3))
    C /= np.linalg.norm(C, axis=1, keepdims=True)
    spin = rng.choice([-1.0, 1.0], n); off = rng.uniform(0, 1, n)
    dots = np.clip(d @ C.T, -1, 1)
    order = np.argsort(-dots, axis=1)[:, :2]
    a1 = np.arccos(np.take_along_axis(dots, order[:, :1], 1))[:, 0]; a2 = np.arccos(np.take_along_axis(dots, order[:, 1:2], 1))[:, 0]
    cell = order[:, 0]; rho = a1 / (0.5 * (a1 + a2) + 1e-6)
    c = C[cell]
    up = np.where(np.abs(c[:, 2:3]) > 0.92, np.array([[1.0, 0, 0]]), np.array([[0, 0, 1.0]]))
    T = np.cross(up, c); T /= np.linalg.norm(T, axis=1, keepdims=True); B = np.cross(c, T)
    theta = np.arctan2((d * B).sum(1), (d * T).sum(1))
    phase = spin[cell] * theta / (2 * PI) + turns * np.clip(rho, 0, 2) ** 0.85 + off[cell]
    ridge = smooth(0.50, 0.93, 0.5 + 0.5 * np.cos(2 * PI * phase))
    ridge = np.clip(ridge * smooth(1.0, 0.70, rho) + smooth(0.11, 0.05, rho), 0, 1)
    dome = np.sqrt(np.clip(1 - np.clip(rho, 0, 1) ** 2.4, 0, 1))
    return ridge, dome, rho

def swirl_body(name, n, turns, seed, R_fn, sq=1.0, dome_h=0.05, ridge_h=0.04, cuts=149, mask_fn=None, extra=None):
    me, d = cube_sphere(cuts)
    z = d[:, 2]; lon = np.arctan2(d[:, 1], d[:, 0]); top = np.arccos(np.clip(z, -1, 1))
    ridge, dome, rho = swirl_field(d, n, turns, seed)
    R = R_fn(d, z, lon, top)
    m = mask_fn(d, z, lon, top) if mask_fn else 1.0
    p = d * (R * (1 + (dome_h * dome + ridge_h * ridge) * m))[:, None]; p[:, 2] *= sq
    me.vertices.foreach_set("co", p.astype(np.float32).ravel()); me.update()
    for poly in me.polygons: poly.use_smooth = True
    at = dict(glow=ridge * m, tone=dome)
    if extra: at.update(extra(d, z, lon, top, ridge, dome))
    set_attrs(me, len(d), **at)
    return add_obj(name, me), p

def curve(name, pts, thick, order=4, poly=False):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = thick; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new("POLY" if poly else "NURBS"); sp.points.add(len(pts) - 1)
    for q, (x, y, zz, rad) in zip(sp.points, pts): q.co = (x, y, zz, 1.0); q.radius = rad
    if not poly: sp.use_endpoint_u = True; sp.order_u = order
    return add_obj(name, cu)

def stalk(name, ztop, thick=0.085, turns=3.1, r0=0.25, x0=0.0, rise=0.56, lean=0.02):
    pts = [(x0 + lean * k, 0.0, ztop - 0.10 + rise / 8 * k, 1.0) for k in range(8)]
    cx, cz = x0 + lean * 7 + r0, ztop - 0.10 + rise * 0.82
    for k in range(1, 40):
        a = PI + k / 39 * PI * turns; r = r0 * (1 - 0.72 * k / 39)
        pts.append((cx + r * math.cos(a), 0.10 * k / 39, cz - r * math.sin(a), 1.0 - 0.5 * k / 39))
    return curve(name, pts, thick)

def leaf(name, core_R, th0, phi0, alpha, W, up=True, lift0=0.02, lift1=0.2, curl=2.2, sway=0.0, wshape="flame",
         uc=0.38, turns=1.25, spin=1.0, ridge_h=0.03, cup=0.0, thick=0.04, nu=40, nv=20):
    u = np.linspace(0, 1, nu)[:, None]; v = np.linspace(-1, 1, nv)[None, :]
    if wshape == "flame": w = W * 2.25 * u ** 0.55 * (1 - u) ** 0.85
    elif wshape == "petal": w = W * np.sin(PI * np.clip(u, 0, 1) ** 0.72) ** 0.55 * (1 - 0.35 * smooth(0.80, 1.0, u))
    else: w = W * np.sin(PI * u ** 0.8)
    th = th0 - alpha * u if up else th0 + alpha * u
    ph = phi0 + sway * u ** 2
    r = np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1)
    S = np.stack([-np.sin(ph), np.cos(ph), 0 * ph], -1)
    x = v * w
    a = (u - uc) * alpha * core_R; rho = np.sqrt(a ** 2 + x ** 2) / (0.80 * W)
    phase = spin * np.arctan2(x, a + 0 * x) / (2 * PI) + turns * rho ** 0.85
    ridge = smooth(0.50, 0.93, 0.5 + 0.5 * np.cos(2 * PI * phase)) * smooth(1.0, 0.72, rho) + smooth(0.12, 0.05, rho)
    ridge = np.clip(ridge, 0, 1) * smooth(0.0, 0.10, u + 0 * x) * smooth(1.0, 0.86, np.abs(v) + 0 * u)
    lift = lift0 + (lift1 - lift0) * u ** curl
    Rm = core_R + lift
    ang = x / Rm
    P = (r * np.cos(ang)[..., None] + S * np.sin(ang)[..., None]) * (Rm + cup * (x / (W + 1e-6)) ** 2 + ridge_h * ridge)[..., None]
    me = from_grid(name, P)
    set_attrs(me, nu * nv, glow=ridge.ravel(), tone=(1 - 0.55 * np.abs(v + 0 * u) ** 3).ravel(), grad=(u + 0 * v).ravel(), emit=((u + 0 * v) ** 2.2).ravel())
    o = add_obj(name, me); so = o.modifiers.new("s", "SOLIDIFY"); so.thickness = thick; so.offset = -1
    return o

def aim(o, direction):
    o.rotation_euler = Vector((0, 0, 1)).rotation_difference(Vector(direction).normalized()).to_euler()

def crystal(name, pos, direction, L, r):
    bm = bmesh.new()
    g1 = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r * 0.72, radius2=r, depth=L)
    for vv in g1["verts"]: vv.co.z += L / 2
    tl = r * 1.9
    g2 = bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=r, radius2=0.0, depth=tl)
    for vv in g2["verts"]: vv.co.z += L + tl / 2
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices))
    o = add_obj(name, me); o.location = pos; aim(o, direction); return o

def spike(name, pos, direction, L, r):
    bm = bmesh.new()
    for s in (1, -1):
        g = bmesh.ops.create_cone(bm, cap_ends=False, segments=5, radius1=r, radius2=0.0, depth=L / 2)
        for vv in g["verts"]: vv.co.z = s * (vv.co.z + L / 4)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices), emit=np.ones(len(me.vertices)))
    o = add_obj(name, me); o.location = pos; aim(o, direction); return o

def ball(name, pos, r, seg=24):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for poly in me.polygons: poly.use_smooth = True
    set_attrs(me, len(me.vertices), emit=np.ones(len(me.vertices)))
    o = add_obj(name, me); o.location = pos; return o

def slab(name, pts2, th, bevel=0.035):
    # a thick shape cut from an outline in the XZ plane (it faces the camera), th deep along Y
    n = len(pts2); V = [(x, -th / 2, z) for x, z in pts2] + [(x, th / 2, z) for x, z in pts2]
    F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update(); fix_normals(me)
    zs = np.array([p[1] for p in pts2]); g = (zs - zs.min()) / (zs.max() - zs.min() + 1e-6)
    set_attrs(me, 2 * n, grad=np.concatenate([g, g]), emit=np.ones(2 * n))
    o = add_obj(name, me)
    if bevel: bv = o.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 3
    return o

BOLT = [(0.10, 1.00), (-0.44, -0.10), (-0.05, -0.10), (-0.30, -1.00), (0.44, 0.22), (0.06, 0.22), (0.48, 1.00)]

def sph(th, ph): return Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)))

# ------------------------------------------------------------------ materials
def principled(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree, [x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"][0]

def setin(b, key, val):
    if key in b.inputs: b.inputs[key].default_value = val

def mixrgb(nt, a=None, b=None, fac=None):
    n = nt.nodes.new("ShaderNodeMix"); n.data_type = "RGBA"
    I = {s.identifier: s for s in n.inputs}; O = {s.identifier: s for s in n.outputs}
    for sock, val in ((I["A_Color"], a), (I["B_Color"], b), (I["Factor_Float"], fac)):
        if val is None: continue
        if hasattr(val, "is_linked"): nt.links.new(val, sock)
        elif isinstance(val, (int, float)): sock.default_value = val
        else: sock.default_value = (*val, 1)
    return O["Result_Color"]

def attr(nt, name):
    n = nt.nodes.new("ShaderNodeAttribute"); n.attribute_name = name; return n.outputs["Fac"]

def ramp(nt, fac, stops):
    n = nt.nodes.new("ShaderNodeValToRGB"); el = n.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], (*stops[0][1], 1); el[1].position, el[1].color = stops[-1][0], (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        e = el.new(pos); e.color = (*col, 1)
    nt.links.new(fac, n.inputs["Fac"]); return n.outputs["Color"]

def skin_mat(name, skin, ridge, valley=None, grad=None, rough=0.3, coat=0.85, sss=0.25, metallic=0.0, trans=0.0, ior=1.45,
             emit=None, emit_attr="emit", film=0.0, bump=0.06, ridge_emit=None, alpha_attr=None):
    m, nt, b = principled(name)
    base = ramp(nt, attr(nt, "grad"), grad) if grad else None
    if base is None:
        c1 = mixrgb(nt, valley if valley else tuple(v * 0.45 for v in skin), skin, attr(nt, "tone"))
    else:
        dark = mixrgb(nt, base, (0, 0, 0), 0.55); c1 = mixrgb(nt, dark, base, attr(nt, "tone"))
    c2 = mixrgb(nt, c1, ridge, attr(nt, "glow"))
    nt.links.new(c2, b.inputs["Base Color"])
    setin(b, "Roughness", rough); setin(b, "Coat Weight", coat); setin(b, "Coat Roughness", 0.08); setin(b, "Metallic", metallic)
    setin(b, "Subsurface Weight", sss); setin(b, "Subsurface Radius", (0.3, 0.15, 0.1)); setin(b, "Subsurface Scale", 0.25)
    setin(b, "Sheen Weight", 0.3); setin(b, "Transmission Weight", trans); setin(b, "IOR", ior)
    if film: setin(b, "Thin Film Thickness", film); setin(b, "Thin Film IOR", 1.33)
    if bump:
        nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 60.0; nz.inputs["Detail"].default_value = 3.0
        bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump
        nt.links.new(nz.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    if emit or ridge_emit:
        col, strength = emit if emit else ridge_emit
        if col == "grad" and base is not None: nt.links.new(base, b.inputs["Emission Color"])
        else: setin(b, "Emission Color", (*col, 1))
        mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = strength
        nt.links.new(attr(nt, emit_attr if emit else "glow"), mul.inputs[0]); nt.links.new(mul.outputs[0], b.inputs["Emission Strength"])
    if alpha_attr: nt.links.new(attr(nt, alpha_attr), b.inputs["Alpha"])
    return m

def flat_mat(name, color, rough=0.4, metallic=0.0, coat=0.4, emit=None, trans=0.0, ior=1.45, sss=0.0):
    m, nt, b = principled(name)
    setin(b, "Base Color", (*color, 1)); setin(b, "Roughness", rough); setin(b, "Metallic", metallic); setin(b, "Coat Weight", coat)
    setin(b, "Transmission Weight", trans); setin(b, "IOR", ior); setin(b, "Subsurface Weight", sss); setin(b, "Subsurface Radius", (0.5, 0.5, 0.5)); setin(b, "Subsurface Scale", 0.2)
    if emit: setin(b, "Emission Color", (*emit[0], 1)); setin(b, "Emission Strength", emit[1])
    return m

def give(o, m): o.data.materials.append(m)

def point(name, pos, power, color, parent=True):
    L = bpy.data.lights.new(name, "POINT"); L.energy = power; L.color = color; L.shadow_soft_size = 0.05
    o = bpy.data.objects.new(name, L); scene.collection.objects.link(o); o.location = pos
    if parent: o.parent = root

melon_R = lambda d, z, lon, top: (1 - 0.20 * np.exp(-(top / 0.30) ** 2)) * (1 - 0.07 * np.exp(-((PI - top) / 0.28) ** 2))
RIM = dict(L=(0.72, 0.30, 1.0), R=(0.25, 0.62, 1.0), expo=0.0)

# ================================================================== the seven
if KIND == "bomb":            # Common. A cartoon bomb that grew on a tree: black iron, swirls that glow like a lit fuse, brass cap, a spark.
    body, p = swirl_body("body", 14, 1.25, 13, melon_R, sq=0.97, dome_h=0.045, ridge_h=-0.030)
    give(body, skin_mat("iron", (0.022, 0.024, 0.034), (0.70, 0.10, 0.01), valley=(0.006, 0.006, 0.010), rough=0.30, coat=0.7, sss=0.0, metallic=0.75,
                        bump=0.10, ridge_emit=((1.0, 0.20, 0.01), 1.5)))
    zt = float(p[:, 2].max()) - 0.12
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=0.44, radius2=0.37, depth=0.34)
    me = bpy.data.meshes.new("cap"); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices))
    for poly in me.polygons: poly.use_smooth = len(poly.vertices) == 4
    cap = add_obj("cap", me); cap.location = (0, 0, zt + 0.12)
    brass = flat_mat("brass", (0.90, 0.62, 0.20), rough=0.25, metallic=1.0, coat=0.2); give(cap, brass)
    for k, (rr, zz) in enumerate(((0.45, zt - 0.04), (0.385, zt + 0.29))):
        t = add_obj("lip%d" % k, torus("lip%d" % k, rr, 0.045)); t.location = (0, 0, zz); give(t, brass)
    a = zt + 0.28
    fpts = [(0.0, 0, a, 1.0), (0.0, 0, a + 0.16, 1.0), (0.05, 0, a + 0.30, 1.0), (0.22, 0, a + 0.40, 1.0), (0.40, 0, a + 0.40, 1.0), (0.52, 0, a + 0.52, 1.0), (0.56, 0, a + 0.70, 0.9)]
    give(curve("fuse", fpts, 0.075), flat_mat("rope", (0.50, 0.36, 0.17), rough=0.9, coat=0.0))
    tip = Vector((0.57, 0, a + 0.74))
    hot = flat_mat("hot", (1.0, 0.75, 0.25), emit=((1.0, 0.55, 0.10), 12.0), coat=0.0)
    rng = np.random.default_rng(4)
    for k in range(11):
        dv = Vector(rng.normal(0, 1, 3)); dv.y *= 0.45
        give(spike("sp%d" % k, tip, dv, rng.uniform(0.34, 0.66), 0.04), hot)
    give(ball("core", tip, 0.11), hot)
    point("sparkL", tip + Vector((0, -0.25, 0.0)), 22, (1.0, 0.55, 0.15))
    RIM = dict(L=(1.0, 0.45, 0.12), R=(0.30, 0.55, 1.0), expo=0.2)

elif KIND == "flower":        # Uncommon. A lotus in full bloom holding a round swirled fruit.
    core, p = swirl_body("core", 16, 1.3, 21, melon_R, sq=1.0, dome_h=0.05, ridge_h=0.04, cuts=119)
    core.scale = (0.76, 0.76, 0.76)
    give(core, skin_mat("heart", (0.93, 0.10, 0.42), (1.0, 0.74, 0.86), rough=0.28, sss=0.4))
    petal = skin_mat("petal", (1, 1, 1), (1.0, 0.93, 0.97), grad=[(0.0, (0.66, 0.02, 0.28)), (0.40, (0.97, 0.20, 0.52)), (1.0, (1.0, 0.70, 0.86))], rough=0.32, coat=0.7, sss=0.5, bump=0.03)
    n = 7
    for k in range(n):
        give(leaf("po%d" % k, 0.78, math.radians(176), 2 * PI * k / n, math.radians(86), 0.50, up=True, lift0=0.02, lift1=0.62, curl=1.7,
                  wshape="petal", uc=0.52, turns=1.3, spin=1 if k % 2 else -1, ridge_h=0.04, thick=0.06), petal)
        give(leaf("pm%d" % k, 0.78, math.radians(176), 2 * PI * (k + 0.5) / n, math.radians(100), 0.46, up=True, lift0=0.02, lift1=0.30, curl=1.9,
                  wshape="petal", uc=0.56, turns=1.2, spin=-1 if k % 2 else 1, ridge_h=0.035, thick=0.055), petal)
        give(leaf("pi%d" % k, 0.78, math.radians(176), 2 * PI * (k + 0.25) / n, math.radians(112), 0.40, up=True, lift0=0.01, lift1=0.09, curl=2.2,
                  wshape="petal", uc=0.60, turns=1.1, spin=1, ridge_h=0.03, thick=0.05), petal)
    st = stalk("stalk", 0.70, thick=0.085); give(st, flat_mat("stalk", (0.22, 0.56, 0.12), rough=0.4))
    green = skin_mat("green", (0.16, 0.52, 0.12), (0.45, 0.82, 0.25), rough=0.4, sss=0.3)
    for k in range(2):
        give(leaf("lf%d" % k, 0.80, math.radians(4), PI * k + 0.6, math.radians(40), 0.24, up=False, lift0=0.03, lift1=0.30, curl=1.4, wshape="leaf", ridge_h=0.0, thick=0.04, nu=24, nv=12), green)
    RIM = dict(L=(1.0, 0.35, 0.75), R=(0.55, 0.70, 1.0), expo=0.0)

elif KIND == "ice":           # Rare. A frozen fruit: frost on its shoulders, great crystals bursting out of it, icicles under it.
    pear = lambda d, z, lon, top: (0.84 + 0.20 * smooth(0.2, -0.75, z) - 0.04 * smooth(0.3, 1.0, z)) * melon_R(d, z, lon, top)
    def frost(d, z, lon, top, ridge, dome):
        nz = 0.5 + 0.5 * np.sin(lon * 7 + z * 9) * np.cos(lon * 3 - z * 5)
        return dict(grad=smooth(0.0, 0.70, z + 0.18 * nz))
    body, p = swirl_body("body", 22, 1.3, 11, pear, sq=1.08, dome_h=0.05, ridge_h=0.04, extra=frost)
    give(body, skin_mat("ice", (1, 1, 1), (0.95, 0.99, 1.0), grad=[(0.0, (0.03, 0.24, 0.82)), (0.55, (0.16, 0.56, 0.98)), (1.0, (0.90, 0.97, 1.0))],
                        rough=0.10, coat=1.0, sss=0.35, trans=0.22, ior=1.31, bump=0.04))
    glass = flat_mat("crystal", (0.70, 0.92, 1.0), rough=0.03, coat=1.0, trans=0.90, ior=1.31, emit=((0.25, 0.65, 1.0), 0.45))
    zt = float(p[:, 2].max())
    rng = np.random.default_rng(5); k = 0
    for (th, ph, n, spread, big) in ((0.10, 0.0, 9, 0.50, 1.15), (1.30, -1.2, 5, 0.40, 0.90), (1.55, -2.5, 5, 0.40, 0.85), (1.20, 0.6, 4, 0.40, 0.70), (1.5, 2.6, 4, 0.4, 0.7)):
        base = sph(th, ph)
        for i in range(n):
            dirv = (base + Vector(rng.normal(0, spread, 3))).normalized()
            if dirv.dot(base) < 0.35: dirv = (dirv + base * 1.2).normalized()
            L = big * rng.uniform(0.40, 1.00); r = big * rng.uniform(0.10, 0.18)
            rad = 0.74 if th < 0.5 else 0.90
            pos = Vector((base.x * rad, base.y * rad, base.z * rad * 1.08)) + Vector(rng.normal(0, 0.06, 3))
            if th < 0.5: pos.z = zt - 0.30 + rng.uniform(-0.03, 0.05)
            give(crystal("c%d" % k, pos, dirv, L, r), glass); k += 1
    for i in range(10):
        a = 2 * PI * i / 10 + rng.uniform(-0.2, 0.2); rr = rng.uniform(0.84, 0.96)
        give(crystal("ic%d" % i, Vector((rr * math.cos(a), rr * math.sin(a), rng.uniform(-0.46, -0.26))), Vector((0.10 * math.cos(a), 0.10 * math.sin(a), -1)), rng.uniform(0.22, 0.52), rng.uniform(0.05, 0.085)), glass)
    st = stalk("stalk", zt - 0.16, thick=0.07, rise=0.5); give(st, flat_mat("stalk", (0.80, 0.93, 1.0), rough=0.15, coat=1.0, sss=0.3))
    RIM = dict(L=(0.35, 0.75, 1.0), R=(0.75, 0.90, 1.0), expo=0.0)

elif KIND == "flame":         # Epic. A fruit made of fire: flame tongues over a burning heart, a tall crown of flames, sparks above.
    heart = ball("heart", (0, 0, 0), 0.74, 48); give(heart, flat_mat("heart", (0.9, 0.12, 0.01), rough=0.5, emit=((1.0, 0.16, 0.01), 1.6)))
    fire = skin_mat("fire", (1, 1, 1), (1.0, 0.80, 0.18), grad=[(0.0, (0.20, 0.0, 0.0)), (0.40, (0.80, 0.05, 0.0)), (0.74, (1.0, 0.30, 0.01)), (1.0, (1.0, 0.70, 0.10))],
                    rough=0.30, coat=0.9, sss=0.25, emit=("grad", 0.95), bump=0.03)
    rng = np.random.default_rng(7); k = 0
    rows = ((168, 5, 60, 0.52, 0.18), (131, 7, 58, 0.50, 0.20), (98, 8, 55, 0.46, 0.23), (66, 7, 50, 0.42, 0.28), (40, 6, 33, 0.38, 0.70), (20, 4, 16, 0.32, 0.98), (8, 2, 6, 0.26, 1.16))
    for ri, (thb, n, al, W, l1) in enumerate(rows):
        for i in range(n):
            ph = 2 * PI * (i + 0.5 * (ri % 2)) / n + 0.3 * ri
            sw = rng.choice([-1.0, 1.0]) * rng.uniform(0.10, 0.30) * (1.7 if ri >= 4 else 1.0)
            give(leaf("f%d" % k, 0.76, math.radians(thb), ph, math.radians(al * rng.uniform(0.92, 1.08)), W, up=True, lift0=0.02, lift1=l1 * rng.uniform(0.85, 1.15),
                      curl=2.4 if ri < 4 else 1.5, sway=sw, wshape="flame", uc=0.36, turns=1.25, spin=rng.choice([-1.0, 1.0]), ridge_h=0.034, thick=0.06), fire); k += 1
    hot = flat_mat("ember", (1.0, 0.5, 0.1), emit=((1.0, 0.42, 0.04), 3.0))
    for (x, y, zz, s) in ((-0.40, -0.1, 1.92, 0.06), (0.36, 0.1, 2.02, 0.05), (0.62, -0.2, 1.50, 0.045), (-0.70, 0.0, 1.42, 0.05), (0.10, -0.1, 2.30, 0.04)):
        e = ball("em", (x, y, zz), s, 12); e.scale = (1, 1, 1.8); give(e, hot)
    point("inner", Vector((0, -0.4, 1.2)), 16, (1.0, 0.45, 0.08))
    RIM = dict(L=(1.0, 0.22, 0.06), R=(1.0, 0.50, 0.18), expo=-0.48)

elif KIND == "darkness":      # Legendary. A black fruit that is a black hole: a burning ring of light falls into it.
    heart = ball("heart", (0, 0, 0), 0.60, 32); give(heart, flat_mat("void", (0.0, 0.0, 0.0), rough=0.9, coat=0.0))
    dark = skin_mat("dark", (0.010, 0.002, 0.030), (0.17, 0.035, 0.44), valley=(0.0, 0.0, 0.003), rough=0.10, coat=1.0, sss=0.0, bump=0.03, ridge_emit=((0.60, 0.18, 1.0), 0.30))
    n = 26; i = np.arange(n) + 0.5; phi = np.arccos(1 - 2 * i / n); th = PI * (1 + 5 ** 0.5) * i
    rng = np.random.default_rng(3)
    for k in range(n):
        c = Vector((math.cos(th[k]) * math.sin(phi[k]), math.sin(th[k]) * math.sin(phi[k]), math.cos(phi[k])))
        if c.z > 0.93: continue
        o, _ = swirl_body("b%d" % k, 2, 1.6, 100 + k, lambda d, z, lon, top: 1.0 + 0 * z, sq=1.0, dome_h=0.02, ridge_h=0.06, cuts=44)
        s = rng.uniform(0.36, 0.43); o.scale = (s, s, s); o.location = c * 0.60; aim(o, c); give(o, dark)
    st = stalk("stalk", 0.84, thick=0.085, turns=3.6, r0=0.28, rise=0.62); give(st, flat_mat("stalk", (0.03, 0.006, 0.07), rough=0.2, coat=1.0))
    nu, nv = 220, 40                                                        # the ring of light: spiral arms, white-hot inside, fading to nothing outside
    aa = np.linspace(0, 2 * PI, nu, endpoint=False)[:, None]; rr = np.linspace(1.12, 1.82, nv)[None, :]
    P = np.stack([rr * np.cos(aa), rr * np.sin(aa), 0 * rr * aa], -1)
    t = (rr - 1.12) / 0.70 + 0 * aa
    arms = 0.55 + 0.45 * np.cos(3 * aa - 9.0 * np.log(rr) + 0.6)
    bright = np.clip((1 - t) ** 1.6 * (0.25 + 0.75 * arms) + 0.8 * np.exp(-(t / 0.09) ** 2), 0, 1)
    me = from_grid("disc", P, True, False); set_attrs(me, nu * nv, grad=t.ravel(), emit=bright.ravel())
    disc = add_obj("disc", me); disc.rotation_euler = (math.radians(20), math.radians(-13), 0); disc.location = (0, 0, -0.02)
    give(disc, skin_mat("ringlight", (1, 1, 1), (1, 1, 1), grad=[(0.0, (1.0, 0.78, 1.0)), (0.15, (0.80, 0.28, 1.0)), (0.50, (0.45, 0.08, 0.92)), (1.0, (0.20, 0.02, 0.55))],
                        emit=("grad", 3.6), sss=0, coat=0, bump=0, rough=0.9))
    so = disc.modifiers.new("s", "SOLIDIFY"); so.thickness = 0.03
    RIM = dict(L=(0.85, 0.20, 1.0), R=(0.40, 0.28, 1.0), expo=0.1, rimk=0.95, keyk=0.55)

elif KIND == "lightning":     # Mythical, Awakened. A fat yellow fruit with a high-voltage zigzag round it, three thick bolts for a crown, the Thunder God's drums behind.
    def band(d, z, lon, top, ridge, dome):
        tri = np.abs(((lon / (2 * PI) * 7) % 1.0) * 2 - 1) * 2 - 1
        return dict(grad=smooth(0.150, 0.118, np.abs(z + 0.10 - 0.17 * tri)))
    body, p = swirl_body("body", 20, 1.4, 5, melon_R, sq=0.98, dome_h=0.05, ridge_h=0.04)
    give(body, skin_mat("volt", (1.0, 0.60, 0.0), (1.0, 0.96, 0.62), valley=(0.72, 0.20, 0.0),
                        rough=0.24, coat=1.0, sss=0.10, bump=0.03, ridge_emit=((1.0, 0.90, 0.45), 0.55)))
    zt = float(p[:, 2].max()) - 0.16
    boltm = skin_mat("boltm", (1, 1, 1), (1, 1, 1), grad=[(0.0, (1.0, 0.26, 0.0)), (0.50, (1.0, 0.68, 0.02)), (1.0, (1.0, 0.94, 0.42))], emit=("grad", 1.35), sss=0, coat=0.6, bump=0, rough=0.25)
    for name, loc, rot, sc in (("b0", (0.04, -0.05, zt + 0.74), (0, math.radians(-6), 0), 0.78),
                               ("b1", (-1.02, -0.10, 0.98), (0, math.radians(-52), 0), 0.56),
                               ("b2", (1.08, -0.10, 0.92), (0, math.radians(46), 0), 0.56)):
        b = slab(name, BOLT, 0.30, bevel=0.05); b.location = loc; b.rotation_euler = rot; b.scale = (sc, sc, sc); give(b, boltm)
    point("zap", Vector((0, -0.9, 1.7)), 14, (0.6, 0.8, 1.0))
    gold = flat_mat("gold", (1.0, 0.70, 0.20), rough=0.24, metallic=1.0)
    arc = add_obj("arc", torus("arc", 1.50, 0.05, 72, 12, math.radians(-12), math.radians(192), plane="xz")); arc.location = (0, 0.55, 0.08); give(arc, gold)
    face = flat_mat("drumface", (0.05, 0.07, 0.18), rough=0.35, coat=0.6)
    mark = flat_mat("drummark", (0.75, 0.90, 1.0), emit=((0.50, 0.82, 1.0), 2.2))
    for k, deg in enumerate((18, 66, 114, 162)):
        a = math.radians(deg); c = Vector((1.50 * math.cos(a), 0.50, 0.08 + 1.50 * math.sin(a)))
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=0.27, radius2=0.27, depth=0.14); me = bpy.data.meshes.new("drum"); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices))
        dr = add_obj("drum%d" % k, me); dr.location = c; dr.rotation_euler = (PI / 2, 0, 0); give(dr, face)
        rm = add_obj("rim%d" % k, torus("rim", 0.27, 0.04, 44, 12, plane="xz")); rm.location = c + Vector((0, -0.07, 0)); give(rm, gold)
        mk = add_obj("mk%d" % k, torus("mk", 0.13, 0.03, 32, 10, math.radians(40), math.radians(320), plane="xz")); mk.location = c + Vector((0, -0.08, 0)); mk.rotation_euler = (0, a, 0); give(mk, mark)
    RIM = dict(L=(0.40, 0.65, 1.0), R=(1.0, 0.80, 0.30), expo=-0.42, keyk=0.9)

elif KIND == "sungod":        # Secret. The round swirled fruit everyone knows, risen white and gold, the sun behind it, the Sun God's cloud round its shoulders.
    body, p = swirl_body("body", 34, 1.9, 2, melon_R, sq=0.96, dome_h=0.060, ridge_h=0.050, cuts=179,
                         extra=lambda d, z, lon, top, ridge, dome: dict(grad=smooth(-0.95, 0.45, z)))
    give(body, skin_mat("pearl", (1, 1, 1), (1.0, 0.70, 0.14), grad=[(0.0, (0.26, 0.05, 0.70)), (0.50, (0.78, 0.64, 0.98)), (1.0, (0.98, 0.97, 1.0))],
                        rough=0.16, coat=1.0, sss=0.3, film=380.0, bump=0.03, ridge_emit=((1.0, 0.66, 0.15), 1.1)))
    zt = float(p[:, 2].max()) - 0.19
    st = stalk("stalk", zt, thick=0.09); give(st, flat_mat("stalk", (1.0, 0.74, 0.22), rough=0.25, metallic=0.6, emit=((1.0, 0.6, 0.12), 0.6)))
    mb = bpy.data.metaballs.new("cloud"); mb.resolution = 0.05; mb.render_resolution = 0.045; mb.threshold = 0.6
    rng = np.random.default_rng(8)
    for k in range(30):
        a = 2 * PI * k / 30 + rng.normal(0, 0.05); rr = 1.0 + rng.normal(0, 0.05)
        e = mb.elements.new(); e.co = (rr * math.cos(a), rr * math.sin(a), 0.44 + 0.07 * math.sin(a * 3) + rng.normal(0, 0.04)); e.radius = rng.uniform(0.25, 0.37)
    cloud = add_obj("cloud", mb); give(cloud, flat_mat("cloudm", (1.0, 1.0, 1.0), rough=0.6, coat=0.0, sss=1.0, emit=((1.0, 0.97, 0.92), 0.55)))
    V = []; F = []; G = []                                                  # the sun: a ring of rays behind the fruit, facing the camera
    N = 16; cx, cy, cz = 0.0, 0.62, 0.30
    for k in range(N):
        a = 2 * PI * k / N + PI / N; R0 = 1.16; R1 = 1.74 if k % 2 == 0 else 1.46; hw = 0.20 if k % 2 == 0 else 0.15
        ca, sa = math.cos(a), math.sin(a); base = len(V)
        for yy in (-0.05, 0.05):
            V += [(cx + R0 * ca - hw * sa, cy + yy, cz + R0 * sa + hw * ca), (cx + R0 * ca + hw * sa, cy + yy, cz + R0 * sa - hw * ca), (cx + R1 * ca, cy + yy, cz + R1 * sa)]; G += [0.0, 0.0, 1.0]
        F += [(base, base + 1, base + 2), (base + 5, base + 4, base + 3), (base, base + 3, base + 4, base + 1), (base + 1, base + 4, base + 5, base + 2), (base + 2, base + 5, base + 3, base)]
    me = bpy.data.meshes.new("rays"); me.from_pydata(V, [], F); me.update(); fix_normals(me); set_attrs(me, len(V), grad=np.array(G), emit=np.ones(len(V)))
    rays = add_obj("rays", me)
    give(rays, skin_mat("sun", (1, 1, 1), (1, 1, 1), grad=[(0.0, (1.0, 0.34, 0.01)), (1.0, (1.0, 0.78, 0.20))], emit=("grad", 1.35), sss=0, coat=0.4, bump=0, metallic=0.3))
    rg = add_obj("sunring", torus("sunring", 1.16, 0.06, 96, 12, plane="xz")); rg.location = (cx, cy, cz)
    give(rg, flat_mat("sunringm", (1.0, 0.72, 0.2), rough=0.25, metallic=0.8, emit=((1.0, 0.62, 0.12), 1.1)))
    RIM = dict(L=(1.0, 0.55, 0.95), R=(1.0, 0.86, 0.45), expo=-0.28)

LAYER = os.environ.get("LAYER", "")          # render only the objects whose names start with one of these (comma separated)
if LAYER:
    for o in scene.objects:
        if o.type in ("MESH", "CURVE", "META") and not any(o.name.startswith(q) for q in LAYER.split(",")): o.hide_render = True

# ------------------------------------------------------------------ light, camera, render
def area(name, pos, power, color, size):
    L = bpy.data.lights.new(name, "AREA"); L.energy = power; L.color = color; L.size = size
    o = bpy.data.objects.new(name, L); scene.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector((0, 0, 0.3)) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
area("key", (-2.6, -4.2, 4.2), 430 * RIM.get("keyk", 1.0), (1.0, 0.96, 0.90), 3.0)
area("top", (0.6, -0.8, 5.5), 180, (1.0, 1.0, 1.0), 4.0)
area("rimL", (-4.2, 3.6, 1.2), 760 * RIM.get("rimk", 1.0), RIM["L"], 2.2)
area("rimR", (4.2, 3.4, 2.2), 660 * RIM.get("rimk", 1.0), RIM["R"], 2.2)
area("fill", (2.5, -5.0, -0.5), 70, (0.60, 0.65, 1.0), 4.0)
world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
bg = [x for x in world.node_tree.nodes if x.type == "BACKGROUND"][0]; bg.inputs[0].default_value = (0.05, 0.05, 0.10, 1); bg.inputs[1].default_value = 0.5

cd = bpy.data.cameras.new("cam"); cd.type = "ORTHO"; cd.ortho_scale = 4.2
cam = bpy.data.objects.new("cam", cd); scene.collection.objects.link(cam); scene.camera = cam
look = Vector((0.0, 0, 0.44)); e = math.radians(9)
cam.location = look + Vector((0, -10 * math.cos(e), 10 * math.sin(e))); cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.render.engine = "CYCLES"; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True; scene.cycles.adaptive_threshold = 0.012 if RIM.get("fine") else 0.04; scene.cycles.adaptive_min_samples = 8
if RIM.get("fine"): scene.cycles.samples = SAMPLES * 3
scene.cycles.max_bounces = 6; scene.cycles.transmission_bounces = 6; scene.cycles.glossy_bounces = 3; scene.cycles.diffuse_bounces = 2
scene.render.film_transparent = True; scene.render.image_settings.file_format = "PNG"; scene.render.image_settings.color_mode = "RGBA"
scene.render.resolution_x = scene.render.resolution_y = RES
try: scene.view_settings.view_transform = "Standard"
except Exception: pass
try: scene.view_settings.look = "Medium High Contrast"
except Exception: pass
scene.view_settings.exposure = RIM.get("expo", 0.0)
os.makedirs(OUT, exist_ok=True)
for f in range(FRAMES):
    root.rotation_euler = (0, 0, 2 * PI * f / FRAMES + math.radians(START))
    scene.render.filepath = os.path.join(OUT, "%s_%02d.png" % (KIND, f))
    bpy.ops.render.render(write_still=True)
print("done", KIND, FRAMES)

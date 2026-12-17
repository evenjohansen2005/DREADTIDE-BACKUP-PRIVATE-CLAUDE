# Seven Devil Fruits, one per rarity, each with its OWN body built from its power (Rolls v4, 2026-12-08).
# usage: blender.exe -b --python fruits7.py -- <ABS outdir> <kind> <frames: 1 or N turntable> [res] [samples] [startdeg]
# kinds: bomb (Common), flower (Uncommon), ice (Rare), flame (Epic), darkness (Legendary), lightning (Mythical, Awakened), sungod (Secret), blank
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT, KIND = argv[0], argv[1]
FRAMES = int(argv[2]) if len(argv) > 2 else 1
RES = int(argv[3]) if len(argv) > 3 else 384
SAMPLES = int(argv[4]) if len(argv) > 4 else 48
START = float(argv[5]) if len(argv) > 5 else -20.0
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

def from_grid(name, P, wrap_u=False, wrap_v=False, smooth_shade=True):
    # P: (nu, nv, 3) grid of points -> quad mesh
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

def torus(name, R, r, nu=64, nv=14):
    u = np.linspace(0, 2 * PI, nu, endpoint=False)[:, None]; v = np.linspace(0, 2 * PI, nv, endpoint=False)[None, :]
    P = np.stack([(R + r * np.cos(v)) * np.cos(u), (R + r * np.cos(v)) * np.sin(u), r * np.sin(v) + 0 * u], -1)
    me = from_grid(name, P, True, True); set_attrs(me, nu * nv); return me

def cube_sphere(cuts):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    me = bpy.data.meshes.new("body"); bm.to_mesh(me); bm.free()
    nv = len(me.vertices); co = np.empty(nv * 3, dtype=np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    return me, co / np.linalg.norm(co, axis=1, keepdims=True)

def swirl_field(d, n, turns, seed, jitter=0.07):
    # raised spiral swirls, one per cell of a jittered Fibonacci lattice. Returns ridge (0..1), dome (0..1), rho
    rng = np.random.default_rng(seed)
    i = np.arange(n) + 0.5; phi = np.arccos(1 - 2 * i / n); th = PI * (1 + 5 ** 0.5) * i
    C = np.stack([np.cos(th) * np.sin(phi), np.sin(th) * np.sin(phi), np.cos(phi)], 1) + rng.normal(0, jitter, (n, 3))
    C /= np.linalg.norm(C, axis=1, keepdims=True)
    spin = rng.choice([-1.0, 1.0], n); off = rng.uniform(0, 1, n)
    dots = np.clip(d @ C.T, -1, 1)
    if n > 1:
        order = np.argsort(-dots, axis=1)[:, :2]
        a1 = np.arccos(np.take_along_axis(dots, order[:, :1], 1))[:, 0]; a2 = np.arccos(np.take_along_axis(dots, order[:, 1:2], 1))[:, 0]
        cell = order[:, 0]; rho = a1 / (0.5 * (a1 + a2) + 1e-6)
    else:
        cell = np.zeros(len(d), dtype=int); rho = np.arccos(dots[:, 0]) / 1.3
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

def stalk(name, ztop, thick=0.075, turns=3.1, r0=0.24, x0=0.0, rise=0.56, lean=0.02):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = thick; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new("NURBS"); pts = []
    for k in range(8): pts.append((x0 + lean * k, 0.0, ztop - 0.10 + rise / 8 * k, 1.0))
    cx, cz = x0 + lean * 7 + r0, ztop - 0.10 + rise * 0.82
    for k in range(1, 40):
        a = PI + k / 39 * PI * turns; r = r0 * (1 - 0.72 * k / 39)
        pts.append((cx + r * math.cos(a), 0.10 * k / 39, cz - r * math.sin(a), 1.0 - 0.55 * k / 39))
    sp.points.add(len(pts) - 1)
    for q, (x, y, zz, rad) in zip(sp.points, pts): q.co = (x, y, zz, 1.0); q.radius = rad
    sp.use_endpoint_u = True; sp.order_u = 4
    return add_obj(name, cu)

def leaf(name, core_R, th0, phi0, alpha, W, up=True, lift0=0.02, lift1=0.2, curl=2.2, sway=0.0, wshape="flame",
         uc=0.38, turns=1.25, spin=1.0, ridge_h=0.03, cup=0.0, thick=0.04, nu=40, nv=20):
    # a leaf / petal / flame tongue lying on a sphere of radius core_R, growing along a meridian from polar angle th0
    u = np.linspace(0, 1, nu)[:, None]; v = np.linspace(-1, 1, nv)[None, :]
    if wshape == "flame": w = W * 2.25 * u ** 0.55 * (1 - u) ** 0.85
    elif wshape == "petal": w = W * np.sin(PI * np.clip(u, 0, 1) ** 0.72) ** 0.55 * (1 - 0.35 * smooth(0.80, 1.0, u))
    else: w = W * np.sin(PI * u ** 0.8)                                    # plain pointed leaf
    th = th0 - alpha * u if up else th0 + alpha * u
    ph = phi0 + sway * u ** 2
    r = np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1)          # (nu,1,3)
    S = np.stack([-np.sin(ph), np.cos(ph), 0 * ph], -1)
    x = v * w                                                                                  # (nu,nv) side offset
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

def crystal(name, pos, direction, L, r):
    bm = bmesh.new()
    g1 = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r * 0.72, radius2=r, depth=L)
    for vv in g1["verts"]: vv.co.z += L / 2
    tl = r * 1.9
    g2 = bmesh.ops.create_cone(bm, cap_ends=False, segments=6, radius1=r, radius2=0.0, depth=tl)
    for vv in g2["verts"]: vv.co.z += L + tl / 2
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices))
    o = add_obj(name, me); o.location = pos
    o.rotation_euler = Vector((0, 0, 1)).rotation_difference(Vector(direction).normalized()).to_euler()
    return o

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
    A, B, F, R = I["A_Color"], I["B_Color"], I["Factor_Float"], O["Result_Color"]
    for sock, val in ((A, a), (B, b), (F, fac)):
        if val is None: continue
        if hasattr(val, "links") or hasattr(val, "is_linked"): nt.links.new(val, sock)
        elif isinstance(val, (int, float)): sock.default_value = val
        else: sock.default_value = (*val, 1)
    return R

def attr(nt, name):
    n = nt.nodes.new("ShaderNodeAttribute"); n.attribute_name = name; return n.outputs["Fac"]

def ramp(nt, fac, stops):
    n = nt.nodes.new("ShaderNodeValToRGB"); el = n.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], (*stops[0][1], 1); el[1].position, el[1].color = stops[-1][0], (*stops[-1][1], 1)
    for pos, col in stops[1:-1]:
        e = el.new(pos); e.color = (*col, 1)
    nt.links.new(fac, n.inputs["Fac"]); return n.outputs["Color"]

def skin_mat(name, skin, ridge, valley=None, grad=None, rough=0.3, coat=0.85, sss=0.25, metallic=0.0, trans=0.0, ior=1.45,
             emit=None, emit_attr="emit", film=0.0, bump=0.06, ridge_emit=None):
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
        ecol = base if (col == "grad" and base is not None) else None
        if ecol is not None: nt.links.new(ecol, b.inputs["Emission Color"])
        else: setin(b, "Emission Color", (*col, 1))
        mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = strength
        nt.links.new(attr(nt, emit_attr if emit else "glow"), mul.inputs[0]); nt.links.new(mul.outputs[0], b.inputs["Emission Strength"])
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
if KIND == "bomb":            # Common: a black powder bomb that grew on a tree. Iron skin, warning-red swirls, brass collar, a fuse for a stalk.
    body, p = swirl_body("body", 15, 1.25, 13, melon_R, sq=0.95, dome_h=0.040, ridge_h=0.034)
    give(body, skin_mat("iron", (0.030, 0.032, 0.045), (0.62, 0.10, 0.05), valley=(0.008, 0.008, 0.012), rough=0.36, coat=0.55, sss=0.0, metallic=0.7, bump=0.10))
    zt = float(p[:, 2].max()) - 0.13
    bm = bmesh.new(); g = bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=0.38, radius2=0.32, depth=0.26)
    me = bpy.data.meshes.new("collar"); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices))
    for poly in me.polygons: poly.use_smooth = len(poly.vertices) == 4
    collar = add_obj("collar", me); collar.location = (0, 0, zt + 0.08)
    brass = flat_mat("brass", (0.86, 0.60, 0.22), rough=0.28, metallic=1.0, coat=0.2); give(collar, brass)
    for k, (rr, zz) in enumerate(((0.39, zt - 0.04), (0.33, zt + 0.21))):
        t = add_obj("lip%d" % k, torus("lip%d" % k, rr, 0.038)); t.location = (0, 0, zz); give(t, brass)
    fuse = stalk("fuse", zt + 0.28, thick=0.052, turns=2.3, r0=0.22, rise=0.50)
    give(fuse, flat_mat("rope", (0.72, 0.58, 0.36), rough=0.85, coat=0.0))
    bpy.context.view_layer.update()
    cx, cz, r0 = 0.02 * 7 + 0.22, zt + 0.28 - 0.10 + 0.50 * 0.82, 0.22
    a = PI + PI * 2.3; rr = r0 * 0.28; tip = Vector((cx + rr * math.cos(a), 0.10, cz - rr * math.sin(a)))
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.095); me = bpy.data.meshes.new("spark"); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices))
    sp = add_obj("spark", me); sp.location = tip; give(sp, flat_mat("spark", (1, 0.6, 0.1), emit=((1.0, 0.55, 0.10), 40.0)))
    point("sparkL", tip + Vector((0, -0.12, 0.02)), 34, (1.0, 0.55, 0.15))
    RIM = dict(L=(1.0, 0.45, 0.12), R=(0.30, 0.55, 1.0), expo=0.25)

elif KIND == "flower":        # Uncommon: a hanging bud. Two whorls of petals drape from the stalk over a swirled heart, tips flaring out.
    core, p = swirl_body("core", 16, 1.3, 21, melon_R, sq=1.02, dome_h=0.04, ridge_h=0.035, cuts=99)
    core.scale = (0.80, 0.80, 0.80)
    give(core, skin_mat("heart", (0.80, 0.06, 0.34), (1.0, 0.62, 0.78), rough=0.30, sss=0.4))
    petal = skin_mat("petal", (1, 1, 1), (1.0, 0.90, 0.95), grad=[(0.0, (0.72, 0.02, 0.30)), (0.45, (0.98, 0.18, 0.50)), (1.0, (1.0, 0.62, 0.80))], rough=0.34, coat=0.6, sss=0.55, bump=0.03)
    for k in range(5):
        give(leaf("po%d" % k, 0.86, math.radians(9), 2 * PI * k / 5 + 0.2, math.radians(112), 0.60, up=False, lift0=0.03, lift1=0.34, curl=3.2,
                  wshape="petal", uc=0.50, turns=1.3, spin=1 if k % 2 else -1, ridge_h=0.035, cup=-0.02, thick=0.045), petal)
        give(leaf("pi%d" % k, 0.82, math.radians(14), 2 * PI * (k + 0.5) / 5 + 0.2, math.radians(133), 0.50, up=False, lift0=0.0, lift1=0.20, curl=3.0,
                  wshape="petal", uc=0.62, turns=1.2, spin=-1 if k % 2 else 1, ridge_h=0.03, cup=-0.02, thick=0.04), petal)
    green = skin_mat("green", (0.16, 0.50, 0.12), (0.45, 0.80, 0.25), rough=0.4, sss=0.3)
    for k in range(5):
        give(leaf("sep%d" % k, 0.90, math.radians(3), 2 * PI * (k + 0.5) / 5, math.radians(34), 0.17, up=False, lift0=0.03, lift1=0.20, curl=1.6,
                  wshape="leaf", uc=0.5, turns=0.6, ridge_h=0.0, thick=0.03, nu=20, nv=10), green)
    st = stalk("stalk", 0.92, thick=0.07); give(st, flat_mat("stalk", (0.20, 0.50, 0.12), rough=0.4))
    RIM = dict(L=(1.0, 0.35, 0.75), R=(0.55, 0.70, 1.0), expo=0.0)

elif KIND == "ice":           # Rare: a frozen pear. Frost on its shoulders, crystals bursting out of it.
    pear = lambda d, z, lon, top: (0.80 + 0.26 * smooth(0.2, -0.75, z) - 0.06 * smooth(0.3, 1.0, z)) * melon_R(d, z, lon, top)
    def frost(d, z, lon, top, ridge, dome):
        nz = 0.5 + 0.5 * np.sin(lon * 7 + z * 9) * np.cos(lon * 3 - z * 5)
        return dict(grad=smooth(0.05, 0.75, z + 0.18 * nz))
    body, p = swirl_body("body", 24, 1.3, 11, pear, sq=1.12, dome_h=0.045, ridge_h=0.036, extra=frost)
    give(body, skin_mat("ice", (1, 1, 1), (0.93, 0.98, 1.0), grad=[(0.0, (0.05, 0.30, 0.85)), (0.55, (0.22, 0.62, 0.98)), (1.0, (0.88, 0.96, 1.0))],
                        rough=0.10, coat=1.0, sss=0.35, trans=0.25, ior=1.31, bump=0.04))
    glass = flat_mat("crystal", (0.72, 0.92, 1.0), rough=0.03, coat=1.0, trans=0.92, ior=1.31, emit=((0.25, 0.65, 1.0), 0.35))
    zt = float(p[:, 2].max())
    rng = np.random.default_rng(5); k = 0
    for (th, ph, n, spread, big) in ((0.10, 0.0, 9, 0.55, 1.0), (1.30, 0.9, 5, 0.45, 0.78), (1.70, 3.2, 5, 0.45, 0.72), (1.15, 4.9, 4, 0.45, 0.66)):
        base = sph(th, ph)
        for i in range(n):
            dirv = (base + Vector(rng.normal(0, spread, 3))).normalized()
            if dirv.dot(base) < 0.35: dirv = (dirv + base * 1.2).normalized()
            L = big * rng.uniform(0.40, 1.05); r = big * rng.uniform(0.085, 0.165)
            rad = 0.74 if th < 0.5 else 0.92
            pos = Vector((base.x * rad, base.y * rad, base.z * rad * 1.12)) + Vector(rng.normal(0, 0.06, 3))
            if th < 0.5: pos.z = zt - 0.30 + rng.uniform(-0.03, 0.05)
            give(crystal("c%d" % k, pos, dirv, L, r), glass); k += 1
    for i in range(9):                                                     # icicles under its widest part
        a = 2 * PI * i / 9 + rng.uniform(-0.2, 0.2); rr = rng.uniform(0.86, 0.98)
        give(crystal("ic%d" % i, Vector((rr * math.cos(a), rr * math.sin(a), rng.uniform(-0.50, -0.28))), Vector((0.10 * math.cos(a), 0.10 * math.sin(a), -1)), rng.uniform(0.18, 0.46), rng.uniform(0.045, 0.075)), glass)
    st = stalk("stalk", zt - 0.16, thick=0.06, rise=0.5); give(st, flat_mat("stalk", (0.80, 0.93, 1.0), rough=0.15, coat=1.0, sss=0.3))
    RIM = dict(L=(0.35, 0.75, 1.0), R=(0.75, 0.90, 1.0), expo=0.0)

elif KIND == "flame":         # Epic: a fruit made of flames. Overlapping flame tongues over a burning heart, a crown of fire.
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=0.74); me = bpy.data.meshes.new("heart"); bm.to_mesh(me); bm.free()
    for poly in me.polygons: poly.use_smooth = True
    set_attrs(me, len(me.vertices)); heart = add_obj("heart", me)
    give(heart, flat_mat("heart", (0.9, 0.12, 0.01), rough=0.5, emit=((1.0, 0.16, 0.01), 1.3)))
    fire = skin_mat("fire", (1, 1, 1), (1.0, 0.78, 0.16), grad=[(0.0, (0.26, 0.006, 0.0)), (0.40, (0.86, 0.09, 0.0)), (0.76, (1.0, 0.40, 0.02)), (1.0, (1.0, 0.80, 0.16))],
                    rough=0.30, coat=0.9, sss=0.30, emit=("grad", 1.15), bump=0.03)
    rng = np.random.default_rng(7); k = 0
    rows = ((168, 5, 60, 0.50, 0.17), (131, 7, 58, 0.47, 0.19), (98, 8, 55, 0.43, 0.21), (66, 7, 50, 0.38, 0.24), (37, 5, 30, 0.31, 0.62), (17, 3, 13, 0.24, 0.95))
    for ri, (thb, n, al, W, l1) in enumerate(rows):
        for i in range(n):
            ph = 2 * PI * (i + 0.5 * (ri % 2)) / n + 0.3 * ri
            sw = rng.choice([-1.0, 1.0]) * rng.uniform(0.10, 0.30) * (1.6 if ri >= 4 else 1.0)
            give(leaf("f%d" % k, 0.76, math.radians(thb), ph, math.radians(al * rng.uniform(0.92, 1.08)), W, up=True, lift0=0.02, lift1=l1 * rng.uniform(0.85, 1.15),
                      curl=2.4 if ri < 4 else 1.5, sway=sw, wshape="flame", uc=0.36, turns=1.25, spin=rng.choice([-1.0, 1.0]), ridge_h=0.032, thick=0.05), fire); k += 1
    st = stalk("stalk", 1.30, thick=0.05, turns=2.6, r0=0.17, rise=0.36); give(st, flat_mat("stalk", (1.0, 0.72, 0.12), rough=0.3, emit=((1.0, 0.62, 0.10), 3.0)))
    point("inner", Vector((0, 0, 0.9)), 10, (1.0, 0.45, 0.08))
    RIM = dict(L=(1.0, 0.22, 0.06), R=(1.0, 0.55, 0.20), expo=-0.35)

elif KIND == "darkness":      # Legendary: a cluster of heavy teardrops round a black heart. It drinks the light.
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=0.62); me = bpy.data.meshes.new("heart"); bm.to_mesh(me); bm.free()
    set_attrs(me, len(me.vertices)); heart = add_obj("heart", me); give(heart, flat_mat("void", (0.0, 0.0, 0.0), rough=0.9, coat=0.0))
    dark = skin_mat("dark", (0.016, 0.002, 0.045), (0.22, 0.05, 0.50), valley=(0.0, 0.0, 0.004), rough=0.14, coat=1.0, sss=0.0, bump=0.04, ridge_emit=((0.55, 0.15, 1.0), 0.30))
    n = 24; i = np.arange(n) + 0.5; phi = np.arccos(1 - 2 * i / n); th = PI * (1 + 5 ** 0.5) * i
    rng = np.random.default_rng(3)
    for k in range(n):
        c = Vector((math.cos(th[k]) * math.sin(phi[k]), math.sin(th[k]) * math.sin(phi[k]), math.cos(phi[k])))
        if c.z > 0.90: continue
        ax = (c + Vector((0, 0, -0.45))).normalized()
        def tear(d, z, lon, top): return 1 - 0.42 * smooth(0.0, 1.0, z) ** 1.4
        o, _ = swirl_body("b%d" % k, 2, 1.5, 100 + k, tear, sq=1.0, dome_h=0.03, ridge_h=0.075, cuts=44)
        s = rng.uniform(0.33, 0.39) * (0.9 + 0.2 * (1 - c.z) / 2)
        o.scale = (s, s, s * 1.28); o.location = c * 0.64 + ax * 0.05
        o.rotation_euler = Vector((0, 0, 1)).rotation_difference(ax).to_euler()
        give(o, dark)
    st = stalk("stalk", 0.86, thick=0.06, turns=3.6, r0=0.27, rise=0.62); give(st, flat_mat("stalk", (0.05, 0.01, 0.10), rough=0.25, coat=1.0))
    RIM = dict(L=(0.85, 0.20, 1.0), R=(0.40, 0.28, 1.0), expo=0.0, rimk=0.75, keyk=0.45)

elif KIND == "lightning":     # Mythical, Awakened: a star fruit whose five fins are lightning bolts, ringed by the Thunder God's drums.
    def star(d, z, lon, top):
        tri = np.abs(((z * 0.85 + 0.30) % 1.0) * 2 - 1) * 2 - 1
        l2 = lon + 0.30 * tri
        star.fin = np.abs(np.cos(2.5 * l2)) ** 2.6
        return 0.47 + 0.55 * star.fin * np.clip(np.sin(top), 0, 1) ** 0.8
    body, p = swirl_body("body", 22, 1.5, 5, star, sq=1.85, dome_h=0.012, ridge_h=0.022, cuts=179,
                         mask_fn=lambda d, z, lon, top: 1 - star.fin ** 2,
                         extra=lambda d, z, lon, top, ridge, dome: dict(grad=star.fin ** 1.8, emit=star.fin ** 14))
    body.location = (0, 0, 0.16)
    give(body, skin_mat("bolt", (1, 1, 1), (1.0, 0.97, 0.70), grad=[(0.0, (0.50, 0.08, 0.0)), (0.35, (1.0, 0.36, 0.0)), (0.80, (1.0, 0.66, 0.01)), (1.0, (1.0, 0.88, 0.25))],
                        rough=0.24, coat=1.0, sss=0.08, emit=((1.0, 0.95, 0.60), 4.0), bump=0.03))
    cu = bpy.data.curves.new("bolt", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.055; cu.bevel_resolution = 3; cu.use_fill_caps = True
    sp = cu.splines.new("POLY"); zz = [(0, 0, 0.98), (0.11, 0, 1.22), (-0.07, 0.02, 1.30), (0.15, 0.02, 1.54), (0.02, 0.04, 1.59), (0.22, 0.04, 1.84)]
    sp.points.add(len(zz) - 1)
    for q, c in zip(sp.points, zz): q.co = (*c, 1.0)
    sp.points[-1].radius = 0.15
    bolt = add_obj("boltstalk", cu); give(bolt, flat_mat("boltm", (1, 0.95, 0.6), emit=((1.0, 0.92, 0.55), 6.0)))
    gold = flat_mat("gold", (1.0, 0.72, 0.22), rough=0.22, metallic=1.0)
    ring = bpy.data.objects.new("ring", None); scene.collection.objects.link(ring); ring.parent = root
    ring.location = (0, 0, 0.30); ring.rotation_euler = (math.radians(16), math.radians(-8), 0)
    t = add_obj("halo", torus("halo", 1.36, 0.022, 96, 10), parent=False); t.parent = ring; give(t, gold)
    face = flat_mat("drumface", (0.75, 0.90, 1.0), rough=0.3, emit=((0.55, 0.85, 1.0), 3.0))
    drumb = flat_mat("drumbody", (0.05, 0.07, 0.16), rough=0.3, metallic=0.4)
    for k in range(4):
        a = 2 * PI * k / 4 + 0.6; c = Vector((1.36 * math.cos(a), 1.36 * math.sin(a), 0)); outv = Vector((math.cos(a), math.sin(a), 0))
        rot = Vector((0, 0, 1)).rotation_difference(outv).to_euler()
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=36, radius1=0.21, radius2=0.21, depth=0.11); me = bpy.data.meshes.new("drum"); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices))
        dr = add_obj("drum%d" % k, me, parent=False); dr.parent = ring; dr.location = c; dr.rotation_euler = rot; give(dr, drumb)
        for s in (1, -1):
            bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=36, radius=0.175); me = bpy.data.meshes.new("face"); bm.to_mesh(me); bm.free(); set_attrs(me, len(me.vertices))
            fc = add_obj("face%d%d" % (k, s), me, parent=False); fc.parent = ring; fc.location = c + outv * (0.058 * s); fc.rotation_euler = rot; give(fc, face)
            rm = add_obj("rim%d%d" % (k, s), torus("rim", 0.20, 0.026, 40, 10), parent=False); rm.parent = ring; rm.location = c + outv * (0.05 * s); rm.rotation_euler = rot; give(rm, gold)
    RIM = dict(L=(0.40, 0.65, 1.0), R=(1.0, 0.80, 0.30), expo=-0.45, keyk=0.8)

elif KIND == "sungod":        # Secret: the round swirled fruit everyone knows, risen white and gold, wearing the cloud of the Sun God.
    body, p = swirl_body("body", 34, 1.9, 2, melon_R, sq=0.95, dome_h=0.060, ridge_h=0.048, cuts=179,
                         extra=lambda d, z, lon, top, ridge, dome: dict(grad=smooth(-0.9, 0.55, z)))
    give(body, skin_mat("pearl", (1, 1, 1), (1.0, 0.70, 0.16), grad=[(0.0, (0.30, 0.07, 0.72)), (0.50, (0.80, 0.68, 0.98)), (1.0, (0.98, 0.97, 1.0))],
                        rough=0.16, coat=1.0, sss=0.3, film=380.0, bump=0.03, ridge_emit=((1.0, 0.66, 0.15), 0.9)))
    zt = float(p[:, 2].max()) - 0.19
    st = stalk("stalk", zt, thick=0.078); give(st, flat_mat("stalk", (1.0, 0.74, 0.22), rough=0.25, metallic=0.6, emit=((1.0, 0.6, 0.12), 0.5)))
    mb = bpy.data.metaballs.new("cloud"); mb.resolution = 0.05; mb.render_resolution = 0.045; mb.threshold = 0.6
    rng = np.random.default_rng(8)
    for k in range(30):
        a = 2 * PI * k / 30 + rng.normal(0, 0.05); rr = 0.98 + rng.normal(0, 0.05)
        e = mb.elements.new(); e.co = (rr * math.cos(a), rr * math.sin(a), 0.47 + 0.07 * math.sin(a * 3) + rng.normal(0, 0.04)); e.radius = rng.uniform(0.25, 0.37)
    for k in range(7):                                                      # tufts streaming up behind the stalk, like white fire
        a = 2 * PI * k / 7 + 0.4
        for j in range(4):
            e = mb.elements.new(); rr = 0.34 - 0.06 * j; e.co = (rr * math.cos(a + 0.25 * j), rr * math.sin(a + 0.25 * j), zt + 0.05 + 0.16 * j); e.radius = 0.30 - 0.05 * j
    cloud = add_obj("cloud", mb); give(cloud, flat_mat("cloudm", (1.0, 1.0, 1.0), rough=0.6, coat=0.0, sss=1.0, emit=((1.0, 0.97, 0.92), 0.55)))
    RIM = dict(L=(1.0, 0.55, 0.95), R=(1.0, 0.86, 0.45), expo=-0.28)

elif KIND == "blank":         # an ordinary fruit, before a power takes it
    body, p = swirl_body("body", 30, 1.55, 4, melon_R, sq=0.93, dome_h=0.0, ridge_h=0.0, cuts=99)
    give(body, skin_mat("plain", (0.78, 0.80, 0.62), (0.78, 0.80, 0.62), valley=(0.78, 0.80, 0.62), rough=0.42, coat=0.35, sss=0.5, bump=0.12))
    zt = float(p[:, 2].max()) - 0.19
    st = stalk("stalk", zt, thick=0.06, turns=0.9, r0=0.30); give(st, flat_mat("stalk", (0.36, 0.26, 0.12), rough=0.6))
    lf = leaf("leaf", 0.0, 0.0, 0.0, 0.0, 0.0, nu=2, nv=2) if False else None
    RIM = dict(L=(0.55, 0.60, 1.0), R=(0.45, 0.65, 1.0), expo=0.0)

# ------------------------------------------------------------------ light, camera, render
def area(name, pos, power, color, size):
    L = bpy.data.lights.new(name, "AREA"); L.energy = power; L.color = color; L.size = size
    o = bpy.data.objects.new(name, L); scene.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector((0, 0, 0.3)) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
area("key", (-2.6, -4.2, 4.2), 430 * RIM.get("keyk", 1.0), (1.0, 0.96, 0.90), 3.0)
area("top", (0.6, -0.8, 5.5), 180, (1.0, 1.0, 1.0), 4.0)
area("rimL", (-4.2, 3.6, 1.2), 760 * RIM.get("rimk", 1.0), RIM["L"], 2.2)
area("rimR", (4.2, 3.4, 2.2), 660 * RIM.get("rimk", 1.0), RIM["R"], 2.2)
area("fill", (2.5, -5.0, -0.5), 55, (0.60, 0.65, 1.0), 4.0)
world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
bg = [x for x in world.node_tree.nodes if x.type == "BACKGROUND"][0]; bg.inputs[0].default_value = (0.05, 0.05, 0.10, 1); bg.inputs[1].default_value = 0.5

cd = bpy.data.cameras.new("cam"); cd.type = "ORTHO"; cd.ortho_scale = 3.7
cam = bpy.data.objects.new("cam", cd); scene.collection.objects.link(cam); scene.camera = cam
look = Vector((0.04, 0, 0.42)); e = math.radians(9)
cam.location = look + Vector((0, -10 * math.cos(e), 10 * math.sin(e))); cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.render.engine = "CYCLES"; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True; scene.cycles.adaptive_threshold = 0.04; scene.cycles.adaptive_min_samples = 8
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

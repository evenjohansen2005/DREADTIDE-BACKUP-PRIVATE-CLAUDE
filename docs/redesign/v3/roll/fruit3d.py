# Parametric Devil Fruit: a body covered in raised spiral swirls, a curly stalk, studio light with coloured rims.
# usage: blender.exe -b --python fruit3d.py -- <ABS outdir> <kind> <pass: beauty|glow> <frames: 1 or N turntable> [res] [samples]
#   beauty = the lit fruit.  glow = only the light of the swirls (white on black, bounced on the skin) for tinting by rarity.
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT, KIND, PASS = argv[0], argv[1], argv[2]
FRAMES = int(argv[3]) if len(argv) > 3 else 1
RES = int(argv[4]) if len(argv) > 4 else 512
SAMPLES = int(argv[5]) if len(argv) > 5 else 64

KINDS = {
    # shape, cells, spiral turns, skin, swirl colour, roughness, stalk, leaf, seed
    "mystery":   dict(shape="melon",   n=30, turns=1.55, skin=(0.030, 0.026, 0.060), ridge=(0.070, 0.060, 0.130), rough=0.30, stalk=(0.045, 0.035, 0.07), leaf=None, seed=4),
    "flame":     dict(shape="pumpkin", n=26, turns=1.4,  skin=(0.95, 0.20, 0.02),   ridge=(1.00, 0.62, 0.08),   rough=0.34, stalk=(0.30, 0.42, 0.10), leaf=(0.20, 0.55, 0.12), seed=7),
    "ice":       dict(shape="melon",   n=28, turns=1.3,  skin=(0.20, 0.55, 0.95),   ridge=(0.82, 0.95, 1.00),   rough=0.18, stalk=(0.55, 0.75, 0.90), leaf=(0.65, 0.88, 1.0), seed=11),
    "lightning": dict(shape="pear",    n=30, turns=1.7,  skin=(0.98, 0.72, 0.04),   ridge=(1.00, 0.97, 0.60),   rough=0.26, stalk=(0.25, 0.30, 0.55), leaf=(0.30, 0.45, 0.95), seed=5),
    "magma":     dict(shape="pumpkin", n=24, turns=1.3,  skin=(0.10, 0.02, 0.015),  ridge=(1.00, 0.30, 0.02),   rough=0.45, stalk=(0.12, 0.05, 0.04), leaf=None, seed=9, emit=(1.0, 0.22, 0.02, 3.0)),
    "flameawk":  dict(shape="pumpkin", n=26, turns=1.4,  skin=(0.42, 0.015, 0.01),  ridge=(1.00, 0.80, 0.30),   rough=0.30, stalk=(0.95, 0.60, 0.15), leaf=(1.0, 0.75, 0.25), seed=7, emit=(1.0, 0.70, 0.22, 3.5)),
    "sungod":    dict(shape="melon",   n=32, turns=1.9,  skin=(0.94, 0.90, 0.98),   ridge=(0.62, 0.34, 0.95),   rough=0.22, stalk=(0.55, 0.35, 0.85), leaf=(0.70, 0.50, 1.0), seed=2),
    "bomb":      dict(shape="melon",   n=22, turns=1.2,  skin=(0.16, 0.17, 0.20),   ridge=(0.42, 0.44, 0.50),   rough=0.40, stalk=(0.45, 0.30, 0.14), leaf=None, seed=13),
    "blank":     dict(shape="melon",   n=30, turns=1.55, skin=(0.80, 0.82, 0.60), ridge=(0.80, 0.82, 0.60), rough=0.42, stalk=(0.36, 0.26, 0.12), leaf=(0.22, 0.50, 0.14), seed=4, flat=True),
    "bubble":    dict(shape="apple",   n=26, turns=1.3,  skin=(0.30, 0.85, 0.80),   ridge=(0.80, 1.00, 0.95),   rough=0.16, stalk=(0.30, 0.50, 0.25), leaf=(0.30, 0.72, 0.30), seed=17),
}
K = KINDS[KIND]
rng = np.random.default_rng(K["seed"])

def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- the body
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.0)
bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=179, use_grid_fill=True)
me = bpy.data.meshes.new("fruit"); bm.to_mesh(me); bm.free()
nv = len(me.vertices); co = np.empty(nv * 3, dtype=np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
d = co / np.linalg.norm(co, axis=1, keepdims=True)

# swirl centres: a jittered Fibonacci lattice
n = K["n"]; i = np.arange(n) + 0.5
phi = np.arccos(1 - 2 * i / n); th = math.pi * (1 + 5 ** 0.5) * i
C = np.stack([np.cos(th) * np.sin(phi), np.sin(th) * np.sin(phi), np.cos(phi)], 1) + rng.normal(0, 0.07, (n, 3))
C /= np.linalg.norm(C, axis=1, keepdims=True)
spin = rng.choice([-1.0, 1.0], n); off = rng.uniform(0, 1, n)

dots = np.clip(d @ C.T, -1, 1)                      # (verts, cells)
order = np.argsort(-dots, axis=1)[:, :2]
a1 = np.arccos(np.take_along_axis(dots, order[:, :1], 1))[:, 0]
a2 = np.arccos(np.take_along_axis(dots, order[:, 1:2], 1))[:, 0]
cell = order[:, 0]; c = C[cell]
rho = a1 / (0.5 * (a1 + a2) + 1e-6)                 # 0 at the centre of a swirl, 1 on the border between two
up = np.where(np.abs(c[:, 2:3]) > 0.92, np.array([[1.0, 0, 0]]), np.array([[0, 0, 1.0]]))
T = np.cross(up, c); T /= np.linalg.norm(T, axis=1, keepdims=True); B = np.cross(c, T)
theta = np.arctan2((d * B).sum(1), (d * T).sum(1))
phase = spin[cell] * theta / (2 * math.pi) + K["turns"] * rho ** 0.85 + off[cell]
ridge = smooth(0.50, 0.93, 0.5 + 0.5 * np.cos(2 * math.pi * phase))
env = smooth(1.0, 0.70, rho) * smooth(0.02, 0.10, rho) + smooth(0.11, 0.05, rho)   # fade at the border, a bead in the middle
ridge = np.clip(ridge * smooth(1.0, 0.70, rho) + smooth(0.11, 0.05, rho), 0, 1)
dome = np.sqrt(np.clip(1 - rho ** 2.4, 0, 1))
h = 0.050 * dome + 0.040 * ridge
if K.get("flat"): h = h * 0.0; dome = dome * 0 + 1.0; ridge = ridge * 0

# the body's outline
z = d[:, 2]; lon = np.arctan2(d[:, 1], d[:, 0]); top = np.arccos(np.clip(z, -1, 1))
shape = K["shape"]
if shape == "melon":
    R = np.ones(nv); sq = 0.93
elif shape == "pumpkin":
    R = 1 + 0.085 * np.abs(np.cos(lon * 4)) ** 0.7 * np.clip(np.sin(top), 0, 1) ** 1.5; sq = 0.86
elif shape == "pear":
    R = 0.80 + 0.26 * smooth(0.2, -0.75, z) - 0.06 * smooth(0.3, 1.0, z); sq = 1.12
else:  # apple
    R = 0.94 + 0.10 * smooth(-0.6, 0.5, z) - 0.10 * smooth(-0.55, -1.0, z); sq = 0.95
R = R * (1 - 0.20 * np.exp(-(top / 0.30) ** 2)) * (1 - 0.07 * np.exp(-((math.pi - top) / 0.28) ** 2))
p = d * (R * (1 + h))[:, None]; p[:, 2] *= sq
me.vertices.foreach_set("co", p.astype(np.float32).ravel()); me.update()
for poly in me.polygons: poly.use_smooth = True
for name, val in (("glow", ridge), ("tone", np.clip(dome, 0, 1))):
    ca = me.color_attributes.new(name, "FLOAT_COLOR", "POINT")
    ca.data.foreach_set("color", np.stack([val, val, val, np.ones(nv)], 1).astype(np.float32).ravel())
fruit = bpy.data.objects.new("fruit", me); scene.collection.objects.link(fruit)
ztop = float(p[:, 2].max()) - 0.20 * sq

# ---------------------------------------------------------------- the curly stalk
cu = bpy.data.curves.new("stalk", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.075; cu.bevel_resolution = 6; cu.use_fill_caps = True
sp = cu.splines.new("NURBS"); pts = []
for k in range(8): pts.append((0.02 * k, 0.0, ztop - 0.10 + 0.07 * k, 1.0))
cx, cz, r0 = 0.14 + 0.24, ztop + 0.46, 0.24
for k in range(1, 40):
    a = math.pi + k / 39 * math.pi * 3.1; r = r0 * (1 - 0.72 * k / 39)
    pts.append((cx + r * math.cos(a), 0.10 * k / 39, cz - r * math.sin(a) * 1.0 + 0.0, 1.0 - 0.55 * k / 39))
sp.points.add(len(pts) - 1)
for q, (x, y, zz, rad) in zip(sp.points, pts): q.co = (x, y, zz, 1.0); q.radius = rad
sp.use_endpoint_u = True; sp.order_u = 4
stalk = bpy.data.objects.new("stalk", cu); scene.collection.objects.link(stalk)

# ---------------------------------------------------------------- a leaf
leaf = None
if K["leaf"]:
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=24, y_segments=12, size=0.5)
    for v in bm.verts:
        u, w = v.co.x + 0.5, v.co.y * 2
        width = math.sin(math.pi * min(1, max(0, u)) ** 0.8) * 0.26
        v.co = Vector((u * 0.72, w * width, 0.10 * math.sin(u * 2.6) - 0.10 * (w * w) * width * 3))
    lm = bpy.data.meshes.new("leaf"); bm.to_mesh(lm); bm.free()
    for poly in lm.polygons: poly.use_smooth = True
    leaf = bpy.data.objects.new("leaf", lm); scene.collection.objects.link(leaf)
    leaf.location = (-0.03, 0.0, ztop + 0.10); leaf.rotation_euler = (math.radians(18), math.radians(-28), math.radians(168))
    so = leaf.modifiers.new("s", "SOLIDIFY"); so.thickness = 0.03

root = bpy.data.objects.new("root", None); scene.collection.objects.link(root)
for o in (fruit, stalk, leaf):
    if o: o.parent = root

# ---------------------------------------------------------------- materials
def principled(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree, [x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"][0]
def setin(b, key, val):
    if key in b.inputs: b.inputs[key].default_value = val

if PASS == "beauty":
    m, nt, b = principled("skin")
    g = nt.nodes.new("ShaderNodeAttribute"); g.attribute_name = "glow"
    t = nt.nodes.new("ShaderNodeAttribute"); t.attribute_name = "tone"
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    dark = tuple(v * 0.45 for v in K["skin"])
    mix2 = nt.nodes.new("ShaderNodeMix"); mix2.data_type = "RGBA"          # darker in the valleys between swirls
    mix2.inputs["A"].default_value = (*dark, 1); mix2.inputs["B"].default_value = (*K["skin"], 1)
    nt.links.new(t.outputs["Fac"], mix2.inputs["Factor"])
    mix.inputs["B"].default_value = (*K["ridge"], 1)
    nt.links.new(mix2.outputs["Result"], mix.inputs["A"]); nt.links.new(g.outputs["Fac"], mix.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], b.inputs["Base Color"])
    setin(b, "Roughness", K["rough"]); setin(b, "Coat Weight", 0.85); setin(b, "Coat Roughness", 0.08)
    setin(b, "Subsurface Weight", 0.25 if KIND != "mystery" else 0.0); setin(b, "Subsurface Radius", (0.3, 0.15, 0.1)); setin(b, "Subsurface Scale", 0.25)
    setin(b, "Sheen Weight", 0.3)
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 60.0; nz.inputs["Detail"].default_value = 3.0
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.06
    nt.links.new(nz.outputs[0], bump.inputs["Height"]); nt.links.new(bump.outputs[0], b.inputs["Normal"])
    if K.get("emit"):                                                      # the swirls burn by themselves
        em = nt.nodes.new("ShaderNodeMix"); em.data_type = "RGBA"; em.inputs["A"].default_value = (0, 0, 0, 1); em.inputs["B"].default_value = (*K["emit"][:3], 1)
        nt.links.new(g.outputs["Fac"], em.inputs["Factor"]); nt.links.new(em.outputs["Result"], b.inputs["Emission Color"]); setin(b, "Emission Strength", K["emit"][3])
    fruit.data.materials.append(m)
    sm, snt, sb = principled("stalk"); setin(sb, "Base Color", (*K["stalk"], 1)); setin(sb, "Roughness", 0.4); setin(sb, "Coat Weight", 0.5)
    stalk.data.materials.append(sm)
    if leaf:
        lm_, lnt, lb = principled("leaf"); setin(lb, "Base Color", (*K["leaf"], 1)); setin(lb, "Roughness", 0.35); setin(lb, "Subsurface Weight", 0.4); setin(lb, "Coat Weight", 0.4)
        leaf.data.materials.append(lm_)
    def area(name, pos, power, color, size):
        L = bpy.data.lights.new(name, "AREA"); L.energy = power; L.color = color; L.size = size
        o = bpy.data.objects.new(name, L); scene.collection.objects.link(o); o.location = pos
        o.rotation_euler = (Vector((0, 0, 0.3)) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    area("key", (-2.6, -4.2, 4.2), 900, (1.0, 0.96, 0.90), 3.0)
    area("top", (0.6, -0.8, 5.5), 380, (1.0, 1.0, 1.0), 4.0)
    area("rimL", (-4.2, 3.6, 1.2), 1500, (0.72, 0.30, 1.0), 2.2)
    area("rimR", (4.2, 3.4, 2.2), 1300, (0.25, 0.62, 1.0), 2.2)
    area("fill", (2.5, -5.0, -0.5), 90, (0.55, 0.60, 1.0), 4.0)
    world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
    bg = [x for x in world.node_tree.nodes if x.type == "BACKGROUND"][0]; bg.inputs[0].default_value = (0.03, 0.03, 0.07, 1); bg.inputs[1].default_value = 0.6
else:
    m, nt, b = principled("glow")
    g = nt.nodes.new("ShaderNodeAttribute"); g.attribute_name = "glow"
    setin(b, "Base Color", (0.30, 0.30, 0.30, 1)); setin(b, "Roughness", 0.5)
    setin(b, "Emission Color", (1, 1, 1, 1))
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 5.0
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 9.0
    nt.links.new(g.outputs["Fac"], pw.inputs[0]); nt.links.new(pw.outputs[0], mul.inputs[0]); nt.links.new(mul.outputs[0], b.inputs["Emission Strength"])
    fruit.data.materials.append(m)
    sm, snt, sb = principled("stalkdark"); setin(sb, "Base Color", (0.4, 0.4, 0.4, 1)); stalk.data.materials.append(sm)
    if leaf: leaf.data.materials.append(sm)
    world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
    bg = [x for x in world.node_tree.nodes if x.type == "BACKGROUND"][0]; bg.inputs[0].default_value = (0, 0, 0, 1); bg.inputs[1].default_value = 0.0

# ---------------------------------------------------------------- camera and render
cd = bpy.data.cameras.new("cam"); cd.type = "ORTHO"; cd.ortho_scale = 3.5
cam = bpy.data.objects.new("cam", cd); scene.collection.objects.link(cam); scene.camera = cam
look = Vector((0.06, 0, 0.42)); e = math.radians(9)
cam.location = look + Vector((0, -10 * math.cos(e), 10 * math.sin(e))); cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.render.engine = "CYCLES"; scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.render.film_transparent = True; scene.render.image_settings.file_format = "PNG"; scene.render.image_settings.color_mode = "RGBA"
scene.render.resolution_x = scene.render.resolution_y = RES
for vt in (("AgX", "Standard") if PASS == "beauty" else ("Standard",)):
    try: scene.view_settings.view_transform = vt; break
    except Exception: pass
if PASS == "beauty":
    for lk in ("AgX - Punchy", "Punchy"):
        try: scene.view_settings.look = lk; break
        except Exception: pass
if PASS == "beauty" and KIND != "mystery": scene.view_settings.exposure = -1.15
bpy.context.view_layer.update(); print("stalk at", [round(v, 2) for v in stalk.matrix_world.translation], "ztop", round(ztop, 2), "leaf", bool(leaf))
os.makedirs(OUT, exist_ok=True)
for f in range(FRAMES):
    root.rotation_euler = (0, 0, 2 * math.pi * f / FRAMES + math.radians(-20))
    scene.render.filepath = os.path.join(OUT, "%s_%s_%02d.png" % (KIND, PASS, f))
    bpy.ops.render.render(write_still=True)
print("done", KIND, PASS, FRAMES)

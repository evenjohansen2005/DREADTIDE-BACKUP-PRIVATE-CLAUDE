# Renders a breakable training object: built from solid parts, cut into real shards (Voronoi cells), lit like the
# moonlit dojo painting, with a glowing core so light leaks out of the cracks as they open.
# usage: blender.exe -b --python break3d.py -- <outdir> <kind> [frames: all | comma list like s0,s4,b05]
# Output: <kind>_s0..s5.png  six damage stages, tight framing (ortho scale TIGHT)
#         <kind>_b00..b11.png the shatter, wide framing (ortho scale TIGHT * WIDE)
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, noise

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "."
KIND = argv[1] if len(argv) > 1 else "boulder"
ONLY = argv[2].split(",") if len(argv) > 2 and argv[2] != "all" else None
TEST = len(argv) > 3 and argv[3] == "test"
MASK = len(argv) > 4 and argv[4] == "mask"   # only the glow, white on nothing; everything else is a holdout
TIGHT, WIDE, RES_S, RES_B, STAGES, BOOM = 3.0, 2.5, (300 if TEST else 448), (500 if TEST else 640), 6, 12

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mat(name, color, rough=0.8, emit=None, strength=0.0, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = [n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"][0]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = strength
    return m

INNER = mat("inner", (0.07, 0.075, 0.10), 0.9, (1.0, 0.36, 0.04), 3.2)
CORE = mat("core", (1, 0.8, 0.3), 0.5, (0.72, 0.45, 1.0) if KIND in ("plate", "shield", "vault", "seastone", "diamond") else (1.0, 0.55, 0.12), 14.0)
INNER_BSDF = [n for n in INNER.node_tree.nodes if n.type == "BSDF_PRINCIPLED"][0]
RED = KIND in ("plate", "shield", "vault", "seastone", "diamond"); VEIN = []
def _hot():
    nt = INNER.node_tree; tc = nt.nodes.new("ShaderNodeTexCoord"); ln = nt.nodes.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"
    ramp = nt.nodes.new("ShaderNodeValToRGB"); e = ramp.color_ramp.elements
    e[0].position = 0.12; e[0].color = (0.86, 0.60, 1.0, 1) if RED else (1.0, 0.62, 0.18, 1); e[1].position = 0.95; e[1].color = (0.10, 0.0, 0.28, 1) if RED else (0.22, 0.03, 0.0, 1); mid = e.new(0.5); mid.color = (0.50, 0.12, 1.0, 1) if RED else (1.0, 0.24, 0.02, 1)
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.6; nz.inputs["Detail"].default_value = 8.0; nz.inputs["Roughness"].default_value = 0.7
    veins = nt.nodes.new("ShaderNodeValToRGB"); ve = veins.color_ramp.elements; ve[0].position = 0.44; ve[0].color = (0.02, 0.02, 0.02, 1); ve[1].position = 0.62; ve[1].color = (1, 1, 1, 1)
    mul = nt.nodes.new("ShaderNodeMixRGB"); mul.blend_type = "MULTIPLY"; mul.inputs[0].default_value = 1.0; VEIN.append(mul)
    nt.links.new(tc.outputs["Object"], ln.inputs[0]); nt.links.new(ln.outputs["Value"], ramp.inputs[0]); nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nt.links.new(ramp.outputs[0], mul.inputs[1]); nt.links.new(nz.outputs[0], veins.inputs[0]); nt.links.new(veins.outputs[0], mul.inputs[2]); nt.links.new(mul.outputs[0], INNER_BSDF.inputs["Emission Color"])
_hot()

def stone(name, dark, light, scale=3.2, metal=0.0, rough=0.92, snow=None):
    """Procedural stone in WORLD-at-rest space (shards keep their mesh where it was cut, so the grain runs across cracks)."""
    m = mat(name, light, rough, None, 0.0, metal); nt = m.node_tree; b = [n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"][0]
    tc = nt.nodes.new("ShaderNodeTexCoord"); nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 9.0; nz.inputs["Roughness"].default_value = 0.62
    ramp = nt.nodes.new("ShaderNodeValToRGB"); e = ramp.color_ramp.elements; e[0].position = 0.34; e[0].color = (*dark, 1); e[1].position = 0.72; e[1].color = (*light, 1)
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"]); nt.links.new(nz.outputs[0], ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs["Base Color"])
    nt.links.new(nz.outputs[0], bump.inputs["Height"]); nt.links.new(bump.outputs[0], b.inputs["Normal"])
    if snow is not None:
        sep = nt.nodes.new("ShaderNodeSeparateXYZ"); sr = nt.nodes.new("ShaderNodeValToRGB"); se = sr.color_ramp.elements; se[0].position = snow - 0.06; se[0].color = (0, 0, 0, 1); se[1].position = snow + 0.1; se[1].color = (1, 1, 1, 1)
        add = nt.nodes.new("ShaderNodeMath"); add.operation = "MULTIPLY_ADD"; add.inputs[1].default_value = 0.35; mixs = nt.nodes.new("ShaderNodeMixRGB"); mixs.inputs[2].default_value = (0.86, 0.90, 0.98, 1)
        nt.links.new(tc.outputs["Object"], sep.inputs[0]); nt.links.new(nz.outputs[0], add.inputs[0]); nt.links.new(sep.outputs["Z"], add.inputs[2]); nt.links.new(add.outputs[0], sr.inputs[0])
        nt.links.new(sr.outputs[0], mixs.inputs[0]); nt.links.new(ramp.outputs[0], mixs.inputs[1]); nt.links.new(mixs.outputs[0], b.inputs["Base Color"])
    return m

# ---------------------------------------------------------------- the objects, as solid parts
def ico(radius=1.0, sub=2):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=radius); return bm
def box(sx, sy, sz, at=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * sx + at[0], v.co.y * sy + at[1], v.co.z * sz + at[2]))
    return bm
def cyl(r, depth, at=(0, 0, 0), axis="Z", seg=20, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=depth)
    rot = {"Z": Matrix.Identity(4), "X": Matrix.Rotation(math.pi / 2, 4, "Y"), "Y": Matrix.Rotation(math.pi / 2, 4, "X")}[axis]
    for v in bm.verts: v.co = (rot @ v.co) + Vector(at)
    return bm

def from_op(op, **kw):
    op(**kw); ob = bpy.context.object; bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.transform(bm, matrix=ob.matrix_world, verts=bm.verts[:])
    bpy.data.objects.remove(ob, do_unlink=True); return bm
def torus(R, r, at=(0, 0, 0), axis="Y", seg=28, rseg=10):
    rot = {"Z": (0, 0, 0), "Y": (math.pi / 2, 0, 0), "X": (0, math.pi / 2, 0)}[axis]
    return from_op(bpy.ops.mesh.primitive_torus_add, major_radius=R, minor_radius=r, major_segments=seg, minor_segments=rseg, location=at, rotation=rot)
def ball(r, at=(0, 0, 0), sub=2, squash=(1, 1, 1)):
    bm = ico(r, sub)
    for v in bm.verts: v.co = Vector((v.co.x * squash[0] + at[0], v.co.y * squash[1] + at[1], v.co.z * squash[2] + at[2]))
    return bm
def xf(bm, M): bmesh.ops.transform(bm, matrix=M, verts=bm.verts[:]); return bm
def cut(bm, co, no):
    """keep the side the normal points away from, and cap the cut"""
    res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=co, plane_no=no, clear_outer=True, clear_inner=False)
    edges = [e for e in res["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    if edges: bmesh.ops.holes_fill(bm, edges=edges, sides=0)
    return bm
YAW = lambda deg: Matrix.Rotation(math.radians(deg), 4, "Z")
TILT = lambda deg: Matrix.Rotation(math.radians(deg), 4, "Y")

def parts_for(kind):
    """-> list of (bmesh, material, shard count)"""
    iron = lambda n="iron": stone(n, (0.07, 0.085, 0.13), (0.27, 0.31, 0.40), 5.0, 0.85, 0.42)
    steel = lambda n="steel": stone(n, (0.30, 0.33, 0.40), (0.62, 0.66, 0.74), 6.0, 0.95, 0.32)
    brass = lambda n="brass": stone(n, (0.45, 0.28, 0.08), (0.85, 0.62, 0.22), 6.0, 0.9, 0.35)
    wood = lambda n="wood": stone(n, (0.17, 0.09, 0.04), (0.42, 0.26, 0.13), 2.2, 0.0, 0.8)
    def rings(bm, axis, lo, hi, n):
        for i in range(1, n):
            co = Vector((0, 0, 0)); co[axis] = lo + (hi - lo) * i / n; no = Vector((0, 0, 0)); no[axis] = 1
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=co, plane_no=no)
        return bm
    def chip(bm, amount, scale, seed=0.0):
        for v in bm.verts:
            d = v.co.normalized() if v.co.length > 1e-5 else Vector((0, 0, 1)); v.co += d * noise.noise(v.co * scale + Vector((seed, seed * 0.7, seed * 1.3))) * amount
        return bm
    if kind == "relic":
        orb = ico(1.0, 3); rnd = random.Random(5)
        for v in orb.verts: v.co *= 1.0 + 0.02 * noise.noise(v.co * 3.0) + rnd.uniform(-0.008, 0.008)
        m = stone("relic", (0.05, 0.07, 0.14), (0.26, 0.31, 0.46), 4.0, 0.15, 0.6); b = brass()
        parts = [(orb, m, 44), (xf(torus(1.02, 0.06, (0, 0, 0), "Z", 40, 8), TILT(18)), b, 9), (xf(torus(1.02, 0.045, (0, 0, 0), "Z", 40, 8), TILT(-52) @ YAW(40)), b, 9),
                 (ball(0.16, (0, 0, 1.0), 1, (1, 1, 0.6)), b, 1), (ball(0.16, (0, 0, -1.0), 1, (1, 1, 0.6)), b, 1)]
        return [(xf(bm, YAW(20) @ TILT(-8)), mat_, n) for bm, mat_, n in parts]
    if kind == "post":
        # a wooden training post: the first thing anyone learns to hit
        w = wood(); rope = stone("rope", (0.46, 0.27, 0.07), (0.98, 0.70, 0.30), 16.0, 0.0, 0.95); m = iron()
        log = chip(rings(cyl(0.40, 2.0, (0, 0, 0.1), "Z", 14, 0.35), 2, -0.9, 1.1, 9), 0.035, 2.4)
        parts = [(log, w, 22), (cyl(0.455, 0.56, (0, 0, 0.42), "Z", 16), rope, 7), (cyl(0.43, 0.09, (0, 0, 1.0), "Z", 14), m, 2), (cyl(0.46, 0.1, (0, 0, -0.55), "Z", 14), m, 2),
                 (box(1.5, 0.24, 0.2, (0, 0, -0.95)), w, 4), (box(0.24, 1.2, 0.2, (0, 0, -0.95)), w, 3),
                 (cyl(0.07, 0.8, (0.52, -0.08, 0.02), "X", 10), w, 2), (cyl(0.07, 0.74, (-0.5, -0.08, 0.86), "X", 10), w, 2)]
        return [(xf(bm, YAW(18)), mat_, n) for bm, mat_, n in parts]
    if kind == "pillar":
        # a standing stone, like the ones that frame the ground
        st = stone("pillar", (0.17, 0.20, 0.28), (0.52, 0.57, 0.68), 2.6); dk = stone("pillar_d", (0.10, 0.12, 0.18), (0.34, 0.38, 0.48), 3.0)
        shaft = rings(rings(box(0.86, 0.74, 1.78, (0, 0, 0.1)), 2, -0.79, 0.99, 7), 0, -0.43, 0.43, 3)
        for v in shaft.verts: k2 = 1 - 0.07 * (v.co.z + 0.79) / 1.78; v.co.x *= k2; v.co.y *= k2
        chip(shaft, 0.04, 2.2, 3.0)
        parts = [(shaft, st, 28), (chip(box(1.04, 0.92, 0.2, (0, 0, 1.08)), 0.02, 3.0), dk, 5), (chip(box(1.12, 1.0, 0.26, (0, 0, -0.92)), 0.02, 3.0), dk, 6), (box(0.9, 0.78, 0.09, (0, 0, 0.6)), dk, 3)]
        return [(xf(bm, YAW(24)), mat_, n) for bm, mat_, n in parts]
    if kind == "meteor":
        # a fallen star: jagged, dark, half iron
        bm = ico(1.0, 3); rnd = random.Random(21)
        for v in bm.verts:
            d = v.co.normalized(); n = noise.noise(d * 2.1 + Vector((7.0, 3.0, 1.0))) * 0.30 + noise.noise(d * 5.2 + Vector((2.0, 9.0, 4.0))) * 0.13
            pit = max(0.0, noise.noise(d * 3.4 + Vector((11.0, 5.0, 8.0)))) ** 2 * 0.45
            v.co = Vector((d.x * 1.12, d.y * 0.95, d.z * 0.9)) * (1.0 + n - pit + rnd.uniform(-0.02, 0.02))
        bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(6), verts=bm.verts[:], edges=bm.edges[:])
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
        return [(bm, stone("meteor", (0.025, 0.025, 0.04), (0.26, 0.23, 0.30), 6.0, 0.6, 0.45), 46)]
    if kind == "seastone":
        # sea-stone: the rock that is harder than steel
        m = stone("seastone", (0.04, 0.15, 0.19), (0.24, 0.56, 0.60), 4.0, 0.1, 0.55); band = stone("sea_band", (0.02, 0.06, 0.09), (0.10, 0.24, 0.29), 5.0, 0.3, 0.45)
        block = chip(rings(cyl(0.95, 1.7, (0, 0, 0), "Z", 6), 2, -0.85, 0.85, 6), 0.035, 2.6, 5.0)
        parts = [(block, m, 36), (cyl(1.0, 0.12, (0, 0, 0.45), "Z", 6), band, 5), (cyl(1.0, 0.12, (0, 0, -0.45), "Z", 6), band, 5)]
        return [(xf(bm, YAW(15)), mat_, n) for bm, mat_, n in parts]
    if kind == "diamond":
        # a diamond the size of a barrel: the hardest thing there is
        m = mat("diamond", (0.78, 0.92, 1.0), 0.05, (0.45, 0.75, 1.0), 0.55, 0.0)
        parts = [(cyl(0.95, 0.52, (0, 0, 0.6), "Z", 8, 0.55), m, 16), (cyl(0.03, 1.34, (0, 0, -0.33), "Z", 8, 0.95), m, 26)]
        return [(xf(bm, YAW(12)), mat_, n) for bm, mat_, n in parts]
    if kind == "anchor":
        m = iron(); arms = cut(torus(0.62, 0.17, (0, 0, -0.22), "Y", 32, 12), Vector((0, 0, -0.14)), Vector((0, 0, 1)))
        flukeL = xf(cyl(0.34, 0.62, (0, 0, 0), "Z", 4, 0.0), Matrix.Translation((-0.68, 0, 0.1)) @ TILT(-22) @ Matrix.Diagonal((1, 0.6, 1, 1)))
        flukeR = xf(cyl(0.34, 0.62, (0, 0, 0), "Z", 4, 0.0), Matrix.Translation((0.68, 0, 0.1)) @ TILT(22) @ Matrix.Diagonal((1, 0.6, 1, 1)))
        return [(xf(box(0.34, 0.3, 1.72, (0, 0, 0.1)), YAW(0)), m, 14), (torus(0.24, 0.09, (0, 0, 1.16), "Y", 20, 8), brass(), 5), (cyl(0.11, 1.1, (0, 0, 0.74), "X", 12), wood(), 5),
                (ball(0.16, (-0.56, 0, 0.74), 1), m, 1), (ball(0.16, (0.56, 0, 0.74), 1), m, 1), (arms, m, 22), (flukeL, m, 4), (flukeR, m, 4), (ball(0.24, (0, 0, -0.86), 1), m, 3)]
    if kind == "cannon":
        m = iron(); T = Matrix.Translation((0.05, 0, 0.22)) @ TILT(-9); w = wood(); b = brass()
        parts = [(xf(cyl(0.31, 1.75, (0, 0, 0), "X", 20, 0.23), T), m, 14), (xf(cyl(0.29, 0.14, (-0.84, 0, 0), "X", 20), T), b, 3), (xf(cyl(0.36, 0.12, (0.82, 0, 0), "X", 20), T), b, 3),
                 (xf(cyl(0.325, 0.1, (0.15, 0, 0), "X", 20), T), b, 3), (xf(ball(0.13, (0.96, 0, 0), 1), T), m, 1),
                 (box(1.25, 0.56, 0.2, (0.08, 0, -0.3)), w, 6)]
        for x in (-0.3, 0.5):
            for y in (-0.36, 0.36): parts.append((cyl(0.33, 0.12, (x, y, -0.55), "Y", 16), w, 3)); parts.append((cyl(0.1, 0.16, (x, y, -0.55), "Y", 10), m, 1))
        return [(xf(bm, YAW(22)), mat_, n) for bm, mat_, n in parts]
    if kind == "boat":
        w = wood(); hull = cyl(0.5, 2.1, (0, 0, 0), "X", 16)
        cut(hull, Vector((0, 0, 0.1)), Vector((0, 0, 1)))
        for i in range(1, 12): bmesh.ops.bisect_plane(hull, geom=hull.verts[:] + hull.edges[:] + hull.faces[:], dist=1e-6, plane_co=Vector((-1.05 + i * 2.1 / 12, 0, 0)), plane_no=Vector((1, 0, 0)))
        for v in hull.verts:
            u = abs(v.co.x) / 1.05; f = 1.0 - 0.8 * u ** 2.4; v.co.y *= f; v.co.z = v.co.z * (0.6 + 0.4 * f) + 0.3 * u ** 2 - 0.5
        sail = box(0.95, 0.03, 1.05, (0.2, 0, 0.5))
        for v in sail.verts:
            if v.co.z > 0.5: v.co.x = -0.22 + (v.co.x + 0.275) * 0.06
        jib = box(0.5, 0.03, 0.8, (-0.62, 0, 0.36))
        for v in jib.verts:
            if v.co.z > 0.4: v.co.x = -0.4 + (v.co.x + 0.37) * 0.06
        cloth = stone("sail", (0.55, 0.50, 0.40), (0.92, 0.88, 0.76), 4.0, 0.0, 0.9)
        parts = [(hull, w, 18), (box(1.7, 0.74, 0.07, (0, 0, -0.39)), stone("trim", (0.10, 0.05, 0.03), (0.24, 0.13, 0.07), 3.0, 0.0, 0.8), 5), (cyl(0.05, 1.75, (-0.3, 0, 0.5), "Z", 10), w, 5),
                 (sail, cloth, 9), (jib, cloth, 5), (box(0.3, 0.02, 0.18, (-0.13, 0, 1.28)), mat("flag", (0.65, 0.06, 0.06), 0.7), 1)]
        return [(xf(bm, YAW(24)), mat_, n) for bm, mat_, n in parts]
    if kind == "mountain":
        bm = ico(1.0, 3); rnd = random.Random(3)
        for v in bm.verts:
            d = v.co.normalized(); n = noise.noise(d * 1.6 + Vector((5.0, 1.0, 2.0))) * 0.2 + noise.noise(d * 4.0) * 0.07
            h = max(0.0, d.z); v.co = Vector((d.x * (1.05 - 0.75 * h ** 0.8), d.y * (1.05 - 0.75 * h ** 0.8), d.z * (0.9 + 0.5 * h))) * (1 + n)
        cut(bm, Vector((0, 0, -0.42)), Vector((0, 0, -1)))
        for v in bm.verts: v.co.z -= 0.25
        return [(bm, stone("peak", (0.11, 0.14, 0.22), (0.40, 0.45, 0.58), 3.4, 0.0, 0.92, snow=0.52), 44)]
    if kind == "plate":
        m = iron(); parts = [(box(1.5, 0.2, 1.8, (0, 0, 0)), m, 26), (box(1.66, 0.26, 0.16, (0, 0, 0.9)), steel(), 5), (box(1.66, 0.26, 0.16, (0, 0, -0.9)), steel(), 5)]
        for x in (-0.6, 0.6):
            for z in (-0.62, 0, 0.62): parts.append((ball(0.07, (x, -0.11, z), 1), brass(), 1))
        return [(xf(bm, YAW(26)), mat_, n) for bm, mat_, n in parts]
    if kind == "shield":
        parts = [(cyl(1.0, 0.14, (0, 0, 0), "Y", 32), steel(), 30), (torus(1.0, 0.075, (0, 0, 0), "Y", 36, 8), brass(), 10), (ball(0.3, (0, -0.07, 0), 2, (1, 0.5, 1)), brass(), 4)]
        for i in range(8): parts.append((ball(0.055, (0.72 * math.cos(i * math.pi / 4), -0.08, 0.72 * math.sin(i * math.pi / 4)), 1), brass(), 1))
        return [(xf(bm, YAW(28)), mat_, n) for bm, mat_, n in parts]
    if kind == "vault":
        m = iron(); b = brass(); parts = [(cyl(1.02, 0.34, (0, 0, 0), "Y", 36), m, 30), (torus(0.86, 0.06, (0, -0.17, 0), "Y", 36, 8), steel(), 8), (torus(0.36, 0.05, (0, -0.3, 0), "Y", 24, 8), b, 5), (cyl(0.1, 0.34, (0, -0.2, 0), "Y", 12), b, 2)]
        for i in range(4): parts.append((xf(box(0.72, 0.05, 0.06, (0, -0.3, 0)), Matrix.Rotation(i * math.pi / 4, 4, "Y")), b, 2))
        for i in range(10): parts.append((cyl(0.06, 0.1, (0.95 * math.cos(i * math.pi / 5) * 0.72, -0.2, 0.95 * math.sin(i * math.pi / 5) * 0.72), "Y", 8), steel(), 1))
        return [(xf(bm, YAW(28)), mat_, n) for bm, mat_, n in parts]
    if kind == "boulder":
        bm = ico(1.0, 3); rnd = random.Random(7)
        for v in bm.verts:
            d = v.co.normalized()
            n = noise.noise(d * 1.2 + Vector((3.1, 1.7, 0.4))) * 0.26 + noise.noise(d * 3.4 + Vector((9.0, 2.0, 5.0))) * 0.09
            v.co = d * (1.0 + n + rnd.uniform(-0.025, 0.025)); v.co.z *= 0.86
        bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(9), verts=bm.verts[:], edges=bm.edges[:])
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
        return [(bm, stone("rock", (0.13, 0.16, 0.24), (0.42, 0.47, 0.60)), 44)]
    raise SystemExit("unknown kind " + kind)

# ---------------------------------------------------------------- Voronoi fracture by cutting with planes
def inside_points(bm, count, rnd):
    xs = [v.co.x for v in bm.verts]; ys = [v.co.y for v in bm.verts]; zs = [v.co.z for v in bm.verts]
    lo, hi = Vector((min(xs), min(ys), min(zs))), Vector((max(xs), max(ys), max(zs)))
    pts = []
    for k in range(count):
        if k % 2: p = IMPACT * 0.62 + Vector((rnd.gauss(0, 0.42), rnd.gauss(0, 0.42), rnd.gauss(0, 0.42)))
        else: p = Vector((rnd.uniform(lo.x, hi.x), rnd.uniform(lo.y, hi.y), rnd.uniform(lo.z, hi.z))) * 0.9 + (lo + hi) * 0.05
        pts.append(p)
    return pts

def fracture(bm_src, count, seed):
    rnd = random.Random(seed); seeds = inside_points(bm_src, count, rnd); cells = []
    for i, s in enumerate(seeds):
        bm = bm_src.copy()
        for j, o in enumerate(seeds):
            if i == j or not bm.faces: continue
            res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=(s + o) / 2, plane_no=(o - s).normalized(), clear_outer=True, clear_inner=False)
            cut = [e for e in res["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
            if cut:
                for f in bmesh.ops.holes_fill(bm, edges=cut, sides=0)["faces"]: f.material_index = 1
        if len(bm.faces) >= 4: cells.append(bm)
        else: bm.free()
    return cells

IMPACT = Vector((-1.0, -0.5, 0.1))
PARTS = parts_for(KIND)
allv = [v.co for bm, _, _ in PARTS for v in bm.verts]
lo = Vector((min(v.x for v in allv), min(v.y for v in allv), min(v.z for v in allv))); hi = Vector((max(v.x for v in allv), max(v.y for v in allv), max(v.z for v in allv)))
fit = min(2.25 / max(hi.x - lo.x, 0.01), 2.15 / max(hi.z - lo.z, 0.01)); FLOOR = -0.92
for bm, _, _ in PARTS:
    for v in bm.verts: v.co = Vector(((v.co.x - (lo.x + hi.x) / 2) * fit, (v.co.y - (lo.y + hi.y) / 2) * fit, (v.co.z - lo.z) * fit + FLOOR))
print("fit", round(fit, 3), "size", [round((hi[i] - lo[i]) * fit, 2) for i in range(3)])
SHARDS = []
for pi, (bm, material, count) in enumerate(PARTS):
    for ci, cell in enumerate(fracture(bm, count, 11 + pi * 7)):
        bmesh.ops.recalc_face_normals(cell, faces=cell.faces[:])
        c = sum((v.co for v in cell.verts), Vector()) / len(cell.verts)
        me = bpy.data.meshes.new("shard"); cell.to_mesh(me); cell.free()
        ob = bpy.data.objects.new("shard_%d_%d" % (pi, ci), me); scene.collection.objects.link(ob)
        me.materials.append(material); me.materials.append(INNER)
        SHARDS.append((ob, c))
    bm.free()
print("shards:", len(SHARDS))
if MASK:
    HOLD = bpy.data.materials.new("hold"); HOLD.use_nodes = True; hn = HOLD.node_tree
    for n_ in list(hn.nodes):
        if n_.type != "OUTPUT_MATERIAL": hn.nodes.remove(n_)
    hn.links.new(hn.nodes.new("ShaderNodeHoldout").outputs[0], [n_ for n_ in hn.nodes if n_.type == "OUTPUT_MATERIAL"][0].inputs["Surface"])
    for ob, _c in SHARDS: ob.data.materials[0] = HOLD
    for l in list(INNER.node_tree.links):
        if l.to_socket == INNER_BSDF.inputs["Emission Color"]: INNER.node_tree.links.remove(l)
    INNER_BSDF.inputs["Emission Color"].default_value = (1, 1, 1, 1); INNER_BSDF.inputs["Base Color"].default_value = (0, 0, 0, 1)
    cb = [n_ for n_ in CORE.node_tree.nodes if n_.type == "BSDF_PRINCIPLED"][0]; cb.inputs["Emission Color"].default_value = (1, 1, 1, 1); cb.inputs["Base Color"].default_value = (0, 0, 0, 1)

core_bm = ico(0.5, 2); core_me = bpy.data.meshes.new("core"); core_bm.to_mesh(core_me); core_bm.free()
core = bpy.data.objects.new("core", core_me); scene.collection.objects.link(core); core_me.materials.append(CORE)
for p in core_me.polygons: p.use_smooth = True

# ---------------------------------------------------------------- light like the dojo: moonbeam from the upper right, dim blue fill
def sun(name, pos, strength, color, angle=6):
    L = bpy.data.lights.new(name, "SUN"); L.energy = strength; L.color = color; L.angle = math.radians(angle)
    o = bpy.data.objects.new(name, L); scene.collection.objects.link(o); o.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler(); return o
sun("moon", (3.5, 1.0, 6.0), 7.5, (0.80, 0.89, 1.0))
sun("fill", (-3.0, -6.0, 2.0), 0.55, (0.50, 0.62, 1.0), 30)
sun("rim", (-5.0, 5.0, 1.0), 3.0, (0.50, 0.68, 1.0))
world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
bg = [n for n in world.node_tree.nodes if n.type == "BACKGROUND"][0]; bg.inputs[0].default_value = (0.05, 0.08, 0.18, 1); bg.inputs[1].default_value = 0.6

cam_data = bpy.data.cameras.new("cam"); cam_data.type = "ORTHO"; cam = bpy.data.objects.new("cam", cam_data); scene.collection.objects.link(cam); scene.camera = cam
elev = math.radians(12); cam.location = (0, -10 * math.cos(elev), 10 * math.sin(elev)); cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat("-Z", "Y").to_euler()

scene.render.engine = "CYCLES"; scene.cycles.samples = 20 if TEST else 96; scene.cycles.use_denoising = True
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            prefs.compute_device_type = kind; prefs.get_devices()
            if any(d.type == kind for d in prefs.devices):
                for d in prefs.devices: d.use = True
                scene.cycles.device = "GPU"; print("gpu:", kind); break
        except Exception: pass
except Exception as e: print("cpu render", e)
print("engine:", scene.render.engine)
scene.render.film_transparent = True; scene.render.image_settings.file_format = "PNG"; scene.render.image_settings.color_mode = "RGBA"
for vt in ("AgX", "Filmic", "Standard"):
    try: scene.view_settings.view_transform = vt; break
    except Exception: pass
for look in ("AgX - Punchy", "Punchy", "High Contrast", "AgX - High Contrast"):
    try: scene.view_settings.look = look; break
    except Exception: pass
if MASK:
    scene.view_settings.view_transform = "Standard"; scene.view_settings.look = "None"; bg.inputs[1].default_value = 0.0
print("view:", scene.view_settings.view_transform, scene.view_settings.look)
try: scene.eevee.taa_render_samples = 48
except Exception: pass

# ---------------------------------------------------------------- damage stages and the shatter
def pose(damage, boom=None):
    """damage 0..1 opens the cracks, starting near the impact; boom = seconds since it burst"""
    for n, (ob, c) in enumerate(SHARDS):
        out = c.normalized() if c.length > 1e-4 else Vector((0, 0, 1)); near = min(1.0, (c - IMPACT).length / 2.2)
        opened = max(0.0, min(1.0, damage * 1.7 - near * 0.8))
        r = random.Random(n * 13 + 5)
        if boom is None:
            k = 1.0 - 0.02 * opened; ob.matrix_world = Matrix.Translation(c + out * 0.03 * opened) @ Matrix.Diagonal((k, k, k, 1)) @ Matrix.Translation(-c)
        else:
            v = (out * 0.8 + Vector((0.75, -0.15, 0.45))).normalized() * r.uniform(2.6, 5.2)
            axis = Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-1, 1))).normalized(); ang = r.uniform(4, 11) * boom
            s = max(0.0, 1.0 - max(0.0, boom - 0.36) / 0.28)
            ob.matrix_world = Matrix.Translation(c + out * 0.03 + v * boom + Vector((0, 0, -7.0)) * boom * boom) @ Matrix.Rotation(ang, 4, axis) @ Matrix.Diagonal((s, s, s, 1)) @ Matrix.Translation(-c)
    fits = {"relic": 0.9 if MASK else 0.0, "boulder": 1.0, "mountain": 0.7, "meteor": 0.85, "pillar": 0.5, "seastone": 0.75, "diamond": 0.55, "post": 0.4}.get(KIND, 0.0)
    k = (0.55 + 0.4 * damage) * fits if boom is None else max(0.0, 1.0 - boom / 0.16) * 1.3 * fits
    core.scale = (k, k, k)
    INNER_BSDF.inputs["Emission Strength"].default_value = 6.0 if boom is None else 9.0 * max(0.0, 1.0 - boom / 0.38) ** 1.5
    VEIN[0].inputs[0].default_value = 0.0 if boom is None else min(0.85, 0.35 + boom * 6.0)
    if MASK: INNER_BSDF.inputs["Emission Strength"].default_value = 1.0 if boom is None else max(0.0, 1.0 - boom / 0.42)
    elif KIND == "relic": INNER_BSDF.inputs["Emission Strength"].default_value = 0.0   # the stone pass has dark cracks; the page adds the light

def render(name, res, scale):
    if ONLY and name not in ONLY: return
    cam_data.ortho_scale = scale; scene.render.resolution_x = scene.render.resolution_y = res
    scene.cycles.samples = 20 if TEST else 44 if name.startswith('b') else 96  # the shatter frames flash by: fewer samples
    scene.render.filepath = os.path.join(OUT, "%s_%s.png" % (KIND + ("M" if MASK else ""), name)); bpy.ops.render.render(write_still=True)

for s in range(STAGES):
    pose(s / (STAGES - 1)); render("s%d" % s, RES_S, TIGHT)
for b in range(BOOM):
    pose(1.0, (b + 1) / BOOM * 0.6); render("b%02d" % b, RES_B, TIGHT * WIDE)
print("done", KIND)

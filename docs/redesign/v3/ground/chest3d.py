# The treasure chest for the Rolls page: eight frames of the lid opening, rendered twice:
#   chest_0..7.png   the chest itself (the inside is dark)
#   chestM_0..7.png  only the light inside, white on nothing (the page gives it the colour of the rarity)
# usage: blender.exe -b --python chest3d.py -- <ABSOLUTE outdir> [frames: all | 0,3,7] [test]
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "."
ONLY = [int(x) for x in argv[1].split(",")] if len(argv) > 1 and argv[1] != "all" else None
TEST = len(argv) > 2 and argv[2] == "test"
ANGLES = [0, 2.5, 6, 22, 50, 80, 104, 112]
W, D, H, T = 1.9, 1.15, 0.85, 0.09     # width, depth, height of the body, wall thickness

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def mat(name, dark, light=None, rough=0.7, metal=0.0, scale=3.0, stretch=None, emit=None, strength=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = [n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"][0]
    b.inputs["Base Color"].default_value = (*(light or dark), 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = strength
    if light:
        tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch or (1, 1, 1)
        nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 8.0
        ramp = nt.nodes.new("ShaderNodeValToRGB"); e = ramp.color_ramp.elements; e[0].position = 0.35; e[0].color = (*dark, 1); e[1].position = 0.7; e[1].color = (*light, 1)
        bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.3
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs[0], nz.inputs["Vector"]); nt.links.new(nz.outputs[0], ramp.inputs[0]); nt.links.new(ramp.outputs[0], b.inputs["Base Color"])
        nt.links.new(nz.outputs[0], bump.inputs["Height"]); nt.links.new(bump.outputs[0], b.inputs["Normal"])
    return m
PLANK = mat("plank", (0.20, 0.045, 0.03), (0.52, 0.15, 0.09), 0.75, 0.0, 2.2, (0.35, 6.0, 6.0))
FRAME = mat("frame", (0.50, 0.30, 0.10), (0.95, 0.66, 0.30), 0.55, 0.0, 5.0)
BRASS = mat("brass", (0.55, 0.36, 0.08), (1.0, 0.78, 0.30), 0.3, 1.0, 7.0)
DARK = mat("dark", (0.03, 0.015, 0.01), None, 0.9)
GLOW = mat("glow", (1, 1, 1), None, 0.5, 0.0, 3.0, None, (1, 1, 1), 0.0)
HOLD = bpy.data.materials.new("hold"); HOLD.use_nodes = True
for n_ in list(HOLD.node_tree.nodes):
    if n_.type != "OUTPUT_MATERIAL": HOLD.node_tree.nodes.remove(n_)
HOLD.node_tree.links.new(HOLD.node_tree.nodes.new("ShaderNodeHoldout").outputs[0], [n_ for n_ in HOLD.node_tree.nodes if n_.type == "OUTPUT_MATERIAL"][0].inputs["Surface"])

root = bpy.data.objects.new("root", None); scene.collection.objects.link(root); root.rotation_euler = (0, 0, math.radians(26))
lid = bpy.data.objects.new("lid", None); scene.collection.objects.link(lid); lid.parent = root; lid.location = (0, D / 2, H)   # the hinge
PARTS = []
def add(bm, material, parent=root, smooth=False, bevel=0.0):
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect="EDGES")
    me = bpy.data.meshes.new("m"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("o", me); scene.collection.objects.link(ob); ob.parent = parent; me.materials.append(material)
    if smooth or bevel:
        for p in me.polygons: p.use_smooth = True
    PARTS.append((ob, material)); return ob
def box(sx, sy, sz, at):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * sx + at[0], v.co.y * sy + at[1], v.co.z * sz + at[2]))
    return bm
def half_cyl(r, length, at, seg=24):
    """a half cylinder along X, round side up, flat side at z = at.z"""
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg * 2, radius1=r, radius2=r, depth=length)
    bmesh.ops.transform(bm, matrix=Matrix.Rotation(math.pi / 2, 4, "Y"), verts=bm.verts[:])
    res = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=(0, 0, 0), plane_no=(0, 0, -1), clear_outer=True)
    edges = [e for e in res["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    if edges: bmesh.ops.holes_fill(bm, edges=edges, sides=0)
    for v in bm.verts: v.co += Vector(at)
    return bm

# ---- body: floor and four walls, so it is hollow when the lid lifts
add(box(W - 0.1, D - 0.1, T, (0, 0, T / 2)), PLANK)
for y in (-(D - T) / 2, (D - T) / 2): add(box(W - 0.1, T, H - 0.04, (0, y, H / 2)), PLANK)
for x in (-(W - T) / 2 + 0.05, (W - T) / 2 - 0.05): add(box(T, D - 0.1, H - 0.04, (x, 0, H / 2)), PLANK)
for x in (-W / 2 + 0.08, W / 2 - 0.08):                                   # corner posts
    for y in (-D / 2 + 0.08, D / 2 - 0.08): add(box(0.17, 0.17, H, (x, y, H / 2)), FRAME, bevel=0.03)
for z in (0.08, H - 0.07):                                                # rails
    for y in (-D / 2 + 0.05, D / 2 - 0.05): add(box(W, 0.11, 0.15, (0, y, z)), FRAME, bevel=0.03)
    for x in (-W / 2 + 0.05, W / 2 - 0.05): add(box(0.11, D, 0.15, (x, 0, z)), FRAME, bevel=0.03)
add(box(0.13, 0.11, H, (0, -D / 2 + 0.05, H / 2)), FRAME, bevel=0.03)     # the middle band on the front
for x in (-W / 2 - 0.02, W / 2 + 0.02):                                   # ring handles
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.13, radius2=0.13, depth=0.05); bmesh.ops.transform(bm, matrix=Matrix.Rotation(math.pi / 2, 4, "Y"), verts=bm.verts[:])
    for v in bm.verts: v.co += Vector((x, 0, H * 0.55))
    add(bm, BRASS, smooth=True)
add(box(W - 0.3, D - 0.3, 0.02, (0, 0, T + 0.02)), DARK)                   # the dark bottom inside
glow = add(box(W - 0.32, D - 0.32, H - 0.22, (0, 0, 0.21 + (H - 0.22) / 2)), GLOW)   # the light inside, up to the rim

# ---- lid (in hinge space: the hinge is at y = 0, z = 0; the lid reaches forward to y = -D)
R = D / 2
add(half_cyl(R - 0.03, W - 0.12, (0, -R, 0.03)), PLANK, lid, True)
for x in (-W / 2 + 0.07, 0, W / 2 - 0.07): add(half_cyl(R + 0.03, 0.15, (x, -R, 0.03)), FRAME, lid, True)
add(box(W, 0.11, 0.12, (0, -D + 0.05, 0.07)), FRAME, lid, bevel=0.03); add(box(W, 0.11, 0.12, (0, -0.05, 0.07)), FRAME, lid, bevel=0.03)
# ---- the lock: a brass plate across the seam; it is gone once the lid moves
lock = [add(box(0.36, 0.07, 0.42, (0, -D / 2 - 0.02, H - 0.02)), BRASS, bevel=0.04)]
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.075)
for v in bm.verts: v.co = Vector((v.co.x, v.co.y * 0.6 - D / 2 - 0.07, v.co.z + H - 0.05))
lock.append(add(bm, DARK, smooth=True))

# ---- light and camera, in the cool-warm of the shrine
def sun(name, pos, strength, color, angle=8):
    L = bpy.data.lights.new(name, "SUN"); L.energy = strength; L.color = color; L.angle = math.radians(angle)
    o = bpy.data.objects.new(name, L); scene.collection.objects.link(o); o.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
sun("key", (1.0, -3.0, 6.0), 6.0, (0.95, 0.92, 1.0)); sun("fill", (-4.0, -5.0, 2.0), 1.6, (0.70, 0.62, 1.0), 30); sun("rim", (4.0, 5.0, 2.0), 3.0, (0.75, 0.55, 1.0))
world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
bg = [n for n in world.node_tree.nodes if n.type == "BACKGROUND"][0]; bg.inputs[0].default_value = (0.10, 0.07, 0.20, 1); bg.inputs[1].default_value = 0.8
cd = bpy.data.cameras.new("cam"); cd.type = "ORTHO"; cd.ortho_scale = 3.3; cam = bpy.data.objects.new("cam", cd); scene.collection.objects.link(cam); scene.camera = cam
e = math.radians(17); at = Vector((0, 0, 0.75)); cam.location = at + Vector((0, -10 * math.cos(e), 10 * math.sin(e))); cam.rotation_euler = (at - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.render.engine = "CYCLES"; scene.cycles.samples = 24 if TEST else 110; scene.cycles.use_denoising = True
scene.render.film_transparent = True; scene.render.image_settings.file_format = "PNG"; scene.render.image_settings.color_mode = "RGBA"
scene.render.resolution_x = scene.render.resolution_y = 320 if TEST else 448
GB = [n for n in GLOW.node_tree.nodes if n.type == "BSDF_PRINCIPLED"][0]

def shoot(mask):
    if mask:
        scene.view_settings.view_transform = "Standard"; scene.view_settings.look = "None"; bg.inputs[1].default_value = 0.0; GB.inputs["Emission Strength"].default_value = 1.0
        glow.hide_render = False
        for ob, material in PARTS: ob.data.materials[0] = GLOW if ob is glow else HOLD
    else:
        for vt in ("AgX", "Filmic", "Standard"):
            try: scene.view_settings.view_transform = vt; break
            except Exception: pass
        for look in ("AgX - Punchy", "Punchy"):
            try: scene.view_settings.look = look; break
            except Exception: pass
        bg.inputs[1].default_value = 0.8; GB.inputs["Emission Strength"].default_value = 0.0
        glow.hide_render = True   # the chest pass keeps the inside hollow
        for ob, material in PARTS: ob.data.materials[0] = material
    for i, a in enumerate(ANGLES):
        if ONLY and i not in ONLY: continue
        lid.rotation_euler = (math.radians(-a), 0, 0)
        for ob in lock: ob.hide_render = i >= 2
        scene.render.filepath = os.path.join(OUT, "chest%s_%d.png" % ("M" if mask else "", i)); bpy.ops.render.render(write_still=True)
shoot(False); shoot(True)
print("done chest")

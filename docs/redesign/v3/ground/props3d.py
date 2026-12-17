# Renders the small props for the Sight and King scenes, lit like the training ground.
# usage: blender.exe -b --python props3d.py -- <outdir> [names: all | ball,bullet,soldier,captain]
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, noise

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "."
ONLY = argv[1].split(",") if len(argv) > 1 and argv[1] != "all" else None

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    def sun(name, pos, strength, color, angle=6):
        L = bpy.data.lights.new(name, "SUN"); L.energy = strength; L.color = color; L.angle = math.radians(angle)
        o = bpy.data.objects.new(name, L); scene.collection.objects.link(o); o.rotation_euler = (-Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    sun("moon", (3.5, 1.0, 6.0), 7.0, (0.80, 0.89, 1.0)); sun("fill", (-3.0, -6.0, 2.0), 1.3, (0.55, 0.66, 1.0), 30); sun("rim", (-5.0, 5.0, 1.0), 3.0, (0.50, 0.68, 1.0))
    world = bpy.data.worlds.new("w"); scene.world = world; world.use_nodes = True
    bg = [n for n in world.node_tree.nodes if n.type == "BACKGROUND"][0]; bg.inputs[0].default_value = (0.05, 0.08, 0.18, 1); bg.inputs[1].default_value = 0.8
    cd = bpy.data.cameras.new("cam"); cd.type = "ORTHO"; cam = bpy.data.objects.new("cam", cd); scene.collection.objects.link(cam); scene.camera = cam
    scene.render.engine = "CYCLES"; scene.cycles.samples = 96; scene.cycles.use_denoising = True
    scene.render.film_transparent = True; scene.render.image_settings.file_format = "PNG"; scene.render.image_settings.color_mode = "RGBA"
    for vt in ("AgX", "Filmic", "Standard"):
        try: scene.view_settings.view_transform = vt; break
        except Exception: pass
    for look in ("AgX - Punchy", "Punchy"):
        try: scene.view_settings.look = look; break
        except Exception: pass
    return scene, cam, cd

def mat(name, color, rough=0.6, metal=0.0, emit=None, strength=0.0, grain=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = [n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"][0]
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*emit, 1); b.inputs["Emission Strength"].default_value = strength
    if grain:
        tc = nt.nodes.new("ShaderNodeTexCoord"); nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = grain; nz.inputs["Detail"].default_value = 8.0
        bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.4
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"]); nt.links.new(nz.outputs[0], bump.inputs["Height"]); nt.links.new(bump.outputs[0], b.inputs["Normal"])
    return m

def add(scene, bm, material, smooth=True):
    me = bpy.data.meshes.new("m"); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new("o", me); scene.collection.objects.link(ob); me.materials.append(material)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return ob
def sphere(r, at=(0, 0, 0), squash=(1, 1, 1), sub=3):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * squash[0] + at[0], v.co.y * squash[1] + at[1], v.co.z * squash[2] + at[2]))
    return bm
def cone(r1, r2, depth, at=(0, 0, 0), axis="Z", seg=32):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=depth)
    rot = {"Z": Matrix.Identity(4), "X": Matrix.Rotation(math.pi / 2, 4, "Y"), "Y": Matrix.Rotation(math.pi / 2, 4, "X")}[axis]
    for v in bm.verts: v.co = (rot @ v.co) + Vector(at)
    return bm

def shoot(scene, cam, cd, name, res, scale, elev=12, look_at=(0, 0, 0)):
    if ONLY and name not in ONLY: return
    e = math.radians(elev); cam.location = Vector(look_at) + Vector((0, -10 * math.cos(e), 10 * math.sin(e))); cam.rotation_euler = (Vector(look_at) - cam.location).to_track_quat("-Z", "Y").to_euler()
    cd.ortho_scale = scale; scene.render.resolution_x = scene.render.resolution_y = res
    scene.render.filepath = os.path.join(OUT, name + ".png"); bpy.ops.render.render(write_still=True)

# ---- an iron cannonball coming straight at you
if not ONLY or "ball" in ONLY:
    scene, cam, cd = reset(); bm = sphere(1.0, sub=4)
    for v in bm.verts: v.co *= 1.0 + 0.012 * noise.noise(v.co * 5.0)
    add(scene, bm, mat("iron", (0.10, 0.12, 0.17), 0.42, 0.9, grain=9.0))
    shoot(scene, cam, cd, "ball", 384, 2.3, elev=4)
# ---- a bullet, nose toward you and a little to the side
if not ONLY or "bullet" in ONLY:
    scene, cam, cd = reset(); brass = mat("brass", (0.80, 0.52, 0.16), 0.3, 1.0); lead = mat("lead", (0.32, 0.34, 0.40), 0.35, 1.0)
    M = Matrix.Rotation(math.radians(62), 4, "Z")
    for bm, m in [(cone(0.42, 0.42, 1.2, (0.55, 0, 0), "X"), brass), (cone(0.42, 0.06, 0.8, (-0.45, 0, 0), "X"), lead), (cone(0.47, 0.47, 0.1, (1.15, 0, 0), "X"), brass)]:
        if bm is not None:
            if m is lead:
                for v in bm.verts: v.co.x = -v.co.x - 0.9
            bmesh.ops.transform(bm, matrix=M, verts=bm.verts[:]); add(scene, bm, m)
    shoot(scene, cam, cd, "bullet", 384, 2.6, elev=6)
# ---- a navy soldier as a chunky figurine (and a captain: taller, gold trim)
def soldier(scene, captain=False):
    white = mat("white", (0.86, 0.88, 0.93), 0.55); navy = mat("navy", (0.06, 0.10, 0.26), 0.5); skin = mat("skin", (0.80, 0.56, 0.42), 0.6); dark = mat("dark", (0.02, 0.02, 0.03), 0.4)
    gold = mat("gold", (0.85, 0.60, 0.18), 0.3, 1.0); blue = mat("blue", (0.10, 0.30, 0.75), 0.5); coat = navy if captain else white
    add(scene, cone(0.46, 0.44, 0.12, (0, 0, 0.06)), navy)
    add(scene, cone(0.38, 0.24, 0.95, (0, 0, 0.59)), coat)
    add(scene, sphere(0.31, (0, 0, 1.04), (1, 0.8, 0.55)), coat)
    add(scene, cone(0.25, 0.25, 0.1, (0, 0, 1.13)), gold if captain else blue)
    add(scene, sphere(0.25, (0, 0, 1.38)), skin)
    add(scene, cone(0.27, 0.25, 0.16, (0, 0, 1.6)), white)
    add(scene, cone(0.33, 0.33, 0.035, (0, -0.1, 1.53)), gold if captain else navy)
    for x in (-0.09, 0.09): add(scene, sphere(0.035, (x, -0.235, 1.4)), dark)
    add(scene, cone(0.4, 0.4, 0.035, (0, 0, 0.3)), gold if captain else blue)
    if captain:
        for x in (-0.34, 0.34): add(scene, sphere(0.11, (x, 0, 1.02), (1, 1, 0.6)), gold)
for name, cap in (("soldier", False), ("captain", True)):
    if not ONLY or name in ONLY:
        scene, cam, cd = reset(); soldier(scene, cap); shoot(scene, cam, cd, name, 320, 2.1, elev=12, look_at=(0, 0, 0.88))
print("done props")

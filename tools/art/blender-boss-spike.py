# SPIKE (throwaway): can a Blender-made clay toy boss, rendered as sprite sheets, match the game's 3D style?
# usage: blender.exe -b --python tools/art/blender-boss-spike.py -- <frames_dir> [still|all] [clay|toon]
# Builds an original boss ("Captain Brine", cannon-arm harbour captain) from primitives, poses it per frame
# (no armature, no keyframes) and renders idle / attack / hit / ko at 512 px. "toon" = cel shading + ink outline.
import bpy, math, os, sys

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//frames"
MODE = argv[1] if len(argv) > 1 else "all"
LOOK = argv[2] if len(argv) > 2 else "clay"
FRAMES = 16

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------------------------------------------------------------- materials
def lin(c):  # sRGB hex channel -> linear
	c = c / 255
	return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def mat(name, hexs, rough=0.62, emit=0):
	m = bpy.data.materials.new(name)
	m.use_nodes = True
	b = m.node_tree.nodes["Principled BSDF"]
	rgb = [lin(int(hexs[i:i + 2], 16)) for i in (0, 2, 4)] + [1]
	b.inputs["Base Color"].default_value = rgb
	b.inputs["Roughness"].default_value = rough
	for key, val in (("Subsurface Weight", 0.12), ("Sheen Weight", 0.25)):  # soft clay look
		if key in b.inputs: b.inputs[key].default_value = val
	if emit:
		b.inputs["Emission Color"].default_value = rgb
		b.inputs["Emission Strength"].default_value = emit
	elif LOOK == "toon":
		# cel shading: light -> 3 flat bands -> tint the base colour
		nt = m.node_tree
		diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
		to_rgb = nt.nodes.new("ShaderNodeShaderToRGB")
		ramp = nt.nodes.new("ShaderNodeValToRGB")
		ramp.color_ramp.interpolation = "CONSTANT"
		e = ramp.color_ramp.elements
		e[0].position, e[0].color = 0, (0.50, 0.50, 0.62, 1)
		e[1].position, e[1].color = 0.22, (0.86, 0.86, 0.92, 1)
		e.new(0.72).color = (1.12, 1.10, 1.04, 1)
		mix = nt.nodes.new("ShaderNodeMixRGB")
		mix.blend_type = "MULTIPLY"
		mix.inputs[0].default_value = 1
		mix.inputs[1].default_value = rgb
		emis = nt.nodes.new("ShaderNodeEmission")
		nt.links.new(diff.outputs[0], to_rgb.inputs[0])
		nt.links.new(to_rgb.outputs[0], ramp.inputs[0])
		nt.links.new(ramp.outputs[0], mix.inputs[2])
		nt.links.new(mix.outputs[0], emis.inputs[0])
		nt.links.new(emis.outputs[0], nt.nodes["Material Output"].inputs[0])
	return m

M = {
	"coat": mat("coat", "1F9A8E"), "coat2": mat("coat2", "15746C"), "gold": mat("gold", "F2B632", 0.4),
	"skin": mat("skin", "F0B48C"), "beard": mat("beard", "E8742A"), "hat": mat("hat", "22304F"),
	"iron": mat("iron", "3A4254", 0.45), "boot": mat("boot", "6B4226"), "white": mat("white", "F4EFE6"),
	"black": mat("black", "14161C", 0.5), "nose": mat("nose", "E8907A"), "pants": mat("pants", "2B3A5E"),
	"flash": mat("flash", "FFB02E", 0.5, 3.5),
}

# ---------------------------------------------------------------- builders
WORLD = {}  # empties are given in world space; nothing is rotated while the model is built
def empty(name, loc, parent=None):
	e = bpy.data.objects.new(name, None)
	scene.collection.objects.link(e)
	e.parent = parent
	base = WORLD[parent.name] if parent else (0, 0, 0)
	e.location = [a - b for a, b in zip(loc, base)]
	WORLD[name] = loc
	return e

def finish(o, m, parent, smooth=True, subsurf=0, bevel=0):
	o.data.materials.append(M[m])
	if smooth:
		for p in o.data.polygons: p.use_smooth = True
	if bevel:
		bv = o.modifiers.new("b", "BEVEL"); bv.width = bevel; bv.segments = 3
	if subsurf:
		o.modifiers.new("s", "SUBSURF").levels = subsurf
		o.modifiers["s"].render_levels = subsurf
	bpy.context.view_layer.update()  # the scale set by the caller is not in matrix_world until now
	world = o.matrix_world.copy()
	o.parent = parent
	if parent:
		o.matrix_parent_inverse = parent.matrix_world.inverted()
		o.matrix_world = world
	return o

def ball(m, loc, scale, parent, rot=(0, 0, 0)):
	bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, location=loc, rotation=rot)
	o = bpy.context.object
	o.scale = scale if hasattr(scale, "__len__") else (scale, scale, scale)
	return finish(o, m, parent)

def tube(m, loc, r, h, parent, rot=(0, 0, 0), bevel=0.04):
	bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=h, location=loc, rotation=rot)
	return finish(bpy.context.object, m, parent, bevel=bevel)

def box(m, loc, scale, parent, rot=(0, 0, 0)):
	bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
	o = bpy.context.object
	o.scale = scale
	return finish(o, m, parent, subsurf=3)

def ring(m, loc, R, r, parent, rot=(0, 0, 0), scale=(1, 1, 1)):
	bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=14, location=loc, rotation=rot)
	o = bpy.context.object
	o.scale = scale
	return finish(o, m, parent)

# ---------------------------------------------------------------- the boss (faces -Y, feet at z=0, about 2.35 tall)
mover = empty("mover", (0, 0, 0))             # screen-space moves: X = screen right, roll about Y = tip over
turn = empty("turn", (0, 0, 0), mover)        # three-quarter view, facing screen left
root = empty("root", (0, 0, 0), turn)         # character-space lean
bpy.context.view_layer.update()

for sx in (-1, 1):
	box("boot", (sx * 0.30, -0.10, 0.15), (0.34, 0.50, 0.30), root)
	tube("pants", (sx * 0.30, 0, 0.44), 0.19, 0.40, root)
body = empty("body", (0, 0, 0.60), root)
bpy.context.view_layer.update()
ball("coat2", (0, 0, 0.82), (0.84, 0.68, 0.42), body)           # coat skirt
ball("coat", (0, 0, 1.10), (0.78, 0.63, 0.62), body)            # torso
ring("black", (0, 0, 0.84), 0.83, 0.06, body, scale=(1, 0.81, 1))  # belt
box("gold", (0, -0.72, 0.84), (0.24, 0.10, 0.22), body)         # buckle
for i in range(3):
	ball("gold", (0, -0.60 + i * 0.012, 1.08 + i * 0.17), 0.055, body)
ball("white", (0, -0.46, 1.50), (0.26, 0.18, 0.14), body)       # cravat
for sx in (-1, 1):
	ball("gold", (sx * 0.72, 0, 1.52), (0.24, 0.26, 0.11), body)  # epaulettes

head = empty("head", (0, 0, 1.62), body)
bpy.context.view_layer.update()
ball("skin", (0, 0, 1.98), 0.52, head)
ball("nose", (0, -0.52, 1.93), (0.12, 0.11, 0.10), head)
for i, (x, z, s) in enumerate([(-0.34, 1.72, 0.20), (-0.18, 1.60, 0.22), (0, 1.54, 0.24), (0.18, 1.60, 0.22), (0.34, 1.72, 0.20),
		(-0.44, 1.88, 0.16), (0.44, 1.88, 0.16)]):
	ball("beard", (x, -0.30 if abs(x) < 0.4 else -0.12, z), s, head)
for sx in (-1, 1):
	ball("beard", (sx * 0.17, -0.50, 1.82), (0.19, 0.09, 0.08), head, rot=(0, sx * 0.35, 0))  # moustache
	ball("beard", (sx * 0.20, -0.46, 2.19), (0.15, 0.06, 0.045), head, rot=(0, sx * -0.45, 0))  # angry brow
ball("white", (-0.19, -0.44, 2.07), (0.12, 0.08, 0.13), head)   # one eye
ball("black", (-0.20, -0.50, 2.06), (0.055, 0.04, 0.07), head)
ball("black", (0.20, -0.46, 2.07), (0.14, 0.05, 0.14), head)    # eye patch
ring("black", (0, 0, 2.12), 0.52, 0.022, head, rot=(0.25, 0, 0.0))
ball("hat", (0, 0.02, 2.50), (0.92, 0.34, 0.40), head)          # bicorne
ring("gold", (0, 0.02, 2.36), 0.80, 0.045, head, scale=(1, 0.42, 0.6))
ball("gold", (0, -0.33, 2.56), (0.13, 0.05, 0.13), head)        # hat badge

armL = empty("armL", (0.80, 0, 1.40), body)   # +X is the camera side: the cannon arm
armR = empty("armR", (-0.80, 0, 1.40), body)
bpy.context.view_layer.update()
ball("coat", (0.84, 0, 1.24), (0.22, 0.22, 0.28), armL)
tube("iron", (0.86, 0, 0.82), 0.25, 0.62, armL, bevel=0.05)
ring("gold", (0.86, 0, 1.10), 0.25, 0.05, armL)
ring("gold", (0.86, 0, 0.54), 0.25, 0.06, armL)
tube("black", (0.86, 0, 0.515), 0.17, 0.02, armL, bevel=0)
flash = ball("flash", (0.86, 0, 0.30), 0.30, armL)
ball("coat", (-0.84, 0, 1.22), (0.21, 0.21, 0.30), armR)
ring("gold", (-0.86, 0, 0.98), 0.17, 0.05, armR)
ball("skin", (-0.86, 0, 0.84), 0.21, armR)

turn.rotation_euler = (0, 0, math.radians(-38))

# ---------------------------------------------------------------- stage

cam_data = bpy.data.cameras.new("cam")
cam_data.type = "ORTHO"
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
cam.rotation_euler = (math.radians(84), 0, 0)   # looking along +Y, 6 degrees down
scene.camera = cam

def light(kind, loc, rot, energy, color, size=4):
	d = bpy.data.lights.new(kind, kind)
	d.energy, d.color = energy, color
	if kind == "AREA": d.size = size
	if kind == "SUN": d.angle = math.radians(12)
	o = bpy.data.objects.new(kind, d)
	scene.collection.objects.link(o)
	o.location, o.rotation_euler = loc, [math.radians(a) for a in rot]
	return o

light("SUN", (-3, -4, 6), (48, 0, -38), 3.2, (1.0, 0.95, 0.86))          # warm key, top left
light("AREA", (4, -3, 1.5), (80, 0, 55), 220, (0.72, 0.84, 1.0), 5)       # cool fill, right
light("AREA", (1.5, 4, 3.5), (-62, 0, 160), 500, (1.0, 0.92, 0.8), 3)     # rim from behind

world = bpy.data.worlds.new("w")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.42, 0.46, 0.55, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.55
scene.world = world

for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
	try:
		scene.render.engine = eng
		break
	except TypeError:
		pass
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
if LOOK == "toon":
	scene.render.use_freestyle = True
	ls = bpy.context.view_layer.freestyle_settings.linesets.new("ink")
	ls.linestyle.color = (0.07, 0.05, 0.10)
	ls.linestyle.thickness = 3.0

# ---------------------------------------------------------------- poses
def lerp_keys(keys, t):
	"""keys: [(t, {name: value})]; smoothstep between neighbours."""
	out = {}
	for i in range(len(keys) - 1):
		(t0, a), (t1, b) = keys[i], keys[i + 1]
		if t0 <= t <= t1:
			u = (t - t0) / (t1 - t0) if t1 > t0 else 0
			u = u * u * (3 - 2 * u)
			for k in set(a) | set(b):
				out[k] = a.get(k, 0) + (b.get(k, 0) - a.get(k, 0)) * u
			return out
	return dict(keys[-1][1])

REST = {"gun": -10}
ANIMS = {
	# gun/fist: arm swing in degrees (negative = raised forward); lean: + forward; mx/mz: screen move; roll: tip over to the right
	"attack": [(0, REST), (0.30, {"lean": -14, "mx": 0.18, "gun": -35, "fist": 25, "sz": -0.06, "head": -6}),
		(0.44, {"lean": 15, "mx": -0.38, "gun": -98, "fist": 30, "sz": 0.04, "flash": 1.0, "head": 8}),
		(0.56, {"lean": 4, "mx": -0.26, "gun": -74, "fist": 20, "flash": 0.35}),
		(0.72, {"lean": 6, "mx": -0.2, "gun": -85, "fist": 12}), (1, REST)],
	"hit": [(0, REST), (0.16, {"lean": -24, "mx": 0.36, "gun": -45, "fist": -40, "sz": -0.12, "head": -16, "mz": 0.06}),
		(0.42, {"lean": -10, "mx": 0.30, "gun": -22, "fist": -18, "sz": 0.03, "head": -6}), (0.7, {"lean": 5, "mx": 0.08, "gun": -8}), (1, REST)],
	# feet slide out from under it as it tips, so the fallen body stays inside the frame
	"ko": [(0, REST), (0.18, {"lean": -26, "mx": 0.20, "mz": 0.34, "gun": -110, "fist": -110, "head": -18, "roll": 14}),
		(0.52, {"lean": -8, "mx": -0.30, "mz": 0.62, "gun": -140, "fist": -150, "roll": 78}),
		(0.68, {"mx": -0.55, "mz": 0.52, "gun": -150, "fist": -160, "roll": 92}),
		(0.80, {"mx": -0.58, "mz": 0.66, "gun": -140, "fist": -150, "roll": 86}),
		(1, {"mx": -0.60, "mz": 0.55, "gun": -155, "fist": -165, "roll": 90})],
}

def pose(anim, i):
	t = i / FRAMES if anim == "idle" else i / (FRAMES - 1)
	if anim == "idle":
		s = math.sin(2 * math.pi * t)
		p = {"sz": 0.03 * s, "gun": -10 + 3 * s, "fist": 4 * s, "headz": 0.022 * s, "head": 1.5 * s}
	else:
		p = lerp_keys(ANIMS[anim], t)
	g = lambda k: p.get(k, 0)
	mover.location = (g("mx"), 0, g("mz"))
	mover.rotation_euler = (0, math.radians(g("roll")), 0)
	root.rotation_euler = (math.radians(g("lean")), 0, 0)
	body.scale = (1 - g("sz") * 0.5, 1 - g("sz") * 0.5, 1 + g("sz"))
	head.rotation_euler = (math.radians(g("head")), 0, 0)
	head.location = (0, 0, 1.02 + g("headz"))  # local to body (body pivot is at z 0.60)
	armL.rotation_euler = (math.radians(g("gun")), 0, 0)
	armR.rotation_euler = (math.radians(g("fist")), 0, 0)
	f = g("flash")
	flash.scale = (0.26 * f, 0.26 * f, 0.42 * f) if f > 0.02 else (0, 0, 0)

def frame(center_x, width):
	cam.location = (center_x, -9, 1.45 + 9 * math.tan(math.radians(6)))
	cam_data.ortho_scale = width

def render(path, res):
	scene.render.resolution_x = scene.render.resolution_y = res
	scene.render.filepath = path
	bpy.ops.render.render(write_still=True)

os.makedirs(OUT, exist_ok=True)
if MODE == "still":
	pose("idle", 0); frame(-0.15, 3.4); render(os.path.join(OUT, LOOK + "_still.png"), 768)
	pose("attack", 7); render(os.path.join(OUT, LOOK + "_still_attack.png"), 768)
	frame(0.75, 3.7); pose("ko", 15); render(os.path.join(OUT, LOOK + "_still_ko.png"), 768)
else:
	for anim in ("idle", "attack", "hit", "ko"):
		# idle/attack/hit share one tight frame; ko needs room to fall, so it has its own (wider) frame and anchor
		if anim == "ko": frame(0.75, 3.7)
		else: frame(-0.15, 3.4)
		for i in range(FRAMES):
			pose(anim, i)
			render(os.path.join(OUT, "%s_%02d.png" % (anim, i)), 512)
print("SPIKE_DONE", MODE)

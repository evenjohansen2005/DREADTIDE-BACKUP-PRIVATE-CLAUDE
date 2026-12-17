# SPIKE 2 (throwaway): an anime-style boss built properly in Blender: lanky shonen proportions, cel shading, ink outline.
# usage: blender.exe -b --python tools/art/blender-anime-boss.py -- <out.png>
# Limbs, fingers and hair are tapered curves; the torso is a skin-modifier chain; the coat tails are a hand-built sheet.
# Outline = inverted hull (Solidify with flipped normals + a back-face-culled black material).
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "//anime_boss.png"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
turn = bpy.data.objects.new("turn", None)
scene.collection.objects.link(turn)

# ---------------------------------------------------------------- materials
def lin(h):
	out = []
	for i in (0, 2, 4):
		c = int(h[i:i + 2], 16) / 255
		out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
	return out + [1]

def toon(name, a, b=None, pattern=None, scale=5.0):
	"""Cel shading: light -> 3 flat bands -> multiplied onto the colour. pattern: None | 'diamond' | 'stripe' (a/b)."""
	m = bpy.data.materials.new(name)
	m.use_nodes = True
	nt = m.node_tree
	for n in list(nt.nodes):
		if n.type != "OUTPUT_MATERIAL": nt.nodes.remove(n)
	out = [n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"][0]
	diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
	to_rgb = nt.nodes.new("ShaderNodeShaderToRGB")
	ramp = nt.nodes.new("ShaderNodeValToRGB")
	ramp.color_ramp.interpolation = "CONSTANT"
	e = ramp.color_ramp.elements
	e[0].position, e[0].color = 0, (0.40, 0.36, 0.56, 1)
	e[1].position, e[1].color = 0.25, (0.80, 0.80, 0.90, 1)
	e.new(0.62).color = (1.08, 1.06, 1.0, 1)
	mix = nt.nodes.new("ShaderNodeMixRGB")
	mix.blend_type = "MULTIPLY"
	mix.inputs[0].default_value = 1
	mix.inputs[1].default_value = lin(a)
	if pattern:
		tc = nt.nodes.new("ShaderNodeTexCoord")
		col = nt.nodes.new("ShaderNodeMixRGB")
		col.inputs[1].default_value, col.inputs[2].default_value = lin(a), lin(b)
		if pattern == "diamond":
			mp = nt.nodes.new("ShaderNodeMapping")
			mp.inputs["Rotation"].default_value = (0, math.radians(45), 0)
			mp.inputs["Scale"].default_value = (scale, 0.0, scale)   # flat in depth: diamonds, not cubes
			ch = nt.nodes.new("ShaderNodeTexChecker")
			ch.inputs["Scale"].default_value = 1
			nt.links.new(tc.outputs["Object"], mp.inputs[0])
			nt.links.new(mp.outputs[0], ch.inputs[0])
			nt.links.new(ch.outputs["Fac"], col.inputs[0])
		else:
			sep = nt.nodes.new("ShaderNodeSeparateXYZ")
			mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = scale
			sin = nt.nodes.new("ShaderNodeMath"); sin.operation = "SINE"
			gt = nt.nodes.new("ShaderNodeMath"); gt.operation = "GREATER_THAN"; gt.inputs[1].default_value = 0
			nt.links.new(tc.outputs["Object"], sep.inputs[0])
			nt.links.new(sep.outputs["X"], mul.inputs[0])
			nt.links.new(mul.outputs[0], sin.inputs[0])
			nt.links.new(sin.outputs[0], gt.inputs[0])
			nt.links.new(gt.outputs[0], col.inputs[0])
		nt.links.new(col.outputs[0], mix.inputs[1])
	emis = nt.nodes.new("ShaderNodeEmission")
	nt.links.new(diff.outputs[0], to_rgb.inputs[0])
	nt.links.new(to_rgb.outputs[0], ramp.inputs[0])
	nt.links.new(ramp.outputs[0], mix.inputs[2])
	nt.links.new(mix.outputs[0], emis.inputs[0])
	nt.links.new(emis.outputs[0], out.inputs[0])
	return m

INK = bpy.data.materials.new("ink")
INK.use_nodes = True
INK.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.012, 0.008, 0.02, 1)
INK.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1
INK.use_backface_culling = True

M = {
	"skin": toon("skin", "F2C09E"), "paint": toon("paint", "F6F2EA"), "black": toon("black", "1B1A24"),
	"coat": toon("coat", "C2182B", "E8A91E", "diamond", 3.4), "crimson": toon("crimson", "C2182B"),
	"gold": toon("gold", "F5BE2E"), "white": toon("white", "F6F2EA"), "stripe": toon("stripe", "C2182B", "F6F2EA", "stripe", 42),
	"steel": toon("steel", "C9D4E6"), "yellow": toon("yellow", "FFD23A"), "boot": toon("boot", "23212E"),
	"wood": toon("wood", "6B4226"),
}

def dress(o, m, ink=0.011):
	o.data.materials.append(M[m])
	o.parent = turn
	if ink:
		o.data.materials.append(INK)
		s = o.modifiers.new("ink", "SOLIDIFY")
		s.thickness, s.offset, s.use_flip_normals, s.material_offset, s.use_rim = ink, 1, True, 1, False
	return o

# ---------------------------------------------------------------- builders
def tube(m, pts, radii, ink=0.011, res=10):
	"""Tapered tube through points (radius 0 at an end makes a point)."""
	cu = bpy.data.curves.new("t", "CURVE")
	cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u, cu.use_fill_caps = "3D", 1.0, res, 14, True
	sp = cu.splines.new("BEZIER")
	sp.bezier_points.add(len(pts) - 1)
	for bp, p, r in zip(sp.bezier_points, pts, radii):
		bp.co, bp.radius = p, max(r, 0.0005)
		bp.handle_left_type = bp.handle_right_type = "AUTO"
	o = bpy.data.objects.new("t", cu)
	scene.collection.objects.link(o)
	return dress(o, m, ink)

def ball(m, loc, radii, rot=(0, 0, 0), ink=0.011, shape=None, seg=48):
	"""Ellipsoid with its scale baked in (so the ink line stays even). shape(v) can reshape vertices in local space."""
	bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2)
	o = bpy.context.object
	r = radii if hasattr(radii, "__len__") else (radii,) * 3
	for v in o.data.vertices:
		v.co = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
		if shape: v.co = Vector(shape(v.co))
	for p in o.data.polygons: p.use_smooth = True
	o.location, o.rotation_euler = loc, rot
	return dress(o, m, ink)

def torus(m, loc, R, r, rot=(0, 0, 0), scale=(1, 1, 1), ink=0.008):
	bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=48, minor_segments=14)
	o = bpy.context.object
	o.data.transform(Matrix.Diagonal((*scale, 1)))
	for p in o.data.polygons: p.use_smooth = True
	o.location, o.rotation_euler = loc, rot
	return dress(o, m, ink)

def aim(o, direction, roll=0):
	o.rotation_mode = "QUATERNION"
	o.rotation_quaternion = Vector(direction).to_track_quat("Z", "Y") @ Matrix.Rotation(roll, 4, "Z").to_quaternion()

def knife(pos, direction, length=0.30, roll=0):
	"""Throwing knife: diamond blade, guard, handle. Built along +Z from the pommel."""
	bm = bmesh.new()
	w, t, h0 = 0.05, 0.013, 0.10
	prof = [(0, 0, h0), (w, 0, h0 + 0.03), (0, t, h0 + 0.03), (-w, 0, h0 + 0.03), (0, -t, h0 + 0.03), (0, 0, h0 + length)]
	vs = [bm.verts.new(p) for p in prof]
	for a, b in ((1, 2), (2, 3), (3, 4), (4, 1)):
		bm.faces.new((vs[0], vs[b], vs[a])); bm.faces.new((vs[5], vs[a], vs[b]))
	me = bpy.data.meshes.new("blade"); bm.to_mesh(me); bm.free()
	blade = bpy.data.objects.new("blade", me); scene.collection.objects.link(blade)
	dress(blade, "steel", 0.007)
	handle = tube("wood", [(0, 0, 0), (0, 0, h0)], [0.014, 0.012], 0.006)
	guard = ball("gold", (0, 0, h0), (0.04, 0.012, 0.012), ink=0.006, seg=16)
	for o in (blade, handle, guard):
		o.parent = None
	root = bpy.data.objects.new("knife", None); scene.collection.objects.link(root)
	for o in (blade, handle, guard): o.parent = root
	root.location = pos; aim(root, direction, roll); root.parent = turn
	return root

# ---------------------------------------------------------------- pose (faces -Y; +X is the camera side after the turn)
PEL, WAIST, CHEST, COL = Vector((0, 0.02, 1.50)), Vector((0.02, -0.02, 1.76)), Vector((0.03, -0.10, 2.12)), Vector((0.03, -0.14, 2.34))
HEAD = Vector((0.04, -0.20, 2.68))
SH_R, EL_R, WR_R = Vector((-0.34, -0.12, 2.30)), Vector((-0.46, -0.50, 2.26)), Vector((-0.36, -0.80, 2.62))   # far arm: raised, knife fan
SH_L, EL_L, WR_L = Vector((0.40, -0.10, 2.30)), Vector((0.66, 0.10, 2.06)), Vector((0.98, 0.16, 2.20))        # near arm: flung back, palm up
HIP_R, KN_R, AN_R, TOE_R = Vector((-0.12, 0, 1.48)), Vector((-0.24, -0.46, 0.92)), Vector((-0.22, -0.52, 0.14)), Vector((-0.22, -0.80, 0.05))
HIP_L, KN_L, AN_L, TOE_L = Vector((0.13, 0.02, 1.48)), Vector((0.20, 0.20, 0.84)), Vector((0.24, 0.56, 0.14)), Vector((0.26, 0.30, 0.05))

# torso: one skin-modifier chain with elliptical sections
me = bpy.data.meshes.new("torso")
me.from_pydata([PEL, WAIST, CHEST, COL], [(0, 1), (1, 2), (2, 3)], [])
torso = bpy.data.objects.new("torso", me); scene.collection.objects.link(torso)
torso.modifiers.new("skin", "SKIN")
for sv, r in zip(me.skin_vertices[0].data, [(0.22, 0.155), (0.19, 0.135), (0.31, 0.185), (0.12, 0.10)]):
	sv.radius, sv.use_root = r, False
me.skin_vertices[0].data[0].use_root = True
torso.modifiers.new("sub", "SUBSURF").levels = 3
torso.modifiers["sub"].render_levels = 3
torso.modifiers["skin"].use_smooth_shade = True
dress(torso, "crimson")

ball("stripe", PEL + Vector((0, 0, -0.03)), (0.215, 0.16, 0.16))   # seat of the breeches

# coat tails: an open sheet from the waist, blown back by the wind
bm = bmesh.new()
N, rows = 28, []
for k, (z, rad, blow) in enumerate([(1.66, 0.165, 0.0), (1.40, 0.30, 0.10), (1.12, 0.44, 0.26), (0.84, 0.56, 0.46)]):
	row = []
	for i in range(N + 1):
		a = math.radians(48 + (360 - 96) * i / N)          # 0 = front; the gap leaves the coat open
		wave = 1 + 0.10 * math.sin(a * 5 + k) * (k / 3)
		x = PEL.x + math.sin(a) * rad * wave * 1.15 + blow * 0.45
		y = PEL.y - math.cos(a) * rad * wave * 0.85 + blow
		row.append(bm.verts.new((x, y, z + 0.05 * math.sin(a * 3) * (k / 3))))
	rows.append(row)
for k in range(3):
	for i in range(N):
		bm.faces.new((rows[k][i], rows[k][i + 1], rows[k + 1][i + 1], rows[k + 1][i]))
me = bpy.data.meshes.new("tails"); bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
tails = bpy.data.objects.new("tails", me); scene.collection.objects.link(tails)
th = tails.modifiers.new("thick", "SOLIDIFY"); th.thickness = 0.025
tails.modifiers.new("sub", "SUBSURF").levels = 2
tails.modifiers["sub"].render_levels = 2
dress(tails, "coat", 0.012)

# gold frogging across the chest
for i in range(3):
	z = 2.14 - i * 0.11
	y = -0.292 + i * 0.034
	tube("gold", [(-0.15 + 0.03, y + 0.022, z), (0.03, y - 0.012, z), (0.17 + 0.03, y + 0.022, z)], [0.018, 0.021, 0.018], 0.006)
	for sx in (-0.15, 0.17): ball("gold", (sx + 0.03, y + 0.02, z), 0.03, ink=0.006, seg=16)
torus("gold", WAIST + Vector((0, 0, -0.06)), 0.205, 0.04, scale=(1, 0.72, 1))           # sash
ball("gold", WAIST + Vector((0, -0.16, -0.06)), (0.06, 0.02, 0.06), ink=0.006, seg=16)

# arms: coat sleeves with flared cuffs, white ruffles, hands
for sh, el, wr in ((SH_R, EL_R, WR_R), (SH_L, EL_L, WR_L)):
	ball("crimson", sh, (0.14, 0.13, 0.125))
	ball("gold", sh + Vector((math.copysign(0.03, sh.x), 0, 0.075)), (0.15, 0.13, 0.04), ink=0.007)
	fore = (wr - el).normalized()
	tube("crimson", [sh, el, wr - fore * 0.04], [0.105, 0.082, 0.098])
	tube("black", [wr - fore * 0.10, wr - fore * 0.03], [0.104, 0.110], 0.009)       # cuff band
	torus("white", wr, 0.088, 0.04).rotation_euler = fore.to_track_quat("Z", "Y").to_euler()

def hand(wr, toward, spread, curl):
	"""Palm plus five tapered fingers fanned around `toward`; `spread` is the fan axis, `curl` bends the tips."""
	toward, spread = toward.normalized(), spread.normalized()
	palm = wr + toward * 0.085
	p = ball("skin", palm, (0.058, 0.03, 0.07), ink=0.008, seg=24)
	aim(p, toward, 0)
	tips = []
	for i, (a, ln) in enumerate([(-58, 0.085), (-20, 0.125), (-2, 0.135), (16, 0.125), (34, 0.10)]):
		d = (toward * math.cos(math.radians(a)) + spread * math.sin(math.radians(a))).normalized()
		base = palm + d * 0.045
		mid = base + d * ln * 0.55
		tip = mid + (d + curl * 0.7).normalized() * ln * 0.5
		tube("skin", [base, mid, tip], [0.019, 0.017, 0.012], 0.006, res=6)
		tips.append((base, d))
	return palm, tips

# far hand: knives fanned like a hand of cards
up = Vector((0, 0, 1))
palmR, _ = hand(WR_R, Vector((0.10, -0.30, 1)), Vector((1, 0.1, 0)), Vector((0, -1, 0)))
for i in range(5):
	a = math.radians(-46 + i * 23)
	d = Vector((math.sin(a) * 0.95 + 0.05, -0.22, math.cos(a)))
	knife(palmR + d.normalized() * -0.02 + Vector((0, -0.035, 0)), d, 0.44, roll=math.radians(8))
# near hand: palm up, three knives spinning above it
palmL, _ = hand(WR_L, Vector((0.75, 0.05, 0.55)), Vector((0, -1, 0.2)), Vector((0, 0, 1)))
for i, (dx, dz, rot) in enumerate([(-0.10, 0.34, 25), (0.10, 0.60, 140), (-0.02, 0.90, 250)]):
	a = math.radians(rot)
	knife(palmL + Vector((dx, -0.02, dz)), Vector((math.sin(a), -0.1, math.cos(a))), 0.26, roll=math.radians(60))

# legs: puffed striped breeches, white stockings, pointed boots
for hip, kn, an, toe in ((HIP_R, KN_R, AN_R, TOE_R), (HIP_L, KN_L, AN_L, TOE_L)):
	shin = (an - kn).normalized()
	tube("stripe", [hip, hip.lerp(kn, 0.55), kn + shin * 0.07], [0.125, 0.135, 0.075])
	tube("gold", [kn + shin * 0.05, kn + shin * 0.10], [0.082, 0.078], 0.007)
	tube("white", [kn + shin * 0.08, kn.lerp(an, 0.6)], [0.062, 0.05], 0.008)
	foot = (toe - an).normalized()
	tube("boot", [kn.lerp(an, 0.55), an + Vector((0, 0, 0.02)), an + Vector((0, 0, -0.05)) + foot * 0.03, toe, toe + foot * 0.17 + Vector((0, 0, 0.09))],
		[0.075, 0.062, 0.07, 0.056, 0.0])
	tube("gold", [kn.lerp(an, 0.52), kn.lerp(an, 0.58)], [0.086, 0.084], 0.007)
	ball("gold", an + foot * 0.13 + Vector((0, 0, 0.035)), (0.035, 0.03, 0.02), ink=0.006, seg=16)

# neck, ruff, head (everything from here to the hat is grouped and enlarged: a bigger head reads better small)
HEAD_START = len(scene.objects)
tube("skin", [COL, HEAD + Vector((0, 0.05, -0.20))], [0.056, 0.05], 0.008)
for i in range(9):   # ruffled collar: a ring of white lobes
	a = math.radians(i * 40)
	ball("white", COL + Vector((math.sin(a) * 0.12, -math.cos(a) * 0.10 + 0.01, 0.04)), (0.06, 0.06, 0.04), ink=0.007, seg=16)

A, B, C = 0.185, 0.205, 0.235   # head radii
def jaw(v):
	if v.z < 0:
		t = (-v.z / C) ** 1.4
		return (v.x * (1 - 0.52 * t), v.y * (1 - 0.25 * t) - 0.045 * t, v.z * 1.10)
	return v
head = ball("skin", HEAD, (A, B, C), shape=jaw, seg=64)
head.data.materials.clear()
for mname in ("skin", "paint"): head.data.materials.append(M[mname])
head.data.materials.append(INK)
head.modifiers["ink"].material_offset = 2
for p in head.data.polygons:
	if p.center.x > 0.004 and p.center.y < 0.02: p.material_index = 1   # harlequin: the near half is painted

def face(m, x, dz, size, depth=0.012, rot=0, ink=0.0, shape=None, lift=0.0):
	"""A flat feature sitting on the face at (x, HEAD.z + dz), turned to follow the head's curve."""
	t = max(0.0, 1 - (x / A) ** 2 - (dz / C) ** 2)
	fx = x * (1 - 0.52 * ((-dz / C) ** 1.4 if dz < 0 else 0))
	y = -B * math.sqrt(t) - (0.045 * ((-dz / C) ** 1.4) if dz < 0 else 0) - lift
	yaw = math.atan2(x / A ** 2, math.sqrt(t) / B) * 0.9
	o = ball(m, HEAD + Vector((fx, y, dz)), (size[0], depth, size[1]), rot=(0, rot, -yaw if False else yaw), ink=ink, shape=shape, seg=24)
	o.rotation_euler = (0, rot, yaw)
	return o

smile = lambda k: (lambda v: (v.x, v.y - 3.0 * v.x * v.x, v.z + k * v.x * v.x))
bpy.ops.mesh.primitive_cube_add(size=1)                                              # black diamond over the painted eye
dia = bpy.context.object
dia.data.transform(Matrix.Diagonal((0.105, 0.012, 0.15, 1)) @ Matrix.Rotation(math.radians(45), 4, "Y"))
dia.location = HEAD + Vector((0.083, -0.178, 0.045)); dia.rotation_euler = (0, 0, 0.42)
dress(dia, "black", 0)
for sx in (-1, 1):
	face("white", sx * 0.083, 0.045, (0.047, 0.026), rot=sx * -0.22, lift=0.006)             # eye
	face("yellow", sx * 0.077, 0.045, (0.017, 0.020), lift=0.012)                           # iris
	face("black", sx * 0.076, 0.045, (0.007, 0.011), lift=0.016)                            # pupil
	face("black", sx * 0.083, 0.068, (0.052, 0.008), rot=sx * -0.22, lift=0.010)             # upper lash line
	tube("black", [HEAD + Vector((sx * 0.035, -0.205, 0.092)), HEAD + Vector((sx * 0.09, -0.193, 0.125)), HEAD + Vector((sx * 0.145, -0.14, 0.118))],
		[0.011, 0.010, 0.003], 0)                                                             # sharp angry brow
tube("skin", [HEAD + Vector((0, -0.195, 0.02)), HEAD + Vector((0, -0.245, -0.035)), HEAD + Vector((0, -0.215, -0.05))], [0.012, 0.014, 0.008], 0.005, res=6)  # nose
face("black", 0, -0.118, (0.112, 0.050), shape=smile(3.6), lift=0.004)                      # mouth
face("white", 0, -0.112, (0.100, 0.034), shape=smile(3.6), lift=0.012)                      # teeth
for i in range(-3, 4):                                                                      # tooth lines
	x = i * 0.026
	tube("black", [HEAD + Vector((x, -0.247 + 3.0 * x * x * 0.9, -0.085 + 3.6 * x * x)), HEAD + Vector((x, -0.243 + 3.0 * x * x * 0.9, -0.140 + 3.6 * x * x))],
		[0.0022, 0.0022], 0, res=3)

# hair: slick black cap, wind-blown spikes at the back, one yellow streak
ball("black", HEAD + Vector((0, 0.045, 0.035)), (A * 1.06, B * 0.98, C * 1.02))
for i, (x, z, ln) in enumerate([(-0.13, -0.02, 0.30), (-0.05, -0.10, 0.36), (0.05, -0.12, 0.40), (0.13, -0.04, 0.34), (0.0, 0.02, 0.42), (0.10, 0.08, 0.30), (-0.09, 0.08, 0.28)]):
	s = HEAD + Vector((x, 0.16, z))
	tube("black", [s, s + Vector((x * 0.6 + 0.10, ln * 0.55, -0.02)), s + Vector((x * 0.4 + 0.24, ln, 0.07 + 0.03 * (i % 3)))], [0.075, 0.05, 0.0], 0.009)
tube("yellow", [HEAD + Vector((0.07, -0.15, 0.19)), HEAD + Vector((0.165, -0.10, 0.10)), HEAD + Vector((0.205, -0.02, -0.03)), HEAD + Vector((0.235, 0.05, -0.16))],
	[0.03, 0.034, 0.024, 0.0], 0.007)

# bicorne: a crescent with upswept ends, gold trim and pom-poms
HAT = HEAD + Vector((0, 0.01, 0.235))
crescent = lambda v: (v.x, v.y * (1 - 0.35 * abs(v.x) / 0.50), v.z + 0.62 * v.x * v.x + (0.05 if v.z > 0 else 0) * (1 - (v.x / 0.5) ** 2))
ball("crimson", HAT, (0.50, 0.185, 0.17), shape=crescent, ink=0.013)
trim = []
for i in range(9):
	x = -0.47 + i * 0.1175
	trim.append(HAT + Vector((x, -0.185 * math.sqrt(max(0, 1 - (x / 0.50) ** 2)) * (1 - 0.35 * abs(x) / 0.5) * 0.96, -0.085 + 0.62 * x * x)))
tube("gold", trim, [0.006] + [0.017] * 7 + [0.006], 0.006)
for sx in (-1, 1): ball("gold", HAT + Vector((sx * 0.50, 0, 0.62 * 0.25 + 0.02)), 0.062, ink=0.008, seg=20)
bpy.ops.mesh.primitive_cube_add(size=1)                                              # hat badge
bd = bpy.context.object
bd.data.transform(Matrix.Diagonal((0.07, 0.012, 0.07, 1)) @ Matrix.Rotation(math.radians(45), 4, "Y"))
bd.location = HAT + Vector((0, -0.185, 0.03))
dress(bd, "gold", 0.006)

bpy.context.view_layer.update()
headgrp = bpy.data.objects.new("headgrp", None); scene.collection.objects.link(headgrp)
headgrp.location = COL; headgrp.parent = turn
bpy.context.view_layer.update()
for o in list(scene.objects)[HEAD_START:]:
	if o.parent == turn and o != headgrp:
		o.parent = headgrp
		o.matrix_parent_inverse = headgrp.matrix_world.inverted()
headgrp.scale = (1.55, 1.55, 1.55)

# confetti in his wake
import random
random.seed(7)
for i in range(22):
	bpy.ops.mesh.primitive_cube_add(size=1)
	c = bpy.context.object
	c.data.transform(Matrix.Diagonal((0.035, 0.004, 0.022, 1)))
	c.location = (0.45 + random.random() * 0.75, 0.2 + random.random() * 0.5, 0.5 + random.random() * 2.4)
	c.rotation_euler = [random.random() * 6.28 for _ in range(3)]
	dress(c, random.choice(["gold", "crimson", "white", "yellow"]), 0)

turn.rotation_euler = (0, 0, math.radians(-34))

# ---------------------------------------------------------------- stage
cam_data = bpy.data.cameras.new("cam"); cam_data.type = "ORTHO"; cam_data.ortho_scale = 4.5
cam = bpy.data.objects.new("cam", cam_data); scene.collection.objects.link(cam)
cam.rotation_euler = (math.radians(87), 0, 0)
cam.location = (0.02, -9, 1.95 + 9 * math.tan(math.radians(3)))
scene.camera = cam

def sun(rot, energy, color):
	d = bpy.data.lights.new("sun", "SUN"); d.energy, d.color, d.angle = energy, color, math.radians(2)
	o = bpy.data.objects.new("sun", d); scene.collection.objects.link(o)
	o.rotation_euler = [math.radians(a) for a in rot]
sun((52, 0, -42), 3.0, (1, 1, 1))      # key, upper left
sun((-70, 0, 150), 1.4, (1, 1, 1))     # rim from behind: lights the far edges

world = bpy.data.worlds.new("w"); world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
scene.world = world
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
	try: scene.render.engine = eng; break
	except TypeError: pass
scene.render.film_transparent = True
scene.render.image_settings.file_format, scene.render.image_settings.color_mode = "PNG", "RGBA"
scene.view_settings.view_transform = "Standard"
scene.render.resolution_x, scene.render.resolution_y = 1000, 1500
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("ANIME_DONE")

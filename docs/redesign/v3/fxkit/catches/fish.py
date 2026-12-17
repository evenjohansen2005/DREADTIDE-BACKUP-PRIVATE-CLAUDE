# THE CATCHES OF THE FISHING PAGE: four fish built from one fish maker. Run: blender -b -P fish.py -- <name|all> <size> <frames> [samples]
#   What they are FOR: a catch hangs in the air about 260-340 px tall for one to two seconds, then flies into the bucket at about 90 px.
#   Rules followed (docs/blender): real form (a lofted body with a back, a belly, a tail stalk; fins with rays; eyes with lids), never balls and tubes;
#   lit glossy materials with a dark and a light anchor; THE FISH LOOKS AT THE VIEWER; a swimming loop of whole sine waves.
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'out')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
WHO = argv[0] if argv else 'all'; SIZE = int(argv[1]) if len(argv) > 1 else 512; FRAMES = int(argv[2]) if len(argv) > 2 else 12; SAMPLES = int(argv[3]) if len(argv) > 3 else 48
S9 = [0, .05, .15, .3, .5, .7, .85, .95, 1]
# ANIME, not lifelike (owner, 2026-12-13): a big head, huge eyes, one mood each, bold colour blocks, fins larger than life.
SPEC = {
  'small': dict(L=1.25, top=[.05, .3, .46, .5, .42, .28, .15, .085, .075], bot=[.05, .28, .44, .5, .42, .27, .15, .085, .075], wid=[.05, .24, .36, .38, .3, .19, .1, .045, .04],
                eye=.30, eye_s=.2, eye_z=.14, eye_y=.5, tail=dict(len=.62, fork=.5, spread=84), dorsal=(.3, .6, .26), mood='startled', kind='silver', yaw=48),
  'reef': dict(L=1.35, top=[.05, .3, .5, .58, .52, .38, .22, .12, .1], bot=[.05, .28, .46, .54, .48, .34, .2, .11, .1], wid=[.05, .24, .36, .4, .34, .22, .11, .05, .04],
               eye=.26, eye_s=.19, eye_z=.2, eye_y=.52, tail=dict(len=.55, fork=.15, spread=96), dorsal=(.24, .78, .26), mood='cheeky', kind='reef', yaw=46),
  'big': dict(L=1.9, top=[.06, .32, .52, .62, .56, .38, .2, .085, .07], bot=[.06, .3, .48, .56, .48, .3, .15, .075, .07], wid=[.06, .26, .4, .46, .4, .26, .12, .045, .035],
              eye=.25, eye_s=.19, eye_z=.24, eye_y=.56, tail=dict(len=.85, fork=.8, spread=96), dorsal=(.3, .52, .5), mood='angry', kind='tuna', yaw=44),
  'gold': dict(L=1.2, top=[.05, .3, .5, .58, .52, .36, .19, .1, .09], bot=[.05, .32, .54, .62, .55, .38, .2, .1, .09], wid=[.05, .27, .42, .46, .4, .26, .12, .05, .04],
               eye=.27, eye_s=.2, eye_z=.2, eye_y=.52, tail=dict(len=1.15, fork=.45, spread=118, flow=1), dorsal=(.26, .7, .36), mood='smug', kind='gold', yaw=44),
}
PITCH, ROLL = -16, -8
def gaze_of(sp):      # the direction to the camera, in the fish's own space: both eyes look at the viewer
    from mathutils import Euler
    M = Euler((math.radians(ROLL), math.radians(PITCH), math.radians(sp['yaw'])), 'XYZ').to_matrix()
    return (M.inverted() @ Vector((0, -1, .12))).normalized()
def prof(a, s): return float(np.interp(s, S9, a))
def smooth(a, b, x): t = max(0., min(1., (x - a) / (b - a))); return t * t * (3 - 2 * t)

def body(sp, bm, cols):
    L = sp['L']; NS, NR = 56, 28; rings = []
    for i in range(NS + 1):
        s = (i / NS) ** .92; x = s * L; ht, hb, w = prof(sp['top'], s) * L / 1.6, prof(sp['bot'], s) * L / 1.6, prof(sp['wid'], s) * L / 1.6; ring = []
        for j in range(NR):
            a = j / NR * math.tau; ca, sa = math.cos(a), math.sin(a); n = 2.0
            y = w * math.copysign(abs(ca) ** (2 / n), ca); z = (ht if sa > 0 else hb) * math.copysign(abs(sa) ** (2 / n), sa)
            v = bm.verts.new((x, y, z)); cols[v] = colour(sp, s, sa, 'body', abs(ca)); ring.append(v)
        rings.append(ring)
    for i in range(NS):
        for j in range(NR): bm.faces.new((rings[i][j], rings[i][(j + 1) % NR], rings[i + 1][(j + 1) % NR], rings[i + 1][j]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])

def colour(sp, s, up, part, side=1.0, t=0.0):
    k = sp['kind']; gill = part == 'body' and abs(s - (.335 - .06 * (1 - up * up))) < .009 and abs(up) < .8
    if k == 'silver':
        c = mix((1, 1, 1), (.05, .42, .95), smooth(-.2, .05, up))
        if part == 'fin': c = mix((.2, .55, .95), (.75, .92, 1), t)
        if part == 'body' and .1 < up < .2 and s > .36: c = (1., .86, .2)
    elif k == 'reef':
        o = (1., .3, .02); w = (1, 1, 1); b = (.02, .02, .04)
        if part == 'fin': return mix(o, b, smooth(.7, .86, t))
        c = mix(o, (1., .52, .1), smooth(-.3, -.9, up))
        for a0, a1 in ((.34, .44), (.6, .71), (.88, .97)):
            wob = .02 * math.sin(up * 4 + a0 * 30)
            if a0 - .025 + wob < s < a1 + .025 + wob: c = b
            if a0 + wob < s < a1 + wob: c = w
        return c
    elif k == 'tuna':
        c = mix((.93, .95, 1), (.05, .12, .42), smooth(-.12, .02, up))
        if part == 'fin': c = mix((.03, .07, .3), (.1, .25, .6), t)
        if part == 'finlet': c = (1., .78, .05)
        if part == 'trunk': c = mix((.8, .84, .93), (.05, .12, .42), smooth(-.3, .1, up))
    else:
        c = mix((1., .93, .6), (1., .6, .05), smooth(-.5, .5, up))
        if part == 'fin': c = mix((1., .55, .05), (1., .95, .7), t)
    if gill: c = tuple(x * .55 for x in c)
    return c
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

def fan(sp, bm, cols, root, a0, a1, length, outline, n=1, rays=13, segs=9, part='fin', thick=.012, base=0.0, wave=.012, plane='xz', lean=0.0, curl=0.0):
    """A fin: rays from a root point (or a root line: base = its length along x), in the xz plane, with a wavy membrane; outline(u) = ray length factor for u in 0..1."""
    grid = []
    for i in range(rays + 1):
        u = i / rays; a = math.radians(a0 + (a1 - a0) * u); Lr = length * outline(u); row = []
        for j in range(segs + 1):
            t = j / segs; r = Lr * t; bx = base * (u - .5) * (1 - t * .25)
            p = Vector((root[0] + bx + math.cos(a) * r, root[1] + math.sin(u * math.pi * rays * .5) * wave * t + lean * r + curl * r * r, root[2] + math.sin(a) * r))
            if plane == 'xy': p = Vector((root[0] + bx + math.cos(a) * r, root[1] + n * math.sin(a) * r, root[2] + math.sin(u * math.pi * rays * .5) * wave * t - r * .35))
            v1 = bm.verts.new(p + Vector((0, thick * (1 - t * .8), 0) if plane == 'xz' else (0, 0, thick * (1 - t * .8)))); v2 = bm.verts.new(p - Vector((0, thick * (1 - t * .8), 0) if plane == 'xz' else (0, 0, thick * (1 - t * .8))))
            c = colour(sp, 1, 0, part, 1, t); rib = .82 + .18 * abs(math.cos(u * math.pi * rays)); cols[v1] = cols[v2] = tuple(x * rib for x in c); row.append((v1, v2))
        grid.append(row)
    for i in range(rays):
        for j in range(segs):
            bm.faces.new((grid[i][j][0], grid[i + 1][j][0], grid[i + 1][j + 1][0], grid[i][j + 1][0])); bm.faces.new((grid[i][j][1], grid[i][j + 1][1], grid[i + 1][j + 1][1], grid[i + 1][j][1]))
        bm.faces.new((grid[i][segs][0], grid[i + 1][segs][0], grid[i + 1][segs][1], grid[i][segs][1]))
    for j in range(segs):
        bm.faces.new((grid[0][j][0], grid[0][j + 1][0], grid[0][j + 1][1], grid[0][j][1])); bm.faces.new((grid[rays][j][0], grid[rays][j][1], grid[rays][j + 1][1], grid[rays][j + 1][0]))

def build(name):
    sp = SPEC[name]; L = sp['L']; k = L / 1.6; bm = bmesh.new(); cols = {}
    body(sp, bm, cols)
    T = sp['tail']; hp = prof(sp['top'], .97) * k
    fork = T['fork']; flow = T.get('flow', 0)
    def tail_outline(u): e = abs(u - .5) * 2; return (1 - fork) + fork * e ** (1.5 if not flow else .9) + (.12 * math.sin(u * math.pi * 5) if flow else 0)
    fan(sp, bm, cols, (L * .965, 0, 0), -T['spread'] / 2, T['spread'] / 2, T['len'] * k, tail_outline, rays=17, segs=10, thick=.014 * k, wave=.02 * k * (2 if flow else 1), part='fin')
    d0, d1, dh = sp['dorsal']
    def dors_outline(u): return (.5 + .5 * abs(math.sin(u * math.pi * 4.5))) * math.sin(u * math.pi) ** .3 if name == 'gold' else (math.sin(u * math.pi) ** .55) * (1 - .35 * u)
    # the back fin stands on the back: a row of rays leaning backward, rooted along the top line
    for i in range(2):
        pass
    dn = 27 if name == 'gold' else 15; grid = []
    for i in range(dn + 1):
        u = i / dn; s = d0 + (d1 - d0) * u; x = s * L; zt = prof(sp['top'], s) * k * .96; h = dh * k * dors_outline(u) * (1.25 if (name == 'big' and u < .3) else 1); row = []
        for j in range(7):
            t = j / 6; p = Vector((x + h * t * .55, math.sin(u * math.pi * 7) * .012 * k * t, zt + h * t)); th = .014 * k * (1 - t * .8)
            v1 = bm.verts.new(p + Vector((0, th, 0))); v2 = bm.verts.new(p - Vector((0, th, 0))); c = colour(sp, s, 1, 'fin', 1, t); rib = .8 + .2 * abs(math.cos(u * math.pi * dn)); cols[v1] = cols[v2] = tuple(q * rib for q in c); row.append((v1, v2))
        grid.append(row)
    for i in range(dn):
        for j in range(6):
            bm.faces.new((grid[i][j][0], grid[i][j + 1][0], grid[i + 1][j + 1][0], grid[i + 1][j][0])); bm.faces.new((grid[i][j][1], grid[i + 1][j][1], grid[i + 1][j + 1][1], grid[i][j + 1][1]))
        bm.faces.new((grid[i][6][0], grid[i][6][1], grid[i + 1][6][1], grid[i + 1][6][0]))
    # belly fin and the two side fins
    fan(sp, bm, cols, (L * .68, 0, -prof(sp['bot'], .68) * k * .9), -125, -60, .26 * k * (1.7 if flow else 1), lambda u: .6 + .4 * math.sin(u * math.pi), rays=7, segs=5, thick=.01 * k, part='fin')
    fan(sp, bm, cols, (L * .5, 0, -prof(sp['bot'], .5) * k * .93), -120, -62, .2 * k * (1.7 if flow else 1), lambda u: .6 + .4 * math.sin(u * math.pi), rays=6, segs=5, thick=.01 * k, part='fin')
    for sd in (1, -1):
        w = prof(sp['wid'], .3) * k
        fan(sp, bm, cols, (L * .4, sd * w * .9, -prof(sp['bot'], .4) * k * .3), 8, 72, .42 * k * (1.3 if flow else 1), lambda u: .55 + .45 * math.sin(u * math.pi * .9 + .2), n=sd, rays=9, segs=6, thick=.009 * k, plane='xy', part='fin')
    if name == 'big':      # the little yellow fins before the tail, top and bottom: what makes a tuna a tuna
        for i in range(5):
            s = .76 + i * .042
            for sgn in (1, -1):
                z = (prof(sp['top'], s) if sgn > 0 else -prof(sp['bot'], s)) * k * .95
                fan(sp, bm, cols, (s * L, 0, z), 35 * sgn, 75 * sgn, .075 * k, lambda u: 1 - .5 * u, rays=3, segs=2, thick=.008 * k, part='finlet', wave=0)
    if name == 'big':
        NT, NRr = 26, 14; rings = []; base = Vector((.05 * L, 0, -.02 * k))
        for i in range(NT + 1):
            u = i / NT; ang = math.radians(200 + 150 * u * u); rad = .2 * k * (1 - u * .62); cx = base.x - .62 * k * u + .0 * k; cz = base.z - .5 * k * math.sin(u * math.pi * .62) + .34 * k * u * u
            tx, tz = -math.cos(math.radians(60 * u * u * 2.2)), -math.sin(math.radians(60 * (1 - 2.4 * u)))
            tl = math.hypot(tx, tz) or 1; tx, tz = tx / tl, tz / tl; ring = []; wr = 1 - .06 * (i % 3 == 0)
            for j in range(NRr):
                a = j / NRr * math.tau; oy, on = math.cos(a) * rad * wr, math.sin(a) * rad * wr
                v = bm.verts.new((cx - tz * on, oy, cz + tx * on)); c = colour(sp, 0, math.sin(a), 'trunk'); cols[v] = tuple(q * (.72 if i % 3 == 0 else 1) for q in c); ring.append(v)
            rings.append(ring)
        for i in range(NT):
            for j in range(NRr): bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % NRr], rings[i][(j + 1) % NRr]))
        bm.faces.new(rings[-1][::-1])
    bm.normal_update(); me = bpy.data.meshes.new(name); bm.to_mesh(me)
    ca = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); rest = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT')
    bm.verts.ensure_lookup_table()
    for i, v in enumerate(bm.verts): c = cols.get(v, (1, 0, 1)); ca.data[i].color = (c[0], c[1], c[2], 1); rest.data[i].vector = v.co
    bm.free(); ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob)
    for p in me.polygons: p.use_smooth = True
    sub = ob.modifiers.new('s', 'SUBSURF'); sub.levels = sub.render_levels = 2
    ob.data.materials.append(skin(sp))
    parts = [ob] + face(sp, name)
    return sp, ob, parts

def skin(sp):
    m = bpy.data.materials.new('skin'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    ca = nt.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'col'; nt.links.new(ca.outputs['Color'], b.inputs['Base Color'])
    gold = sp['kind'] == 'gold'
    b.inputs['Metallic'].default_value = .6 if gold else .0; b.inputs['Roughness'].default_value = .22 if gold else .3
    b.inputs['Coat Weight'].default_value = .9; b.inputs['Coat Roughness'].default_value = .05
    return m
def plain(name, col, rough=.2, metal=0, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = .6
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m

def ball(r, loc, mat, scale=(1, 1, 1), seg=32, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2, location=loc); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.scale = scale
    if rot is not None: o.rotation_euler = rot
    o.data.materials.append(mat); return o
def face(sp, name):
    """Anime eyes (white, a big iris, a pupil, two glints) that look at the viewer; a lid or brow that carries ONE mood; a mouth with an expression; a cheek mark."""
    L = sp['L']; k = L / 1.6; out = []; mood = sp['mood']; G = gaze_of(sp); hmax = max(sp['top']) * k; r = sp['eye'] * hmax * 1.9
    iris_col = {'small': (.05, .3, .75), 'reef': (.02, .02, .03), 'big': (.9, .06, .02), 'gold': (.05, .5, .3)}[name]
    white = plain('white', (.98, .98, .96), .06)
    for sd in (1, -1):
        s = sp['eye_s']; c = Vector((s * L, sd * prof(sp['wid'], s) * k * sp['eye_y'], prof(sp['top'], s) * k * sp['eye_z'] * 2))
        out.append(ball(r, c, white)); side = Vector((0, sd, 0)); d = (G * .8 + side * .55 + Vector((-.2, 0, 0))).normalized(); q = d.to_track_quat('Z', 'Y').to_euler()
        ir = {'startled': .5, 'cheeky': .56, 'angry': .5, 'smug': .6}[mood]
        out.append(ball(1, c + d * r * .8, plain('iris', iris_col, .12), (r * ir, r * ir, r * .24), 24, q))
        out.append(ball(1, c + d * r * .85, plain('pupil', (0, 0, 0), .04), (r * ir * .56, r * ir * .56, r * .22), 24, q))
        right = d.cross(Vector((0, 0, 1))).normalized(); upv = right.cross(d).normalized()
        for gx, gz, gr in ((-.34, .36, .2), (.28, -.26, .09)): out.append(ball(r * gr, c + (d + right * gx * .7 + upv * gz * .7).normalized() * r * 1.04, plain('glint', (1, 1, 1), .1, 0, 3.0), seg=12))
        lc = tuple(x * .78 for x in colour(sp, s, .9, 'body'))
        if mood in ('smug', 'cheeky', 'angry'):      # a lid over the top of the eye; its tilt and how far it comes down are the mood
            cover = {'smug': .5, 'cheeky': .24, 'angry': .3}[mood]; tilt = {'smug': -6, 'cheeky': 8, 'angry': 34}[mood]
            if mood == 'angry': lc = (.01, .02, .12)
            if mood == 'cheeky' and sd == 1: cover = .62       # a wink with the far eye
            bpy.ops.mesh.primitive_uv_sphere_add(radius=r * 1.06, segments=32, ring_count=20, location=c); lid = bpy.context.object; bpy.ops.object.shade_smooth()
            bmx = bmesh.new(); bmx.from_mesh(lid.data); bmesh.ops.bisect_plane(bmx, geom=bmx.verts[:] + bmx.edges[:] + bmx.faces[:], plane_co=(0, 0, r * 1.06 * (1 - 2 * cover)), plane_no=(0, 0, -1), clear_outer=False, clear_inner=True); bmx.to_mesh(lid.data); bmx.free()
            lid.rotation_euler = (math.radians(-14 * sd), math.radians(tilt), 0); so = lid.modifiers.new('t', 'SOLIDIFY'); so.thickness = r * .09; lid.data.materials.append(plain('lid', lc, .3)); out.append(lid)
        if mood in ('startled', 'cheeky', 'smug'):      # a cheek mark
            cs = s + .1; out.append(ball(1, Vector((cs * L, sd * prof(sp['wid'], cs) * k * .93, -prof(sp['bot'], cs) * k * .22)), plain('cheek', (1., .42, .5), .5), (r * .4, r * .1, r * .28), 16))
    lipc = tuple(min(1, x * .6) for x in colour(sp, .05, -.3, 'body')); zb = -prof(sp['bot'], .06) * k
    def lips(w, h, z, tiltdeg, x=.02):
        bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=.26, major_segments=32, minor_segments=12, location=(x * L, 0, z)); lip = bpy.context.object; bpy.ops.object.shade_smooth()
        lip.scale = (h, w, h * 1.05); lip.rotation_euler = (0, math.radians(90 - tiltdeg), 0); lip.data.materials.append(plain('lip', lipc, .22)); out.append(lip)
        out.append(ball(1, lip.location, plain('mouth', (.1, .0, .02), .7), (h * .85, w * .85, h * .85), 16, lip.rotation_euler)); return lip
    if mood == 'startled': lips(.11 * k, .1 * k, zb * .5, 8)                       # a round "o"
    if mood == 'smug': lips(.1 * k, .035 * k, zb * .55, 14)                        # pursed
    if mood == 'cheeky':
        lp = lips(.2 * k, .11 * k, zb * .8, 22, .035); out.append(ball(1, lp.location + Vector((-.03 * k, 0, -.05 * k)), plain('tongue', (1., .35, .42), .3), (.07 * k, .085 * k, .035 * k), 16, (0, math.radians(-30), 0)))
    if mood == 'angry':
        lp = lips(.3 * k, .15 * k, zb * 1.15, 30, .12)
        for i in range(9):      # teeth
            a = math.radians(-64 + i * 16); p = lp.location + Vector((-.05 * k * math.cos(a) * .5 + .02 * k, math.sin(a) * .25 * k, .075 * k * math.cos(a)))
            bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=.034 * k, depth=.085 * k, location=p, rotation=(math.radians(180), math.radians(-20), 0)); t = bpy.context.object; bpy.ops.object.shade_smooth(); t.data.materials.append(white); out.append(t)
        for sd in (1, -1):      # tusks beside the trunk
            bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=.065 * k, depth=.42 * k, location=(-.06 * k, sd * .24 * k, -.12 * k), rotation=(math.radians(-24 * sd), math.radians(-112), 0)); t = bpy.context.object; bpy.ops.object.shade_smooth(); t.data.materials.append(white); out.append(t)
    return out

def swim(parts, sp, phase, amp):
    """Bend everything along the spine: a wave that grows toward the tail. Rest positions are kept on each object."""
    L = sp['L']
    def spine(x): s = x / L; return amp * L * (max(0, s) + .12) ** 1.7 * math.sin(phase - s * 2.4)
    for ob in parts:
        if 'rest' not in ob: ob['rest'] = [c for v in ob.data.vertices for c in v.co]; ob['loc'] = list(ob.location); ob['rot'] = list(ob.rotation_euler)
        if ob.data.attributes.get('rest') is None and len(ob.data.vertices) < 3000 and ob.name not in SPEC:      # small rigid parts (eyes, lips): move as one
            x = ob['loc'][0]; dx = .01; y = spine(x); ang = math.atan2(spine(x + dx) - spine(x - dx), 2 * dx)
            c, s_ = math.cos(ang), math.sin(ang); ly = ob['loc'][1]
            ob.location = (x - ly * s_, y + ly * c, ob['loc'][2]); ob.rotation_euler = (ob['rot'][0], ob['rot'][1], ob['rot'][2] + ang)
        else:
            r = ob['rest']; co = np.array(r, dtype=np.float64).reshape(-1, 3); out = co.copy()
            xs = co[:, 0]; ys = np.array([spine(x) for x in xs]); dx = .01; ang = np.arctan2(np.array([spine(x + dx) - spine(x - dx) for x in xs]), 2 * dx)
            out[:, 0] = xs - co[:, 1] * np.sin(ang); out[:, 1] = ys + co[:, 1] * np.cos(ang)
            ob.data.vertices.foreach_set('co', out.ravel()); ob.data.update()

def stage():
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.render.use_persistent_data = True
    sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.resolution_x = sc.render.resolution_y = SIZE
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mp = nt.nodes.new('ShaderNodeMapRange'); ramp = nt.nodes.new('ShaderNodeValToRGB'); bg = nt.nodes.new('ShaderNodeBackground'); out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mp.inputs[0]); mp.inputs[1].default_value = -1; mp.inputs[2].default_value = 1; nt.links.new(mp.outputs[0], ramp.inputs[0])
    e = ramp.color_ramp.elements; e[0].position = 0; e[0].color = (.12, .10, .10, 1); e[1].position = 1; e[1].color = (.55, .5, .7, 1); m = ramp.color_ramp.elements.new(.5); m.color = (1., .5, .22, 1); m2 = ramp.color_ramp.elements.new(.44); m2.color = (.3, .2, .16, 1)
    nt.links.new(ramp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .7; nt.links.new(bg.outputs[0], out.inputs[0])       # a sunset sky above, the sea below: what the wet skin mirrors
    def area(loc, energy, size, col):
        bpy.ops.object.light_add(type='AREA', location=loc); l = bpy.context.object; l.data.energy = energy; l.data.size = size; l.data.color = col
        l.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-2.2, -5, 3.2), 520, 4, (1, .97, .92)); area((3.5, 3.2, 2.2), 900, 3, (1, .62, .25)); area((-4, 2.5, .5), 380, 3, (1, .5, .3)); area((1, -3, -3), 90, 4, (.4, .8, 1))      # key; the low sun behind, right; a second warm rim; sea light from below
    bpy.ops.object.camera_add(location=(0, -9, 0), rotation=(math.radians(90), 0, 0)); cam = bpy.context.object; sc.camera = cam; cam.data.type = 'PERSP'; cam.data.lens = 85
    return sc, cam

def pose(parts, sp, name):
    """Head toward the viewer and up, as if leaping out of the water; the body behind it."""
    L = sp['L']; bpy.ops.object.empty_add(location=(0, 0, 0)); root = bpy.context.object
    for ob in parts: ob.parent = root
    bpy.ops.object.empty_add(location=(0, 0, 0)); piv = bpy.context.object; root.parent = piv; root.location = (-L * .5, 0, 0)
    piv.rotation_euler = (math.radians(ROLL), math.radians(PITCH), math.radians(sp['yaw']))
    return piv
def bounds(parts):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); lo = Vector((1e9, 1e9, 1e9)); hi = -lo
    for ob in parts:
        ev = ob.evaluated_get(dg); M = ev.matrix_world
        for c in ev.bound_box:
            p = M @ Vector(c)
            for i in range(3): lo[i] = min(lo[i], p[i]); hi[i] = max(hi[i], p[i])
    return lo, hi
def render(name):
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob, do_unlink=True)
    sc, cam = stage(); sp, ob, parts = build(name); piv = pose(parts, sp, name)
    amp = {'small': .1, 'reef': .08, 'big': .07, 'gold': .095}[name]
    # FRAME FROM WHAT IS REALLY SEEN (lesson: a typed camera distance left the fish a fifth of the frame; bounding boxes were no better).
    # Two rounds of tiny probe pictures over the loop: find the figure's box in the picture, then move and pull the camera until it fills 90%.
    import numpy as np
    cam.data.lens = 70; fov = 2 * math.atan(18 / 70); dist = 9.0; cx = cz = 0.0; keep = (sc.render.resolution_x, sc.cycles.samples); P = 96
    for rnd in range(3):
        cam.location = (cx, -dist, cz); x0 = z0 = 1e9; x1 = z1 = -1e9; sc.render.resolution_x = sc.render.resolution_y = P; sc.cycles.samples = 1
        for f in range(0, 12, 3):
            swim(parts, sp, f / 12 * math.tau, amp); sc.render.filepath = os.path.join(OUT, '_probe.png'); bpy.ops.render.render(write_still=True)
            im = bpy.data.images.load(sc.render.filepath); px = np.array(im.pixels[:]).reshape(P, P, 4)[:, :, 3]; bpy.data.images.remove(im)
            ys, xs = np.where(px > .05)
            if len(xs): x0 = min(x0, xs.min()); x1 = max(x1, xs.max()); z0 = min(z0, ys.min()); z1 = max(z1, ys.max())
        view = 2 * dist * math.tan(fov / 2); cx += ((x0 + x1) / 2 - P / 2) / P * view; cz += ((z0 + z1) / 2 - P / 2) / P * view; dist *= max(x1 - x0, z1 - z0) / (P * .9)
    cam.location = (cx, -dist, cz); sc.render.resolution_x = sc.render.resolution_y = keep[0]; sc.cycles.samples = keep[1]
    for f in range(FRAMES):
        swim(parts, sp, f / FRAMES * math.tau, amp)
        piv.rotation_euler[1] = math.radians(PITCH + 4 * math.sin(f / FRAMES * math.tau))
        sc.render.filepath = os.path.join(OUT, '%s_%02d.png' % (name, f)); bpy.ops.render.render(write_still=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
for n in (SPEC if WHO == 'all' else [WHO]): render(n)
print('FISH DONE')

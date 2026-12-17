# tournament/fishlab.py: the 3D creature maker for the Fishing page's MODEL TOURNAMENT (owner, 2026-12-14: "make tons of different variations and find
# yourself a winner"). One body builder, many LOOKS (materials + line + camera), so a look costs a render, not a rebuild.
# Uses the figure kit's light and render (figures/kit/paint.py), so a fish stands in the same light as the accepted swordsman.
# Run: blender -b --python fishlab.py -- <ABS out dir> <kind> <look,look,...> <cam,cam,...> [chunk] [res]
# Fish space: s = 0 at the nose, 1 at the tail root; z up; y to the fish's left. The fish looks to -X (left on screen from the side camera at -Y).
import bpy, bmesh, math, sys, os
from mathutils import Vector, Euler
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', '..', '..', 'figures', 'kit')); sys.path.insert(0, HERE)
import mesh as kmesh, paint


# ---------- small helpers
def hexl(h):
    return paint.lin(h)[:3]


def mixc(a, b, t):
    t = max(0.0, min(1.0, t)); return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def sstep(a, b, x):
    if a == b: return 1.0 if x >= a else 0.0
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)


def prof(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return lambda s: kmesh.spline(xs, ys, min(max(s, xs[0]), xs[-1]))


def resamp(pts, n, sharp=False):
    """n+1 points along a polyline of (a, b), by chord length; smooth (Catmull-Rom) unless sharp"""
    d = [0.0]
    for i in range(1, len(pts)): d.append(d[-1] + math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    tot = d[-1] or 1.0; d = [x / tot for x in d]; out = []
    for i in range(n + 1):
        u = i / n
        if sharp:
            j = max(1, min(len(pts) - 1, next((k for k in range(1, len(d)) if d[k] >= u), len(pts) - 1))); t = 0 if d[j] == d[j - 1] else (u - d[j - 1]) / (d[j] - d[j - 1])
            out.append((pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t))
        else: out.append((kmesh.spline(d, [p[0] for p in pts], u), kmesh.spline(d, [p[1] for p in pts], u)))
    return out


def new_obj(name, verts, faces, cols, cls, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    ca = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols): ca.data[i].color = (c[0], c[1], c[2], 1.0)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o['cls'] = cls; return o


def flat(o, hexcol, cls=None):
    """give a kit-made part (tube, ball) the colour layer the lab's materials read"""
    me = o.data; ca = me.color_attributes.get('col') or me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); c = hexl(hexcol) if isinstance(hexcol, str) else hexcol
    for d in ca.data: d.color = (c[0], c[1], c[2], 1.0)
    if cls: o['cls'] = cls
    return o


# ---------- the body: a loft of egg-shaped sections along the spine
class Body:
    def __init__(self, sp):
        self.sp = sp; self.L = sp['L']; self.top = prof(sp['top']); self.bot = prof(sp['bot']); self.wid = prof(sp['wid']); self.mid = prof(sp.get('mid', [(0, 0), (1, 0)]))
        self.nose = sp.get('nose', 0.07); self.nt = sp.get('nt', 2.0); self.nb = sp.get('nb', 2.0); self.c = sp.get('chunk', 1.0)

    def sect(self, s):
        e = 1.0 if s >= self.nose else math.sqrt(max(0.0, 1 - (1 - max(s, 0) / self.nose) ** 2))
        return self.mid(s), max(1e-4, self.top(s) * e * self.c), max(1e-4, self.bot(s) * e * self.c), max(1e-4, self.wid(s) * e * self.c)

    def ztop(self, s): c, t, b, w = self.sect(s); return c + t
    def zbot(self, s): c, t, b, w = self.sect(s); return c - b

    def surf(self, s, z):
        """half width of the body at height z (body units)"""
        c, t, b, w = self.sect(s); h, n = (t, self.nt) if z >= c else (b, self.nb); v = min(1.0, abs(z - c) / h); return w * (1 - v ** n) ** (1.0 / n)

    def P(self, s, z, side=1, out=0.0):
        """a point on the skin (world units), pushed out by `out` body units"""
        return Vector(((s - 0.5) * self.L, side * (self.surf(s, z) + out) * self.L, z * self.L))

    def build(self, name='body', s0=0.0, s1=1.0, grow=0.0, arc=None, cls='skin', paintfn=None, NS=150, NA=96, zcut=None):
        """arc: half angle in degrees measured from the back line; None = closed. grow: the shell stands off the skin by this much (body units)."""
        L = self.L; verts = []; cols = []; faces = []; ring = NA if arc is None else NA + 1
        for i in range(NS + 1):
            s = s0 + (s1 - s0) * i / NS; c, t, b, w = self.sect(s)
            for k in range(ring):
                a = 2 * math.pi * k / NA if arc is None else math.radians(-arc + 2 * arc * k / NA); ca, sa = math.cos(a), math.sin(a); h, n = (t, self.nt) if ca >= 0 else (b, self.nb)
                v = math.copysign(abs(ca) ** (2.0 / n), ca); y = (w + grow) * math.copysign(abs(sa) ** (2.0 / n), sa); z = c + (h + grow) * v
                verts.append(((s - 0.5) * L, y * L, z * L)); cols.append(paintfn(s, v, 1 if y >= 0 else -1, z) if paintfn else (0.5, 0.5, 0.5))
        for i in range(NS):
            for k in range(NA if arc is None else NA):
                a = i * ring + k; b2 = i * ring + (k + 1) % ring; faces.append((a, b2, b2 + ring, a + ring))
        if arc is None:
            for i0, sx in ((0, s0), (NS, s1)):
                c, t, b, w = self.sect(sx); verts.append(((sx - 0.5) * L, 0, c * L)); cols.append(cols[i0 * ring]); p = len(verts) - 1
                for k in range(NA): faces.append((p, i0 * ring + k, i0 * ring + (k + 1) % NA))
        return new_obj(name, verts, faces, cols, cls)


# ---------- a fin: a ruled sheet between a root curve and an edge curve, thick at the root, thin at the edge, with rays
def fin(name, L, root, edge, th=(0.022, 0.003), y0=0.0, roll=0.0, side=1, rays=0, col=None, NU=44, NT=10, cls='fin', sharp=False, ray_depth=0.35, cup=0.0):
    R = resamp(root, NU, sharp); E = resamp(edge, NU, sharp); px, pz = root[0]; verts = []; cols = []; faces = []; ph = math.radians(roll) * side
    for sgn in (1, -1):
        for iu in range(NU + 1):
            u = iu / NU
            for it in range(NT + 1):
                t = it / NT; x = R[iu][0] + (E[iu][0] - R[iu][0]) * t; z = R[iu][1] + (E[iu][1] - R[iu][1]) * t
                h = (th[0] + (th[1] - th[0]) * t ** 0.6) * (1 + (ray_depth * math.cos(2 * math.pi * rays * u) * sstep(0.1, 0.4, t) if rays else 0))
                yl = sgn * h + cup * math.sin(math.pi * u) * t * side; dz = z - pz
                y = yl * math.cos(ph) - dz * math.sin(ph); zz = pz + yl * math.sin(ph) + dz * math.cos(ph)
                verts.append((((x - 0.5) * L), (y + side * y0) * L, zz * L)); cols.append(col(u, t) if col else (0.5, 0.5, 0.5))
    W = NT + 1; N1 = (NU + 1) * W
    for iu in range(NU):
        for it in range(NT):
            a = iu * W + it; faces.append((a, a + 1, a + W + 1, a + W)); faces.append((N1 + a, N1 + a + W, N1 + a + W + 1, N1 + a + 1))
        a = iu * W + NT; faces.append((a, N1 + a, N1 + a + W, a + W)); a = iu * W; faces.append((a, a + W, N1 + a + W, N1 + a))
    for it in range(NT):
        a = it; faces.append((a, N1 + a, N1 + a + 1, a + 1)); a = NU * W + it; faces.append((a, a + 1, N1 + a + 1, N1 + a))
    return new_obj(name, verts, faces, cols, cls)


# ---------- an eye: a glossy ball whose pole looks out of the head; iris, pupil (round or a slit) drawn by angle
def eye(name, centre, r, look, iris, pupil=(0.02, 0.02, 0.02), white=None, ir=0.62, pw=0.3, ph=0.3, cls='eye', glow=False):
    look = Vector(look).normalized(); up = Vector((0, 0, 1)); right = look.cross(up).normalized(); up = right.cross(look).normalized(); verts = []; cols = []; faces = []; NR, NA = 28, 40
    for i in range(NR + 1):
        th = math.pi * i / NR
        for k in range(NA):
            a = 2 * math.pi * k / NA; d = look * math.cos(th) + (right * math.cos(a) + up * math.sin(a)) * math.sin(th); verts.append(Vector(centre) + d * r)
            ex = math.sin(th) * math.cos(a); ez = math.sin(th) * math.sin(a); front = math.cos(th) > 0; c = white if white else iris
            if front:
                rr = math.hypot(ex, ez); c = mixc(iris, c, sstep(ir - 0.03, ir + 0.03, rr)) if white else iris
                c = mixc(c, mixc(c, (0, 0, 0), 0.55), sstep(ir - 0.16, ir, rr) * (1 - sstep(ir, ir + 0.04, rr)))        # a darker rim round the iris
                c = mixc(pupil, c, sstep(0.9, 1.1, math.sqrt((ex / pw) ** 2 + (ez / ph) ** 2)))
            cols.append(c)
    for i in range(NR):
        for k in range(NA):
            a = i * NA + k; b = i * NA + (k + 1) % NA; faces.append((a, b, b + NA, a + NA))
    return new_obj(name, verts, faces, cols, 'glow' if glow else cls)


def blob(name, centre, r, rot=(0, 0, 0), col='#333333', cls='skin', n=10, sides=18):
    o = kmesh.ball(r=r, n=n, sides=sides, name=name, col=col if isinstance(col, str) else '#888888', cls=cls, loc=centre, rot=rot, sub=1); return flat(o, col, cls)


def tube(name, pts, radii, col='#222222', cls='skin', sides=8):
    o = kmesh.tube(pts, radii, sides=sides, name=name, col=col if isinstance(col, str) else '#888888', cls=cls, sub=1); return flat(o, col, cls)


def cone(name, base, tip, r, col='#FFFFFF', cls='tooth', sides=8):
    base = Vector(base); tip = Vector(tip); return tube(name, [base, base + (tip - base) * 0.55, tip], [r, r * 0.62, r * 0.08], col=col, cls=cls, sides=sides)


# ---------- looks: materials by class. Every part has a colour layer 'col' and a class in o['cls'].
CLS = {  # class -> roughness, metallic, coat
    'skin': (0.34, 0.0, 0.55), 'fin': (0.30, 0.0, 0.45), 'eye': (0.06, 0.0, 1.0), 'metal': (0.36, 1.0, 0.0), 'gold': (0.22, 1.0, 0.0), 'tooth': (0.25, 0.0, 0.5), 'dark': (0.5, 0.0, 0.2), 'glow': (0.4, 0.0, 0.0), 'matte': (0.7, 0, 0)}


def material(cls, look):
    m = bpy.data.materials.new('m_%s_%s' % (cls, look)); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; Lk = nt.links.new
    at = N('ShaderNodeVertexColor'); at.layer_name = 'col'; out = N('ShaderNodeOutputMaterial'); r, met, coat = CLS.get(cls, CLS['skin'])
    if look.startswith('toon') and cls not in ('metal', 'gold', 'glow', 'eye'):
        d = N('ShaderNodeBsdfToon'); d.component = 'DIFFUSE'; d.inputs['Size'].default_value = 0.62; d.inputs['Smooth'].default_value = 0.03; Lk(at.outputs['Color'], d.inputs['Color'])
        g = N('ShaderNodeBsdfToon'); g.component = 'GLOSSY'; g.inputs['Size'].default_value = 0.28; g.inputs['Smooth'].default_value = 0.02; g.inputs['Color'].default_value = (1, 1, 1, 1)
        mx = N('ShaderNodeMixShader'); mx.inputs[0].default_value = 0.10; Lk(d.outputs[0], mx.inputs[1]); Lk(g.outputs[0], mx.inputs[2])
        em = N('ShaderNodeEmission'); em.inputs['Strength'].default_value = 0.22; Lk(at.outputs['Color'], em.inputs['Color'])          # keeps the shadow band coloured, never black
        ad = N('ShaderNodeAddShader'); Lk(mx.outputs[0], ad.inputs[0]); Lk(em.outputs[0], ad.inputs[1]); Lk(ad.outputs[0], out.inputs['Surface']); return m
    b = N('ShaderNodeBsdfPrincipled'); Lk(at.outputs['Color'], b.inputs['Base Color'])
    if look.startswith('matte') and cls in ('skin', 'fin'): r, coat = 0.62, 0.0
    if look.startswith('poly') and cls in ('skin', 'fin'): r, coat = 0.42, 0.25
    b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = met; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.12
    if cls == 'glow': Lk(at.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 6.0
    Lk(b.outputs[0], out.inputs['Surface']); return m


def shade(look):
    cache = {}
    for o in bpy.context.scene.objects:
        if o.type != 'MESH': continue
        cls = o.get('cls', 'skin')
        if cls not in cache: cache[cls] = material(cls, look)
        o.data.materials.clear(); o.data.materials.append(cache[cls])
        if look.startswith('poly') and cls in ('skin', 'fin', 'metal'):
            if not o.modifiers.get('dec'):
                for md in list(o.modifiers):
                    if md.type == 'SUBSURF': o.modifiers.remove(md)
                d = o.modifiers.new('dec', 'DECIMATE'); d.ratio = max(0.012, min(1.0, (700 if cls == 'skin' else 90) / max(1, len(o.data.polygons))))
            for p in o.data.polygons: p.use_smooth = False
    sc = bpy.context.scene; ink = look.endswith('ink'); sc.render.use_freestyle = ink
    if ink:
        sc.render.line_thickness = 2.6; vl = bpy.context.view_layer; fs = vl.freestyle_settings
        ls = fs.linesets[0] if fs.linesets else fs.linesets.new('ink'); ls.select_silhouette = True; ls.select_border = True; ls.select_crease = False; ls.select_external_contour = True
        ls.linestyle.color = (0.03, 0.05, 0.10); ls.linestyle.thickness = 2.6


def camera(yaw=0.0, elev=0.0, ortho=2.0, target=(0, 0, 0)):
    sc = bpy.context.scene; cd = bpy.data.cameras.new('cam'); cd.type = 'ORTHO'; cd.ortho_scale = ortho; cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
    y = math.radians(yaw); e = math.radians(elev); back = Vector((-math.sin(y) * math.cos(e), -math.cos(y) * math.cos(e), math.sin(e)))
    cam.location = Vector(target) + back * 8; cam.rotation_euler = back.to_track_quat('Z', 'Y').to_euler(); return cam


CAMS = {'side': (0, 0), 'q': (32, 10), 'q2': (-20, 8), 'hero': (48, 14)}


def run():
    import kinds
    a = sys.argv[sys.argv.index('--') + 1:]; out = a[0]; kind = a[1]; looks = a[2].split(','); cams = a[3].split(','); chunk = float(a[4]) if len(a) > 4 else 1.0; res = int(a[5]) if len(a) > 5 else 640
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    ext = kinds.KINDS[kind](chunk)            # builds the parts, returns the half extent to frame (x, z)
    paint.lights(target=(0, 0, 0))
    for look in looks:
        shade(look)
        for cn in cams:
            yaw, elev = CAMS[cn]; cam = camera(yaw, elev, ortho=ext[0] * 2.0)
            paint.render(os.path.join(out, '%s_%s_%s%s.png' % (kind, look, cn, '' if chunk == 1 else '_c%d' % round(chunk * 100))), cam, res=(res, int(res * ext[1] / ext[0])), samples=40)
            bpy.data.objects.remove(cam)


if __name__ == '__main__': run()

# figures/kit/paint.py: colour and light. Every part already carries o['col'] / o['cls']; here they become lit materials and a render.
import bpy, math, os
from mathutils import Vector

LOOK = {  # class -> roughness, metallic, clear coat, sheen
    'skin': (0.50, 0.0, 0.10, 0.0), 'cloth': (0.62, 0.0, 0.0, 0.35), 'hair': (0.52, 0.0, 0.06, 0.0), 'metal': (0.24, 1.0, 0.0, 0.0), 'gloss': (0.20, 0.0, 0.70, 0.0), 'glow': (0.5, 0.0, 0.0, 0.0)}


def lin(c):
    c = c.lstrip('#'); c = tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)); f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1.0)


def _principled(nt, cls):
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); r, m, coat, sheen = LOOK.get(cls, LOOK['cloth'])
    b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.15
    try: b.inputs['Sheen Weight'].default_value = sheen
    except Exception: pass
    return b


def materials(face=None):
    """face: (object, picture path, projector empty, half width, height): the drawn face is printed on the front of that object"""
    cache = {}
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or 'col' not in o: continue
        k = (o['col'], o['cls'])
        if face and o is face[0]:
            m = bpy.data.materials.new('face'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new; fo, path, proj, hw, hh = face
            tc = N('ShaderNodeTexCoord'); tc.object = proj; sep = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sep.inputs[0])
            def aff(sock, mul, add):
                n = N('ShaderNodeMath'); n.operation = 'MULTIPLY_ADD'; L(sock, n.inputs[0]); n.inputs[1].default_value = mul; n.inputs[2].default_value = add; return n.outputs[0]
            comb = N('ShaderNodeCombineXYZ'); L(aff(sep.outputs['X'], 0.5 / hw, 0.5), comb.inputs['X']); L(aff(sep.outputs['Z'], 1.0 / hh, 0.0), comb.inputs['Y'])
            img = N('ShaderNodeTexImage'); img.image = bpy.data.images.load(path); img.extension = 'CLIP'; img.interpolation = 'Cubic'; L(comb.outputs[0], img.inputs['Vector'])
            front = N('ShaderNodeMath'); front.operation = 'LESS_THAN'; L(sep.outputs['Y'], front.inputs[0]); front.inputs[1].default_value = -0.02
            fac = N('ShaderNodeMath'); fac.operation = 'MULTIPLY'; L(img.outputs['Alpha'], fac.inputs[0]); L(front.outputs[0], fac.inputs[1])
            mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'; L(fac.outputs[0], mix.inputs['Factor']); mix.inputs['A'].default_value = lin(o['col']); L(img.outputs['Color'], mix.inputs['B'])
            b = _principled(nt, 'skin'); L(mix.outputs['Result'], b.inputs['Base Color']); out = N('ShaderNodeOutputMaterial'); L(b.outputs[0], out.inputs['Surface'])
        else:
            if k not in cache:
                m = bpy.data.materials.new('m_' + o['col'][1:] + '_' + o['cls']); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); b = _principled(nt, o['cls']); b.inputs['Base Color'].default_value = lin(o['col'])
                if o['cls'] == 'glow': b.inputs['Emission Color'].default_value = lin(o['col']); b.inputs['Emission Strength'].default_value = 5.0
                out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], out.inputs['Surface']); cache[k] = m
            m = cache[k]
        o.data.materials.clear(); o.data.materials.append(m)


def lights(target=(0, 0, 0.95), key=1.0, rim=1.0, fill=1.0, sky=(0.50, 0.60, 0.85), sky_strength=0.42, key_col=(1.0, 0.95, 0.86), rim_col=(0.60, 0.82, 1.0), rim2_col=(1.0, 0.86, 0.62)):
    sc = bpy.context.scene
    for o in [o for o in sc.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
    def area(nm, pos, energy, colr, size):
        L = bpy.data.lights.new(nm, 'AREA'); L.energy = energy; L.color = colr; L.size = size; ob = bpy.data.objects.new(nm, L); sc.collection.objects.link(ob)
        ob.location = pos; ob.rotation_euler = (Vector(pos) - Vector(target)).to_track_quat('Z', 'Y').to_euler(); return ob
    area('key', (-2.4, -3.6, 3.4), 360 * key, key_col, 3.0); area('rim', (2.6, 2.8, 2.6), 620 * rim, rim_col, 2.0); area('rim2', (-2.8, 2.4, 2.0), 380 * rim, rim2_col, 2.0)
    area('fill', (3.0, -3.0, 1.0), 110 * fill, (0.85, 0.90, 1.0), 4.0)
    w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background')
    if bg: bg.inputs['Color'].default_value = (sky[0], sky[1], sky[2], 1); bg.inputs['Strength'].default_value = sky_strength


def render(path, cam, res=(768, 1152), samples=64, transparent=True):
    sc = bpy.context.scene; sc.camera = cam; r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = samples; c.use_denoising = True; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03
    c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 3; r.use_persistent_data = True
    r.resolution_x, r.resolution_y = res; r.resolution_percentage = 100; r.film_transparent = transparent; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    try: sc.view_settings.look = 'Medium High Contrast'
    except Exception: pass
    r.filepath = path; bpy.ops.render.render(write_still=True)


MOODS = {      # where the figure will stand decides its light
    'studio': dict(),
    'cabin': dict(key=0.62, fill=0.35, rim=0.9, sky=(0.20, 0.26, 0.50), sky_strength=0.16, key_col=(1.0, 0.70, 0.40), rim_col=(0.42, 0.60, 1.0), rim2_col=(1.0, 0.62, 0.30)),      # lantern from the left, moonlight from the portholes behind
}

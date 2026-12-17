# figures/kit/base.py: the starting point of every character: Blender Studio's CC0 stylized body, a skeleton fitted to it, and views to look at.
# Runs inside Blender. READ docs/blender/ FIRST.
import bpy, math, os
from mathutils import Vector, Matrix
BUNDLE = '/opt/blender/assets/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend'


def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene


def load_body(kind='male'):
    """append the stylized body (and its two eyes), moved so it stands on the origin facing -Y. Returns (body, [eyes])"""
    sc = bpy.context.scene; want = ['GEO-body_%s_stylized' % kind, 'GEO-body_%s_stylized.eye.L' % kind, 'GEO-body_%s_stylized.eye.R' % kind]
    with bpy.data.libraries.load(BUNDLE) as (src, dst): dst.objects = [n for n in want if n in src.objects]
    obs = {o.name: o for o in dst.objects}; body = obs[want[0]]
    for o in dst.objects:
        sc.collection.objects.link(o); [o.modifiers.remove(m) for m in list(o.modifiers)]
    bpy.context.view_layer.update()      # matrix_world of freshly appended objects is NOT valid before this (it cost a mangled bind once)
    eyes_w = {o.name: o.matrix_world.translation.copy() for o in dst.objects if o is not body}; bx = body.matrix_world.translation.x
    body.location = (0, 0, 0)
    for o in dst.objects:
        if o is not body: o.parent = None; o.location = (eyes_w[o.name].x - bx, eyes_w[o.name].y, eyes_w[o.name].z)
    bpy.context.view_layer.update()
    return body, [obs[n] for n in want[1:] if n in obs]


def joints(kind='male'):
    """joint positions read from the bundle's posable parts kit (each part's origin is its joint), in the body's space"""
    with bpy.data.libraries.load(BUNDLE) as (src, dst): dst.objects = [n for n in src.objects if ('_%s_primitive_stylized' % kind) in n and n.startswith('GEO-')]
    tmp = bpy.data.collections.new('tmpkit'); bpy.context.scene.collection.children.link(tmp)
    for o in dst.objects: tmp.objects.link(o)
    bpy.context.view_layer.update()
    cx = [o for o in dst.objects if o.name.startswith('GEO-pelvis')][0].matrix_world.translation.x; J = {}
    for o in dst.objects:
        p = o.matrix_world.translation; nm = o.name.replace('GEO-', '').replace('_%s_primitive_stylized' % kind, '')
        J[nm] = Vector((p.x - cx, p.y, p.z)); J[nm + ':dim'] = o.dimensions.copy(); J[nm + ':mat'] = o.matrix_world.to_3x3()
    for o in list(dst.objects): bpy.data.objects.remove(o)
    bpy.data.collections.remove(tmp)
    return J


def camera(sc, target=(0, 0, 0.9), dist=8, yaw=0, elev=0, ortho=2.0):
    cd = bpy.data.cameras.new('cam'); cd.type = 'ORTHO'; cd.ortho_scale = ortho; cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
    aim(cam, target, dist, yaw, elev); return cam


def aim(cam, target, dist, yaw, elev):
    y = math.radians(yaw); e = math.radians(elev); back = Vector((math.sin(y) * math.cos(e), -math.cos(y) * math.cos(e), math.sin(e)))
    cam.location = Vector(target) + back * dist; cam.rotation_euler = back.to_track_quat('Z', 'Y').to_euler()


def grey_views(out, name, views=((0, 0), (40, 5), (90, 0), (180, 0)), res=(512, 768), target=(0, 0, 0.9), ortho=2.0, color=(0.72, 0.72, 0.75)):
    """fast grey pictures (Workbench, about 1 s each) from several sides, pasted into one sheet"""
    from_names = []
    sc = bpy.context.scene; cam = sc.camera or camera(sc, target, ortho=ortho); cam.data.ortho_scale = ortho
    sc.render.engine = 'BLENDER_WORKBENCH'; sh = sc.display.shading; sh.light = 'MATCAP'; sh.color_type = 'SINGLE'; sh.single_color = color; sh.show_cavity = True; sh.cavity_type = 'BOTH'; sh.show_object_outline = False
    try: sh.studio_light = 'basic_1.exr'
    except Exception: sh.light = 'STUDIO'
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.film_transparent = False; sc.render.image_settings.file_format = 'PNG'
    if sc.world is None: sc.world = bpy.data.worlds.new('w')
    for i, (yaw, elev) in enumerate(views):
        aim(cam, target, 8, yaw, elev); sc.render.filepath = os.path.join(out, '%s_v%d.png' % (name, i)); bpy.ops.render.render(write_still=True); from_names.append(sc.render.filepath)
    return from_names


STAGE = dict(z=0.93, ortho=1.98, yaw=-14, elev=6, res=(384, 576))      # THE camera every figure's sprite frames and Roblox light are made with: the floor sits at the same height
#                                                                         in every frame (3% from the bottom), so figures stand on one line in the cabin without per-figure nudges.
def stage_camera(sc, x=0.0):
    """the stage camera, aimed at (x, 0, STAGE z). x slides the frame sideways for a figure whose prop sticks out to one side."""
    at = (x, 0, STAGE['z']); cam = camera(sc, at, ortho=STAGE['ortho']); aim(cam, at, 8, STAGE['yaw'], STAGE['elev']); return cam


def spread(objs, dg=None):
    """how far a figure reaches to the stage camera's left and right, in metres along the camera's own sideways axis (evaluated bounding boxes: a few mm generous).
    Collect it over every pose of an animation; `stage_fit` turns it into the camera's x. (The Sniper's waving hand left the frame: nothing measured his width.)"""
    dg = dg or bpy.context.evaluated_depsgraph_get(); y = math.radians(STAGE['yaw']); right = Vector((math.cos(y), math.sin(y), 0.0)); lo = 1e9; hi = -1e9
    for o in objs:
        ev = o.evaluated_get(dg)
        for c in ev.bound_box:
            d = (ev.matrix_world @ Vector(c)).dot(right); lo = min(lo, d); hi = max(hi, d)
    return lo, hi


def stage_fit(lo, hi, margin=0.02):
    """(camera x that centres the figure, its width, the width the frame can hold with the margin on both sides)"""
    full = STAGE['ortho'] * STAGE['res'][0] / STAGE['res'][1]; return (lo + hi) / 2 / math.cos(math.radians(STAGE['yaw'])), hi - lo, full * (1 - 2 * margin)

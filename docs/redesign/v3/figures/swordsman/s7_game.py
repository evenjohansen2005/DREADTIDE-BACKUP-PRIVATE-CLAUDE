# swordsman stage 7: the Roblox version. Opens s6.blend (figure + idle) and writes, for one size (hero or small):
#   game/swordsman_<size>.fbx / .glb / .blend, a texture per mood, report_<size>.json, and pictures of what an unlit viewport would show.
# Run: blender -b --python swordsman/s7_game.py -- <work folder> [hero|small]
import sys, os, math, json, time; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'kit'))
import bpy, base, rig, check, paint, game
args = sys.argv[sys.argv.index('--') + 1:]; OUT = args[0]; SIZE = (args[1:] or ['hero'])[0]; DST = os.path.join(HERE, 'game'); os.makedirs(DST, exist_ok=True); t0 = time.time()
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 's6.blend'))
arm = bpy.data.objects['rig']; sc = bpy.context.scene
TABLE = [  # part (name starts with), subdivision level to take it at, triangles it may keep. The whole figure must stay under Roblox's 20,000 a mesh, with room to spare.
    ('hair', None, 4400), ('head', 1, 1600), ('ear', 0, 110), ('GEO-body', 0, 2400), ('coat', 0, 3200), ('skirt', 1, 1800), ('trousers', 0, 420),
    ('collar', 0, 200), ('wrap', 0, 110), ('toggle', 0, 40), ('sashtail', 0, 90), ('sash', 1, 420), ('knot', 0, 70),
    ('bootfoot', 1, 300), ('boot', 1, 300), ('cuff', 0, 110), ('sole', 0, 70), ('armband', 0, 112), ('bandknot', 0, 50), ('bandtail', 0, 44),
    ('swA_saya', 1, 200), ('swB_saya', 1, 200), ('swC_saya', 1, 200), ('swA_tsuka', 0, 110), ('swB_tsuka', 0, 110), ('swC_tsuka', 0, 110),
    ('swA_tsuba', 0, 60), ('swB_tsuba', 0, 60), ('swC_tsuba', 0, 60), ('sw', 0, 36)]
FRONT = (0, 1, 0)      # cut these in a front and a back half (the figure faces -Y), so the face and the chest are each one piece of texture
AXES = {'head': FRONT, 'hair': FRONT, 'coat': FRONT, 'skirt': FRONT, 'collar': FRONT}
DENSITY = {'head': lambda c, n: 2.3 if n.y < 0 else 0.45, 'ear': 1.2, 'GEO-body': 1.25, 'trousers': 0.55, 'sole': 0.45, 'hair': 0.95, 'sw': 1.15}      # texture pixels go where the eye goes
LOD = {'hero': dict(scale=1.0, tex=1024), 'small': dict(scale=0.34, tex=512)}[SIZE]
HIDES = {'head': ['hair']}      # the scalp under the hair is never seen: cut it
g, src, report, islands = game.build(arm, TABLE, name='SwordsmanMesh', scale=LOD['scale'], axes=AXES, density=DENSITY, hides=HIDES)
tri = len(g.data.loop_triangles); infl = check.skin(g); verts = len(g.data.vertices); fill, overlap = check.atlas(g, 512)
cam = base.camera(sc, (-0.10, 0, 0.93), ortho=1.98); base.aim(cam, (-0.10, 0, 0.93), 8, -14, 6)      # the camera the sprites were rendered from: the game shows him from here
tex = {}; hits = {}; SPP = 64
face_node = [n for n in bpy.data.objects['head'].data.materials[0].node_tree.nodes if n.bl_idname == 'ShaderNodeTexImage' and n.name != 'BAKE'][0]; shut = bpy.data.images.load(os.path.join(OUT, 'face_blink.png'))
for mood in ('cabin', 'studio'):
    img, hits[mood] = game.bake(g, arm, src, cam, mood, tex=LOD['tex'], samples=SPP)
    tex[mood] = game.save_texture(img, os.path.join(DST, 'swordsman_%s_%s.png' % (SIZE, mood)))
img, _ = game.bake(g, arm, src, cam, 'cabin', tex=LOD['tex'], samples=SPP, swap=(face_node, shut)); tex['blink'] = game.save_texture(img, os.path.join(DST, 'swordsman_%s_cabin_blink.png' % SIZE))
img, hits['neutral'] = game.bake(g, arm, src, cam, 'studio', tex=LOD['tex'], samples=SPP, neutral=True); tex['neutral'] = game.save_texture(img, os.path.join(DST, 'swordsman_%s_neutral.png' % SIZE))
arm.data.pose_position = 'POSE'
for o in src: o.hide_render = True; o.hide_viewport = True
game.one_material(g, tex['cabin'], 'SwordsmanMat'); kinds = game.keyed_channels(arm)
game.roblox_names(arm); end = game.retime(arm, 32)
bones = [b.name for b in arm.data.bones]; deform = [b.name for b in arm.data.bones if b.use_deform]
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(DST, 'swordsman_%s.blend' % SIZE))
bpy.ops.object.select_all(action='DESELECT'); g.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
res = {}
try:
    bpy.ops.export_scene.gltf(filepath=os.path.join(DST, 'swordsman_%s.glb' % SIZE), use_selection=True, export_animations=True, export_format='GLB'); res['glb'] = os.path.getsize(os.path.join(DST, 'swordsman_%s.glb' % SIZE))
except Exception as e: res['glb'] = 'failed: ' + str(e)[:160]
try:
    bpy.ops.export_scene.fbx(filepath=os.path.join(DST, 'swordsman_%s.fbx' % SIZE), use_selection=True, object_types={'ARMATURE', 'MESH'}, add_leaf_bones=False, bake_anim=True, bake_anim_use_all_bones=True,
                             bake_anim_use_nla_strips=False, bake_anim_use_all_actions=False, bake_anim_simplify_factor=0.0, apply_scale_options='FBX_SCALE_UNITS', path_mode='COPY', embed_textures=True)
    res['fbx'] = os.path.getsize(os.path.join(DST, 'swordsman_%s.fbx' % SIZE))
except Exception as e: res['fbx'] = 'failed: ' + str(e)[:160]
rep = {'size': SIZE, 'triangles': tri, 'vertices': verts, 'limit': 20000, 'max_bones_on_a_vertex': infl, 'bones': len(bones), 'deform_bones': len(deform), 'texture': LOD['tex'], 'texture_islands': islands,
       'texture_used': round(fill, 3), 'texture_overlap': round(overlap, 4), 'rays_that_found_the_detailed_figure': {k: round(v, 3) for k, v in hits.items()}, 'animation_frames_at_30': end, 'animated_channels': kinds,
       'files': res, 'parts': [{'part': a, 'before': b, 'after': c} for a, b, c in report], 'bone_names': bones, 'seconds': round(time.time() - t0, 1)}
json.dump(rep, open(os.path.join(DST, 'report_%s.json' % SIZE), 'w'), indent=1)
print('S7 %s: triangles %d (limit 20000), vertices %d, max bones on a vertex %d, bones %d, islands %d, texture used %.0f%%, overlap %.2f%%, rays hit %s, channels %s, anim frames %d, files %s' % (
    SIZE, tri, verts, infl, len(bones), islands, fill * 100, overlap * 100, {k: round(v, 3) for k, v in hits.items()}, kinds, end, res))
# what Roblox would show: the picture with no light on it, from the game's camera, every third frame (the poses that were keyed) so it can be laid over the sprite frames
PV = os.path.join(OUT, 'game_%s' % SIZE); os.makedirs(PV, exist_ok=True)
for mood in ('cabin', 'studio'):
    game.unlit(g, tex[mood])
    for i in range(32):
        if mood == 'cabin' and i in (22, 23): game.unlit(g, tex['blink'])
        sc.frame_set(1 + 3 * i); game.shot(os.path.join(PV, '%s_f%02d.png' % (mood, i)), cam)
        if mood == 'cabin' and i in (22, 23): game.unlit(g, tex[mood])
game.unlit(g, tex['cabin'], cull=True); sc.frame_set(1); game.shot(os.path.join(PV, 'cabin_cull.png'), cam, res=(512, 768))
game.unlit(g, tex['studio'])
for v, yaw in (('q34', 38), ('back', 160), ('front', -14)):
    cam.data.ortho_scale = 2.02; base.aim(cam, (0, 0, 0.93), 8, yaw, 6); game.shot(os.path.join(PV, 'studio_%s.png' % v), cam, res=(512, 768))
game.unlit(g, tex['neutral']); base.aim(cam, (0, 0, 0.93), 8, 38, 6); game.shot(os.path.join(PV, 'neutral_q34.png'), cam, res=(512, 768))
print('S7 done in %.0f s' % (time.time() - t0))

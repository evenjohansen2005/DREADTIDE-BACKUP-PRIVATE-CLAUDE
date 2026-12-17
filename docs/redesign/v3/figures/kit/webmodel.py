# figures/kit/webmodel.py: the game model as a file a web page can load (the artifact host serves .json, not .glb).
# Geometry, skin and animation only: the page puts the baked texture on itself. The .json holds the .glb as base64.
#   blender -b <figure>_<size>.blend --python kit/webmodel.py -- <out.json>
import bpy, sys, os, json, base64, tempfile
out = sys.argv[sys.argv.index('--') + 1]; sc = bpy.context.scene
g = [o for o in sc.objects if o.type == 'MESH' and not o.hide_render][0]; arm = [o for o in sc.objects if o.type == 'ARMATURE'][0]
for o in sc.objects: o.select_set(False)
g.hide_viewport = False; g.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
tmp = os.path.join(tempfile.mkdtemp(), 'm.glb')
bpy.ops.export_scene.gltf(filepath=tmp, use_selection=True, export_animations=True, export_format='GLB', export_materials='NONE', export_texcoords=True, export_normals=False)
raw = open(tmp, 'rb').read(); json.dump({'what': 'a binary glTF model (geometry, skeleton, one animation; no texture), base64', 'bytes': len(raw), 'glb': base64.b64encode(raw).decode('ascii')}, open(out, 'w'))
print('WEBMODEL', out, len(raw), os.path.getsize(out))

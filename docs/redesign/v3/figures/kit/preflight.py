# figures/kit/preflight.py: the Roblox pre-flight. Opens a finished game file and checks every rule we know Roblox has, so a fault is
# found here and not after an upload. Rules and their sources: docs/blender/07-animation-and-roblox.md.
#   blender -b <figure>_hero.blend --python kit/preflight.py            (prints one line per rule, PASS or FAIL, and writes preflight.json beside the file)
import bpy, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check, game

sc = bpy.context.scene; meshes = [o for o in sc.objects if o.type == 'MESH' and not o.hide_render]; arms = [o for o in sc.objects if o.type == 'ARMATURE']
rows = []


def rule(name, ok, detail, hard=True): rows.append({'rule': name, 'ok': bool(ok), 'detail': detail, 'must': hard}); print('%s  %-44s %s' % ('PASS' if ok else ('FAIL' if hard else 'NOTE'), name, detail))


rule('one mesh, one skeleton', len(meshes) == 1 and len(arms) == 1, '%d mesh, %d skeleton' % (len(meshes), len(arms)))
g = meshes[0]; arm = arms[0]; me = g.data; me.calc_loop_triangles(); tri = len(me.loop_triangles)
rule('at most 20,000 triangles', tri <= 20000, '%d (%.0f%% of the limit)' % (tri, tri / 200.0))
rule('room to spare (under 19,000)', tri <= 19000, '%d' % tri, hard=False)
infl = check.skin(g); sums = [sum(x.weight for x in v.groups) for v in me.vertices]
rule('at most 4 bones on a vertex', infl <= 4, 'most: %d' % infl)
rule('weights add up to 1', min(sums) > 0.99 and max(sums) < 1.01, 'lowest %.3f, highest %.3f' % (min(sums), max(sums)))
flat = lambda o: all(abs(s - 1) < 1e-4 for s in o.scale) and all(abs(r) < 1e-4 for r in o.rotation_euler)
rule('skeleton and mesh at scale 1, rotation 0', flat(arm) and flat(g), 'skeleton %s, mesh %s' % (tuple(round(s, 3) for s in arm.scale), tuple(round(s, 3) for s in g.scale)))
names = [b.name for b in arm.data.bones]; root = arm.data.bones[0]
rule('root bone at the origin, no weights', root.parent is None and root.head_local.length < 1e-5 and not root.use_deform, '%s at %s' % (root.name, tuple(round(c, 4) for c in root.head_local)))
bad = [n for n in names if '.' in n or ' ' in n or n.lower().endswith(('_joint', '_jnt', '_bone', '_bind', '_loc'))]
rule('bone names plain and unique', not bad and len(set(names)) == len(names) and g.name not in names and me.name not in names, 'bad: %s' % (bad or 'none'))
used = {vg.index for vg in g.vertex_groups if vg.name in arm.data.bones}; has = set()
for v in me.vertices:
    for x in v.groups:
        if x.weight > 1e-4: has.add(x.group)
weighted = {vg.name for vg in g.vertex_groups if vg.index in has}; empty = [n for n in names if n not in weighted and n != root.name]
act = arm.animation_data.action if arm.animation_data else None; moving = set(); kinds = {}; seam = 0.0; span = (0, 0)
if act:
    fcs = game.fcurves(act); span = tuple(int(x) for x in act.frame_range)
    for fc in fcs:
        vals = [kp.co.y for kp in fc.keyframe_points]; kind = fc.data_path.rsplit('.', 1)[-1]
        if max(vals) - min(vals) > 1e-5:
            kinds[kind] = kinds.get(kind, 0) + 1
            if 'pose.bones["' in fc.data_path: moving.add(fc.data_path.split('"')[1])
        seam = max(seam, abs(fc.evaluate(span[0]) - fc.evaluate(span[1])))
lost = sorted(b for b in moving if b in empty)
rule('every bone that moves carries some skin', not lost, 'moving bones with no weights: %s (Roblox drops bones without weights unless "Keep Zero Influence Bones" is ticked at import)' % (lost or 'none'))
rule('bones without weights', True, '%s' % (empty or 'none'), hard=False)
rule('animation moves by rotation and position only', set(kinds) <= {'rotation_quaternion', 'rotation_euler', 'location'}, '%s' % kinds)
rule('the skeleton object itself is not animated', not any(not fc.data_path.startswith('pose.bones') for fc in (game.fcurves(act) if act else [])), 'ok')
rule('30 frames a second or more', sc.render.fps >= 30, '%d fps, frames %d to %d (%.2f s)' % (sc.render.fps, span[0], span[1], (span[1] - span[0]) / float(sc.render.fps)))
rule('the loop closes (last pose = first pose)', seam < 1e-4, 'largest difference %.6f' % seam)
uvs = me.uv_layers; out = 0
if uvs:
    for d in uvs.active.data:
        if d.uv.x < -1e-4 or d.uv.x > 1.0001 or d.uv.y < -1e-4 or d.uv.y > 1.0001: out += 1
fill, overlap = check.atlas(g, 512) if uvs else (0, 1)
rule('one material, one texture layout', len(me.materials) == 1 and len(uvs) == 1, '%d material, %d layout' % (len(me.materials), len(uvs)))
rule('texture layout inside the picture, nothing on top of anything', out == 0 and overlap < 0.005, '%d corners outside, %.2f%% overlapping, %.0f%% of the picture used' % (out, overlap * 100, fill * 100))
imgs = [n.image for m in me.materials for n in m.node_tree.nodes if n.bl_idname == 'ShaderNodeTexImage' and n.image]
rule('texture 1024 px or smaller', bool(imgs) and all(max(i.size) <= 1024 for i in imgs), ', '.join('%s %dx%d' % (i.name, i.size[0], i.size[1]) for i in imgs) or 'no picture')
fails = [r for r in rows if not r['ok'] and r['must']]
print('PREFLIGHT %s: %d rules, %d failed' % (os.path.basename(bpy.data.filepath), len(rows), len(fails)))
json.dump({'file': os.path.basename(bpy.data.filepath), 'failed': len(fails), 'rules': rows}, open(os.path.splitext(bpy.data.filepath)[0] + '_preflight.json', 'w'), indent=1)

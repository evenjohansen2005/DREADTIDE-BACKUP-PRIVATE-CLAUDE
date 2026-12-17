# The Beli coin: one hero still (512) and a 16-frame spin (128 each) for flying coins. Run: blender -b -P coin.py
import bpy, math, os, sys
OUT=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=48; sc.cycles.use_denoising=True
sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
# world: a warm gradient so the gold has something to mirror
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; nt.nodes.clear()
tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); ramp=nt.nodes.new('ShaderNodeValToRGB')
mp=nt.nodes.new('ShaderNodeMapRange'); bg=nt.nodes.new('ShaderNodeBackground'); out=nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(tc.outputs['Generated'],sep.inputs[0]); nt.links.new(sep.outputs['Z'],mp.inputs[0]); mp.inputs[1].default_value=-1; mp.inputs[2].default_value=1
nt.links.new(mp.outputs[0],ramp.inputs[0])
e=ramp.color_ramp.elements; e[0].position=0.0; e[0].color=(0.10,0.04,0.01,1); e[1].position=1.0; e[1].color=(1.0,0.93,0.75,1)
m=ramp.color_ramp.elements.new(0.5); m.color=(0.55,0.28,0.08,1)
m2=ramp.color_ramp.elements.new(0.62); m2.color=(1.0,0.82,0.5,1)
nt.links.new(ramp.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=0.75; nt.links.new(bg.outputs[0],out.inputs[0])
def mat(name,col,rough,metal=1.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough; return m
gold=mat('gold',(0.95,0.55,0.07),0.24); deep=mat('deep',(0.62,0.24,0.02),0.46); pale=mat('pale',(1.0,0.74,0.22),0.18)
# body
bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=1.0,depth=0.20); body=bpy.context.object; body.data.materials.append(gold)
bv=body.modifiers.new('b','BEVEL'); bv.width=0.035; bv.segments=4; bpy.ops.object.shade_smooth()
parts=[body]
for s in (1,-1):
    bpy.ops.mesh.primitive_torus_add(major_radius=0.90,minor_radius=0.055,major_segments=96,minor_segments=16,location=(0,0,s*0.085)); r=bpy.context.object; r.data.materials.append(pale); bpy.ops.object.shade_smooth(); parts.append(r)
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=0.80,depth=0.03,location=(0,0,s*0.09)); d=bpy.context.object; d.data.materials.append(deep); parts.append(d)
    # rim studs
    for i in range(24):
        a=i/24*math.tau
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.028,segments=10,ring_count=6,location=(0.70*math.cos(a),0.70*math.sin(a),s*0.105)); st=bpy.context.object; st.data.materials.append(pale); parts.append(st)
    # the B with two strokes (the Beli sign)
    bpy.ops.object.text_add(location=(0,0,s*0.105)); t=bpy.context.object; t.data.body='B'; t.data.align_x='CENTER'; t.data.align_y='CENTER'; t.data.size=1.0; t.data.extrude=0.04; t.data.bevel_depth=0.045; t.data.offset=0.012; t.scale=(1.12,1,1)
    if s==-1: t.rotation_euler=(0,math.pi,0)      # turned about the coin's upright axis, so the back reads the right way round when it comes to the front
    t.data.materials.append(pale); parts.append(t)
    for dx in (-0.11,0.07):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(dx-0.03,0,s*0.10)); bar=bpy.context.object; bar.scale=(0.055,1.02,0.05); bar.data.materials.append(pale); parts.append(bar)
bpy.ops.object.empty_add(location=(0,0,0)); root=bpy.context.object
for p in parts: p.parent=root
root.rotation_euler=(math.radians(90),0,0)       # stand the coin up, face to -Y
bpy.ops.object.empty_add(location=(0,0,0)); spin=bpy.context.object; root.parent=spin
# lights
def area(loc,rot,energy,size,col=(1,1,1)):
    bpy.ops.object.light_add(type='AREA',location=loc,rotation=rot); l=bpy.context.object; l.data.energy=energy; l.data.size=size; l.data.color=col
area((-2.5,-4,3),(math.radians(60),0,math.radians(-30)),420,2.5,(1,0.95,0.85)); area((3,-3,-1),(math.radians(100),0,math.radians(40)),120,3,(1,0.6,0.3)); area((0,3,2),(math.radians(-60),0,0),300,4,(1,0.85,0.6))
bpy.ops.object.camera_add(location=(0,-6,0),rotation=(math.radians(90),0,0)); cam=bpy.context.object; sc.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=2.3
# hero still, a little turned so the edge and the light show
spin.rotation_euler=(math.radians(-8),0,math.radians(-22)); sc.render.resolution_x=sc.render.resolution_y=512; sc.cycles.samples=96
sc.render.filepath=os.path.join(OUT,'coin_hero.png'); bpy.ops.render.render(write_still=True)
# spin: 16 frames, half a turn is enough (both faces are the same)
sc.render.resolution_x=sc.render.resolution_y=128; sc.cycles.samples=40
for i in range(16):
    spin.rotation_euler=(math.radians(-10),0,math.pi*i/16)
    sc.render.filepath=os.path.join(OUT,'spin_%02d.png'%i); bpy.ops.render.render(write_still=True)
print('COIN DONE')

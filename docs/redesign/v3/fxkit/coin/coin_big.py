# The big coin in the middle of the test scene: 24 frames over half a turn at 320 px (both faces are the same, so half a turn loops).
import bpy, math, os
OUT=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(OUT,'coin.py')).read().split("# hero still")[0])
sc.render.resolution_x=sc.render.resolution_y=320; sc.cycles.samples=56
for i in range(24):
    spin.rotation_euler=(math.radians(-9),0,math.pi*i/24)
    sc.render.filepath=os.path.join(OUT,'big_%02d.png'%i); bpy.ops.render.render(write_still=True)
print('BIG DONE')

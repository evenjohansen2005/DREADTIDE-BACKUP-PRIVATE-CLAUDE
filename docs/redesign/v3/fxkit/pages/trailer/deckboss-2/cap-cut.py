# python3 cap-cut.py : after `node deck-capture.js`, cut cap/ into the layers the page uses (lights.png, rail.png, crew-*.png); deletes cap/spr*.png
from PIL import Image
import numpy as np, glob, os
os.chdir('cap')
f=np.array(Image.open('full0.png').convert('RGB')).astype(int); b=np.array(Image.open('bg.png').convert('RGB')).astype(int)
L=np.zeros((720,1280,4),np.uint8)   # the deck's lanterns (mast lanterns + the enemy ship's windows), so they can go out
boxes=[(106,168,168,230),(442,168,498,224)]+[(x0,352,x0+56,402) for x0 in (618,726,834,942,1050,1158)]
src=f.copy(); src[352:402,942:998]=f[352:402,1050:1106]   # a boarder stood in front of that window: copy its neighbour
for (x0,y0,x1,y1) in boxes:
  d=np.abs(src[y0:y1,x0:x1]-b[y0:y1,x0:x1]).sum(2)>6
  L[y0:y1,x0:x1,:3]=src[y0:y1,x0:x1]; L[y0:y1,x0:x1,3]=d*255
Image.fromarray(L).save('lights.png')
gap={(58,34,32),(74,48,88),(42,24,24),(91,56,91)}   # our rail (top bar, posts, bulwark) as a mask, so a boss can be BEHIND it
R=np.zeros((720,1280,4),np.uint8); R[...,:3]=b; R[398:406,:,3]=255; R[424:447,:,3]=255
for x in range(1280):
  if tuple(b[414,x]) not in gap: R[406:424,x,3]=255
Image.fromarray(R).save('rail.png')
for k,(x0,x1) in {'sorrel':(160,250),'wren':(250,342),'cap':(342,456)}.items():   # 24 idle frames (50 ms apart) per crew member
  st=Image.new('RGBA',((x1-x0)*24,178))
  for i in range(24):
    a=np.array(Image.open('spr%02d.png'%i).convert('RGBA'))[336:514,x0:x1].copy(); a[(a[...,0]==255)&(a[...,1]==0)&(a[...,2]==255)]=0
    st.paste(Image.fromarray(a),(i*(x1-x0),0))
  st.save('crew-'+k+'.png')
for p in glob.glob('spr*.png'): os.remove(p)

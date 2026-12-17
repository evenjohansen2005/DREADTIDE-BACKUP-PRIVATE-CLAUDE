# The kit's light pictures: white with transparency, so one picture takes any colour (Roblox: ImageColor3 / the particle's Color).
# Run: python3 make_sprites.py   -> sprites/*.png
import numpy as np, os
from PIL import Image, ImageFilter
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sprites'); os.makedirs(OUT,exist_ok=True)
rng=np.random.default_rng(7)
def grid(n):
    y,x=np.mgrid[0:n,0:n].astype(np.float32); c=(n-1)/2; x=(x-c)/c; y=(y-c)/c; return x,y,np.sqrt(x*x+y*y),np.arctan2(y,x)
def save(a,name):
    a=np.clip(a,0,1); im=np.zeros(a.shape+(4,),np.uint8); im[...,:3]=255; im[...,3]=(a*255+0.5).astype(np.uint8); Image.fromarray(im,'RGBA').save(os.path.join(OUT,name),optimize=True); print(name,a.shape)
# soft glow: a bright core and a long tail
x,y,r,t=grid(256); save(np.clip(1-r,0,1)**2.2*0.85+np.exp(-(r/0.16)**2)*0.6,'glow.png')
# spark: a four-point star with a hot centre
x,y,r,t=grid(128); arm=np.exp(-(np.abs(x)/0.035)**1.0)*np.clip(1-np.abs(y),0,1)**3+np.exp(-(np.abs(y)/0.035)**1.0)*np.clip(1-np.abs(x),0,1)**3
save(arm*0.9+np.exp(-(r/0.13)**2),'spark.png')
# rays: a wheel of light shafts of uneven width, fading out toward the rim and soft at the hub
x,y,r,t=grid(768); a=np.zeros_like(r)
for i in range(26):
    c=rng.uniform(-np.pi,np.pi); w=rng.uniform(0.018,0.075); s=rng.uniform(0.35,1.0); d=np.angle(np.exp(1j*(t-c))); a+=s*np.exp(-(d/w)**2)
a=np.clip(a,0,1.2)*np.clip(1-r,0,1)**1.35*np.clip(r/0.10,0,1)**0.8; save(a*0.9,'rays.png')
# ring: a thin soft shockwave
x,y,r,t=grid(512); save(np.exp(-((r-0.88)/0.030)**2)+0.35*np.exp(-((r-0.86)/0.09)**2),'ring.png')
# puff: a lumpy soft cloud
x,y,r,t=grid(128); a=np.zeros_like(r)
for i in range(9):
    cx,cy=rng.uniform(-0.35,0.35,2); rr=rng.uniform(0.28,0.5); a+=np.clip(1-np.sqrt((x-cx)**2+(y-cy)**2)/rr,0,1)**1.6*0.45
save(np.clip(a,0,1)*np.clip(1.05-r,0,1)**0.6,'puff.png')
# shard: a small bright diamond (confetti, embers)
x,y,r,t=grid(48); d=np.abs(x)*1.0+np.abs(y)*0.6; save(np.clip((0.75-d)/0.12,0,1),'shard.png')
# streak: a comet line (speed lines, falling stars)
n=256; yy,xx=np.mgrid[0:32,0:n].astype(np.float32); xx/=n-1; yy=(yy-15.5)/15.5; save(np.exp(-(yy/0.28)**2)*xx**1.8*np.clip((1-xx)/0.06,0,1),'streak.png')

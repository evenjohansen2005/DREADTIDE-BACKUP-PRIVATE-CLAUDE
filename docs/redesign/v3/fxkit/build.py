# Puts the kit's test scene together in out/ (one folder that can be opened or published). Run: python3 build.py
import os, shutil, json, glob
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'out'); A=os.path.join(HERE,'..','game','assets')
shutil.rmtree(OUT,ignore_errors=True)
for d in ('art','coin','sprites','sfx'): os.makedirs(os.path.join(OUT,d))
for f in ('index.html','kit.js','kit.css','scene.js'): shutil.copy(os.path.join(HERE,f),OUT)
for f in glob.glob(os.path.join(HERE,'sprites','*.png')): shutil.copy(f,os.path.join(OUT,'sprites'))
for f in glob.glob(os.path.join(HERE,'coin','big_*.png'))+glob.glob(os.path.join(HERE,'coin','spin_*.png')): shutil.copy(f,os.path.join(OUT,'coin'))
# the harbour painting (one of the six backgrounds the page review called strong)
Image.open(os.path.join(A,'23bdfbbec89f4f1844cbace867c8f99c.jpg')).convert('RGB').save(os.path.join(OUT,'art','harbour.jpg'),quality=88)
# the seven fruits, one per rarity, cut from the sheet (4 x 2 cells of 640) to 512 squares
sheet=Image.open(glob.glob(os.path.join(A,'ac13ad*'))[0]).convert('RGBA')
for i in range(7):
    c=sheet.crop(((i%4)*640,(i//4)*640,(i%4)*640+640,(i//4)*640+640)); b=c.getbbox(); s=max(b[2]-b[0],b[3]-b[1])+24
    sq=Image.new('RGBA',(s,s),(0,0,0,0)); sq.paste(c.crop(b),((s-(b[2]-b[0]))//2,(s-(b[3]-b[1]))//2)); sq.resize((512,512),Image.LANCZOS).save(os.path.join(OUT,'art','fruit_%d.webp'%i),quality=92)
# the sounds: the levelled set made for the Rerolls page (ElevenLabs; rolls5/sfx.json)
sfx=json.load(open(os.path.join(HERE,'..','rolls5','sfx.json')))
for k in ['ui_tap','coins','ding','slam','hit','unlock','horn','roll_start','ring_lock','hum','heartbeat','cut','drum','fanfare','glory','luck_on','music','reveal_low','reveal_rare','reveal_epic','reveal_legend','reveal_mythic','ignite']:
    src=glob.glob(os.path.join(A,sfx[k].split('/')[-1]+'.*'))[0]; shutil.copy(src,os.path.join(OUT,'sfx',k+'.webm'))
n=sum(len(f) for _,_,f in os.walk(OUT)); size=sum(os.path.getsize(os.path.join(r,x)) for r,_,f in os.walk(OUT) for x in f)
print('files',n,'bytes',size)

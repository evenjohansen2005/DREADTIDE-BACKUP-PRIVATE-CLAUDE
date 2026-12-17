import json, glob, re, os, sys
from PIL import Image, ImageDraw, ImageFont
RUN=sys.argv[1]; OUT=sys.argv[2]; meta=json.load(open(f'{RUN}/meta.json')); an=json.load(open(f'{RUN}/analysis.json'))
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16); FS=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
except Exception: F=FS=ImageFont.load_default()
BG=(11,10,20); TX=(244,236,216)
def frame(ev,size,ms):
  fs=glob.glob(f'{RUN}/dump-{ev}-{size}/*.png'); best=min(fs,key=lambda f:abs(int(re.search(r'-(\d+)ms',f).group(1))-ms)); return Image.open(best).convert('RGB'), int(re.search(r'-(\d+)ms',best).group(1))
def gamecrop(im,box,W=400,H=225):
  cx=box['x']+box['w']//2; y1=min(720,box['y']+box['h']+36); x0=max(0,min(1280-W,cx-W//2)); y0=max(0,y1-H); return im.crop((x0,y0,x0+W,y0+H))
KEY={'thunder':[500,1550,2400],'festive':[250,800,2100],'moonlit':[400,1200,1700],'sunken':[450,1100,1850],'storm':[500,850,1000],'golden':[800,1500,1700],'gulls':[600,1050,1900],'kraken':[700,1200,1400]}
CW,CH=400,225; ids=list(meta['ev'].keys())
S=Image.new('RGB',(150+6*CW,len(ids)*(2*CH+30)+40),BG); d=ImageDraw.Draw(S)
d.text((8,8),'CHEST EVENTS (brief 124): 3 intro key frames (last = the impact) + 3 aura frames. Top row of each: GAME size (2x, 1:1 crop). Bottom: REVEAL size (4x scene, scaled to 1/3.2).',fill=TX,font=FS)
y=40
for ev in ids:
  info=meta['ev'][ev]; ms=info['ms']; times=KEY[ev]+[ms+100,ms+330,ms+566]
  d.text((8,y+6),ev.upper(),fill=TX,font=F); a=an[f'{ev}/reveal']; g=an[f'{ev}/game']
  d.text((8,y+30),f"luck x{info['steps'][-1]}\nintro {ms} ms\nsil min\n gold {info['sil']['gold']['min']:.2f}\n big {info['sil']['big']['min']:.2f}\n reg {info['sil']['regular']['min']:.2f}\nsal dens\n game {g['sal'][2]}\n rev {a['sal'][2]}",fill=TX,font=FS)
  for i,t in enumerate(times):
    im,tt=frame(ev,'game',t); S.paste(gamecrop(im,info['game']['box']),(150+i*CW,y)); 
    im2,_=frame(ev,'reveal',t); S.paste(im2.resize((CW,CH),Image.NEAREST),(150+i*CW,y+CH+2))
    lab=(f'{tt} ms' if tt<ms else f'aura +{tt-ms} ms')+('  IMPACT' if i==2 else '')
    d.rectangle((150+i*CW+2,y+2,150+i*CW+2+8*len(lab),y+18),fill=BG); d.text((150+i*CW+5,y+3),lab,fill=TX,font=FS)
  y+=2*CH+30
S.save(f'{OUT}/chestevents-sheet.png')
# strips: 36 consecutive 30 fps frames ending ~400 ms after the impact, reveal size
for ev in ids:
  info=meta['ev'][ev]; imp=info['hits'][-1]; fs=sorted(glob.glob(f'{RUN}/dump-{ev}-reveal/*.png')); ts=[int(re.search(r'-(\d+)ms',f).group(1)) for f in fs]
  i1=min(range(len(ts)),key=lambda i:abs(ts[i]-(imp+400))); i0=max(0,i1-35); sel=list(zip(fs,ts))[i0:i0+36]
  W,H=320,180; T=Image.new('RGB',(6*W,6*(H+16)+24),BG); dd=ImageDraw.Draw(T); dd.text((6,4),f'{ev.upper()}: 36 consecutive frames (30 fps, reveal size), {sel[0][1]}-{sel[-1][1]} ms; impact at {imp} ms; luck jumps at {imp+200} ms',fill=TX,font=FS)
  for k,(f,t) in enumerate(sel):
    x=(k%6)*W; yy=24+(k//6)*(H+16); T.paste(Image.open(f).convert('RGB').resize((W,H),Image.BILINEAR),(x,yy+16)); dd.text((x+4,yy+1),f'{t} ms'+(' <IMPACT' if abs(t-imp)<17 else ''),fill=(255,200,120) if abs(t-imp)<17 else TX,font=FS)
  T.save(f'{OUT}/chestevents-strip-{ev}.png')
# stack sheet
St=Image.new('RGB',(3*CW+170,4*(CH+6)+30),BG); d=ImageDraw.Draw(St); d.text((8,6),'STACKING: two events at once (aura frames 0 / 0.5 / 1.0 s). Silhouette min share shown left.',fill=TX,font=FS)
r=0
for st,name in [('stackA','THUNDERSTRUCK\n+ FESTIVE\nluck x60'),('stackB','SUNKEN\n+ MOONLIT\nluck x6')]:
  for size in ['reveal','game']:
    yy=30+r*(CH+6); d.text((8,yy+6),name+f"\n{size}\nsil gold {meta['stack'][st]['gold']['min']:.2f}\nsil big {meta['stack'][st]['big']['min']:.2f}",fill=TX,font=FS)
    for i,t in enumerate([0,500,1000]):
      im=Image.open(f'{RUN}/stack-{st}-{size}-{t}.png').convert('RGB')
      S2=im.resize((CW,CH),Image.NEAREST) if size=='reveal' else gamecrop(im,meta['ev']['thunder']['game']['box'])
      St.paste(S2,(170+i*CW,yy))
    r+=1
St.save(f'{OUT}/chestevents-stack.png')
# growth
Gw=Image.new('RGB',(5*CW+10,2*(CH+40)+40),BG); d=ImageDraw.Draw(Gw); d.text((8,6),'GROWTH (reveal 4x scene): top = the chest RE-BAKED one size larger per event (CHESTBIG gold B, same art-px size); bottom = same chest, no growth. Events: none / +THUNDER / +FESTIVE / +MOONLIT / +GOLDEN.',fill=TX,font=FS)
gr={(x['mode'],x['k']):x for x in meta['growth']}
for row,mode in enumerate(['grow','same']):
  for k in range(5):
    x=gr[(mode,k)]; im=Image.open(f'{RUN}/growth-{mode}-{k}.png').convert('RGB').resize((CW,CH),Image.NEAREST); yy=30+row*(CH+40); Gw.paste(im,(5+k*CW,yy+20))
    d.text((8+k*CW,yy+2),f"{k} event(s): chest {x['h']} art px tall = {x['share']*100:.0f}% of frame height",fill=TX,font=FS)
Gw.save(f'{OUT}/chestevents-growth.png')
print('ok')

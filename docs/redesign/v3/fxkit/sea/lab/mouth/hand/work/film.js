// node work/film.js <one|all> <out prefix> <t0> <t1> <step> [scale] : dense frames of the cat only, as contact sheets of 16 (run from the hand/ folder)
const {chromium}=require('/opt/node-tools/node_modules/playwright');const {execFileSync}=require('child_process');
const mode=process.argv[2],out=process.argv[3],t0=+process.argv[4],t1=+process.argv[5],st=+process.argv[6],sc=process.argv[7]||'0.5';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/mouth/hand/real.html');await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(300);
if(mode==='one'){await p.click('.iv-card >> nth=5');await p.waitForTimeout(300);await p.click('.iv-sell');}else{await p.click('.iv-all');await p.waitForTimeout(150);if(await p.evaluate(()=>INVENTORY.test.state().guard))await p.click('.iv-all');}
const fs=[],ts=[];for(let t=t0;t<=t1;t+=st){await p.evaluate(t=>INVENTORY.test.seek(t),t);await p.waitForTimeout(30);const f='work/_m'+String(fs.length).padStart(3,'0')+'.png';await p.screenshot({path:f,clip:{x:0,y:40,width:640,height:660}});fs.push(f);ts.push(t);}
await b.close();
execFileSync('python3',['-c',`
import sys
from PIL import Image,ImageDraw
out=sys.argv[1];sc=float(sys.argv[2]);ts=sys.argv[3].split(',');fs=sys.argv[4:];cols=4
for k in range(0,len(fs),8):
    g=fs[k:k+8];a=Image.open(g[0]);w,h=int(a.width*sc),int(a.height*sc);im=Image.new('RGB',(cols*w,((len(g)+cols-1)//cols)*h));d=ImageDraw.Draw(im)
    for i,f in enumerate(g):
        im.paste(Image.open(f).convert('RGB').resize((w,h),Image.NEAREST),((i%cols)*w,(i//cols)*h));d.rectangle(((i%cols)*w,(i//cols)*h,(i%cols)*w+60,(i//cols)*h+14),fill=(0,0,0));d.text(((i%cols)*w+3,(i//cols)*h+2),ts[k+i],fill=(255,255,255))
    im.save(out+'_%d.png'%(k//8))
`,out,sc,ts.join(','),...fs]);console.log(fs.length,'frames');})();
